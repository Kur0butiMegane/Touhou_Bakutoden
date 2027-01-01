// ============================================================
// main.js: エントリーポイント & メインゲームループ
// 初期化完了後に requestAnimationFrame ループを開始し、update / draw を駆動します。
// ============================================================

const _sleep=ms=>new Promise(r=>setTimeout(r, ms)), _waitUntil=(fn, ms, iv=30)=>new Promise(r=> {
  const t0=performance.now(), ck=()=>fn()||performance.now()-t0>ms?r():setTimeout(ck, iv); ck()
}), FSTEP=1/60;
let _bgT=0, _acc=0, _loadP=0, _loadTxt='初期化中...', _bootDone=0;
// 固定タイムステップで1フレーム分の更新処理を実行する
function step(t) {
  const dt=clamp((t-LT)/1e3, 0, 1);
  LT=t;
  _acc+=dt;
  while(_acc>=FSTEP) {
    if(typeof pollGP=='function')pollGP();
    if(typeof netTick=='function')netTick(FSTEP);
    if(!window._dcPause) {
      if(!(typeof NET!='undefined'&&NET.on&&NET.role=='guest'&&ST==1))upd(FSTEP);
      else {
        const cdNow=ceil(CD||0);
        if(window._gCd!==cdNow) {
          window._gCd=cdNow;
          if(!cdNow&&CUR_STAGE&&typeof playStageBgm=='function')playStageBgm(CUR_STAGE.id)
        }
        if(WINT>0)WINT=max(0, WINT-FSTEP);
        if(ST==6&&(OVT-=FSTEP)<=0&&typeof openResult=='function'&&!window._resOpened) {
          window._resOpened=1;
          openResult()
        }
      }
    }
    updFade(FSTEP);
    _acc-=FSTEP
  }
}
// メインゲームループ（フレームレート制御・更新・描画）
function loop(t) {
  try {
    step(t);
    if(typeof drw=='function')drw();
    if(typeof _syncJoinDom=='function')_syncJoinDom()
  } catch(e) {
    console.error('loop', e)
  }
  requestAnimationFrame(loop)
}
document.addEventListener('visibilitychange', ()=> {
  if(document.hidden) {
    if(!_bgT)_bgT=setInterval(()=>step(performance.now()), 16)
  } else {
    if(_bgT) {
      clearInterval(_bgT); _bgT=0
    }
    step(performance.now())
  }
});
ST=99;
TITLE_SEL=0;
LT=performance.now();
const _ubgm=()=> {
  if(ST==0||ST==5||ST==8||ST==10)playTitleBgm();
  else if(ST==2||ST==3||ST==4||ST==11||ST==12||ST==13||ST==14)playSelBgm();
  else if(ST==1&&CD<=0&&CUR_STAGE)playStageBgm(CUR_STAGE.id);
  else if(ST==7)playResBgm();
  removeEventListener('pointerdown', _ubgm);
  removeEventListener('keydown', _ubgm)
};
addEventListener('pointerdown', _ubgm);
addEventListener('keydown', _ubgm);
async function _boot() {
  try {
    const run=(lb, p, fn)=> {
      _loadTxt=lb;
      _loadP=p;
      try {
        fn()
      } catch(e) {
        console.error(lb, e)
      }
    };
    _loadTxt='リソースパック読み込み中...';
    _loadP=.05;
    if(typeof initAssetPak=='function')await initAssetPak();
    _loadTxt='クレジット取得中...';
    _loadP=.08;
    if(typeof loadCredits=='function')loadCredits();
    await _waitUntil(()=>_crLines!==null, 1500);
    await _sleep(16);
    run('ポートレート生成中...', .15, cacheAllPortraits);
    await _sleep(16);
    run('歩行アニメ生成中...', .35, warmupSprites);
    await _sleep(16);
    _loadTxt='BGM/SE 取得・ゲイン調整中...';
    _loadP=.5;
    const bt=typeof BGM_LIST!='undefined'?BGM_LIST.length:0, st=typeof SE_LIST!='undefined'?SE_LIST.length:0, tot=max(1, bt+st);
    try {
      normAllBgm();
      normAllSe()
    } catch(e) {
      console.error('normAll', e)
    }
    await _waitUntil(()=> {
      const dn=Object.keys(typeof _bgmG!='undefined'?_bgmG:{
      }).length+Object.keys(typeof _seG!='undefined'?_seG:{
      }).length; _loadP=.5+.5*min(1, dn/tot); return dn>=tot
    }, 3500, 50)
  } catch(e) {
    console.error('_boot', e)
  } finally {
    _loadP=1;
    _loadTxt='完了';
    _bootDone=1;
    for(const k in K)K[k]=0;
    ST=0;
    TITLE_SEL=0;
    try {
      playTitleBgm()
    } catch(e) {
    }
  }
}
requestAnimationFrame(loop);
_boot();

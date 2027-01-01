// ============================================================
// audio.js: BGM・効果音（SE）管理（assets.pak インメモリ展開対応）
// 画面別／ステージ別BGMの再生・停止、音量正規化、Web Audio 効果音を制御します。
// ============================================================

const _c01=v=>max(0, min(1, v)), _seV=(p, m=1)=>_c01(SE_VOL*.65*_seGain(p)*m);
// --- リソースパック（assets.pak）インメモリ管理 ---
const _pakUrls={
};
let _pakReady=null;
// assets.pak と assets.manifest.json を読み込み、全アセットを Blob URL 化する
function initAssetPak(pakUrl='res/assets.pak', manUrl='res/assets.manifest.json') {
  if(_pakReady)return _pakReady;
  _pakReady=(async()=> {
    try {
      const[mr, pr]=await Promise.all([fetch(manUrl), fetch(pakUrl)]);
      if(!mr.ok||!pr.ok)return false;
      const man=await mr.json(), buf=await pr.arrayBuffer();
      for(const k in man) {
        const i=man[k], key=`res/${k.replace(/^res\//, '')}`;
        _pakUrls[key]=URL.createObjectURL(new Blob([buf.slice(i.offset, i.offset+i.size)], {
          type:i.mime||'audio/mpeg'
        }))
      }
      return true
    } catch(_) {
      return false
    }
  })();
  return _pakReady
}
// パスに対応する Blob URL があれば返し、無ければ元のパスへフォールバックする
function _resUrl(p) {
  return _pakUrls[p]||p
}
// Audio要素をエラーを握りつぶしつつ安全に再生する
function _safePlay(a, cb) {
  const r=a.play();
  if(r&&r.catch)r.catch(cb||(()=> {
  }))
}
// 効果音の再生クールダウン・有効状態を判定する
function _canSe() {
  return SND_ON&&SE_VOL>0&&!_lunaSe()
}
let _ac=null, SND_ON=1, BGM_VOL=.25, SE_VOL=.6;
try {
  const _sv=JSON.parse(localStorage.getItem('tb_snd')||'null');
  if(_sv) {
    if(typeof _sv.on=='number')SND_ON=_sv.on?1:0;
    if(typeof _sv.bv=='number')BGM_VOL=_c01(_sv.bv);
    if(typeof _sv.sv=='number')SE_VOL=_c01(_sv.sv)
  }
} catch(_) {
}
// BGM/SE音量とミュート設定をlocalStorageに保存する
function saveSnd() {
  try {
    localStorage.setItem('tb_snd', JSON.stringify({
      on:SND_ON, bv:+BGM_VOL.toFixed(2), sv:+SE_VOL.toFixed(2)
    }))
  } catch(_) {
  }
}
const _bgmG={
}, _bgmR=.08, _seG={
}, _seR=.08, _seT={
}, _clampVol=v=>_c01(round(v*20)/20), _gain=(m, k)=>m[k]==null?1:m[k];
// 現在のBGM実効音量（0.0〜1.0）を計算する
function _bgmGain(id) {
  return _gain(_bgmG, id)
}
// 現在のSE実効音量（0.0〜1.0）を計算する
function _seGain(p) {
  return _gain(_seG, p)
}
let _silM=1;
// ルナチャイルド等の無音効果中か判定してSE再生可否を返す
function _lunaSe() {
  return ST==1&&FG==2&&FGI==1
}
// サイレントモード（一時無音化）を設定する
function setSilM(v) {
  v=_c01(v);
  if(abs(v-_silM)<.001)return;
  _silM=v;
  applyBgmVol()
}
// Audio要素の音量を安全に設定する
function _setElemVol(a, id) {
  if(a)a.volume=_c01(BGM_VOL*.65*_bgmGain(id)*_silM)
}
// 再生中の全BGM要素に現在の音量を反映する
function applyBgmVol() {
  for(const k in _bgmMap)_setElemVol(_bgmMap[k], k);
  for(const k in _stgBgm)_setElemVol(_stgBgm[k], k)
}
// 音声要素の再生音量正規化を行う（pak読み込み済ならBlob URLを使用）
function _normAudio(p, target, maxS, cb) {
  const c=_getAC();
  if(!c)return;
  fetch(_resUrl(p)).then(r=>r.ok?r.arrayBuffer():null).then(b=>b?c.decodeAudioData(b):null).then(buf=> {
    if(!buf)return; let s=0, n=0; const st=max(1, buf.length/maxS|0); for(let ch=0; ch<buf.numberOfChannels; ch++) {
      const d=buf.getChannelData(ch); for(let i=0; i<d.length; i+=st) {
        const x=d[i]; s+=x*x; n++
      }
    }
    if(!n)return; const rms=Math.sqrt(s/n); if(rms>=.001)cb(max(.35, min(2.2, target/rms)))
  }).catch(()=> {
  })
}
// 指定BGMの音量正規化を行う
function _normBgm(id, p) {
  _normAudio(p, _bgmR, 24e3, g=> {
    _bgmG[id]=g; applyBgmVol()
  })
}
// 登録済みの全BGMに対して音量正規化を実行する
function normAllBgm() {
  for(const[id]of BGM_LIST)if(_bgmG[id]==null)_normBgm(id, `res/bgm/${id}.mp3`)
}
const SE_LIST=['sfxBomb', 'sfxPichuun', 'sfxCd3', 'sfxCd2', 'sfxCd1', 'sfxGo', 'sfxOrb', 'sfxSpell', 'sfxMs', 'sfxPillar', 'sfxFreeze', 'sfxTornado', 'sfxWater', 'sfxMindshaker', 'sfxSlash', 'sfxKnife', 'sfxClock', 'sfxBlockDrop', 'sfxFinish', 'sfxYmLine', 'sfxOrbMove', 'sfxLeaf', 'sfxKamikaze', 'sfxWarp', 'sfxSakura', 'sfxFakeBomb', 'sfxSpore', 'sfxFlagSpawn', 'sfxFlagEnd', 'sfxMushroomSpawn', 'sfxSakuraSpawn'];
// 指定SEの音量正規化を行う
function _normSe(p) {
  _normAudio(p, _seR, 16e3, g=> {
    _seG[p]=g
  })
}
// 登録済みの全SEに対して音量正規化を実行する
function normAllSe() {
  for(const id of SE_LIST) {
    const p=`res/se/${id}.mp3`;
    if(_seG[p]==null)_normSe(p)
  }
}
// BGM音量レベルを更新して保存・反映する
function setBgmVol(v) {
  BGM_VOL=_clampVol(v);
  applyBgmVol();
  saveSnd()
}
// SE音量レベルを更新して保存・反映する
function setSeVol(v) {
  SE_VOL=_clampVol(v);
  saveSnd()
}
// Web Audio API の AudioContext を遅延生成して取得する
function _getAC() {
  if(!_ac) {
    const A=window.AudioContext||window.webkitAudioContext;
    if(A)_ac=new A()
  }
  if(_ac&&_ac.state=='suspended')_ac.resume();
  return _ac
}
// Web Audio API で単音・スイープ効果音を合成再生する
function sfxTone(f1, f2, dur=.06, vol=.08, tp='square') {
  if(!_canSe())return;
  const c=_getAC();
  if(!c)return;
  const t=c.currentTime, o=c.createOscillator(), g=c.createGain();
  o.type=tp;
  o.frequency.setValueAtTime(f1, t);
  if(f2&&f2!=f1)o.frequency.exponentialRampToValueAtTime(f2, t+dur);
  g.gain.setValueAtTime(max(.001, min(1, vol*SE_VOL*2.6)), t);
  g.gain.exponentialRampToValueAtTime(.001, t+dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t+dur)
}
// オンライン対戦時の効果音イベントを送信する
function _netSfx(fn, arg) {
  if(NET.on&&NET.role=='host'&&NET.ok&&typeof netSend=='function')netSend({
    t:'sfx', fn, arg
  })
}
// MP3形式の効果音ファイルを再生する（pak読み込み済ならBlob URLを使用）
function _playMp3(p, m=1) {
  if(!_canSe())return;
  const n=performance.now();
  if(n-(_seT[p]||0)<50)return;
  _seT[p]=n;
  const a=new Audio(_resUrl(p));
  a.volume=_seV(p, m);
  a.onerror=()=> {
  };
  _safePlay(a)
}
// カーソル移動の効果音を鳴らす
function sfxCur() {
  sfxTone(880, 1320, .05, .07, 'triangle')
}
// 決定の効果音を鳴らす
function sfxOk() {
  sfxTone(523, 1047, .07, .08, 'triangle');
  setTimeout(()=>sfxTone(784, 1568, .09, .07, 'triangle'), 55)
}
// キャンセル・戻るの効果音を鳴らす
function sfxBack() {
  sfxTone(523, 330, .08, .07, 'triangle')
}
// カウントダウンの効果音を鳴らす
function sfxCd(n) {
  _netSfx('sfxCd', n||3);
  _playMp3(`res/se/sfxCd${n||3}.mp3`)
}
const _seMul={
  sfxBomb:1.2, sfxWater:.55, sfxWarp:.6
};
for(const id of SE_LIST)if(!/^(sfxCd|sfxMs|sfxClock)/.test(id))window[id]=()=> {
  _netSfx(id);
  _playMp3(`res/se/${id}.mp3`, _seMul[id]||1)
};
let _msA=null, _clkA=null, _clkBusy=0;
// Audio要素を停止し再生位置を先頭に戻す
function _stopAudio(a) {
  if(a)try {
    a.pause();
    a.currentTime=0
  } catch(_) {
  }
}
// 夢想封印などのスペルカード発動音を再生する
function sfxMs() {
  _netSfx('sfxMs');
  stopSfxMs();
  if(!_canSe())return;
  const p='res/se/sfxMs.mp3', a=_msA||new Audio(_resUrl(p));
  a.volume=_seV(p);
  _msA=a;
  try {
    a.currentTime=0
  } catch(_) {
  }
  const cl=()=> {
    if(_msA===a)_msA=null
  };
  a.onended=cl;
  a.onerror=cl;
  _safePlay(a, cl)
}
// スペルカード発動音を停止する
function stopSfxMs() {
  _stopAudio(_msA);
  _msA=null
}
// 咲夜の時計効果音を停止する
function stopSfxClock() {
  _stopAudio(_clkA);
  _clkBusy=0
}
// 咲夜の時計効果音を再生する
function sfxClock() {
  _netSfx('sfxClock');
  if(!_canSe()||_clkBusy)return;
  _clkBusy=1;
  const p='res/se/sfxClock.mp3', a=_clkA||new Audio(_resUrl(p));
  a.volume=_seV(p);
  _clkA=a;
  const cl=()=> {
    _clkBusy=0
  };
  a.onended=cl;
  a.onerror=cl;
  a.onabort=cl;
  try {
    a.currentTime=0
  } catch(_) {
  }
  _safePlay(a, cl)
}
const _bgmMap={
  title:null, select:null, result:null
}, _stgBgm={
};
let _curStgId=null, _albId='';
// 指定パスのBGMをループ再生する（pak読み込み済ならBlob URLを使用）
function _playBgm(p, cur, id) {
  if(!SND_ON)return cur;
  if(!cur) {
    cur=new Audio(_resUrl(p));
    cur.loop=true;
    cur.onerror=()=> {
    }
  }
  _setElemVol(cur, id);
  if(cur.paused)_safePlay(cur);
  return cur
}
// メニュー系画面のBGMを切り替えて再生する
function _playMenuBgm(id) {
  for(const k in _bgmMap)if(k!=id)_stopAudio(_bgmMap[k]);
  stopStageBgm();
  _bgmMap[id]=_playBgm(`res/bgm/${id}.mp3`, _bgmMap[id], id)
}
// タイトル画面BGMを再生する
function playTitleBgm() {
  _playMenuBgm('title')
}
// タイトル画面BGMを停止する
function stopTitleBgm() {
  _stopAudio(_bgmMap.title)
}
// 選択画面BGMを再生する
function playSelBgm() {
  _playMenuBgm('select')
}
// 選択画面BGMを停止する
function stopSelBgm() {
  _stopAudio(_bgmMap.select)
}
// リザルト画面BGMを再生する
function playResBgm() {
  _playMenuBgm('result')
}
// リザルト画面BGMを停止する
function stopResBgm() {
  _stopAudio(_bgmMap.result)
}
// 指定ステージのBGMを再生する
function playStageBgm(id) {
  _stopMenuBgms();
  if(!id)return;
  if(_curStgId&&_curStgId!=id)_stopAudio(_stgBgm[_curStgId]);
  _curStgId=id;
  _stgBgm[id]=_playBgm(`res/bgm/${id}.mp3`, _stgBgm[id], id)
}
// 再生中のステージBGMを停止して参照をクリアする
function stopStageBgm() {
  if(_curStgId) {
    _stopAudio(_stgBgm[_curStgId]);
    _curStgId=null
  }
}
const BGM_LIST=[['title', 'タイトル'], ['select', '選択画面'], ['result', '対戦結果'], ['hakurei', '博麗神社'], ['kouma', '紅魔館'], ['magic', '魔法の森'], ['moriya', '守矢神社'], ['eientei', '永遠亭'], ['mistlake', '霧の湖'], ['youkai', '妖怪の山'], ['hakugyoku', '白玉楼']];
// IDを指定してBGM（メニュー／ステージ）を再生する
function playBgmById(id) {
  _albId=id;
  if(id in _bgmMap)_playMenuBgm(id);
  else playStageBgm(id)
}
// すべてのメニュー系BGMを停止する
function _stopMenuBgms() {
  for(const k in _bgmMap)_stopAudio(_bgmMap[k])
}
// 再生中のすべてのBGMを停止する
function stopAllBgm() {
  _stopMenuBgms();
  stopStageBgm();
  _albId=''
}
// サウンドのON/OFFを切り替える
function toggleSnd() {
  SND_ON^=1;
  saveSnd();
  if(SND_ON) {
    sfxCur();
    if(ST==0||ST==5||ST==8||ST==10)playTitleBgm();
    else if(ST==2||ST==3||ST==4||ST==11)playSelBgm();
    else if(ST==1&&CD<=0&&CUR_STAGE)playStageBgm(CUR_STAGE.id);
    else if(ST==7)playResBgm();
    else if(ST==9&&_albId)playBgmById(_albId)
  } else stopAllBgm()
}

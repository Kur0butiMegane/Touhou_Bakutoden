// ============================================================
// ui.js: 画面遷移・メニュー・DOM連携UI
// タイトル、キャラ選択、設定、オンライン参加フォームなどの操作・状態遷移を管理します。
// ============================================================

// 現在の状態をリセットしてタイトル画面へ戻る
function backToTitle() {
  sfxBack();
  openTitle()
}
let _fd=0, _fdA=0, _fdFn=null, _fdSp=4.2, _fdDone=null;
// 暗転フェード後にコールバックを実行する画面遷移ヘルパー
function dipTo(fn) {
  if(_fd)return;
  _fd=1;
  _fdA=0;
  _fdFn=fn
}
// 進行中のフェードを上書きして強制的に画面遷移する
function forceDipTo(fn, onDone) {
  _fd=1;
  _fdA=0;
  _fdFn=fn;
  _fdDone=onDone||null
}
// 暗転フェードの進行状態を更新する
function updFade(dt) {
  if(!_fd)return;
  if(_fd==1) {
    _fdA=min(1, _fdA+_fdSp*dt);
    if(_fdA>=1) {
      const f=_fdFn;
      _fdFn=null;
      _fd=2;
      if(f)try {
        f()
      } catch(e) {
        console.error('updFade', e)
      }
    }
  } else {
    _fdA=max0(_fdA-_fdSp*dt);
    if(_fdA<=0) {
      _fd=0;
      const d=_fdDone;
      _fdDone=null;
      if(d)try {
        d()
      } catch(e) {
        console.error('updFadeDone', e)
      }
      if(ST==1&&CD>0&&_cdW<=0)sfxCd(ceil(CD))
    }
  }
}
let _ovW=null, _resList=[], _resChamp=0, _hit=[];
const _N=()=>typeof NET!='undefined'?NET:{
}, _ixItems=()=>ITEM_DOCS.filter(([t])=>t!='pierce'&&t!='remote'&&t!='mine'), _isNet=()=>_N().role=='host'||_N().role=='guest', _rmId=()=>(_N().rm||'').replace(/^THB/i, ''), _clrStgWait=()=> {
  if(window._stgWait) {
    clearTimeout(window._stgWait);
    window._stgWait=0
  }
}, _syncWinFlags=(obj, ids)=> {
  let ch=0;
  for(const id of ids)if(!obj[id]) {
    obj[id]=1;
    ch=1
  }
  return ch
};
// 対戦終了（勝敗確定）時のリザルト遷移処理を行う
function over() {
  ST=6;
  OVT=5;
  const w=PS.find(p=>p.al);
  _ovW=w||null;
  if(w)WINS[w.id]=(WINS[w.id]||0)+1
}
// リザルト画面からタイトルへ戻る処理を実行する
function triggerResTitle() {
  WINS={
  };
  window._nr={
  };
  window._ng={
  };
  window._resOpened=0;
  window._stgInfo=null;
  if(_N().role) {
    window._skipDcMsg=1;
    if(typeof netClose=='function')netClose()
  }
  openTitle()
}
// リザルト画面で確認完了しているプレイヤーID一覧を返す
function _resReadyIds() {
  if(_N().role=='host') {
    const a=[];
    if(typeof P_CFG!='undefined')P_CFG.forEach((c, i)=> {
      if(c.t==1&&c.d!='online')a.push(i+1)
    });
    return a.length?a:[_N().pid||1]
  }
  return[_N().pid||1]
}
// 次試合（キャラ選択）への遷移処理を実行する
function triggerNextGame() {
  if(_isNet()&&_N().ok) {
    const ids=_resReadyIds();
    window._ng=window._ng|| {
    };
    if(_syncWinFlags(window._ng, ids)&&typeof netSend=='function')netSend({
      t:'ng', pid:ids[0], pids:ids
    });
    if(_N().role=='host'&&humIdxs().every(i=>window._ng[i+1])) {
      window._ngDone=1;
      window._ng={
      };
      WINS={
      };
      window._resOpened=0;
      window._stgInfo=null;
      if(typeof netSend=='function')netSend({
        t:'csel', cfg:P_CFG, names:_N().names, GAME_MODE
      });
      openCharSelect()
    }
  } else {
    WINS={
    };
    openCharSelect()
  }
}
// 次ラウンドの対戦開始処理を実行する
function triggerNextRound() {
  if(_isNet()&&_N().ok) {
    const ids=_resReadyIds();
    window._nr=window._nr|| {
    };
    if(_syncWinFlags(window._nr, ids)&&typeof netSend=='function')netSend({
      t:'nr', pid:ids[0], pids:ids
    });
    if(_N().role=='host'&&humIdxs().every(i=>window._nr[i+1])) {
      window._nrDone=1;
      window._nr={
      };
      _N().on=1;
      if(typeof netSend=='function') {
        const sId=(_rndStg&&_rndStg.id)||(CUR_STAGE&&CUR_STAGE.id)||'';
        netSend({
          t:'start', SEL_STAGE, GAME_MODE, stageId:sId
        })
      }
      dipTo(init)
    }
  } else dipTo(init)
}
// リザルト画面を開いて勝敗・スコアを表示する
function openResult() {
  window._nr={
  };
  window._ng={
  };
  window._nrDone=window._ngDone=window._nrLast=window._ngLast=0;
  dipTo(()=> {
    ST=7; playResBgm(); RSL.scrollTop=0; const list=PS.slice().sort((a, b)=> {
      const wa=WINS[a.id]||0, wb=WINS[b.id]||0; if(wb!==wa)return wb-wa; return(b.al?1e9:(b.ko||0))-(a.al?1e9:(a.ko||0))
    }); let rank=1; _resList=list.map((p, i)=> {
      if(i>0) {
        const prev=list[i-1], wp=WINS[prev.id]||0, wc=WINS[p.id]||0, kp=prev.al?1e9:(prev.ko||0), kc=p.al?1e9:(p.ko||0); if(wc!==wp||kc!==kp)rank=i+1
      }
      return {
        p, rank, w:WINS[p.id]||0
      }
    }); _resChamp=list.some(p=>(WINS[p.id]||0)>=2)?1:0; setResSel(0)
  })
}
// 共通メニュー選択インデックスを範囲内で更新する
function _setSel(cur, n, mn, mx, s=1) {
  const v=clamp(n, mn, mx);
  if(v!=cur&&s)sfxCur();
  return v
}
// リザルト画面の選択肢インデックスを更新する
function setResSel(n) {
  RS_SEL=_setSel(RS_SEL, n?1:0, 0, 1)
}
// 参加プレイヤー数を設定する
function setPCount(n) {
  PSEL_CUR=n;
  if(n)PCOUNT=clamp(n, 2, 4)
}
// 人間プレイヤー（ローカル／オンライン）のインデックス一覧を返す
function humIdxs() {
  if(TEST_MODE)return[0];
  const a=[];
  P_CFG.forEach((c, i)=> {
    if(c.t==1)a.push(i)
  });
  return a.length?a:[0]
}
// 指定キャラクターが他プレイヤーに選択済みか判定する
function isCharTaken(ch, ex) {
  return humIdxs().some(i=>i!=ex&&P_DONE[i]&&P_CUR[i]==ch)
}
// まだ選択されていない次の空きキャラクターIDを返す
function nextFreeChar(st, ex) {
  for(let d=0; d<8; d++) {
    const c=((st-1+d)%8)+1;
    if(!isCharTaken(c, ex))return c
  }
  return st
}
// キャラクター選択画面の状態・DOM表示を更新する
function renderCS() {
}
// 指定プレイヤーのキャラクターを変更する
function setChar(n, i=0) {
  SEL_CHAR=clamp(n, 1, 8);
  P_CUR[i]=SEL_CHAR
}
// キャラ選択画面でのクリック／決定操作を処理する
function clickChar(n) {
  const hs=humIdxs(), isN=_isNet(), cur=isN?((_N().pid||1)-1):hs.find(i=>!P_DONE[i]);
  if(cur==null||(isN&&P_DONE[cur])||isCharTaken(n, cur))return;
  sfxOk();
  P_CUR[cur]=n;
  SEL_CHAR=n;
  P_DONE[cur]=1;
  if(isN&&typeof netSendCs=='function')netSendCs(cur+1, n, 1);
  if(hs.every(i=>P_DONE[i]))openStageSelect()
}
// 選択中のステージを変更する
function setStage(n) {
  if(window._stgWait||window._stgLock)return;
  SEL_STAGE=_setSel(SEL_STAGE, n, 0, STAGES.length)
}
// 図鑑（スペルカード／アイテム解説）画面を更新する
function renderCodex() {
}
let _noCur=0, ALB_SEL=0;
// タイトル画面のカーソル位置を更新する
function setTitleSel(n) {
  TITLE_SEL=_setSel(TITLE_SEL, n, 0, 6, !_noCur)
}
// サウンドアルバム画面のカーソル位置を更新する
function setAlbSel(n) {
  ALB_SEL=_setSel(ALB_SEL, n, 0, BGM_LIST.length+1)
}
const showScr=st=> {
  dipTo(()=> {
    ST=st; if(typeof _syncJoinIme=='function')_syncJoinIme(); if(st==0||st==5||st==8||st==10)playTitleBgm(); else if(st==2||st==3||st==4||st==11||st==12||st==13||st==14)playSelBgm(); else if(st==1&&CD<=0&&CUR_STAGE)playStageBgm(CUR_STAGE.id); else if(st==7)playResBgm(); else stopAllBgm()
  })
};
// タイトル画面を開いてBGMを再生する
function openTitle() {
  CPU_PICKS=[];
  showScr(0);
  setTitleSel(TITLE_SEL)
}
// 図鑑画面を開く
function openCodex() {
  IXL.scrollTop=0;
  showScr(5)
}
let _crLines=null, _crLd=0;
// クレジット表示用テキスト・キャッシュを初期化する
function loadCredits() {
  if(_crLd)return;
  _crLd=1;
  const p='res/credit.txt', rd=typeof initAssetPak=='function'?initAssetPak():Promise.resolve(false);
  rd.then(()=>fetch(typeof _resUrl=='function'?_resUrl(p):p)).then(r=>r.ok?r.text():null).then(t=> {
    _crLines=(t&&t.trim())?t.replace(/\r?\n/g, '\n').split('\n'):[]
  }).catch(()=> {
    _crLines=[]
  })
}
let _crScr=0;
// クレジット画面の最大スクロール量を計算する
function _crMax() {
  return _crLines?max0(_crLines.length*20+8-210):0
}
// クレジット画面を開く
function openCredits() {
  _crScr=0;
  loadCredits();
  showScr(8)
}
let VOL_SEL=0;
// 音量設定画面のカーソル位置を更新する
function setVolSel(n) {
  VOL_SEL=_setSel(VOL_SEL, n, 0, 3)
}
// サウンドアルバム画面を開く
function openAlbum() {
  ALB_SEL=0;
  showScr(9)
}
// 音量設定画面を開く
function openVol() {
  VOL_SEL=0;
  showScr(10)
}
// ゲームモード選択画面を開く
function openModeSelect() {
  MODE_SEL=GAME_MODE;
  showScr(11)
}
// セレクト画面（モード／キャラ／ステージ）を開く
function openSelect() {
  showScr(2);
  P_SEL=0;
  renderPS()
}
// キャラクター選択画面を開く
function openCharSelect() {
  if(_N().role=='host'&&typeof P_CFG!='undefined')P_CFG.forEach((c, i)=> {
    if(c.t==1&&c.d=='online'&&!(_N().conns&&_N().conns[i+1]&&_N().conns[i+1].open))P_CFG[i]={
      t:2, d:'nor'
    }
  });
  if(!TEST_MODE&&!P_CFG.some(c=>c.t==1)) {
    P_CUR={
    };
    P_DONE={
    };
    openStageSelect();
    return
  }
  CPU_PICKS=[];
  CPU_AIS=[];
  P_CUR={
  };
  P_DONE={
  };
  const hs=humIdxs();
  hs.forEach((i, k)=> {
    P_CUR[i]=nextFreeChar(clamp(k+1, 1, 8), i); P_DONE[i]=0
  });
  SEL_CHAR=P_CUR[hs[0]]||1;
  showScr(3)
}
// ステージ選択画面を開く
function openStageSelect() {
  window._stgInfo=null;
  if(window._stgWait||window._stgLock)_clrStgWait();
  if(_N().role=='guest') {
    showScr(14);
    return
  }
  _rndStg=null;
  const used=new Set();
  if(TEST_MODE)used.add(SEL_CHAR);
  else if(P_CFG.some(c=>c.t==1))humIdxs().forEach(i=> {
    if(P_CUR[i])used.add(P_CUR[i])
  });
  CPU_PICKS=shuffle([1, 2, 3, 4, 5, 6, 7, 8].filter(id=>!used.has(id)));
  const ap=isCq()?CQ_AI_PROFS:AI_PROFS;
  CPU_AIS=shuffle(ap.map((_, k)=>k)).slice(0, 4);
  showScr(4);
  setStage(SEL_STAGE)
}
// 各メニュー画面のキーボード／ゲームパッド入力を処理する
function handleMenuKey(k, dev) {
  if(_msgTxt) {
    if(k=='z'||k=='x'||k=='Enter'||k=='Escape') {
      sfxOk();
      closeMsgBox()
    }
    return
  }
  const isOk=k=='z'||k=='Enter', isBack=k=='x'||k=='Escape';
  if(ST==0) {
    if(k=='ArrowUp')setTitleSel([6, 0, 1, 5, 2, 2, 4][TITLE_SEL]);
    else if(k=='ArrowDown')setTitleSel([1, 2, 4, 0, 6, 3, 0][TITLE_SEL]);
    else if(k=='ArrowLeft')setTitleSel([6, 4, 4, 6, 4, 4, 6][TITLE_SEL]);
    else if(k=='ArrowRight')setTitleSel([3, 3, 5, 3, 5, 5, 3][TITLE_SEL]);
    else if(isOk) {
      sfxOk();
      if(TITLE_SEL==0) {
        TEST_MODE=0;
        openModeSelect()
      } else if(TITLE_SEL==1)openAlbum();
      else if(TITLE_SEL==2) {
        TEST_MODE=0;
        openCodex()
      } else if(TITLE_SEL==3)openVol();
      else if(TITLE_SEL==4) {
        window.open('manual.html', '_blank', 'noopener')
      } else if(TITLE_SEL==5)openCredits();
      else if(typeof msgBox=='function')msgBox('Build GUID:\n6559397b-37fd-481d-8669-e8efed48ba58')
    }
  } else if(ST==5||ST==8) {
    if(isOk||isBack)backToTitle()
  } else if(ST==9) {
    const L=BGM_LIST.length;
    if(k=='ArrowUp')setAlbSel(ALB_SEL==L?L-1:ALB_SEL==L+1?L-2:ALB_SEL>=2?ALB_SEL-2:L+ALB_SEL);
    else if(k=='ArrowDown')setAlbSel(ALB_SEL>=L?ALB_SEL-L:ALB_SEL+2<L?ALB_SEL+2:(ALB_SEL&1?L+1:L));
    else if(k=='ArrowLeft'||k=='ArrowRight') {
      if(ALB_SEL==L)setAlbSel(L+1);
      else if(ALB_SEL==L+1)setAlbSel(L);
      else {
        const n=ALB_SEL^1;
        if(n<L)setAlbSel(n)
      }
    } else if(isOk) {
      if(ALB_SEL==L) {
        sfxOk();
        stopAllBgm()
      } else if(ALB_SEL==L+1)backToTitle();
      else {
        sfxOk();
        playBgmById(BGM_LIST[ALB_SEL][0])
      }
    } else if(isBack)backToTitle()
  } else if(ST==10) {
    if(k=='ArrowUp')setVolSel((VOL_SEL+3)%4);
    else if(k=='ArrowDown')setVolSel((VOL_SEL+1)%4);
    else if(k=='ArrowLeft'||k=='ArrowRight') {
      const d=k=='ArrowRight'?.05:-.05;
      if(VOL_SEL==0)toggleSnd();
      else if(VOL_SEL==1)setBgmVol(BGM_VOL+d);
      else if(VOL_SEL==2) {
        setSeVol(SE_VOL+d);
        sfxCur()
      }
    } else if(isOk) {
      if(VOL_SEL==0)toggleSnd();
      else if(VOL_SEL==3)backToTitle()
    } else if(isBack)backToTitle()
  } else if(ST==7) {
    if(_resChamp&&(k=='ArrowLeft'||k=='ArrowRight'))setResSel(RS_SEL^1);
    else if(isOk) {
      sfxOk();
      _resChamp?(RS_SEL?triggerNextGame():triggerResTitle()):triggerNextRound()
    }
  } else if(ST==11) {
    const n=GAME_MODES.length+2;
    if(k=='ArrowUp') {
      MODE_SEL=(MODE_SEL+n-1)%n;
      sfxCur()
    } else if(k=='ArrowDown') {
      MODE_SEL=(MODE_SEL+1)%n;
      sfxCur()
    } else if(isOk) {
      if(MODE_SEL<GAME_MODES.length) {
        sfxOk();
        GAME_MODE=MODE_SEL;
        openSelect()
      } else if(MODE_SEL==GAME_MODES.length) {
        sfxOk();
        openNetJoin()
      } else backToTitle()
    } else if(isBack)backToTitle()
  } else if(ST==12) {
    if(k=='Escape') {
      sfxBack();
      openModeSelect()
    } else if(k=='ArrowUp') {
      JOIN_SEL=(JOIN_SEL+4)%5;
      sfxCur();
      _syncJoinIme()
    } else if(k=='ArrowDown') {
      JOIN_SEL=(JOIN_SEL+1)%5;
      sfxCur();
      _syncJoinIme()
    } else if(k=='ArrowLeft'&&JOIN_SEL==2) {
      JOIN_SEL=1;
      sfxCur();
      _syncJoinIme()
    } else if(k=='ArrowRight'&&JOIN_SEL==1) {
      JOIN_SEL=2;
      sfxCur();
      _syncJoinIme()
    } else if(isOk) {
      if(JOIN_SEL<2)_focusJoinIme(JOIN_SEL);
      else if(JOIN_SEL==2) {
        if(typeof pasteJoinRoom=='function')pasteJoinRoom()
      } else if(JOIN_SEL==3)doNetJoin();
      else {
        sfxBack();
        openModeSelect()
      }
    }
  } else if(ST==13) {
    const hasCp=!!_rmId(), n=_N().role=='host'?(hasCp?3:2):(hasCp?2:1);
    if(isBack)cancelNetWait();
    else if(k=='ArrowUp') {
      WAIT_SEL=(WAIT_SEL+n-1)%n;
      sfxCur()
    } else if(k=='ArrowDown') {
      WAIT_SEL=(WAIT_SEL+1)%n;
      sfxCur()
    } else if(k=='ArrowRight'&&hasCp) {
      WAIT_SEL=0;
      sfxCur()
    } else if(k=='ArrowLeft'&&WAIT_SEL==0) {
      WAIT_SEL=1;
      sfxCur()
    } else if(isOk) {
      if(hasCp&&WAIT_SEL==0)copyWaitRoomId();
      else if(_N().role=='host'&&WAIT_SEL==(hasCp?1:0)) {
        sfxOk();
        typeof netStart=='function'&&netStart()
      } else cancelNetWait()
    }
  } else if(ST==2) {
    if(k=='ArrowUp') {
      P_SEL=(P_SEL+4)%5;
      sfxCur();
      renderPS()
    } else if(k=='ArrowDown') {
      P_SEL=(P_SEL+1)%5;
      sfxCur();
      renderPS()
    } else if((k=='ArrowLeft'||k=='ArrowRight')&&P_SEL<4) {
      const c=P_CFG[P_SEL], av=availDevs(P_SEL), ord=[...(av.length||c.t==1?[1]:[]), 2, 0], idx=ord.indexOf(c.t), nx=ord[(idx+(k=='ArrowRight'?1:ord.length-1))%ord.length];
      if(nx!=c.t)sfxCur();
      c.t=nx;
      c.d=nx==1?(av.length?av[0].v:''):'';
      renderPS()
    } else if(isOk) {
      if(P_SEL<4) {
        const c=P_CFG[P_SEL];
        if(c.t==1) {
          const av=availDevs(P_SEL);
          if(av.length>1) {
            const i=max(0, av.findIndex(a=>a.v==c.d));
            c.d=av[(i+1)%av.length].v;
            sfxOk();
            renderPS()
          }
        }
      } else {
        sfxOk();
        confirmPlayers()
      }
    } else if(isBack) {
      _clrStgWait();
      sfxBack();
      openModeSelect()
    }
  } else if(ST==3) {
    const hs=humIdxs(), onl=_isNet();
    let pi=null;
    if(onl&&_N().role=='guest')pi=(_N().pid||2)-1;
    else if(onl&&_N().role=='host') {
      pi=hs.find(i=>dev&&P_CFG[i].d==dev&&P_CFG[i].d!='online');
      if(pi==null&&dev&&dev.startsWith('gp:')) {
        const ghs=hs.filter(i=>P_CFG[i].d&&P_CFG[i].d.startsWith('gp:'));
        if(ghs.length==1) {
          pi=ghs[0];
          P_CFG[pi].d=dev
        }
      }
      if(pi==null)return
    } else {
      pi=hs.find(i=>dev&&P_CFG[i].d==dev)??hs.find(i=>!P_DONE[i])??hs[0]
    }
    const c=P_CUR[pi]||1;
    if(k=='ArrowLeft'||k=='ArrowRight'||k=='ArrowUp'||k=='ArrowDown') {
      if(P_DONE[pi])return;
      const nx=k=='ArrowLeft'?(c<=1?8:c-1):k=='ArrowRight'?(c>=8?1:c+1):k=='ArrowUp'?(c<=4?c+4:c-4):(c>=5?c-4:c+4);
      if(nx!=c)sfxCur();
      P_CUR[pi]=nx;
      SEL_CHAR=nx;
      if(onl&&typeof netSendCs=='function')netSendCs(pi+1, nx, P_DONE[pi])
    } else if(isOk) {
      if(P_DONE[pi]||isCharTaken(c, pi))return;
      sfxOk();
      P_DONE[pi]=1;
      if(onl&&typeof netSendCs=='function')netSendCs(pi+1, c, 1);
      if(hs.every(i=>P_DONE[i]))openStageSelect()
    } else if(isBack) {
      sfxBack();
      if(P_DONE[pi]) {
        P_DONE[pi]=0;
        if(onl&&typeof netSendCs=='function')netSendCs(pi+1, c, 0)
      } else if(onl&&_N().role=='host') {
        if(Object.keys(_N().conns|| {
        }).length&&typeof netClose=='function')typeof netClose=='function'&&netClose();
        openSelect()
      } else if(!onl)TEST_MODE?openTitle():openSelect()
    }
  } else if(ST==4) {
    if(window._stgWait) {
      if(isOk||k=='ArrowLeft'||k=='ArrowRight')return
    } else if(k=='ArrowLeft')setStage(SEL_STAGE<=0?STAGES.length:SEL_STAGE-1);
    else if(k=='ArrowRight')setStage(SEL_STAGE>=STAGES.length?0:SEL_STAGE+1);
    else if(isOk) {
      if(_N().role=='host') {
        if(window._stgWait||window._stgLock)return;
        sfxOk();
        window._stgLock=1;
        const idx=SEL_STAGE>=STAGES.length?(Math.random()*STAGES.length|0):SEL_STAGE, sg=STAGES[idx]||STAGES[0];
        _rndStg=sg;
        window._stgWait=setTimeout(()=> {
          window._stgWait=0; _N().on=1; if(typeof netSend=='function')netSend({
            t:'start', SEL_STAGE:idx, GAME_MODE
          }); if(typeof forceDipTo=='function')forceDipTo(()=> {
            window._stgLock=0; init()
          }); else if(typeof dipTo=='function') {
            dipTo(()=> {
              window._stgLock=0; init()
            }); setTimeout(()=> {
              window._stgLock=0
            }, 1200)
          } else {
            window._stgLock=0; init()
          }
        }, 3000);
        if(typeof netSend=='function')netSend({
          t:'stg_sel', idx, id:sg.id, nm:sg.n||sg.name||'', sub:sg.sub||''
        })
      } else {
        sfxOk();
        dipTo(init)
      }
    } else if(isBack) {
      sfxBack();
      if(!TEST_MODE&&!P_CFG.some(c=>c.t==1))openSelect();
      else {
        openCharSelect();
        if(_N().role=='host'&&typeof netSend=='function')netSend({
          t:'csel_back', cur:P_CUR, done:P_DONE
        })
      }
    }
  }
}
// 接続中のゲームパッド一覧を安全に取得する
function getGPs() {
  try {
    const fn=navigator.getGamepads||navigator.webkitGetGamepads, gs=fn?fn.call(navigator):null;
    if(!gs)return[];
    const r=[];
    for(let i=0; i<gs.length; i++) {
      const g=gs[i];
      if(g&&g.connected!==false)r.push(g)
    }
    return r
  } catch(e) {
    return[]
  }
}
// すでに割り当て済みの入力デバイス一覧を返す
function usedDevs(ex) {
  const s=new Set();
  P_CFG.forEach((c, i)=> {
    if(i!=ex&&c.t==1&&c.d)s.add(c.d)
  });
  return s
}
// 割り当て可能な入力デバイス一覧を返す
function availDevs(ex) {
  const u=usedDevs(ex), l=[];
  if(!u.has('kb'))l.push({
    v:'kb', lb:'キーボード'
  });
  getGPs().forEach(g=> {
    const v='gp:'+g.index; if(!u.has(v))l.push({
      v, lb:`パッド${g.index+1}`
    })
  });
  l.push({
    v:'online', lb:'オンライン'
  });
  return l
}
// プレイヤー参加設定画面のUIを更新する
function renderPS() {
  P_CFG.forEach((c, i)=> {
    const av=availDevs(i); if(c.t==1&&(!c.d||!av.some(a=>a.v==c.d))) {
      c.d=av.length?av[0].v:''; if(!c.d)c.t=2
    }
  })
}
// プレイヤー設定を確定して次の画面へ進む
function confirmPlayers() {
  const act=P_CFG.filter(c=>c.t>0);
  if(act.length<2||(hasOnline()&&!hasLocal()))return;
  PCOUNT=act.length;
  if(hasOnline()) {
    openNetWait();
    return
  }
  if(!TEST_MODE&&!act.some(c=>c.t==1)) {
    P_CUR={
    };
    P_DONE={
    };
    openStageSelect()
  } else openCharSelect()
}
addEventListener('gamepadconnected', ()=> {
  if(ST==2)renderPS()
});
addEventListener('gamepaddisconnected', ()=> {
  if(ST==2)renderPS()
});
const hasOnline=()=>P_CFG.some(c=>c.t==1&&c.d=='online'), hasLocal=()=>P_CFG.some(c=>c.t==1&&(c.d=='kb'||(c.d&&c.d.startsWith('gp:'))));
// オンライン用のプレイヤー名をlocalStorage等から取得する
function _getPName() {
  try {
    return localStorage.getItem('thb_pname')||''
  } catch(e) {
    return''
  }
}
// オンライン用のプレイヤー名を保存する
function _setPName(v) {
  try {
    localStorage.setItem('thb_pname', v)
  } catch(e) {
  }
}
let JOIN_SEL=1, JOIN_NAME='', JOIN_ROOM='', JOIN_BUSY=0;
// オンライン参加処理中の操作ロック状態を切り替える
function _setJoinBusy(on) {
  JOIN_BUSY=on?1:0
}
// オンライン参加画面のDOM入力欄の表示・位置を同期する
function _syncJoinDom() {
  _syncJoinIme()
}
const _toHalf=s=>(s||'').replace(/[！-～]/g, c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)), _sanitizeJoin=s=>_toHalf(s).replace(/\D/g, '').slice(0, 6), _sanitizeName=s=>_toHalf(s).replace(/[^ -~]/g, '').slice(0, 12);
async function pasteJoinRoom() {
  try {
    if(navigator.clipboard&&navigator.clipboard.readText) {
      const t=(await navigator.clipboard.readText()||'').replace(/\s+/g, '').trim();
      if(t) {
        JOIN_ROOM=t;
        if(typeof _syncJoinIme=='function')_syncJoinIme();
        if(typeof sfxOk=='function')sfxOk();
        return
      }
    }
  } catch(e) {
  }
  if(typeof _focusJoinIme=='function')_focusJoinIme(1);
  if(typeof sfxBack=='function')sfxBack()
}
// プレイヤー名入力欄にフォーカスしてIME入力を有効化する
function _focusJoinIme(slot) {
  JOIN_SEL=slot;
  const old=$('njime');
  if(old)old.remove()
}
// IME入力欄の内容をゲーム内部状態へ同期する
function _syncJoinIme() {
}
// オンライン参加画面のキー入力を処理する
function handleJoinKey(e) {
  if(e.ctrlKey||e.metaKey||e.altKey)return false;
  const k=e.key;
  if(k=='Escape') {
    e.preventDefault();
    sfxBack();
    openModeSelect();
    return true
  }
  if(k=='ArrowUp') {
    e.preventDefault();
    JOIN_SEL=(JOIN_SEL+4)%5;
    sfxCur();
    return true
  }
  if(k=='ArrowDown'||k=='Tab') {
    e.preventDefault();
    JOIN_SEL=(JOIN_SEL+1)%5;
    sfxCur();
    return true
  }
  if(k=='ArrowLeft'&&JOIN_SEL==2) {
    e.preventDefault();
    JOIN_SEL=1;
    sfxCur();
    return true
  }
  if(k=='ArrowRight'&&JOIN_SEL==1) {
    e.preventDefault();
    JOIN_SEL=2;
    sfxCur();
    return true
  }
  if(k=='Enter') {
    e.preventDefault();
    if(JOIN_SEL==0) {
      JOIN_SEL=1;
      sfxCur()
    } else if(JOIN_SEL==1||JOIN_SEL==3)doNetJoin();
    else if(JOIN_SEL==2) {
      if(typeof pasteJoinRoom=='function')pasteJoinRoom()
    } else {
      sfxBack();
      openModeSelect()
    }
    return true
  }
  if(JOIN_SEL==0||JOIN_SEL==1) {
    if(k=='Backspace'||k=='Delete') {
      e.preventDefault();
      if(JOIN_SEL==0) {
        JOIN_NAME=JOIN_NAME.slice(0, -1);
        _setPName(JOIN_NAME)
      } else JOIN_ROOM=JOIN_ROOM.slice(0, -1);
      return true
    }
    if(k.length==1) {
      const c=JOIN_SEL==0?_sanitizeName(k):_sanitizeJoin(k);
      if(c) {
        e.preventDefault();
        if(JOIN_SEL==0) {
          if(JOIN_NAME.length<12) {
            JOIN_NAME+=c;
            _setPName(JOIN_NAME)
          }
        } else if(JOIN_ROOM.length<6)JOIN_ROOM+=c
      }
      return true
    }
  }
  if(k=='z'||k==' ') {
    e.preventDefault();
    if(JOIN_SEL==2) {
      if(typeof pasteJoinRoom=='function')pasteJoinRoom()
    } else if(JOIN_SEL==3)doNetJoin();
    else if(JOIN_SEL==4) {
      sfxBack();
      openModeSelect()
    }
    return true
  }
  return false
}
addEventListener('paste', e=> {
  if(ST!=12||_msgTxt||JOIN_SEL>2)return; const t=(e.clipboardData||window.clipboardData)?.getData('text')||'', c=JOIN_SEL==0?_sanitizeName(t):_sanitizeJoin(t); if(!c)return; e.preventDefault(); if(JOIN_SEL==0) {
    JOIN_NAME=(JOIN_NAME+c).slice(0, 12); _setPName(JOIN_NAME)
  } else JOIN_ROOM=(JOIN_ROOM+c).slice(0, 6)
});
// オンライン参加（ルームID入力）画面を開く
function openNetJoin() {
  JOIN_SEL=1;
  JOIN_NAME=_sanitizeName(_getPName());
  JOIN_ROOM=_sanitizeJoin(_N().rm||'');
  JOIN_BUSY=0;
  for(const id of['njw', 'njime']) {
    const el=$(id);
    if(el)el.remove()
  }
  showScr(12)
}
// 入力されたルームIDでホストへ接続を開始する
function doNetJoin() {
  if(JOIN_BUSY)return;
  _setPName(JOIN_NAME.trim());
  const code=JOIN_ROOM.trim().toUpperCase();
  if(!code) {
    sfxBack();
    JOIN_SEL=1;
    return
  }
  sfxOk();
  _setJoinBusy(1);
  typeof netJoin=='function'&&netJoin(code, JOIN_NAME.trim(), ()=> {
    _setJoinBusy(0); if(ST==12)openNetWait()
  })
}
let WAIT_SEL=1;
// 待機画面のルームIDをクリップボードにコピーする
function copyWaitRoomId() {
  const rmId=_rmId();
  if(!rmId)return;
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(rmId).catch(()=> {
  });
  window._rmCopied=1;
  clearTimeout(window._rmCpT);
  window._rmCpT=setTimeout(()=>window._rmCopied=0, 1500);
  if(typeof sfxOk=='function')sfxOk()
}
// オンライン待機をキャンセルして接続を閉じる
function cancelNetWait() {
  sfxBack();
  const isGuest=_N().role=='guest';
  window._skipDcMsg=1;
  typeof netClose=='function'&&netClose();
  if(window._dcTimer) {
    clearTimeout(window._dcTimer);
    window._dcTimer=0
  }
  (!isGuest&&hasOnline())?openSelect():(isGuest?(typeof openNetJoin=='function'?openNetJoin():showScr(12)):openModeSelect())
}
// オンライン接続待機画面を開いてホスト／ゲスト待機を開始する
function openNetWait() {
  if(hasOnline()&&!_isNet())typeof netHost=='function'&&netHost();
  const hasCp=!!_rmId();
  WAIT_SEL=_N().role=='host'?(hasCp?1:0):0;
  showScr(13)
}
let _msgTxt='', _msgCb=null;
// 表示中のメッセージボックスを閉じる
function closeMsgBox() {
  _msgTxt='';
  _syncJoinIme();
  const cb=_msgCb;
  _msgCb=null;
  if(cb)cb()
}
// 指定テキストのモーダルメッセージボックスを表示する
function msgBox(txt, cb) {
  _msgTxt=txt||'';
  _syncJoinIme();
  _msgCb=cb||null
}

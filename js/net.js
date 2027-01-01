// ============================================================
// net.js: オンラインマルチプレイ（PeerJS / WebRTC P2P通信）
// ホスト／ゲスト接続、ルームID管理、BUILD_GUID 検証、状態同期・入力送信を行います。
// ============================================================

const BUILD_GUID='9338710d-252d-4298-a21a-c315505f96fe', NET={
  peer:null, conn:null, conns:{
  }, names:{
  }, cfg:null, name:'', role:'', id:'', rm:'', ok:0, ping:0, lastRx:0, log:[], pid:0, seq:0, on:0, _st:0, _it:0, _onOpen:null
}, _getStgId=()=>_rndStg&&_rndStg.id||CUR_STAGE&&CUR_STAGE.id||'', _goJoin=()=> {
  if(typeof ST!='undefined')ST=12;
  if(typeof _syncJoinDom=='function')_syncJoinDom();
  if(typeof playSelBgm=='function')playSelBgm()
}, _clearRes=()=> {
  window._resOpened=0;
  window._nr={
  };
  window._ng={
  };
  window._nrDone=0;
  window._ngDone=0;
  window._nrLast=0;
  window._ngLast=0;
  window._stgInfo=null
}, _cleanRid=v=>String(v).replace(/^THB/i, '').replace(/\D/g, '').slice(0, 6), _hostCheckEnd=()=> {
  if(ST!=7)return;
  const h=humIdxs();
  if(_resChamp&&window._ng&&h.every(i=>window._ng[i+1])) {
    window._ngDone=1;
    window._ng={
    };
    WINS={
    };
    window._resOpened=0;
    window._stgInfo=null;
    netSend({
      t:'csel', cfg:P_CFG, names:NET.names, GAME_MODE
    });
    if(typeof openCharSelect=='function')openCharSelect()
  } else if(!_resChamp&&window._nr&&h.every(i=>window._nr[i+1])) {
    window._nrDone=1;
    window._nr={
    };
    NET.on=1;
    netSend({
      t:'start', SEL_STAGE, GAME_MODE, stageId:_getStgId()
    });
    if(typeof dipTo=='function')dipTo(init);
    else if(typeof init=='function')init()
  }
};
// オンライン接続が必要なプレイヤースロットID一覧を返す
function netNeedSlots() {
  const a=[];
  if(typeof P_CFG!='undefined')P_CFG.forEach((c, i)=> {
    if(c.t==1&&c.d=='online')a.push(i+1)
  });
  return a
}
// 必要なオンラインスロットがすべて接続済みか判定する
function netReady() {
  const n=netNeedSlots();
  return n.length>0&&n.every(id=>NET.conns[id]&&NET.conns[id].open)
}
// 通信ログを内部バッファに記録する
function _nLog(m) {
  NET.log.push(m);
  if(NET.log.length>6)NET.log.shift();
  if(typeof console!='undefined')console.log('[NET]', m)
}
// 既存の PeerJS 接続と状態を安全に破棄・リセットする
function netClose() {
  for(const k in NET.conns)try {
    NET.conns[k].close()
  } catch(e) {
  }
  NET.conns={
  };
  NET.names={
  };
  NET.cfg=null;
  if(NET.conn) {
    try {
      NET.conn.close()
    } catch(e) {
    }
    NET.conn=null
  }
  if(NET.peer) {
    try {
      NET.peer.destroy()
    } catch(e) {
    }
    NET.peer=null
  }
  NET.role='';
  NET.id='';
  NET.rm='';
  NET.ok=0;
  NET.ping=0;
  NET.pid=0;
  NET.on=0;
  NET._onOpen=null;
  if(typeof _setJoinBusy=='function')_setJoinBusy(0)
}
// 接続中の相手（ホスト／ゲスト）へデータを送信する
function netSend(o, pid) {
  if(NET.role=='host') {
    if(pid&&NET.conns[pid]&&NET.conns[pid].open)try {
      NET.conns[pid].send(o)
    } catch(e) {
    } else for(const k in NET.conns) {
      const c=NET.conns[k];
      if(c&&c.open)try {
        c.send(o)
      } catch(e) {
      }
    }
  } else if(NET.conn&&NET.conn.open)try {
    NET.conn.send(o)
  } catch(e) {
  }
}
// 現在のゲーム状態のスナップショットオブジェクトを生成する
function netSnap() {
  return {
    t:'snap', seq:++NET.seq, ST, TM, REM, CD, WIN, OVT, SEL_STAGE, stageId:_getStgId(), GAME_MODE, M, PM, SN_FL, SN_LAST, CQ_FL, CQ_ST, CQ_FT, PF, PFO, TS, TSO, GT, FG, FGT, FGI, FSL, SK, LF, MR, SP, WK, WKT, WKD, WKM, BW, FB, RB, PT, PC, SDT, RBT, SD, SD2, SC, SCT, SCB, ORB, MS, RM, CN, SN, YM, AY, UD, SPB, FZ, TSK, TSKT, SKT, SKM, LFT, LFM, LFN, MRT, MRM, MRN, _ovW, PS:PS.map(p=>({
      id:p.id, ch:p.ch, lb:p.lb, x:p.x, y:p.y, sx:p.sx, sy:p.sy, rx:p.rx, ry:p.ry, d:p.d, mt:p.mt, md:p.md, mb:p.mb, fr:p.fr, spd:p.spd, kick:p.kick, pierce:p.pierce, remote:p.remote, mine:p.mine, al:p.al, mv:p.mv, hum:p.hum, sk:p.sk, skt:p.skt, sf:p.sf, fz:p.fz, ko:p.ko, inv:p.inv, invb:p.invb, rsp:p.rsp, kl:p.kl, fl:p.fl
    })), B:B.map(b=>({
      x:b.x, y:b.y, rx:b.rx, ry:b.ry, vx:b.vx, vy:b.vy, t:b.t, r:b.r, ow:b.ow, ch:b.ch, pr:b.pr, rm:b.rm, mn:b.mn, ar:b.ar, sf:b.sf, fk:b.fk
    })), WINT, KO_SEQ, WINS, EX:EX.map(e=>({
      x:e.x, y:e.y, t:e.t, mt:e.mt, nh:e.nh, c:e.c, ch:e.ch, ow:e.ow
    })), IT:IT.map(i=>({
      x:i.x, y:i.y, type:i.type, inv:i.inv
    }))
  }
}
// ホストから受信したスナップショットをローカル状態に反映する
function netApplySnap(s) {
  if(!s)return;
  const _prevST=ST;
  if(s.ST!=7&&!(typeof _fd!='undefined'&&_fd))ST=s.ST;
  TM=s.TM;
  REM=s.REM;
  CD=s.CD;
  WIN=s.WIN;
  OVT=s.OVT;
  if(s.stageId&&STAGES) {
    const _sg=STAGES.find(x=>x.id===s.stageId);
    if(_sg) {
      _rndStg=_sg;
      CUR_STAGE=_sg
    }
  } else if(s.SEL_STAGE!=null&&STAGES[s.SEL_STAGE])CUR_STAGE=STAGES[s.SEL_STAGE];
  GAME_MODE=s.GAME_MODE;
  if(s.M)M=s.M;
  if(s.PM)PM=s.PM;
  if(s.SN_FL)SN_FL=s.SN_FL;
  SN_LAST=s.SN_LAST||0;
  CQ_FL=s.CQ_FL;
  CQ_ST=s.CQ_ST;
  CQ_FT=s.CQ_FT;
  PF=s.PF;
  PFO=s.PFO;
  TS=s.TS;
  TSO=s.TSO;
  if(s.WINT!=null)WINT=s.WINT;
  if(s.KO_SEQ!=null)KO_SEQ=s.KO_SEQ;
  if(s.WINS&&typeof WINS!='undefined')WINS={
    ...s.WINS
  };
  const _prevFg=typeof FG!='undefined'?FG:0, _prevFgi=typeof FGI!='undefined'?FGI:-1;
  if(s.GT)GT=s.GT;
  if(s.FG!=null)FG=s.FG;
  if(s.FGT!=null)FGT=s.FGT;
  if(s.FGI!=null)FGI=s.FGI;
  if(FG==2&&FGI==1) {
    if(!(_prevFg==2&&_prevFgi==1)) {
      if(typeof stopSfxMs=='function')stopSfxMs();
      if(typeof stopSfxClock=='function')stopSfxClock()
    }
    if(typeof setSilM=='function')setSilM(0)
  } else if(_prevFg==2&&_prevFgi==1&&typeof setSilM=='function')setSilM(1);
  if(s.FSL)FSL=s.FSL;
  if(s.SK)SK=s.SK;
  if(s.LF)LF=s.LF;
  if(s.MR)MR=s.MR;
  if(s.SP)SP=s.SP;
  if(s.WK!=null)WK=s.WK;
  if(s.WKT!=null)WKT=s.WKT;
  if(s.WKD!=null)WKD=s.WKD;
  if(s.WKM!=null)WKM=s.WKM;
  if(s.BW)BW=s.BW;
  if(s.FB)FB=s.FB;
  if(s.RB)RB=s.RB;
  if(s.PT)PT=s.PT;
  if(s.PC)PC=s.PC;
  if(s.SDT!=null)SDT=s.SDT;
  if(s.RBT!=null)RBT=s.RBT;
  if(s.SD)SD=s.SD;
  if(s.SD2)SD2=s.SD2;
  if(s.SC)SC=s.SC;
  if(s.SCT!=null)SCT=s.SCT;
  if(s.SCB)SCB=s.SCB;
  if(s.ORB)ORB=s.ORB;
  if(s.MS!==undefined)MS=s.MS;
  if(s.RM!==undefined)RM=s.RM;
  if(s.CN!==undefined)CN=s.CN;
  if(s.SN!==undefined)SN=s.SN;
  if(s.YM!==undefined)YM=s.YM;
  if(s.AY!==undefined)AY=s.AY;
  if(s.UD!==undefined)UD=s.UD;
  if(s.SPB)SPB=s.SPB;
  if(s.FZ)FZ=s.FZ;
  if(s.TSK)TSK=s.TSK;
  if(s.TSKT!=null)TSKT=s.TSKT;
  if(s.SKT!=null)SKT=s.SKT;
  if(s.SKM!=null)SKM=s.SKM;
  if(s.LFT!=null)LFT=s.LFT;
  if(s.LFM!=null)LFM=s.LFM;
  if(s.LFN!=null)LFN=s.LFN;
  if(s.MRT!=null)MRT=s.MRT;
  if(s.MRM!=null)MRM=s.MRM;
  if(s.MRN!=null)MRN=s.MRN;
  if(s._ovW!==undefined)_ovW=s._ovW;
  if(s.PS)PS=s.PS;
  if(s.B)B=s.B;
  if(s.EX)EX=s.EX;
  if(s.IT)IT=s.IT;
  if(_prevST!=ST) {
    if((ST==2||ST==3||ST==4||ST==11||ST==12||ST==13||ST==14)&&typeof playSelBgm=='function')playSelBgm();
    else if(ST==1&&CD<=0&&CUR_STAGE&&typeof playStageBgm=='function')playStageBgm(CUR_STAGE.id);
    else if(ST==7&&typeof playResBgm=='function')playResBgm()
  }
  if(s.ST==7&&typeof openResult=='function'&&!window._resOpened) {
    window._resOpened=1;
    openResult()
  } else if(s.ST!=7)window._resOpened=0
}
// オンライン対戦時の毎フレーム同期（入力送信・状態配信）を行う
function netTick(dt) {
  if(!NET.ok||!NET.on)return;
  if(NET.role=='host'&&(ST==1||ST==6)) {
    NET._st-=dt;
    if(NET._st<=0) {
      NET._st=1/60;
      netSend(netSnap())
    }
  } else if(NET.role=='guest'&&ST==1) {
    NET._it-=dt;
    if(NET._it<=0) {
      NET._it=1/30;
      const p=PS.find(q=>q.id==NET.pid)||PS[1];
      if(p) {
        const s=getLocalIO(p);
        netSend({
          t:'inp', id:NET.pid||2, io:typeof IC!='undefined'?IC.toCommand(s):{
            u:!!s.ArrowUp, d:!!s.ArrowDown, l:!!s.ArrowLeft, r:!!s.ArrowRight, b:!!s.z, sp:!!s.x
          }
        })
      }
    }
  }
}
// ホストとして対戦開始を全ゲストへ通知して開始する
function netStart() {
  if(NET.role!='host')return;
  const openIds=Object.keys(NET.conns).map(Number).filter(id=>NET.conns[id]&&NET.conns[id].open), need=netNeedSlots();
  for(const id of need)if(!openIds.includes(id)&&P_CFG[id-1])P_CFG[id-1]={
    t:2, d:'nor'
  };
  if(!openIds.length) {
    netClose();
    if(typeof openCharSelect=='function')openCharSelect();
    _nLog('csel-offline');
    return
  }
  NET.pid=1;
  for(const id of openIds)netSend({
    t:'csel', pid:id, cfg:P_CFG, names:NET.names, GAME_MODE
  }, id);
  if(typeof openCharSelect=='function')openCharSelect();
  _nLog('csel:'+openIds.length)
}
// PeerJS DataConnection に受信・切断・エラーハンドラを登録する
function _bindConn(c, slotPid) {
  const pid=slotPid||2;
  if(NET.role=='host')NET.conns[pid]=c;
  else NET.conn=c;
  c.on('open', ()=> {
    NET.ok=1; _nLog('open:P'+pid+' '+c.peer); if(NET.role=='host')netSend({
      t:'welcome', pid, cfg:P_CFG, names:NET.names
    }, pid); else {
      netSend({
        t:'hello', name:NET.name||'', guid:BUILD_GUID
      }); if(NET._onOpen) {
        const cb=NET._onOpen; NET._onOpen=null; cb()
      }
    }
    netSend({
      t:'ping', ts:Date.now()
    }, pid)
  });
  c.on('data', d=> {
    NET.lastRx=Date.now(); if(!d||!d.t)return; if(d.t=='ping')netSend({
      t:'pong', ts:d.ts
    }, pid); else if(d.t=='pong')NET.ping=Date.now()-d.ts; else if(d.t=='welcome'&&NET.role=='guest') {
      NET.pid=d.pid||2; if(d.cfg)NET.cfg=d.cfg; if(d.names)NET.names=d.names; _nLog('assigned:P'+NET.pid)
    } else if(d.t=='hello'&&NET.role=='host') {
      if(d.guid!==BUILD_GUID) {
        const _rc=NET.conns[pid]; if(_rc&&_rc.open)try {
          _rc.send({
            t:'reject', r:'guid'
          })
        } catch(e) {
        }
        delete NET.conns[pid]; delete NET.names[pid]; if(_rc)setTimeout(()=> {
          try {
            _rc.close()
          } catch(e) {
          }
        }, 500); _nLog('reject-guid:P'+pid); return
      }
      NET.names[pid]=(d.name||'').trim(); netSend({
        t:'names', names:NET.names, cfg:P_CFG
      })
    } else if(d.t=='reject'&&NET.role=='guest') {
      window._skipDcMsg=1; if(window._dcTimer) {
        clearTimeout(window._dcTimer); window._dcTimer=0
      }
      if(window._rejTimer) {
        clearTimeout(window._rejTimer); window._rejTimer=0
      }
      const _msg=d.r=='guid'?'接続先のビルドIDが異なります。':'接続が拒否されました。'; netClose(); if(typeof sfxBack=='function')sfxBack(); let _shown=0; const _showRej=()=> {
        if(_shown)return; _shown=1; window._dcPause=0; if(window._rejTimer) {
          clearTimeout(window._rejTimer); window._rejTimer=0
        }
        if(typeof msgBox=='function')msgBox(_msg)
      }; if(typeof forceDipTo=='function') {
        window._dcPause=1; forceDipTo(_goJoin, _showRej); window._rejTimer=setTimeout(()=> {
          _goJoin(); _showRej()
        }, 1e3)
      } else {
        _goJoin(); _showRej()
      }
    } else if(d.t=='names'&&NET.role=='guest') {
      if(d.names)NET.names=d.names; if(d.cfg) {
        NET.cfg=d.cfg; if(typeof P_CFG!='undefined')P_CFG=d.cfg
      }
    } else if(d.t=='inp'&&NET.role=='host'&&d.id) {
      if(typeof IC!='undefined')IC.setRemote(d.id, d.io); else PINP[d.id]=d.io
    } else if(d.t=='cs') {
      const i=(d.pid||1)-1; if(d.cur!=null)P_CUR[i]=d.cur; if(d.done!=null)P_DONE[i]=d.done&&isCharTaken(P_CUR[i], i)?0:d.done; if(NET.role=='host') {
        for(const k in NET.conns)if(Number(k)!=pid)netSend({
          t:'cs', pid:d.pid, cur:P_CUR[i], done:P_DONE[i]
        }, Number(k)); if(ST==3&&humIdxs().every(j=>P_DONE[j])&&typeof openStageSelect=='function')openStageSelect()
      } else if(NET.role=='guest'&&ST==3&&humIdxs().every(j=>P_DONE[j]))showScr(14)
    } else if(d.t=='stg_sel'&&NET.role=='guest') {
      SEL_STAGE=d.idx??SEL_STAGE; window._stgInfo={
        idx:d.idx, id:d.id, nm:d.nm, sub:d.sub
      }
    } else if(d.t=='csel_back'&&NET.role=='guest') {
      window._stgInfo=null; if(d.cur)P_CUR=Object.assign({
      }, d.cur); if(d.done)P_DONE=Object.assign({
      }, d.done); else if(typeof P_DONE!='undefined')P_DONE={
      }; SEL_CHAR=P_CUR[(NET.pid||2)-1]||1; if(typeof showScr=='function')showScr(3)
    } else if(d.t=='csel'&&NET.role=='guest') {
      NET.pid=d.pid||NET.pid||2; NET.on=0; _clearRes(); if(typeof WINS!='undefined')WINS={
      }; if(d.cfg)P_CFG=Array.isArray(d.cfg)?d.cfg.map(c=>({
        ...c
      })):d.cfg; if(d.names)NET.names=d.names; GAME_MODE=d.GAME_MODE??GAME_MODE; if(typeof openCharSelect=='function') {
        openCharSelect(); if(ST!=3&&!(typeof _fd!='undefined'&&_fd))showScr(3)
      } else if(typeof showScr=='function')showScr(3); _nLog('guest-csel:P'+NET.pid)
    } else if(d.t=='ng'||d.t=='nr') {
      const k=d.t=='ng'?'_ng':'_nr', m=window[k]=window[k]|| {
      }, ps=Array.isArray(d.pids)?d.pids:d.pid?[d.pid]:[]; for(const x of ps)m[x]=1; if(NET.role=='host') {
        for(const c in NET.conns)if(Number(c)!=pid)netSend({
          t:d.t, pid:d.pid, pids:ps
        }, Number(c)); _hostCheckEnd()
      }
    } else if(d.t=='start'&&NET.role=='guest') {
      window._nrDone=1; window._nr={
      }; window._gCd=-1; NET.on=1; NET.pid=d.pid||NET.pid||2; SEL_STAGE=d.SEL_STAGE??SEL_STAGE; GAME_MODE=d.GAME_MODE??GAME_MODE; if(d.stageId&&typeof STAGES!='undefined') {
        const _sg=STAGES.find(s=>s.id===d.stageId); if(_sg) {
          _rndStg=_sg; CUR_STAGE=_sg
        }
      }
      if(typeof dipTo=='function')dipTo(init); else if(typeof init=='function')init(); _nLog('guest-start:P'+NET.pid)
    } else if(d.t=='snap'&&NET.role=='guest')netApplySnap(d); else if(d.t=='sfx'&&NET.role=='guest') {
      const _f=window[d.fn]; if(typeof _f=='function')_f(d.arg)
    } else if(d.t=='msg')_nLog('rx:'+d.v)
  });
  c.on('close', ()=> {
    if(NET.role=='host') {
      delete NET.conns[pid]; delete NET.names[pid]; if(ST==7&&P_CFG[pid-1]) {
        P_CFG[pid-1]={
          t:2, d:'nor'
        }; if(window._nr)delete window._nr[pid]; if(window._ng)delete window._ng[pid]
      }
      netSend({
        t:'names', names:NET.names, cfg:P_CFG
      }); NET.ok=Object.keys(NET.conns).length?1:0; if(NET.on) {
        const q=PS.find(p=>p.id==pid); if(q) {
          q.hum=0; if(typeof IC!='undefined')IC.deleteRemote(pid); delete PINP[pid]; _nLog('cpu-takeover:P'+pid)
        }
      }
      _hostCheckEnd()
    } else {
      const _sk=window._skipDcMsg; window._skipDcMsg=0; const needDc=!_sk; if(!needDc&&window._dcTimer) {
        clearTimeout(window._dcTimer); window._dcTimer=0
      }
      netClose(); _clearRes(); if(needDc) {
        window._dcPause=1; if(typeof sfxBack=='function')sfxBack(); const _showDcMsg=()=> {
          window._dcPause=0; if(typeof msgBox=='function')msgBox('ホストとの通信が切断されました。')
        }; if(window._dcTimer) {
          clearTimeout(window._dcTimer); window._dcTimer=0
        }
        if(typeof forceDipTo=='function')forceDipTo(_goJoin, _showDcMsg); else if(typeof dipTo=='function') {
          let _done=0, _t0=Date.now(); dipTo(()=> {
            _goJoin(); _done=1
          }); const _chk=()=> {
            if(_done&&(typeof _fd=='undefined'||!_fd)||Date.now()-_t0>1800) {
              _goJoin(); window._dcTimer=0; _showDcMsg(); return
            }
            window._dcTimer=setTimeout(_chk, 40)
          }; window._dcTimer=setTimeout(_chk, 40)
        } else {
          _goJoin(); _showDcMsg()
        }
      }
    }
    _nLog('close:P'+pid)
  });
  c.on('error', e=>_nLog('err:'+(e&&e.message||e)))
}
// ホストとしてPeerを作成しルームIDを発行して待機する
function netHost(code) {
  if(typeof Peer=='undefined') {
    _nLog('PeerJS not loaded');
    if(typeof msgBox=='function')msgBox('通信ライブラリの読み込みに失敗しました。\n接続環境を確認してください。');
    return
  }
  netClose();
  NET.role='host';
  NET.pid=1;
  const rid=_cleanRid(code||(Math.random()*9e5+1e5|0));
  NET.rm=rid;
  NET.peer=new Peer('THB'+rid);
  NET.peer.on('open', id=> {
    NET.id=id; _nLog('host:'+id)
  });
  NET.peer.on('connection', c=> {
    const slot=netNeedSlots().find(i=>!NET.conns[i])||0; if(!slot) {
      try {
        c.close()
      } catch(e) {
      }
      return
    }
    _bindConn(c, slot)
  });
  NET.peer.on('error', e=>_nLog('peerErr:'+(e&&e.type||e)))
}
// 指定ルームIDのホストへゲストとして接続する
function netJoin(code, nm, cb) {
  if(typeof Peer=='undefined') {
    _nLog('PeerJS not loaded');
    return
  }
  if(!code)return;
  netClose();
  if(typeof _setJoinBusy=='function')_setJoinBusy(1);
  NET.role='guest';
  NET.pid=2;
  NET.name=(nm||'').trim();
  NET._onOpen=cb||null;
  const rid=_cleanRid(code);
  if(!rid) {
    if(typeof _setJoinBusy=='function')_setJoinBusy(0);
    return
  }
  NET.rm=rid;
  NET.peer=new Peer();
  NET.peer.on('open', id=> {
    NET.id=id; _nLog('guest:'+id); _bindConn(NET.peer.connect('THB'+rid), 2)
  });
  NET.peer.on('error', e=> {
    const ty=e&&e.type||e; _nLog('peerErr:'+ty); if(ty=='peer-unavailable'&&NET.role=='guest') {
      netClose(); if(typeof sfxBack=='function')sfxBack(); if(ST!=12) {
        ST=12; if(typeof _syncJoinDom=='function')_syncJoinDom()
      }
      if(typeof msgBox=='function')msgBox('ルームが見つかりませんでした。')
    }
  })
}
// 接続遅延（Ping）計測パケットを送信する
function netPing() {
  if(NET.ok)netSend({
    t:'ping', ts:Date.now()
  })
}
// キャラ選択画面の選択状態を相手へ同期送信する
function netSendCs(pid, cur, done) {
  if(NET.role=='host'||NET.role=='guest')netSend({
    t:'cs', pid, cur, done
  })
}

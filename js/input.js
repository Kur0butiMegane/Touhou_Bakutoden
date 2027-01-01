// ============================================================
// input.js: キーボード・ゲームパッド・タッチ入力管理
// プレイヤーごとの独立入力クラス、フォーカス復帰時の入力ガードを扱います。
// ============================================================

const _INPUT_KEYS=['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'z', 'x'], _ZERO_CMD=()=>({
  u:false, d:false, l:false, r:false, b:false, sp:false
}), _isAnyMode=()=>TEST_MODE||(NET.on&&NET.role=='guest');
class PlayerController {
  constructor(id, dev) {
    this.id=id;
    this.dev=dev||'';
    this.state={
      ArrowUp:0, ArrowDown:0, ArrowLeft:0, ArrowRight:0, z:0, x:0
    };
    this.remote=_ZERO_CMD();
    this.cmd=_ZERO_CMD()
  }
  setDev(d) {
    this.dev=d||''
  }
  clear() {
    for(const k in this.state)this.state[k]=0;
    this.cmd=_ZERO_CMD()
  }
  setRemote(io) {
    if(!io)return;
    this.remote={
      u:!!io.u, d:!!io.d, l:!!io.l, r:!!io.r, b:!!io.b, sp:!!io.sp
    }
  }
  clearRemote() {
    this.remote=_ZERO_CMD()
  }
  updateFrom(kb, gpMap, anyMode) {
    if(anyMode) {
      const gps=Object.values(gpMap);
      for(const k of _INPUT_KEYS)this.state[k]=kb[k]||gps.some(g=>g&&g[k])?1:0
    } else if(this.dev&&this.dev.startsWith('gp:')) {
      const gi=+this.dev.slice(3);
      let src=gpMap[gi];
      if(!src) {
        const ghs=PS.filter(q=>q.hum&&q.dev&&q.dev.startsWith('gp:'));
        if(ghs.length==1) {
          const gks=Object.keys(gpMap);
          if(gks.length)src=gpMap[gks[0]]
        }
      }
      for(const k of _INPUT_KEYS)this.state[k]=src&&src[k]?1:0
    } else if(this.dev=='online') {
      for(const k of _INPUT_KEYS)this.state[k]=0
    } else {
      for(const k of _INPUT_KEYS)this.state[k]=kb[k]?1:0
    }
    this.cmd=(NET.on&&NET.role=='host'&&this.dev=='online')?{
      ...this.remote
    }
    :{
      u:!!this.state.ArrowUp, d:!!this.state.ArrowDown, l:!!this.state.ArrowLeft, r:!!this.state.ArrowRight, b:!!this.state.z, sp:!!this.state.x
    };
    return this.cmd
  }
  clearSpell(kb, gpMap, anyMode) {
    if(anyMode) {
      kb.x=0;
      for(const i in gpMap)if(gpMap[i])gpMap[i].x=0
    } else if(this.dev&&this.dev.startsWith('gp:')) {
      const gi=+this.dev.slice(3);
      if(gpMap[gi])gpMap[gi].x=0
    } else if(this.dev!='online')kb.x=0;
    this.state.x=0;
    this.cmd.sp=false
  }
}
class InputController {
  constructor() {
    this.kb=typeof K!='undefined'?K:{
    };
    this.gp={
    };
    this.gpPrev={
    };
    this.players={
    };
    this.sig=''
  }
  getPlayer(id, dev) {
    let pc=this.players[id];
    if(!pc)this.players[id]=pc=new PlayerController(id, dev);
    else if(dev!==undefined)pc.setDev(dev);
    return pc
  }
  mapKey(e) {
    const c=e.code, k=e.key;
    return c=='KeyZ'||c=='Space'||k==' '||k=='z'||k=='Z'||k=='ｚ'||k=='Ｚ'?'z':c=='KeyX'||k=='x'||k=='X'||k=='ｘ'||k=='Ｘ'?'x':k.length==1?k.toLowerCase():k
  }
  clear(clearPrev) {
    for(const k in this.kb)this.kb[k]=0;
    this.clearGp();
    if(clearPrev)for(const i in this.gpPrev)this.gpPrev[i]={
    };
    for(const id in this.players)this.players[id].clear()
  }
  clearGp() {
    for(const i in this.gp)this.gp[i]={
    }
  }
  readPad(g) {
    const bs=g.buttons||[], ax=g.axes||[], bp=i=>!!(bs[i]&&bs[i].pressed);
    return {
      ArrowUp:bp(12)||(ax[1]||0)<-.35, ArrowDown:bp(13)||(ax[1]||0)>.35, ArrowLeft:bp(14)||(ax[0]||0)<-.35, ArrowRight:bp(15)||(ax[0]||0)>.35, z:bp(0), x:bp(1)
    }
  }
  emitMenu(k, dev) {
    if(ST==5||ST==7||ST==8) {
      this.kb[k]=1;
      if(k=='z'||k=='x'||k=='Enter'||k=='Escape'||(ST==7&&(k=='ArrowLeft'||k=='ArrowRight')))handleMenuKey(k)
    } else if(ST!=1)handleMenuKey(k, dev)
  }
  onKeyDown(e) {
    if(ST==12&&!_msgTxt&&typeof handleJoinKey=='function'&&handleJoinKey(e))return;
    const k=this.mapKey(e);
    if(k.startsWith('Arrow')||k=='z'||k=='x'||k=='Enter'||k=='Escape')e.preventDefault();
    if(ST!=1) {
      this.emitMenu(k, 'kb');
      return
    }
    this.kb[k]=1
  }
  onKeyUp(e) {
    this.kb[this.mapKey(e)]=0
  }
  setRemote(id, io) {
    if(id&&io)this.getPlayer(id, 'online').setRemote(io)
  }
  deleteRemote(id) {
    if(this.players[id])this.players[id].clearRemote()
  }
  pollGamepads() {
    if(document.hidden||!document.hasFocus()) {
      this.clearGp();
      return
    }
    const cs=typeof getGPs=='function'?getGPs():[], sig=cs.map(x=>x.index+':'+x.id).join('|');
    if(sig!==this.sig) {
      this.sig=sig;
      if(ST==2&&typeof renderPS=='function')renderPS()
    }
    for(const g of cs) {
      const idx=g.index, pv=this.gpPrev[idx]||(this.gpPrev[idx]={
      }), st=this.gp[idx]||(this.gp[idx]={
      }), m=this.readPad(g);
      for(const k of _INPUT_KEYS) {
        const cur=!!m[k], prv=!!pv[k];
        st[k]=cur?1:0;
        if(ST!=1) {
          if(cur&&!prv)this.emitMenu(k, 'gp:'+idx);
          else if(!cur&&prv&&(ST==5||ST==7||ST==8))this.kb[k]=0
        }
        pv[k]=cur
      }
    }
  }
  readLocal(p) {
    const pc=this.getPlayer(p?p.id:0, p?p.dev:'');
    pc.updateFrom(this.kb, this.gp, _isAnyMode());
    return pc.state
  }
  toCommand(s) {
    return {
      u:!!s.ArrowUp, d:!!s.ArrowDown, l:!!s.ArrowLeft, r:!!s.ArrowRight, b:!!s.z, sp:!!s.x
    }
  }
  syncAll() {
    const any=_isAnyMode();
    for(const p of PS)if(p.hum)PINP[p.id]=this.getPlayer(p.id, p.dev).updateFrom(this.kb, this.gp, any)
  }
  clearSpell(p) {
    this.getPlayer(p.id, p.dev).clearSpell(this.kb, this.gp, _isAnyMode());
    if(PINP[p.id])PINP[p.id].sp=false
  }
}
const IC=new InputController(), GP_P=IC.gpPrev, GP_K=IC.gp, _menuK=k=>IC.emitMenu(k), mapK=e=>IC.mapKey(e), _clrGP=()=>IC.clearGp(), pollGP=()=>IC.pollGamepads(), getLocalIO=p=>IC.readLocal(p), syncPINP=()=>IC.syncAll(), clrPINPx=p=>IC.clearSpell(p);
addEventListener('keydown', e=>IC.onKeyDown(e));
addEventListener('keyup', e=>IC.onKeyUp(e));
addEventListener('blur', ()=>IC.clear(0));
document.addEventListener('visibilitychange', ()=> {
  if(document.hidden)IC.clearGp()
});
const dp=$('d');
if(dp) {
  const dz=.26, hy=1.25;
  let ac=null, ct=null;
  const cl=()=> {
    if(ac) {
      IC.kb[ac.dataset.k]=0;
      ac.classList.remove('a');
      ac=null
    }
  }, st=(x, y)=> {
    const r=dp.getBoundingClientRect(), dx=(x-(r.left+r.width/2))/(r.width/2), dy=(y-(r.top+r.height/2))/(r.height/2);
    if(hypot(dx, dy)<dz) {
      cl();
      return
    }
    const ax=abs(dx), ay=abs(dy), pi=ac?ac.id:'', id=(pi=='l'||pi=='r')?(ay>ax*hy?(dy<0?'u':'dn'):(dx<0?'l':'r')):(pi=='u'||pi=='dn')?(ax>ay*hy?(dx<0?'l':'r'):(dy<0?'u':'dn')):(ax>ay?(dx<0?'l':'r'):(dy<0?'u':'dn')), b=$(id);
    if(b!==ac) {
      cl();
      ac=b;
      b.classList.add('a');
      const k=b.dataset.k;
      if(ST!=1)IC.emitMenu(k, 'kb');
      else IC.kb[k]=1
    }
  };
  dp.onpointerdown=e=> {
    e.preventDefault();
    ct=e.pointerId;
    dp.setPointerCapture(ct);
    st(e.clientX, e.clientY)
  };
  dp.onpointermove=e=> {
    if(e.pointerId===ct)st(e.clientX, e.clientY)
  };
  const en=e=> {
    if(e.pointerId===ct) {
      cl();
      ct=null
    }
  };
  dp.onpointerup=en;
  dp.onpointercancel=en
}
document.querySelectorAll('.bt').forEach(b=> {
  const k=b.dataset.k; b.onpointerdown=e=> {
    e.preventDefault(); b.classList.add('a'); if(ST!=1)IC.emitMenu(k, 'kb'); else IC.kb[k]=1
  }; const o=e=> {
    e.preventDefault(); b.classList.remove('a'); IC.kb[k]=0
  }; b.onpointerup=o; b.onpointercancel=o; b.onpointerleave=o
});
{
  const sw=$('ssw');
  if(sw) {
    let sx=0;
    sw.onpointerdown=e=> {
      sx=e.clientX
    };
    sw.onpointerup=e=> {
      const dx=e.clientX-sx;
      if(abs(dx)>32)setStage(dx<0?(SEL_STAGE>=STAGES.length?0:SEL_STAGE+1):(SEL_STAGE<=0?STAGES.length:SEL_STAGE-1), dx<0?1:-1)
    }
  }
}
if(!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform))) {
  if($('ba'))$('ba').textContent='Z';
  if($('bb'))$('bb').textContent='X'
}
C.onpointerdown=e=> {
  if(ST==1||ST==6||ST==99)return;
  const r=C.getBoundingClientRect(), x=(e.clientX-r.left)*480/r.width, y=(e.clientY-r.top)*392/r.height;
  for(const[hx, hy, hw, hh, fn]of _hit)if(x>=hx&&x<=hx+hw&&y>=hy&&y<=hy+hh) {
    if(ST==0) {
      _noCur=1;
      try {
        fn()
      } finally {
        _noCur=0
      }
      sfxOk()
    } else {
      if(ST==4&&!/setStage/.test(fn))sfxOk();
      fn()
    }
    break
  }
};
C.addEventListener('wheel', e=> {
  if(ST==8) {
    const mx=_crMax(); if(mx>0) {
      e.preventDefault(); _crScr=clamp(_crScr+e.deltaY, 0, mx)
    }
  } else if(ST==5) {
    const mx=max0(_ixItems().length*58+4-274); if(mx>0) {
      e.preventDefault(); IXL.scrollTop=clamp(IXL.scrollTop+e.deltaY, 0, mx)
    }
  }
},{
  passive:false
});

// ============================================================
// ai.js: CPU プレイヤー思考ルーチン
// 爆弾の爆風回避、ブロック破壊、アイテム取得、敵追跡、スペルカード発動判断を行います。
// ============================================================

// AIプロファイルをランダムに選択して返す
function pickProf(a, p) {
  return a[(p.ai!=null?p.ai:p.id-1)%a.length]
}
// 指定プレイヤーの最大爆弾設置数を返す
function getMaxB(p) {
  return p.sk=='minbomb'?1:clamp(p.mb, MB_MIN, MB_MAX)
}
// 指定プレイヤーの現在の火力を返す
function getFire(p) {
  return p.sk=='minfire'?1:clamp(p.fr, FR_MIN, FR_MAX)
}
// 安全な退避経路がある場合のみ爆弾を設置する
function trySafeBomb(p, x, y, r, sd, pr, md, bcd) {
  return hasEscape(x, y, r, sd, pr, md)&&placeBombAI(p, x, y, r, bcd)
}
// 2点間の距離の2乗を返す
function dist2(ax, ay, bx, by) {
  const dx=ax-bx, dy=ay-by;
  return dx*dx+dy*dy
}
// 爆風から逃れるための安全な移動方向を返す
function escDir(x, y, fn) {
  const d=bfsNext(x, y, fn, 0, 0, 1);
  return d!=-1?d:bfsNext(x, y, fn, 0, 0, 0)
}
// 幅優先探索で到達可能なセルと距離マップを返す
function bfsVis(x, y, d) {
  return y*W+x
}
const _DIRS=[0, 1, 2, 3], _P={
  sd:3, wt:[.02, .04], bcd:[.34, .48, .44, .58], tgKeep:.75, tgAlt:.12, itemPr:1, softPr:0, kickPr:1, escD:4
}, _CQ={
  ..._P, wt:[.02, .03], bcd:[.3, .42, .38, .5], tgAlt:.1, flagPr:1, paintPr:1
}, _SN={
  ..._P, wt:[.02, .03], tgAlt:.1
}, AI_PROFS=[{
  ..._P, n:'atk', bcd:[.32, .46, .42, .56], itemPr:0
},{
  ..._P, n:'tac', sd:4, wt:[.03, .05], bcd:[.36, .5, .46, .62], tgKeep:.8, tgAlt:.1, escD:5
},{
  ..._P, n:'col', tgKeep:.65, tgAlt:.15, itemPr:2, softPr:1
},{
  ..._P, n:'trap', sd:4, tgKeep:.85, tgAlt:.08, escD:5
},{
  ..._P, n:'chain', bcd:[.28, .42, .38, .52]
},{
  ..._P, n:'vult', sd:4, wt:[.03, .05], bcd:[.38, .52, .48, .64], tgKeep:.6, tgAlt:.2, itemPr:2, softPr:1, escD:5
},{
  ..._P, n:'kick', tgKeep:.8, tgAlt:.1, kickPr:2
},{
  ..._P, n:'gim', tgKeep:.7, tgAlt:.15, itemPr:2
},{
  ..._P, n:'spl', bcd:[.32, .46, .42, .56], itemPr:2
}], CQ_AI_PROFS=[{
  ..._CQ, n:'flag', bcd:[.3, .44, .4, .54], tgKeep:.7, tgAlt:.15, softPr:1, flagPr:2
},{
  ..._CQ, n:'paint', bcd:[.28, .4, .36, .48], tgKeep:.55, tgAlt:.2, softPr:2, paintPr:2
},{
  ..._CQ, n:'raider', wt:[.02, .04], bcd:[.3, .44, .38, .52], tgKeep:.8, kickPr:2
},{
  ..._CQ, n:'bombPaint', bcd:[.26, .38, .34, .46], tgKeep:.5, tgAlt:.2, softPr:2, paintPr:2
},{
  ..._CQ, n:'topHunt', bcd:[.28, .4, .36, .48], tgKeep:.85, tgAlt:.05, kickPr:2
},{
  ..._CQ, n:'ambush', sd:4, wt:[.02, .04], softPr:1, escD:5, flagPr:2
},{
  ..._CQ, n:'lateRush', bcd:[.26, .38, .36, .48], tgKeep:.65, tgAlt:.15, itemPr:2, softPr:1
},{
  ..._CQ, n:'spell', itemPr:2
}], SN_AI_PROFS=[{
  ..._SN, n:'snRush', bcd:[.28, .4, .36, .48], tgKeep:.8, snMode:1
},{
  ..._SN, n:'snHunt', bcd:[.26, .38, .34, .46], tgKeep:.9, tgAlt:.05, kickPr:2, snMode:2
},{
  ..._SN, n:'snEvade', sd:4, wt:[.02, .04], bcd:[.32, .46, .42, .56], tgKeep:.65, tgAlt:.15, escD:5, snMode:3
},{
  ..._SN, n:'snFarm', bcd:[.3, .42, .38, .5], tgKeep:.7, tgAlt:.12, itemPr:2, softPr:1, snMode:4
},{
  ..._SN, n:'snAmbush', sd:4, wt:[.02, .04], bcd:[.3, .44, .4, .52], escD:5, snMode:5
},{
  ..._SN, n:'snKick', bcd:[.3, .42, .38, .5], tgKeep:.8, tgAlt:.08, kickPr:2, snMode:2
},{
  ..._SN, n:'snSpell', bcd:[.28, .4, .38, .5], itemPr:2, snMode:1
}];
// 指定陣営の制圧済みマス数をカウントする
function cqCount() {
  const c={
  };
  for(let y=0; y<H; y++)for(let x=0; x<W; x++) {
    const v=PM[y][x];
    if(v)c[v]=(c[v]||0)+1
  }
  return c
}
// 指定方向の爆風到達マスを列挙する
function blastRay(x, y, r, pr, fn) {
  for(const[dx, dy]of D)for(let s=1; s<=r; s++) {
    const nx=x+dx*s, ny=y+dy*s;
    if(!inBounds(nx, ny)||M[ny][nx]==1)break;
    if(fn(nx, ny))return 1;
    if(M[ny][nx]==2&&!pr)break
  }
  return 0
}
// 制圧モード時に爆風で塗り替え可能なマス数を計算する
function cqBlastPaint(x, y, r, pr, id) {
  let n=inBounds(x, y)&&!M[y][x]&&PM[y][x]!=id?1:0;
  blastRay(x, y, r, pr, (nx, ny)=> {
    if(!M[ny][nx]&&PM[ny][nx]!=id)n++
  });
  return n
}
// プレイヤーのAI性格プロファイルを取得する
function aiProf(p) {
  if(isCq())return pickProf(CQ_AI_PROFS, p);
  if(isSn())return pickProf(SN_AI_PROFS, p);
  const pr=pickProf(AI_PROFS, p);
  return pr.n=='vult'&&PS.filter(o=>o.al).length<=2?AI_PROFS[0]:pr
}
// 指定座標が現在の爆風範囲内かどうか判定する
function inBlast(bx, by, tx, ty, r, pr) {
  return bx==tx&&by==ty?1:blastRay(bx, by, r, pr, (nx, ny)=>nx==tx&&ny==ty)
}
// 指定座標にドクロアイテムがあるか判定する
function isSkull(x, y) {
  return _skSet?_skSet.has(y*W+x):IT.some(it=>it.x==x&&it.y==y&&it.type=='skull')
}
// 指定座標が現在爆発中かどうか判定する
function isEx(x, y) {
  return _exSet?_exSet.has(y*W+x):EX.some(e=>!e.nh&&e.x==x&&e.y==y)
}
// 指定座標に爆風が到達するまでの残り時間を返す
function dangerTime(x, y, extra, raw) {
  if(!extra&&!raw&&_dMap)return _dMap[y*W+x];
  if(isEx(x, y))return 0;
  let mt=Infinity;
  for(const w of BW) {
    let wx=w.x, wy=w.y;
    for(let s=0; s<w.left; s++) {
      if(!inBounds(wx, wy)||M[wy][wx]==1)break;
      if(wx==x&&wy==y) {
        mt=min(mt, max0(w.t+s*.045));
        break
      }
      if(M[wy][wx]==2&&!w.pr)break;
      wx+=w.dx;
      wy+=w.dy
    }
  }
  for(const f of FB)if(f.x==x&&f.y==y)mt=min(mt, max0(f.t));
  for(const f of RB)if(f.x==x&&f.y==y)mt=min(mt, max0(f.t));
  const sd=REM<=32&&SD.length?SD:REM<=0&&SD2.length?SD2:null;
  if(sd)for(let i=0; i<min(4, sd.length); i++)if(sd[i][0]==x&&sd[i][1]==y)mt=min(mt, max(.15, SDT+(i+1)*.22));
  for(const b of B)if(!b.fk&&inBlast(b.x, b.y, x, y, b.r, b.pr))mt=min(mt, max0(b.t));
  if(extra&&inBlast(extra.x, extra.y, x, y, extra.r, extra.pr))mt=min(mt, extra.t??2.2);
  return mt
}
// 指定座標が爆弾や爆風の危険地帯か判定する
function isDanger(x, y, extra) {
  return dangerTime(x, y, extra)<Infinity
}
// 目的地へ最短で向かうための次の一歩（方向）をBFSで返す
function bfsNext(sx, sy, goalFn, allowBreak, avoidDanger, avoidSkull, apx=-1, apy=-1) {
  const q=[[sx, sy, -1]], vis=new Uint8Array(W*H);
  vis[sy*W+sx]=1;
  for(let qi=0; qi<q.length; ) {
    const[x, y, fd]=q[qi++];
    if(goalFn(x, y)&&!(x==sx&&y==sy))return fd;
    for(const d of shuffle(_DIRS)) {
      const[dx, dy]=D[d];
      let nx=x+dx, ny=y+dy;
      if(!inBounds(nx, ny)||M[ny][nx]==1)continue;
      if(!allowBreak&&!canMove(nx, ny))continue;
      if(allowBreak&&!M[ny][nx]&&B.some(b=>b.x==nx&&b.y==ny))continue;
      const gg=GT.find(g=>g.al&&g.x==nx&&g.y==ny);
      if(gg) {
        nx=gg.lx;
        ny=gg.ly;
        if(!inBounds(nx, ny)||M[ny][nx]==1)continue
      }
      const k=ny*W+nx;
      if(vis[k])continue;
      if(avoidDanger&&isDanger(nx, ny))continue;
      if(avoidSkull&&isSkull(nx, ny))continue;
      if(fd==-1&&nx==apx&&ny==apy)continue;
      vis[k]=1;
      q.push([nx, ny, fd==-1?d:fd])
    }
  }
  return -1
}
// 現在位置から安全な退避先が存在するか判定する
function hasEscape(bx, by, r, distLimit=3, pr=0, md=.16) {
  const dummy={
    x:bx, y:by, r, pr, t:2.2
  }, q=[[bx, by, 0]], vis=new Uint8Array(W*H);
  vis[by*W+bx]=1;
  for(let qi=0; qi<q.length; ) {
    const[x, y, d]=q[qi++];
    if(!isDanger(x, y, dummy))return 1;
    if(d>=distLimit)continue;
    for(const[dx, dy]of D) {
      const nx=x+dx, ny=y+dy, k=ny*W+nx;
      if(vis[k]||!canMove(nx, ny)||isEx(nx, ny))continue;
      if(dangerTime(nx, ny, dummy)<=(d+1)*md+.12)continue;
      vis[k]=1;
      q.push([nx, ny, d+1])
    }
  }
  return 0
}
// 指定セルから移動可能な隣接セル数を返す
function freeExits(x, y) {
  let c=0;
  for(const[dx, dy]of D) {
    const nx=x+dx, ny=y+dy;
    if(inBounds(nx, ny)&&canMove(nx, ny)&&!isDanger(nx, ny))c++
  }
  return c
}
// AIが次に向かうべき目標（敵・アイテム・ブロック等）を決定する
function pickTarget(p) {
  const pr=aiProf(p), es=PS.filter(o=>o.id!=p.id&&o.al);
  if(!es.length)return null;
  const cur=es.find(o=>o.id==p.tg);
  if(cur&&rnd()<pr.tgKeep)return cur;
  if(isSn()) {
    const fo=es.find(o=>(o.fl||0)>0);
    if(fo)return p.tg=fo.id, fo
  }
  const d2=o=>dist2(o.x, o.y, p.x, p.y);
  if(isCq()&&pr.n=='topHunt') {
    const c=cqCount();
    es.sort((a, b)=>((c[b.id]||0)-(c[a.id]||0))||(d2(a)-d2(b)))
  } else if(pr.n=='trap')es.sort((a, b)=>(freeExits(a.x, a.y)-freeExits(b.x, b.y))||(d2(a)-d2(b)));
  else es.sort((a, b)=>d2(a)-d2(b));
  const pick=es.length>1&&rnd()<pr.tgAlt?es[1+((rnd()*(es.length-1))|0)]:es[0];
  return p.tg=pick.id, pick
}
// 指定方向への移動が可能か判定して移動を実行する
function tryMove(p, d) {
  if(p.sk=='rev')d^=1;
  const[dx, dy]=D[d], nx=p.x+dx, ny=p.y+dy, kb=B.find(b=>b.x==nx&&b.y==ny&&!b.mn);
  if(kb) {
    if((p.kick||(PF>0&&p.id==PFO&&kb.ow!=PFO))&&!kb.vx&&!kb.vy) {
      kb.vx=dx;
      kb.vy=dy;
      kb.rx=kb.x;
      kb.ry=kb.y;
      p.d=d;
      p.kcd=.16;
      return 1
    }
    return 0
  }
  if(p.kcd<=0&&canMove(nx, ny)&&!isEx(nx, ny)) {
    p.md=getMoveDur(p);
    p.d=d;
    p.px=p.x;
    p.py=p.y;
    p.sx=p.x;
    p.sy=p.y;
    p.x=nx;
    p.y=ny;
    p.mt=p.md;
    p.mv=1;
    return 1
  }
  return 0
}
// プレイヤーの現在位置に爆弾を設置する
function placeBomb(p) {
  const bx=round(p.rx), by=round(p.ry), maxB=getMaxB(p), r=getFire(p);
  if(B.filter(b=>b.ow==p.id).length<maxB&&!B.some(b=>b.x==bx&&b.y==by)) {
    const sf=p.sf;
    p.sf=0;
    B.push({
      x:bx, y:by, rx:bx, ry:by, vx:0, vy:0, t:2.2, r:sf?FR_MAX:r, ow:p.id, ch:p.ch, pr:sf?1:p.pierce, rm:p.remote&&!B.some(o=>o.ow==p.id&&o.rm)?1:0, mn:p.mine&&!B.some(o=>o.ow==p.id&&o.mn)?1:0, ar:0, sf
    })
  }
}
// AI用に安全性・連鎖を考慮して爆弾を設置する
function placeBombAI(p, x, y, r, cd) {
  const sf=p.sf;
  p.sf=0;
  B.push({
    x, y, t:2.2, r:sf?FR_MAX:r, ow:p.id, ch:p.ch, pr:sf?1:p.pierce, sf
  });
  p.cd=cd;
  const d=escDir(x, y, (tx, ty)=>!isDanger(tx, ty));
  return d!=-1&&tryMove(p, d)
}
// 爆弾を蹴った場合の到達位置をシミュレーションする
function kickSim(b, dx, dy) {
  let cx=b.x, cy=b.y;
  while(1) {
    const nx=cx+dx, ny=cy+dy;
    if(!inBounds(nx, ny)||M[ny][nx]||B.some(o=>o!==b&&o.x==nx&&o.y==ny)||PS.some(o=>o.al&&dist2(o.rx, o.ry, nx, ny)<.36))break;
    cx=nx;
    cy=ny
  }
  return[cx, cy]
}
// 目の前の爆弾を蹴るべきか判断し実行する
function tryKick(p, tgt, escapeOnly) {
  if(!(p.kick||(PF>0&&p.id==PFO))||p.kcd>0)return 0;
  for(const d of shuffle(_DIRS)) {
    const[dx, dy]=D[d], nx=p.x+dx, ny=p.y+dy, b=B.find(o=>o.x==nx&&o.y==ny&&!o.mn&&!o.vx&&!o.vy);
    if(!b)continue;
    const[ex, ey]=kickSim(b, dx, dy);
    if(ex==b.x&&ey==b.y)continue;
    if(escapeOnly) {
      if(!inBlast(ex, ey, p.x, p.y, b.r))return tryMove(p, d)
    } else if(tgt&&inBlast(ex, ey, tgt.x, tgt.y, b.r)&&!inBlast(ex, ey, p.x, p.y, b.r))return tryMove(p, d)
  }
  return 0
}
// 爆弾設置で誘爆・敵ヒットが狙えるか判定する
function canChainHit(x, y, r, pr, tgt) {
  return tgt&&B.some(b=>!b.fk&&inBlast(x, y, b.x, b.y, r, pr)&&inBlast(b.x, b.y, tgt.x, tgt.y, b.r, b.pr))
}
let _dMap=null, _skSet=null, _exSet=null, _dMapTm=-1;
// マップ全体の危険度（爆発までの残り時間）テーブルを構築する
function _buildDMap() {
  if(_dMapTm===TM)return;
  _dMapTm=TM;
  if(!_dMap||_dMap.length!=W*H)_dMap=new Float64Array(W*H);
  _skSet=new Set();
  for(const it of IT)if(it.type=='skull')_skSet.add(it.y*W+it.x);
  _exSet=new Set();
  for(const e of EX)if(!e.nh)_exSet.add(e.y*W+e.x);
  for(let y=0; y<H; y++)for(let x=0; x<W; x++)_dMap[y*W+x]=dangerTime(x, y, null, 1)
}
// AIプレイヤーの1フレーム分の思考・行動を実行する
function aiStep(p, dt) {
  _buildDMap();
  if(p.cd>0)p.cd-=dt;
  const pf=aiProf(p), x=p.x, y=p.y, pr=p.sf?1:p.pierce, r=p.sf?FR_MAX:getFire(p), maxB=getMaxB(p), md=getMoveDur(p), dtHere=dangerTime(x, y);
  if(dtHere<Infinity) {
    p.wt=0;
    let d=escDir(x, y, (tx, ty)=>!isDanger(tx, ty));
    if(d==-1&&dtHere<=md*4.5)d=escDir(x, y, (tx, ty)=>dangerTime(tx, ty)>dtHere+.12);
    if(d!=-1&&tryMove(p, d))return;
    if(tryKick(p, null, 1))return
  }
  if(p.wt>0) {
    p.wt-=dt;
    p.mv=0;
    return
  }
  const sd=REM<=30, tgt=pickTarget(p), myB=B.filter(b=>b.ow==p.id).length, canBomb=p.cd<=0&&myB<maxB&&!B.some(b=>b.x==x&&b.y==y), bcd=sd?(maxB>1?pf.bcd[0]:pf.bcd[1]):(maxB>1?pf.bcd[2]:pf.bcd[3]), safeDist=sd?pf.sd:pf.escD, sb=()=>trySafeBomb(p, x, y, r, safeDist, pr, md, bcd), nearSoft=(tx, ty)=>D.some(([dx, dy])=>inBounds(tx+dx, ty+dy)&&M[ty+dy][tx+dx]==2), moveTo=(fn, ab=0)=> {
    let d=bfsNext(x, y, fn, ab, 1, 1, p.px, p.py);
    if(d==-1)d=bfsNext(x, y, fn, ab, 1, 1);
    if(d!=-1) {
      const[dx, dy]=D[d], nx=x+dx, ny=y+dy;
      if(ab&&inBounds(nx, ny)&&M[ny][nx]==2)return canBomb&&sb()?1:0;
      if(canMove(nx, ny)&&!isDanger(nx, ny)&&!isSkull(nx, ny))return tryMove(p, d)
    }
    return 0
  }, go=fn=>moveTo(fn, 0), breakTo=fn=>moveTo(fn, 1), goOrBreak=fn=>go(fn)||breakTo(fn), goXY=(tx0, ty0)=>go((tx, ty)=>tx==tx0&&ty==ty0), goOrBreakXY=(tx0, ty0)=>goOrBreak((tx, ty)=>tx==tx0&&ty==ty0), getSakura=()=>SK.length&&!p.sf&&go((tx, ty)=>SK.some(s=>s.x==tx&&s.y==ty)), getItem=()=>!sd&&IT.some(it=>it.type!='skull')&&go((tx, ty)=>IT.some(it=>it.x==tx&&it.y==ty&&it.type!='skull')), goPaint=()=>go((tx, ty)=>!M[ty][tx]&&PM[ty][tx]!=p.id), wait=()=> {
    p.mv=0;
    p.wt=pf.wt[0]+rnd()*(pf.wt[1]-pf.wt[0])
  }, hitTgt=(tx, ty)=>inBlast(tx, ty, tgt.x, tgt.y, r, pr)||(pf.n=='chain'&&canChainHit(tx, ty, r, pr, tgt));
  if(isSn()) {
    const myFl=(p.fl||0)>0, fl=SN_FL[0], fo=PS.find(o=>o.id!=p.id&&o.al&&(o.fl||0)>0);
    if(myFl) {
      if(fo==null&&tgt&&dist2(tgt.x, tgt.y, x, y)<=16&&go((tx, ty)=>hypot(tx-tgt.x, ty-tgt.y)>=max(3, hypot(x-tgt.x, y-tgt.y)+1)))return;
      if(pf.n=='snEvade'&&tgt&&canBomb&&dist2(tgt.x, tgt.y, x, y)<=9&&sb())return
    } else if(fl) {
      if((pf.n!='snFarm'||REM<=30)&&goOrBreakXY(fl.x, fl.y))return;
      const fd=dist2(fl.x, fl.y, x, y);
      if(pf.n=='snAmbush'&&canBomb&&fd>=1&&fd<=4&&sb())return
    } else if(fo) {
      if(pf.n=='snKick'&&tryKick(p, fo, 0))return;
      if(canBomb&&inBlast(x, y, fo.x, fo.y, r, pr)&&sb())return
    }
  }
  if(isCq()&&CQ_FL) {
    const fOw=PM[CQ_FL.y]?.[CQ_FL.x]||0, fd=dist2(CQ_FL.x, CQ_FL.y, x, y);
    if(fOw!=p.id&&(pf.flagPr==2||fd<=36)&&goOrBreakXY(CQ_FL.x, CQ_FL.y))return;
    if(fOw==p.id&&pf.flagPr==2&&fd>4&&go((tx, ty)=>dist2(CQ_FL.x, CQ_FL.y, tx, ty)<=4))return;
    if(pf.n=='ambush'&&canBomb&&fd>=1&&fd<=4&&sb())return
  }
  if(isCq()&&pf.n=='lateRush') {
    if(REM>30) {
      if(getItem())return
    } else if(CQ_FL&&(PM[CQ_FL.y]?.[CQ_FL.x]||0)!=p.id&&goXY(CQ_FL.x, CQ_FL.y))return
  }
  if(isCq()&&pf.n=='bombPaint'&&canBomb&&cqBlastPaint(x, y, r, pr, p.id)>=3&&sb())return;
  if(isCq()&&(pf.paintPr==2||(pf.n=='lateRush'&&REM<=30))&&goPaint())return;
  if(pf.n=='spl'&&IT.some(it=>it.type=='spell')&&go((tx, ty)=>IT.some(it=>it.x==tx&&it.y==ty&&it.type=='spell')))return;
  if(pf.kickPr==2&&tgt&&tryKick(p, tgt, 0))return;
  if(canBomb&&tgt&&hitTgt(x, y)&&sb())return;
  if(pf.kickPr&&tgt&&tryKick(p, tgt, 0))return;
  if(pf.n=='gim') {
    if(CUR_STAGE.id=='magic'&&canBomb&&tgt&&MR.some(m=>inBlast(x, y, m.x, m.y, r, pr)&&dist2(m.x, m.y, tgt.x, tgt.y)<=6.25)&&sb())return;
    if(getSakura())return
  }
  if(pf.n=='vult'&&!sd&&PS.filter(o=>o.al).length>2&&(getSakura()||getItem()))return;
  if(pf.itemPr&&(getSakura()||getItem()))return;
  if(canBomb&&pf.softPr&&!sd&&nearSoft(x, y)&&sb())return;
  if(!pf.itemPr&&getSakura())return;
  if(canBomb&&nearSoft(x, y)&&sb())return;
  if(!pf.itemPr&&getItem())return;
  if(tgt&&(go(hitTgt)||breakTo((tx, ty)=>tx==tgt.x&&ty==tgt.y)))return;
  if(isCq()&&goPaint())return;
  if(!canBomb&&nearSoft(x, y))return wait();
  if(go(nearSoft))return;
  wait()
}

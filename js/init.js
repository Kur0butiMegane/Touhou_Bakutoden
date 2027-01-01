// ============================================================
// init.js: ゲーム・ステージ・プレイヤー初期化処理
// マップ生成、アイテム配置、初期座標・状態リセットを行います。
// ============================================================

const _curProfs=()=>isCq()?CQ_AI_PROFS:AI_PROFS, mkGrid=v=>Array.from({
  length:H
}, ()=>Array(W).fill(v));
let _rndStg=null;
// 対戦開始時のステージ・エンティティ・タイマーを初期化する
function init() {
  CUR_STAGE=SEL_STAGE>=STAGES.length?(_rndStg||(_rndStg=STAGES[rnd()*STAGES.length|0])):(STAGES[SEL_STAGE]||STAGES[0]);
  const sp=[[1, 1, 1], [W-2, H-2, 0], [W-2, 1, 1], [1, H-2, 0]], cx=W>>1, cy=H>>1;
  GT=CUR_STAGE.id=='eientei'?[{
    x:3, y:3, lx:11, ly:7, al:1
  },{
    x:11, y:7, lx:3, ly:3, al:1
  },{
    x:11, y:3, lx:3, ly:7, al:1
  },{
    x:3, y:7, lx:11, ly:3, al:1
  }]:[];
  const safe=(x, y)=>sp.some(([sx, sy])=>abs(x-sx)+abs(y-sy)<=1)||abs(x-cx)+abs(y-cy)<=1||GT.some(g=>abs(x-g.x)+abs(y-g.y)<=1);
  M=Array.from({
    length:H
  }, (_, y)=>Array.from({
    length:W
  }, (_, x)=>!x||!y||x==W-1||y==H-1||(x%2==0&&y%2==0)?1:safe(x, y)?0:2));
  HM=mkGrid('');
  const n0=isSn()?16:12, cnt={
    bomb:n0, fire:n0, speed:n0, kick:2, skull:1
  }, allSbs=[];
  for(let y=0; y<H; y++)for(let x=0; x<W; x++)if(M[y][x]==2)allSbs.push([x, y]);
  for(const[sx, sy]of sp) {
    const near=allSbs.filter(([x, y])=>!HM[y][x]&&abs(x-sx)+abs(y-sy)<=4);
    shuffle(near);
    for(const t of['bomb', 'fire'])if(near.length) {
      const[bx, by]=near.pop();
      HM[by][bx]=t;
      cnt[t]--
    }
  }
  const sbs=allSbs.filter(([x, y])=>!HM[y][x]);
  shuffle(sbs);
  const pool=[];
  for(const k in cnt)for(let i=0; i<cnt[k]; i++)pool.push(k);
  shuffle(pool);
  for(let i=0; i<pool.length&&i<sbs.length; i++)HM[sbs[i][1]][sbs[i][0]]=pool[i];
  let sps=sbs.filter(([x, y])=>!HM[y][x]&&max(abs(x-cx), abs(y-cy))<=2);
  if(!sps.length)sps=sbs.filter(([x, y])=>max(abs(x-cx), abs(y-cy))<=2);
  if(sps.length) {
    const[sx, sy]=sps[rnd()*sps.length|0];
    HM[sy][sx]='spell'
  }
  const used=new Set(), picks={
  };
  if(TEST_MODE) {
    picks[0]=SEL_CHAR;
    used.add(SEL_CHAR)
  } else P_CFG.forEach((c, i)=> {
    if(c.t==1) {
      const ch=P_CUR[i]||SEL_CHAR; picks[i]=ch; used.add(ch)
    }
  });
  const cpuPool=CPU_PICKS.length?CPU_PICKS.filter(id=>!used.has(id)):shuffle([1, 2, 3, 4, 5, 6, 7, 8].filter(id=>!used.has(id)));
  let ci=0;
  const mk=(id, ch, x, y, d, hum)=> {
    const md=hum?BASE_MD_HUM:BASE_MD_CPU;
    return {
      id, ch, lb:'P'+id, x, y, sx:x, sy:y, rx:x, ry:y, d, mt:0, bmd:md, md, mb:MB_INIT, fr:FR_INIT, spd:SP_INIT, kick:0, pierce:0, remote:0, mine:0, kcd:0, al:1, mv:0, hum, cd:0, tg:0, wt:0, sk:'', skt:0, sf:0, fz:0, ko:0, inv:0, invb:0, rsp:0, kl:0, fl:0
    }
  };
  if(TEST_MODE) {
    const p1=mk(1, picks[0], cx, cy, 1, 1);
    p1.mb=MB_MAX;
    p1.fr=FR_MAX;
    p1.spd=SP_MAX;
    PS=[p1, ...sp.map(([px, py, pd], i)=>mk(i+2, cpuPool[ci++], px, py, pd, 0))]
  } else {
    PS=[];
    const profs=_curProfs();
    P_CFG.forEach((c, i)=> {
      if(c.t>0) {
        const[px, py, pd]=sp[i], ch=c.t==1?(picks[i]||SEL_CHAR):(cpuPool[ci++]||1), q=mk(i+1, ch, px, py, pd, c.t==1?1:0); q.dev=c.d||''; q.ai=CPU_AIS[i]!=null?CPU_AIS[i]:(CPU_AIS[i]=(profs.map((_, k)=>k).find(k=>!CPU_AIS.includes(k))??(rnd()*profs.length|0))); if(isCq()) {
          q.mb=3; q.fr=5; q.spd=5; q.kick=1
        } else if(isSn()) {
          q.mb=1; q.fr=2; q.spd=0; q.kick=0
        }
        PS.push(q)
      }
    })
  }
  PINP={
  };
  PM=mkGrid(0);
  CQ_ST=30;
  CQ_FL=null;
  CQ_FT=30;
  SN_FL=[];
  SN_LAST=0;
  if(isSn()) {
    SN_FL.push({
      x:cx, y:cy
    });
    if(M[cy][cx]==2)M[cy][cx]=0
  }
  if(isCq()) {
    HM=mkGrid('');
    for(const q of PS)if(inBounds(q.x, q.y))PM[q.y][q.x]=q.id
  }
  B=[];
  EX=[];
  BW=[];
  IT=TEST_MODE?[{
    x:cx, y:cy+1, type:'spell', inv:0
  }]:[];
  FB=[];
  PT=[];
  PC=[];
  BT=WIN=WINT=OVT=KO_SEQ=SDT=RBT=0;
  RB=[];
  SD=[];
  SD2=[];
  FG=FGT=0;
  FGI=-1;
  FSL=[];
  setSilM(1);
  SC=[];
  SCT=10;
  SCB=[];
  ORB=[];
  MS=RM=CN=SN=YM=AY=UD=null;
  SPB=[];
  PF=PFO=0;
  FZ={
  };
  TS=TSO=TSKT=0;
  TSK=[];
  SK=[];
  SKT=SKM=0;
  LF=[];
  LFT=LFM=LFN=0;
  MR=[];
  MRT=MRM=MRN=0;
  SP=[];
  WK=WKD=WKM=0;
  WKT=12;
  let l=1, r=W-2, t=1, b=H-2;
  for(let k=0; l<=r&&t<=b; k++) {
    const arr=k<2?SD:SD2;
    for(let x=l; x<=r; x++)if(M[t][x]!=1)arr.push([x, t]);
    t++;
    for(let y=t; y<=b; y++)if(M[y][r]!=1)arr.push([r, y]);
    r--;
    if(t<=b) {
      for(let x=r; x>=l; x--)if(M[b][x]!=1)arr.push([x, b]);
      b--
    }
    if(l<=r) {
      for(let y=b; y>=t; y--)if(M[y][l]!=1)arr.push([l, y]);
      l++
    }
  }
  REM=TIME_LIMIT;
  CD=3;
  _cdW=.5;
  ST=1;
  stopAllBgm()
}

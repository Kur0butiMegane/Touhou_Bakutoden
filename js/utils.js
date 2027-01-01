// ============================================================
// utils.js: 汎用ユーティリティ関数
// 乱数生成（メルセンヌ・ツイスタ等）、オフスクリーンCanvasキャッシュ、座標変換などを提供します。
// ============================================================

// HUD描画用のスケール・座標変換ヘルパー
function hudT(s, x, y, sz, c, al='center', bl='middle') {
  X.save();
  X.font=`bold ${sz}px Consolas,"MS Gothic",Meiryo,sans-serif`;
  X.textAlign=al;
  X.textBaseline=bl;
  X.lineJoin='round';
  X.lineWidth=3;
  X.strokeStyle='#000';
  const ix=x|0, iy=y|0;
  X.strokeText(s, ix, iy);
  X.fillStyle=c;
  X.fillText(s, ix, iy);
  X.restore()
}
const _pxC=new Map();
// オフスクリーンCanvasキャッシュ付きピクセルテキスト描画
function pxT(s, x, y, sz, c, ol, al='center', bl='middle') {
  const k=`${s}|${sz}|${c}|${ol}`;
  let e=_pxC.get(k);
  if(!e) {
    const fn=`bold ${sz}px "Courier New","MS Gothic",monospace`;
    _tx.font=fn;
    const w=ceil(_tx.measureText(s).width)+4, h=sz+6;
    let rz=0;
    if(_tc.width<w) {
      _tc.width=w;
      rz=1
    }
    if(_tc.height<h) {
      _tc.height=h;
      rz=1
    }
    _tx.clearRect(0, 0, w, h);
    _tx.textBaseline='top';
    _tx.textAlign='left';
    if(rz)_tx.font=fn;
    _tx.fillStyle='#fff';
    _tx.fillText(s, 2, 2);
    const d=_tx.getImageData(0, 0, w, h).data, rs=[];
    for(let py=0; py<h; py++) {
      let rx=-1;
      const row=py*w*4;
      for(let px=0; px<=w; px++) {
        if(px<w&&d[row+px*4+3]>110) {
          if(rx<0)rx=px
        } else if(rx>=0) {
          rs.push(rx+1, py+1, px-rx);
          rx=-1
        }
      }
    }
    const cv=CE('canvas');
    cv.width=w+2;
    cv.height=h+2;
    const cx=cv.getContext('2d'), dr=(col, dx, dy)=> {
      cx.fillStyle=col;
      for(let i=0; i<rs.length; i+=3)cx.fillRect(rs[i]+dx, rs[i+1]+dy, rs[i+2], 1)
    };
    if(ol) {
      if(ol===1) {
        dr('#000', -1, 0);
        dr('#000', 1, 0);
        dr('#000', 0, -1);
        dr('#000', 0, 1)
      } else dr(ol, 1, 1)
    }
    dr(c, 0, 0);
    if(_pxC.size>256)_pxC.clear();
    e=[cv, w, h];
    _pxC.set(k, e)
  }
  const[cv, w, h]=e;
  X.drawImage(cv, (al=='center'?(x-w/2)|0:al=='right'?(x-w)|0:(x-2)|0)-1, (bl=='middle'?(y-h/2)|0:bl=='bottom'?(y-h)|0:(y-2)|0)-1)
}
const {
  sin, cos, min, max, round, hypot, abs, ceil, atan2, PI
}
=Math, mt=new Uint32Array(624);
let mti=624;
// メルセンヌ・ツイスタ乱数生成器のシードを初期化する
function mtSeed(s) {
  mt[0]=s>>>0;
  for(mti=1; mti<624; mti++) {
    const t=mt[mti-1]^(mt[mti-1]>>>30);
    mt[mti]=(((((t&0xffff0000)>>>16)*1812433253)<<16)+(t&0xffff)*1812433253+mti)>>>0
  }
}
// メルセンヌ・ツイスタから32bit符号なし整数乱数を取得する
function mtU32() {
  let y;
  if(mti>=624) {
    for(let i=0; i<624; i++) {
      y=(mt[i]&0x80000000)|(mt[(i+1)%624]&0x7fffffff);
      mt[i]=mt[(i+397)%624]^(y>>>1)^(y&1?0x9908b0df:0)
    }
    mti=0
  }
  y=mt[mti++];
  y^=y>>>11;
  y^=(y<<7)&0x9d2c5680;
  y^=(y<<15)&0xefc60000;
  y^=y>>>18;
  return y>>>0
}
mtSeed((Date.now()^(Math.random()*0x100000000))>>>0);
const rnd=()=>mtU32()/4294967296, max0=v=>max(0, v), clamp=(v, a, b)=>max(a, min(b, v)), brk=(x, y, ex, ch)=> {
  if(M[y][x]!=2)return 0;
  M[y][x]=0;
  if(ex)EX.push({
    x, y, t:.3, nh:1, ch
  });
  if(HM[y][x]) {
    IT.push({
      x, y, type:HM[y][x], inv:.45
    });
    HM[y][x]=''
  }
  return 1
}, arc=(o, p, ax, ay, bx, by)=> {
  const u=1-max0(o.t)/.45;
  p.rx=ax+(bx-ax)*u;
  p.ry=ay+(by-ay)*u-sin(u*PI)*2.2
}, getMoveDur=p=>p.bmd/(1+clamp(p.spd, SP_MIN, SP_MAX)*.03)*(p.sk=='slow'?1.25:1)*(CUR_STAGE.id=='youkai'&&round(p.rx)>=6&&round(p.rx)<=8?1.25:1)*(PF>0&&p.id!=PFO?1.5:1), shuffle=a=> {
  for(let i=a.length-1; i>0; i--) {
    const j=rnd()*(i+1)|0;
    [a[i], a[j]]=[a[j], a[i]]
  }
  return a
}, inBounds=(x, y)=>x>=0&&x<W&&y>=0&&y<H;
let FZ={
};
const isW0=(x, y)=>(CUR_STAGE.id=='mistlake'&&x>2&&x<W-3&&y>2&&y<H-3)||(CUR_STAGE.id=='youkai'&&x>=6&&x<=8), isFrozen=(x, y)=>PF>0||FZ[x+','+y]>0, isWater=(x, y)=>isW0(x, y)&&!isFrozen(x, y), isIce=(x, y)=>isW0(x, y)&&isFrozen(x, y), canMove=(x, y)=>inBounds(x, y)&&!M[y][x]&&!B.some(b=>b.x==x&&b.y==y&&!b.mn);

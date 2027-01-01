// ============================================================
// update.js: 毎フレームのゲームロジック更新
// 移動、爆弾カウント・誘爆、スペルカード効果、勝敗判定、モード固有ルールを更新します。
// ============================================================

let _TSCK=0;
// 指定プレイヤー以外に生存しているプレイヤーがいるか判定する
function otherAlive(id, ok) {
  return PS.filter(q=>q.al&&q.id!=id&&(!ok||(!q.ko&&q.rx>=0&&q.rx<W&&q.ry>=0&&q.ry<H)))
}
// 指定セル周辺の安全地帯を確保する
function clearZ() {
  K.z=0;
  for(const k in GP_K)GP_K[k].z=0
}
// 点と線分の最短距離を返す
function segDist(cx, cy, a, dx, dy, l2) {
  const u=clamp(((cx-a[0])*dx+(cy-a[1])*dy)/l2, 0, 1);
  return hypot(cx-a[0]-u*dx, cy-a[1]-u*dy)
}
// 破壊可能ブロックを壊し、アイテム出現判定を行う
function breakBlock(x, y) {
  M[y][x]=0;
  if(HM[y][x]) {
    IT.push({
      x, y, type:HM[y][x], inv:.45
    });
    HM[y][x]=''
  }
}
// マップ上の空きセル座標一覧を返す
function emptyCells(fn) {
  const es=[];
  for(let y=1; y<H-1; y++)for(let x=1; x<W-1; x++)if(!M[y][x]&&!B.some(b=>b.x==x&&b.y==y)&&(!fn||fn(x, y)))es.push([x, y]);
  return es
}
// プレイヤーや爆弾が占有しているセル一覧を返す
function occCells(ls) {
  const es=[], oc=new Uint8Array(W*H);
  for(const a of ls)for(const o of a)if(o.al!==0)oc[o.y*W+o.x]=1;
  for(let y=1; y<H-1; y++)for(let x=1; x<W-1; x++)if(!M[y][x]&&!oc[y*W+x])es.push([x, y]);
  return es
}
// 2点間の距離の2乗を返す
function d2(ax, ay, bx, by) {
  const dx=ax-bx, dy=ay-by;
  return dx*dx+dy*dy
}
// 制圧モード時に指定セルを指定チームの色で塗る
function paintCell(x, y, id) {
  if(isCq()&&id&&inBounds(x, y)&&M[y][x]==0)PM[y][x]=id
}
// チルノのスペルカード等で指定タイルを凍結させる
function freezeTile(x, y, ch) {
  if(ch==6&&isW0(x, y))FZ[x+','+y]=5
}
// 指定爆弾を起爆して爆風を生成する
function trigB(x, y) {
  for(const b of B)if(b.x==x&&b.y==y)b.t=0
}
// 投げられた爆弾の放物線移動終了処理を行う
function endArc(p, ox, oy) {
  p.rx=p.x=p.sx=ox;
  p.ry=p.y=p.sy=oy;
  p.inv=1;
  p.mv=0
}
// 指定プレイヤーがスペルカード発動中か判定する
function isSpellP(p) {
  return(MS&&MS.p===p)||(RM&&RM.p===p)||(CN&&CN.p===p)||(SN&&SN.p===p)||(YM&&YM.p===p)||(AY&&AY.p===p)
}
// パーティクルエフェクトをまとめて生成する
function burstPT(gx, gy, n, sp, t, cols, va=8, k=0) {
  const cx=gx*T+OX+16, cy=gy*T+OY+16, step=PI*2/n;
  for(let i=0; i<n; i++) {
    const a=i*step;
    PT.push({
      x:cx, y:cy, vx:cos(a)*sp, vy:sin(a)*sp, a, va, t, mt:t, c:cols[i%cols.length], k
    })
  }
}
// 魔理沙のマスタースパーク等の直線攻撃処理を行う
function blastMR(m) {
  sfxSpore();
  for(let dy=-2; dy<=2; dy++)for(let dx=-2; dx<=2; dx++)if(abs(dx)+abs(dy)<=2) {
    const nx=m.x+dx, ny=m.y+dy;
    if(inBounds(nx, ny)&&!M[ny][nx]) {
      const ex=SP.find(s=>s.x==nx&&s.y==ny);
      if(ex) {
        ex.t=5;
        ex.inv=.45
      } else SP.push({
        x:nx, y:ny, t:5, inv:.45
      })
    }
  }
  burstPT(m.x, m.y, 8, 50, .45, ['#a855f7', '#67e8f9'], 6)
}
// レイフィールド／範囲系スペルカードの攻撃処理を行う
function blastLF(l) {
  burstPT(l.x, l.y, 6, 50, .45, ['#ea580c', '#facc15'], 8)
}
// 妖夢・咲夜等の特殊攻撃・斬撃処理を行う
function blastSK(s, sp, t, c) {
  for(let dy=-2; dy<=2; dy++)for(let dx=-2; dx<=2; dx++)if(abs(dx)+abs(dy)<=2) {
    const nx=s.x+dx, ny=s.y+dy;
    if(!inBounds(nx, ny)||M[ny][nx]==1)continue;
    if(M[ny][nx]==2) {
      breakBlock(nx, ny);
      EX.push({
        x:nx, y:ny, t:.3, nh:1, ch:9
      })
    } else EX.push({
      x:nx, y:ny, t:.3, ch:9
    });
    trigB(nx, ny)
  }
  burstPT(s.x, s.y, 8, sp, t, [c], 6)
}
// 鈴仙の波紋（マインドシェイカー）等の波動エフェクトを更新する
function udWave(p) {
  sfxMindshaker();
  const cx=p.rx*T+OX+16, cy=p.ry*T+OY+16;
  for(let i=0; i<3; i++)PC.push({
    x:cx, y:cy, r:6+i*12, mr:280+i*40, t:.65+i*.15, mt:.65+i*.15, c:i%2?'#ff4d6d':'#ef4444', top:1
  });
  const pens=['rev', 'slow', 'minbomb', 'minfire'];
  for(const q of PS)if(q.al&&q.id!=p.id) {
    q.sk=pens[rnd()*pens.length|0];
    q.skt=4
  }
}
// 特殊スキル・波動状態をクリアする
function clearUdSk(id) {
  for(const q of PS)if(q.id!=id) {
    q.sk='';
    q.skt=0
  }
}
// アイテムをドロップ可能な空きセル一覧を返す
function emptyItemCells() {
  const es=[];
  for(let y=0; y<H; y++)for(let x=0; x<W; x++)if(canMove(x, y)&&!IT.some(it=>it.x==x&&it.y==y)&&!PS.some(o=>o.al&&round(o.rx)==x&&round(o.ry)==y))es.push([x, y]);
  return es
}
// 1フレーム分のゲームロジック全体を更新する
function upd(dt) {
  if(BT)dt*=.25;
  TM+=dt;
  if(ST==5||ST==7||ST==8) {
    const dy=(K.ArrowDown?1:0)-(K.ArrowUp?1:0);
    if(dy) {
      if(ST==8)_crScr=clamp(_crScr+dy*240*dt, 0, _crMax());
      else {
        const o=ST==5?IXL:RSL, mx=ST==5?max0(_ixItems().length*58+4-274):max0(_resList.length*56-248);
        o.scrollTop=clamp(o.scrollTop+dy*240*dt, 0, mx)
      }
    }
    return
  }
  if(ST==6) {
    OVT-=dt;
    if(OVT<=0)openResult();
    return
  }
  if(ST!=1)return;
  if(WIN) {
    WINT-=dt;
    if(WINT<=0)over();
    return
  }
  if(CD>0) {
    if(_fd) {
      clearZ();
      return
    }
    if(_cdW>0) {
      _cdW=max0(_cdW-dt);
      if(_cdW<=0)sfxCd(ceil(CD));
      clearZ();
      return
    }
    const pc=ceil(CD);
    CD=max0(CD-dt);
    const nc=ceil(CD);
    if(nc!=pc) {
      if(nc)sfxCd(nc);
      else {
        sfxGo();
        if(CUR_STAGE)playStageBgm(CUR_STAGE.id)
      }
    }
    clearZ();
    return
  }
  if(TS<=0)REM=max0(REM-dt);
  syncPINP();
  if(isCq()||isSn()) {
    for(const q of PS) {
      if(q.inv>0)q.inv=max0(q.inv-dt);
      if(q.invb>0)q.invb=max0(q.invb-dt);
      if(q.al&&q.mt<=0&&inBounds(q.x, q.y)&&M[q.y][q.x]==0)PM[q.y][q.x]=q.id;
      else if(!q.al&&q.rsp>0) {
        q.rsp-=dt;
        if(q.rsp<=0) {
          const cs=shuffle([[1, 1], [W-2, H-2], [W-2, 1], [1, H-2]]), [rx, ry]=cs.find(([cx, cy])=>!M[cy][cx]&&!B.some(b=>b.x==cx&&b.y==cy))||cs[0];
          q.al=1;
          q.x=q.sx=q.rx=rx;
          q.y=q.sy=q.ry=ry;
          q.mt=q.mv=q.inv=q.skt=q.fz=q.kcd=0;
          q.invb=3;
          q.sk='';
          PM[ry][rx]=q.id
        }
      }
    }
  }
  if(PF>0) {
    PF-=dt;
    if(PF<=0)for(const q of PS)q.fz=0
  }
  for(const k in FZ) {
    FZ[k]-=dt;
    if(FZ[k]<=0)delete FZ[k]
  }
  if(UD) {
    if(!UD.p.al) {
      clearUdSk(UD.p.id);
      UD=null
    } else {
      UD.t-=dt;
      if(UD.t<=0) {
        if(UD.w) {
          UD.w=0;
          UD.t=4;
          udWave(UD.p)
        } else {
          clearUdSk(UD.p.id);
          if(--UD.cnt>0) {
            UD.t=4;
            udWave(UD.p)
          } else UD=null
        }
      }
    }
  }
  if(TS>0) {
    if(TS>=4.95)_TSCK=0;
    _TSCK-=dt;
    if(_TSCK<=0) {
      sfxClock();
      _TSCK=1
    }
    const sp=PS.find(o=>o.id==TSO);
    TS-=dt;
    if(sp&&TS<=4&&TS>=1) {
      TSKT-=dt;
      if(TSKT<=0) {
        sfxKnife();
        TSK.push({
          x:sp.rx, y:sp.ry, t:0, vx:0, vy:0, a:0, fly:0, ex:0, ey:0, ow:sp.id
        });
        TSKT+=.2
      }
    }
    for(const k of TSK)if(!k.fly&&!k.a) {
      k.t+=dt;
      if(k.t>=.2) {
        const es=otherAlive(k.ow);
        if(es.length) {
          const md=min(...es.map(q=>hypot(q.rx-k.x, q.ry-k.y))), cs=es.filter(q=>hypot(q.rx-k.x, q.ry-k.y)<=md+1e-4), tg=cs[rnd()*cs.length|0];
          let dx=tg.rx-k.x, dy=tg.ry-k.y;
          const l=hypot(dx, dy)||1;
          dx/=l;
          dy/=l;
          k.vx=dx;
          k.vy=dy;
          k.a=1;
          const tx=dx>0?(W-1-k.x)/dx:dx<0?-k.x/dx:1e9, ty=dy>0?(H-1-k.y)/dy:dy<0?-k.y/dy:1e9, tm=min(tx, ty);
          k.ex=k.x+dx*tm;
          k.ey=k.y+dy*tm
        }
      }
    }
    if(TS<=0) {
      TSO=_TSCK=0;
      for(const k of TSK) {
        if(!k.a) {
          const a=rnd()*6.283;
          k.vx=cos(a);
          k.vy=sin(a);
          k.a=1
        }
        k.fly=1
      }
    }
  }
  for(let i=TSK.length-1; i>=0; i--) {
    const k=TSK[i];
    if(!k.fly)continue;
    k.x+=k.vx*14*dt;
    k.y+=k.vy*14*dt;
    for(const q of PS)if(q.al&&q.ch!=4&&q.id!=k.ow&&d2(q.rx, q.ry, k.x, k.y)<.3025)koPlayer(q);
    if(k.x<0||k.x>W-1||k.y<0||k.y>H-1)TSK.splice(i, 1)
  }
  for(let i=ORB.length-1; i>=0; i--) {
    const o=ORB[i];
    o.t-=dt;
    o.tr.push([o.x, o.y]);
    if(o.tr.length>12)o.tr.shift();
    if(o.d>0) {
      o.d-=dt;
      if(o.d<=0)sfxOrbMove()
    } else if(o.t>2) {
      let tg=PS.find(q=>q.al&&q.id==o.tg);
      if(!tg) {
        const es=otherAlive(o.ow);
        if(es.length) {
          tg=es[0];
          o.tg=tg.id
        }
      }
      if(tg) {
        const dx=tg.rx-o.x, dy=tg.ry-o.y, ta=atan2(dy, dx)+o.s*min(1.1, max0((o.t-2.4)*.8)), sp=4.2, k=min(1, dt*5);
        o.vx+=(cos(ta)*sp-o.vx)*k;
        o.vy+=(sin(ta)*sp-o.vy)*k
      }
      o.x+=o.vx*dt;
      o.y+=o.vy*dt
    } else {
      const k=min(1, dt*14);
      o.x+=(clamp(round(o.x), 1, W-2)-o.x)*k;
      o.y+=(clamp(round(o.y), 1, H-2)-o.y)*k
    }
    if(o.t<=0) {
      ORB.splice(i, 1);
      sfxOrb();
      const bx=clamp(round(o.x), 1, W-2), by=clamp(round(o.y), 1, H-2);
      for(let dy=-1; dy<=1; dy++)for(let dx=-1; dx<=1; dx++) {
        const nx=bx+dx, ny=by+dy;
        if(!inBounds(nx, ny)||M[ny][nx]==1)continue;
        brk(nx, ny);
        EX.push({
          x:nx, y:ny, t:.3, ch:o.ch, sp:1
        });
        trigB(nx, ny)
      }
      burstPT(bx, by, 8, 55, .4, ['#f43f5e', '#fde047'], 8)
    }
  }
  if(MS) {
    MS.t-=dt;
    const p=MS.p;
    p.inv=max(p.inv, .1);
    if(MS.ph==0) {
      arc(MS, p, MS.sx, MS.sy, MS.tx, MS.ty);
      p.d=3;
      if(MS.t<=0) {
        p.rx=MS.tx;
        p.ry=MS.ty;
        MS.ph=1;
        MS.t=.8
      }
    } else if(MS.ph==1) {
      p.rx=MS.tx;
      p.ry=MS.ty;
      p.d=3;
      if(MS.t<=0) {
        MS.ph=2;
        MS.t=4.5;
        sfxMs()
      }
    } else if(MS.ph==2) {
      p.rx=MS.tx;
      p.ry=MS.ty;
      p.d=3;
      for(let x=1; x<W; x++)for(let y=max(1, MS.ty-1); y<=min(H-2, MS.ty+1); y++) {
        brk(x, y);
        trigB(x, y);
        for(const q of PS)if(q.al&&q.id!=p.id&&abs(q.ry-y)<.55&&abs(q.rx-x)<.55)koPlayer(q)
      }
      if(MS.t<=0) {
        stopSfxMs();
        MS.ph=3;
        MS.t=.45;
        MS.bx=p.rx;
        MS.by=p.ry
      }
    } else if(MS.ph==3) {
      arc(MS, p, MS.bx, MS.by, MS.ox, MS.oy);
      if(MS.t<=0) {
        endArc(p, MS.ox, MS.oy);
        MS=null
      }
    }
  }
  if(RM) {
    RM.t-=dt;
    const p=RM.p;
    p.d=1;
    p.inv=max(p.inv, .1);
    if(RM.ph==0) {
      arc(RM, p, RM.sx, RM.sy, RM.tx, RM.ty);
      if(RM.t<=0) {
        p.rx=RM.tx;
        p.ry=RM.ty;
        RM.ph=1;
        const es=otherAlive(p.id, 1), cs=['#f43f5e', '#f97316', '#fde047', '#4ade80', '#22d3ee', '#3b82f6', '#a855f7', '#f472b6'];
        for(let k=0; k<16; k++) {
          const tg=es.length?es[k%es.length]:null, a=k*.3927;
          ORB.push({
            x:p.rx+cos(a)*1.2, y:p.ry+sin(a)*1.2, vx:cos(a)*2, vy:sin(a)*2, ow:p.id, ch:p.ch, tg:tg?tg.id:0, t:5.4+k*.2, d:.7+k*.2, s:k%2?1:-1, c:cs[k%8], tr:[]
          })
        }
      }
    } else if(RM.ph==1) {
      p.rx=RM.tx;
      p.ry=RM.ty;
      if(!ORB.some(o=>o.ow==p.id)) {
        RM.ph=2;
        RM.t=.45;
        RM.bx=p.rx;
        RM.by=p.ry
      }
    } else if(RM.ph==2) {
      arc(RM, p, RM.bx, RM.by, RM.ox, RM.oy);
      if(RM.t<=0) {
        endArc(p, RM.ox, RM.oy);
        RM=null
      }
    }
  }
  if(CN) {
    CN.t-=dt;
    const p=CN.p;
    p.d=1;
    if(CN.ph==0) {
      arc(CN, p, CN.sx, CN.sy, CN.tx, CN.ty);
      if(CN.t<=0) {
        p.rx=p.x=p.sx=CN.tx;
        p.ry=p.y=p.sy=CN.ty;
        CN.ph=1;
        CN.t=.5;
        PF=10;
        PFO=p.id;
        sfxFreeze();
        {
          const cx=CN.tx*T+OX+16, cy=CN.ty*T+OY+16;
          PC.push({
            x:cx, y:cy, r:6, mr:280, t:.65, mt:.65, c:'#bae6fd'
          },{
            x:cx, y:cy, r:4, mr:220, t:.52, mt:.52, c:'#38bdf8'
          },{
            x:cx, y:cy, r:2, mr:160, t:.38, mt:.38, c:'#fff'
          });
          for(let i=0; i<18; i++) {
            const a=i*.349, sp=110+(i%3)*55;
            PT.push({
              x:cx, y:cy, vx:cos(a)*sp, vy:sin(a)*sp, a, va:i%2?8:-8, t:.55, mt:.55, c:i%3==0?'#fff':i%3==1?'#bae6fd':'#38bdf8', k:i%2
            })
          }
        }
        for(const q of PS)if(q.al&&q.ch!=6&&isIce(round(q.rx), round(q.ry))) {
          q.fz=1;
          q.mt=q.mv=0
        }
      }
    } else if(CN.ph==1) {
      const u=1-max0(CN.t)/.5;
      p.rx=CN.tx;
      p.ry=CN.ty-abs(sin(u*PI*2))*.8;
      if(CN.t<=0) {
        endArc(p, CN.tx, CN.ty);
        CN=null
      }
    }
  }
  if(AY) {
    AY.t-=dt;
    const p=AY.p;
    p.inv=max(p.inv, .1);
    if(AY.ph==0) {
      arc(AY, p, AY.sx, AY.sy, AY.tx, AY.ty);
      p.d=AY.dir;
      if(AY.t<=0) {
        p.rx=AY.tx;
        p.ry=AY.ty;
        AY.ph=1;
        AY.t=1;
        AY.lv=[];
        const sd=AY.sd, es=otherAlive(p.id, 1), tg=es.length?es[rnd()*es.length|0]:null, gx=tg?round(tg.x):0, gy=tg?round(tg.y):0, s1=1+(rnd()*(W-2)|0), s2=1+(rnd()*(W-2)|0), r1=1+(rnd()*(H-2)|0), r2=1+(rnd()*(H-2)|0);
        if(sd==0) {
          AY.x1=s1;
          AY.y1=0;
          AY.x2=tg?s1+(gx-s1)*(H-1)/max(1, gy):s2;
          AY.y2=H-1
        } else if(sd==1) {
          AY.x1=s1;
          AY.y1=H-1;
          AY.x2=tg?s1+(gx-s1)*(H-1)/max(1, H-1-gy):s2;
          AY.y2=0
        } else if(sd==2) {
          AY.x1=0;
          AY.y1=r1;
          AY.x2=W-1;
          AY.y2=tg?r1+(gy-r1)*(W-1)/max(1, gx):r2
        } else {
          AY.x1=W-1;
          AY.y1=r1;
          AY.x2=0;
          AY.y2=tg?r1+(gy-r1)*(W-1)/max(1, W-1-gx):r2
        }
        if(tg) {
          const dx=AY.x2-AY.x1, dy=AY.y2-AY.y1;
          let t=1;
          if(AY.x2<0&&dx)t=min(t, -AY.x1/dx);
          else if(AY.x2>W-1&&dx)t=min(t, (W-1-AY.x1)/dx);
          if(AY.y2<0&&dy)t=min(t, -AY.y1/dy);
          else if(AY.y2>H-1&&dy)t=min(t, (H-1-AY.y1)/dy);
          AY.x2=AY.x1+dx*t;
          AY.y2=AY.y1+dy*t
        }
        for(let i=0; i<24; i++)AY.lv.push({
          u:rnd(), o:(rnd()-.5)*11, sp:.55+rnd()*.5, c:i%3==0?'#facc15':i%3==1?'#ea580c':'#dc2626'
        })
      }
    } else if(AY.ph==1) {
      p.rx=AY.tx;
      p.ry=AY.ty;
      p.d=AY.dir;
      if(AY.t<=0) {
        AY.ph=2;
        AY.t=.9;
        sfxTornado()
      }
    } else if(AY.ph==2) {
      p.rx=AY.tx;
      p.ry=AY.ty;
      p.d=AY.dir;
      const u=1-max0(AY.t)/.9, tx=AY.x1+(AY.x2-AY.x1)*u, ty=AY.y1+(AY.y2-AY.y1)*u;
      for(let y=1; y<H-1; y++)for(let x=1; x<W-1; x++)if(M[y][x]==2&&d2(x, y, tx, ty)<.81)breakBlock(x, y);
      for(const q of PS)if(q.al&&q.id!=p.id&&d2(q.rx, q.ry, tx, ty)<.7225)koPlayer(q);
      if(rnd()<.7) {
        const a=rnd()*6.283, cx=tx*T+OX+16, cy=ty*T+OY+16;
        PT.push({
          x:cx+(rnd()-.5)*24, y:cy+(rnd()-.5)*30, vx:cos(a)*85, vy:sin(a)*45-55, a, va:14, t:.38, mt:.38, c:['#f8fafc', '#7dd3fc', '#f97316', '#dc2626', '#facc15'][rnd()*5|0], k:rnd()<.4?1:0
        })
      }
      for(const it of IT)if(!(it.ft>0)&&d2(it.x, it.y, tx, ty)<.7225) {
        const es=emptyCells((x, y)=>!IT.some(o=>o.x==x&&o.y==y));
        if(es.length) {
          const[nx, ny]=es[rnd()*es.length|0];
          it.fx=it.x;
          it.fy=it.y;
          it.x=nx;
          it.y=ny;
          it.ft=it.fmt=.5;
          it.inv=.75
        }
      }
      if(AY.t<=0) {
        AY.cnt++;
        if(AY.cnt>=3) {
          AY.ph=3;
          AY.t=.45;
          AY.bx=p.rx;
          AY.by=p.ry
        } else {
          const sd=(AY.sd+1+(rnd()*3|0))%4, ps=[[W>>1, 0, 1], [W>>1, H-1, 0], [0, H>>1, 3], [W-1, H>>1, 2]][sd];
          AY.ph=0;
          AY.t=.45;
          AY.sx=p.rx;
          AY.sy=p.ry;
          AY.tx=ps[0];
          AY.ty=ps[1];
          AY.dir=ps[2];
          AY.sd=sd
        }
      }
    } else if(AY.ph==3) {
      arc(AY, p, AY.bx, AY.by, AY.ox, AY.oy);
      if(AY.t<=0) {
        endArc(p, AY.ox, AY.oy);
        AY=null
      }
    }
  }
  if(YM) {
    YM.t-=dt;
    const p=YM.p;
    p.d=1;
    p.inv=max(p.inv, .1);
    if(YM.ph==0) {
      arc(YM, p, YM.sx, YM.sy, YM.tx, YM.ty);
      if(YM.t<=0) {
        p.rx=YM.tx;
        p.ry=YM.ty;
        YM.ph=1;
        YM.wt=.2
      }
    } else if(YM.ph==1) {
      p.rx=YM.tx;
      p.ry=YM.ty;
      YM.wt-=dt;
      if(YM.wt<=0) {
        YM.ln++;
        sfxYmLine();
        if(YM.ln>=5) {
          YM.ph=2;
          YM.t=1
        } else YM.wt=.2
      }
    } else if(YM.ph==2) {
      p.rx=YM.tx;
      p.ry=YM.ty;
      if(YM.t<=0) {
        YM.ph=3;
        YM.t=.45;
        sfxSlash()
      }
    } else if(YM.ph==3) {
      p.rx=YM.tx;
      p.ry=YM.ty;
      const pts=YM.pt.map(v=>[v[0]*T+OX+16, v[1]*T+OY+16]);
      for(let i=0; i<5; i++) {
        const a=pts[i], b=pts[(i+1)%5], dx=b[0]-a[0], dy=b[1]-a[1], l2=dx*dx+dy*dy||1, hit=(tx, ty)=>segDist(tx*T+OX+16, ty*T+OY+16, a, dx, dy, l2)<18;
        for(let y=1; y<H-1; y++)for(let x=1; x<W-1; x++)if(M[y][x]==2&&hit(x, y))breakBlock(x, y);
        for(const q of PS)if(q.al&&q.id!=p.id&&hit(q.rx, q.ry))koPlayer(q);
        for(const b0 of B)if(hit(b0.x, b0.y))b0.t=0;
        for(let j=MR.length-1; j>=0; j--)if(hit(MR[j].x, MR[j].y))blastMR(MR.splice(j, 1)[0]);
        for(let j=LF.length-1; j>=0; j--)if(hit(LF[j].x, LF[j].y))blastLF(LF.splice(j, 1)[0]);
        for(let j=SK.length-1; j>=0; j--)if(hit(SK[j].x, SK[j].y))blastSK(SK.splice(j, 1)[0], 60, .45, '#f9a8d4')
      }
      if(YM.t<=0) {
        YM.ph=4;
        YM.t=.45;
        YM.bx=p.rx;
        YM.by=p.ry
      }
    } else if(YM.ph==4) {
      arc(YM, p, YM.bx, YM.by, YM.ox, YM.oy);
      if(YM.t<=0) {
        endArc(p, YM.ox, YM.oy);
        YM=null
      }
    }
  }
  if(SN) {
    SN.t-=dt;
    const p=SN.p;
    p.d=1;
    p.inv=max(p.inv, .1);
    if(SN.ph==0) {
      arc(SN, p, SN.sx, SN.sy, SN.tx, SN.ty);
      if(SN.t<=0) {
        p.rx=SN.tx;
        p.ry=SN.ty;
        SN.ph=1;
        SN.t=6;
        SN.it=0
      }
    } else if(SN.ph==1) {
      p.rx=SN.tx;
      p.ry=SN.ty;
      SN.it-=dt;
      if(SN.it<=0&&SN.t>0) {
        SN.it=.3;
        const cs=[];
        for(let y=1; y<H-1; y++)for(let x=1; x<W-1; x++)if(M[y][x]!=1)cs.push([x, y]);
        shuffle(cs);
        for(let i=0; i<min(2, cs.length); i++)SPB.push({
          x:cs[i][0], y:cs[i][1], w:1, l:.5, ow:p.id
        })
      }
      if(SN.t<=0&&!SPB.length) {
        SN.ph=2;
        SN.t=.45;
        SN.bx=p.rx;
        SN.by=p.ry
      }
    } else if(SN.ph==2) {
      arc(SN, p, SN.bx, SN.by, SN.ox, SN.oy);
      if(SN.t<=0) {
        endArc(p, SN.ox, SN.oy);
        SN=null
      }
    }
  }
  for(let i=SPB.length-1; i>=0; i--) {
    const s=SPB[i];
    if(s.w>0)s.w-=dt;
    else {
      if(s.l==.5)sfxPillar();
      s.l-=dt;
      brk(s.x, s.y);
      trigB(s.x, s.y);
      for(const q of PS)if(q.al&&q.id!=s.ow&&d2(q.rx, q.ry, s.x, s.y)<.3025)koPlayer(q);
      if(s.l<=0)SPB.splice(i, 1)
    }
  }
  const el=TIME_LIMIT-REM;
  if(CUR_STAGE.id=='moriya') {
    if(el>=20&&REM>0) {
      WKT-=dt;
      if(WK==0&&WKT<=0) {
        WK=1;
        WKT=5;
        WKD=rnd()*4|0;
        WKM=5
      } else if(WK==1&&WKT<=0) {
        WK=2;
        WKT=3;
        sfxKamikaze()
      } else if(WK==2) {
        if(WKT<=0) {
          WK=0;
          WKT=8
        } else {
          const[dx, dy]=D[WKD];
          for(const b of B)if(!b.mn&&!b.vx&&!b.vy) {
            b.vx=dx;
            b.vy=dy;
            b.rx=b.x;
            b.ry=b.y
          }
        }
      }
    }
    if(WKM>0)WKM-=dt
  }
  if(CUR_STAGE.id=='magic') {
    if(el>=20&&REM>0) {
      MRT-=dt;
      if(MRT<=0&&MR.length<4) {
        const es=occCells([MR, SP, B, IT]);
        shuffle(es);
        const mn=min(2, es.length, 4-MR.length);
        for(let i=0; i<mn; i++)MR.push({
          x:es[i][0], y:es[i][1], t:15
        });
        if(mn>0)sfxMushroomSpawn();
        MRT=9;
        if(!MRN) {
          MRN=1;
          MRM=4
        }
      }
    }
    if(MRM>0)MRM-=dt;
    for(let i=MR.length-1; i>=0; i--) {
      const m=MR[i];
      if(m.t!=null)m.t-=dt;
      if(M[m.y][m.x]||(m.t!=null&&m.t<=0))MR.splice(i, 1)
    }
    for(let i=SP.length-1; i>=0; i--) {
      const s=SP[i];
      s.t-=dt;
      if(s.inv>0)s.inv-=dt;
      if(s.t<=0||M[s.y][s.x]) {
        SP.splice(i, 1);
        continue
      }
      for(const p of PS)if(p.al&&!p.sk&&d2(p.rx, p.ry, s.x, s.y)<.3025) {
        const pens=['slow', 'minfire', 'rev'];
        p.sk=pens[rnd()*pens.length|0];
        p.skt=3
      }
    }
  }
  if(CUR_STAGE.id=='youkai') {
    if(el>=20&&REM>0) {
      LFT-=dt;
      if(LFT<=0&&LF.length<10) {
        const es=[];
        for(let y=1; y<H-1; y++)for(let x=1; x<W-1; x++)if(!M[y][x]&&!(x>=6&&x<=8)&&!LF.some(l=>l.x==x&&l.y==y))es.push([x, y]);
        shuffle(es);
        const lc=min(4, es.length, 10-LF.length);
        for(let i=0; i<lc; i++)LF.push({
          x:es[i][0], y:es[i][1]
        });
        if(lc>0)sfxLeaf();
        LFT=8;
        if(!LFN) {
          LFN=1;
          LFM=4
        }
      }
    }
    if(LFM>0)LFM-=dt;
    for(let i=LF.length-1; i>=0; i--)if(M[LF[i].y][LF[i].x])LF.splice(i, 1)
  }
  if(CUR_STAGE.id=='hakugyoku') {
    if(el>=30&&REM>0) {
      if(!SKM)SKM=5;
      SKT-=dt;
      if(SKT<=0&&SK.length<3) {
        const es=occCells([SK, B, IT]);
        shuffle(es);
        const sn=min(2, es.length, 3-SK.length);
        for(let i=0; i<sn; i++)SK.push({
          x:es[i][0], y:es[i][1], t:14
        });
        if(sn>0)sfxSakuraSpawn();
        SKT=7
      }
    }
    if(SKM>0)SKM-=dt;
    for(let i=SK.length-1; i>=0; i--) {
      const s=SK[i];
      s.t-=dt;
      if(s.t<=0||M[s.y][s.x]) {
        SK.splice(i, 1);
        continue
      }
      const p=PS.find(o=>o.al&&d2(o.rx, o.ry, s.x, s.y)<.3025);
      if(p) {
        sfxSakura();
        p.sf=1;
        SK.splice(i, 1);
        burstPT(s.x, s.y, 8, 45, .45, ['#fbcfe8'], 6)
      }
    }
  }
  if(CUR_STAGE.id=='mistlake') {
    if(!FG&&el>=30) {
      FG=1;
      FGI=rnd()*3|0
    }
    if(FG==1&&el>=35) {
      FG=2;
      FGT=FGI==1?10:1.2;
      if(FGI==1) {
        stopSfxMs();
        stopSfxClock()
      }
      if(FGI==0) {
        const es=emptyCells((x, y)=>!PS.some(p=>p.al&&round(p.rx)==x&&round(p.ry)==y));
        shuffle(es);
        for(let i=0; i<min(3+(rnd()*3|0), es.length); i++)B.push({
          x:es[i][0], y:es[i][1], t:2.2+i*.3, r:0, ow:0, ch:0, pr:0, fk:1
        })
      } else if(FGI==2) {
        const obs=[...B.filter(b=>!b.fk), ...IT, ...PS.filter(p=>p.al&&!p.ko)];
        FSL=[];
        if(obs.length>=2) {
          shuffle(obs);
          const n=min(6, obs.length), pos=obs.slice(0, n).map(o=>[o.x, o.y]);
          for(let i=0; i<n; i++) {
            const o=obs[i], nx=pos[(i+1)%n][0], ny=pos[(i+1)%n][1];
            FSL.push([o.x*T+OX+16, o.y*T+OY+16, nx*T+OX+16, ny*T+OY+16]);
            o.x=nx;
            o.y=ny;
            if('rx'in o) {
              o.rx=nx;
              o.ry=ny;
              o.vx=o.vy=0
            }
            if('sx'in o) {
              o.sx=nx;
              o.sy=ny;
              o.mt=0
            }
          }
        }
      }
    }
    if(FG==2) {
      FGT-=dt;
      if(FGT<=0) {
        FG=3;
        FSL=[]
      }
    }
  }
  setSilM((FG==2&&FGI==1)?max(0, _silM-dt/.6):min(1, _silM+dt/.8));
  if(isSn()&&TS<=0)for(let i=SN_FL.length-1; i>=0; i--) {
    const fl=SN_FL[i], fp=PS.find(o=>o.al&&d2(o.rx, o.ry, fl.x, fl.y)<.3025);
    if(fp) {
      fp.fl=(fp.fl||0)+1;
      SN_LAST=fp.id;
      SN_FL.splice(i, 1);
      sfxFlagEnd()
    }
  }
  if(TS<=0&&!isCq()&&!isSn()) {
    if(REM<=30&&SD.length) {
      SDT-=dt;
      if(SDT<=0) {
        const[fx, fy]=SD.shift();
        FB.push({
          x:fx, y:fy, z:160, t:.4
        });
        SDT=.22
      }
    } else if(REM<=0) {
      if(SD2.length) {
        SDT-=dt;
        if(SDT<=0) {
          const[fx, fy]=SD2.shift();
          FB.push({
            x:fx, y:fy, z:160, t:.55
          });
          SDT=.5
        }
      }
      RBT-=dt;
      if(RBT<=0) {
        const es=emptyCells((x, y)=>!RB.some(f=>f.x==x&&f.y==y)&&!FB.some(f=>f.x==x&&f.y==y));
        if(es.length) {
          const[rx, ry]=es[rnd()*es.length|0];
          RB.push({
            x:rx, y:ry, z:160, t:.85
          })
        }
        RBT=.9
      }
    }
  } else if(TS<=0&&isCq()&&REM>0) {
    CQ_ST-=dt;
    if(CQ_ST<=0) {
      CQ_ST=30;
      const es=emptyCells((x, y)=>!IT.some(it=>it.x==x&&it.y==y));
      if(es.length) {
        const[sx, sy]=es[rnd()*es.length|0];
        IT.push({
          x:sx, y:sy, type:'spell', inv:.45
        })
      }
    }
    if(CQ_FL) {
      CQ_FL.t-=dt;
      if(CQ_FL.t<=0) {
        const fx=CQ_FL.x, fy=CQ_FL.y, ow=PM[fy]?.[fx]||0;
        CQ_FL=null;
        if(ow) {
          const fp=PS.find(o=>o.id==ow);
          if(fp)fp.fl=(fp.fl||0)+1
        }
        PM[fy][fx]=ow;
        for(let dy=-2; dy<=2; dy++)for(let dx=-2; dx<=2; dx++)if(abs(dx)+abs(dy)<=2&&inBounds(fx+dx, fy+dy)&&M[fy+dy][fx+dx]==0)PM[fy+dy][fx+dx]=ow;
        for(const[dx, dy]of D) {
          let nx=fx+dx, ny=fy+dy;
          while(inBounds(nx, ny)) {
            if(M[ny][nx]==0)PM[ny][nx]=ow;
            nx+=dx;
            ny+=dy
          }
        }
        sfxFlagEnd();
        burstPT(fx, fy, 12, 70, .45, [ow?'#fde047':'#94a3b8'], 6)
      }
    } else {
      CQ_FT-=dt;
      if(CQ_FT<=0) {
        CQ_FT=5;
        const es=emptyCells();
        if(es.length) {
          const[fx, fy]=es[rnd()*es.length|0];
          CQ_FL={
            x:fx, y:fy, t:10
          };
          sfxFlagSpawn()
        }
      }
    }
  }
  if(TS<=0)for(let i=RB.length-1; i>=0; i--) {
    const f=RB[i];
    f.t-=dt;
    f.z=max0(160*(f.t/.85)*(f.t/.85));
    if(f.t<=0) {
      RB.splice(i, 1);
      if(inBounds(f.x, f.y)&&!M[f.y][f.x]&&!B.some(b=>b.x==f.x&&b.y==f.y))B.push({
        x:f.x, y:f.y, t:1.4, r:3, ow:0, ch:0, pr:0
      })
    }
  }
  if(TS<=0)for(let i=FB.length-1; i>=0; i--) {
    const f=FB[i];
    f.t-=dt;
    f.z=max0(160*(f.t/.4)*(f.t/.4));
    if(f.t<=0) {
      FB.splice(i, 1);
      sfxBlockDrop();
      M[f.y][f.x]=1;
      HM[f.y][f.x]='';
      const gg=GT.find(g=>g.al&&g.x==f.x&&g.y==f.y);
      if(gg) {
        gg.al=0;
        const lg=GT.find(g=>g.al&&g.x==gg.lx&&g.y==gg.ly);
        if(lg)lg.al=0
      }
      for(let j=IT.length-1; j>=0; j--)if(IT[j].x==f.x&&IT[j].y==f.y) {
        const t=IT[j].type;
        IT.splice(j, 1);
        if(isSn()||t=='skull'||t=='spell')respawnSkull(f.x, f.y, t)
      }
      trigB(f.x, f.y);
      for(let j=EX.length-1; j>=0; j--)if(EX[j].x==f.x&&EX[j].y==f.y)EX.splice(j, 1);
      for(const p of PS)if(p.al&&(d2(p.rx, p.ry, f.x, f.y)<.36||(p.x==f.x&&p.y==f.y)||(p.mt>0&&p.sx==f.x&&p.sy==f.y)))koPlayer(p)
    }
  }
  for(const p of PS) {
    const spA=isSpellP(p);
    if(!p.al||spA) {
      if(p.hum&&spA) {
        const io=getLocalIO(p);
        io.z=io.x=0;
        if(PINP[p.id])PINP[p.id].b=PINP[p.id].sp=false;
        p.mv=0
      }
      continue
    }
    if(p.inv>0)p.inv=max0(p.inv-dt);
    if(p.invb>0)p.invb=max0(p.invb-dt);
    if(p.fz||(TS>0&&p.id!=TSO))continue;
    if(p.mt>0) {
      p.mt-=dt;
      const t=1-max0(p.mt)/p.md;
      p.rx=p.sx+(p.x-p.sx)*t;
      p.ry=p.sy+(p.y-p.sy)*t;
      if(p.mt<=0) {
        p.rx=p.x;
        p.ry=p.y;
        paintCell(p.x, p.y, p.id);
        const gg=GT.find(g=>g.al&&g.x==p.x&&g.y==p.y);
        if(gg) {
          sfxWarp();
          p.x=p.rx=p.sx=gg.lx;
          p.y=p.ry=p.sy=gg.ly
        } else if(isWater(p.x, p.y)) {
          sfxWater();
          const cx=p.x*T+OX+16, cy=p.y*T+OY+16;
          PC.push({
            x:cx, y:cy, r:2, mr:15, t:.45, mt:.45, c:'#bae6fd', bg:1
          },{
            x:cx, y:cy, r:1, mr:10, t:.3, mt:.3, c:'#e0f2fe', bg:1
          })
        } else if(p.ch!=6&&isIce(p.x, p.y)) {
          const[idx, idy]=D[p.d], nx=p.x+idx, ny=p.y+idy;
          if(canMove(nx, ny)) {
            p.md=getMoveDur(p)*.75;
            p.sx=p.x;
            p.sy=p.y;
            p.x=nx;
            p.y=ny;
            p.mt=p.md;
            p.mv=1
          }
        }
      }
    }
    if(p.kcd>0)p.kcd-=dt;
    if(p.skt>0) {
      p.skt-=dt;
      if(p.skt<=0)p.sk=''
    }
    if(p.sk=='autobomb') {
      const cx=round(p.rx), cy=round(p.ry);
      if(p._abx!==cx||p._aby!==cy) {
        p._abx=cx;
        p._aby=cy;
        placeBomb(p)
      }
    } else if(p._abx!=null)p._abx=p._aby=null;
    if(p.hum) {
      const io=PINP[p.id]|| {
        u:0, d:0, l:0, r:0, b:0, sp:0
      };
      let dx=(io.r?1:0)-(io.l?1:0), dy=(io.d?1:0)-(io.u?1:0);
      if(dx&&dy)dy=0;
      if(p.sk=='rev') {
        dx=-dx;
        dy=-dy
      }
      p.mv=(dx||dy||p.mt>0)?1:0;
      if(io.b) {
        const bx=round(p.rx), by=round(p.ry);
        if(!p.pz) {
          p.pz=1;
          p.zt=0;
          p._bx=bx;
          p._by=by;
          placeBomb(p)
        } else {
          p.zt+=dt;
          if(p.zt>=.2&&(p._bx!==bx||p._by!==by)) {
            p._bx=bx;
            p._by=by;
            placeBomb(p)
          }
        }
      } else {
        p.pz=p.zt=0;
        p._bx=p._by=null
      }
      if(p.mt<=0&&(dx||dy)) {
        p.d=dy<0?0:dy>0?1:dx<0?2:3;
        const nx=p.x+dx, ny=p.y+dy, kb=B.find(b=>b.x==nx&&b.y==ny&&!b.mn);
        if(kb) {
          if((p.kick||(PF>0&&p.id==PFO&&kb.ow!=PFO))&&!kb.vx&&!kb.vy) {
            kb.vx=dx;
            kb.vy=dy;
            kb.rx=kb.x;
            kb.ry=kb.y;
            p.kcd=.2
          }
        } else if(p.kcd<=0&&canMove(nx, ny)) {
          p.md=getMoveDur(p);
          p.sx=p.x;
          p.sy=p.y;
          p.x=nx;
          p.y=ny;
          p.mt=p.md
        }
      }
      if(io.sp) {
        clrPINPx(p);
        if(p.remote) {
          const rb=B.find(b=>b.ow==p.id&&b.rm);
          if(rb)rb.t=0
        }
      }
    } else if(!TEST_MODE&&p.mt<=0)aiStep(p, dt)
  }
  for(let i=B.length-1; i>=0; i--) {
    const b=B[i];
    if(!b.rm&&!b.mn&&!(PF>0&&b.ow!=PFO)&&TS<=0)b.t-=dt;
    if(b.mn) {
      if(!b.ar) {
        if(!PS.some(p=>p.al&&d2(p.rx, p.ry, b.x, b.y)<.36))b.ar=1
      } else if(PS.some(p=>p.al&&d2(p.rx, p.ry, b.x, b.y)<.3025))b.t=0
    }
    if(b.vx||b.vy) {
      const sp=9*dt, nx=b.rx+b.vx*sp, ny=b.ry+b.vy*sp, tx=round(nx+b.vx*.45), ty=round(ny+b.vy*.45), hit=!inBounds(tx, ty)||M[ty][tx]||B.some(o=>o!==b&&d2(o.x, o.y, tx, ty)<.25)||PS.some(p=>p.al&&d2(p.rx, p.ry, tx, ty)<.36);
      if(hit) {
        b.vx=b.vy=0;
        b.rx=b.x;
        b.ry=b.y
      } else {
        const px=b.x, py=b.y;
        b.rx=nx;
        b.ry=ny;
        b.x=round(nx);
        b.y=round(ny);
        if(b.x!=px||b.y!=py) {
          const gg=GT.find(g=>g.al&&g.x==b.x&&g.y==b.y);
          if(gg) {
            b.x=b.rx=gg.lx;
            b.y=b.ry=gg.ly
          }
        }
      }
    }
    if(b.t<=0) {
      B.splice(i, 1);
      if(b.fk) {
        sfxFakeBomb();
        burstPT(b.x, b.y, 8, 60, .35, ['#fde047'], 8)
      } else {
        sfxBomb();
        EX.push({
          x:b.x, y:b.y, t:.3, ch:b.ch, ow:b.ow||0
        });
        paintCell(b.x, b.y, b.ow);
        freezeTile(b.x, b.y, b.ch);
        for(const[dx, dy]of D)if(b.r>0)BW.push({
          x:b.x+dx, y:b.y+dy, dx, dy, left:b.r, t:.045, pr:b.pr, ch:b.ch, ow:b.ow
        })
      }
    }
  }
  if(TS<=0)for(let i=BW.length-1; i>=0; i--) {
    const w=BW[i];
    w.t-=dt;
    if(w.t<=0) {
      BW.splice(i, 1);
      if(!inBounds(w.x, w.y)||M[w.y][w.x]==1)continue;
      if(M[w.y][w.x]==2) {
        breakBlock(w.x, w.y);
        EX.push({
          x:w.x, y:w.y, t:.3, nh:1, ch:w.ch, ow:w.ow||0
        });
        paintCell(w.x, w.y, w.ow);
        freezeTile(w.x, w.y, w.ch);
        if(!w.pr)continue
      }
      if(EX.some(e=>e.nh&&e.x==w.x&&e.y==w.y)&&!w.pr)continue;
      EX.push({
        x:w.x, y:w.y, t:.3, ch:w.ch, ow:w.ow||0
      });
      paintCell(w.x, w.y, w.ow);
      freezeTile(w.x, w.y, w.ch);
      trigB(w.x, w.y);
      if(w.left>1)BW.push({
        x:w.x+w.dx, y:w.y+w.dy, dx:w.dx, dy:w.dy, left:w.left-1, t:.045, pr:w.pr, ch:w.ch, ow:w.ow
      })
    }
  }
  for(let i=EX.length-1; i>=0; i--) {
    const e=EX[i];
    if(!e.nh) {
      for(let j=SP.length-1; j>=0; j--)if(SP[j].x==e.x&&SP[j].y==e.y&&!(SP[j].inv>0))SP.splice(j, 1);
      for(let j=MR.length-1; j>=0; j--)if(MR[j].x==e.x&&MR[j].y==e.y)blastMR(MR.splice(j, 1)[0]);
      for(let j=LF.length-1; j>=0; j--)if(LF[j].x==e.x&&LF[j].y==e.y)blastLF(LF.splice(j, 1)[0]);
      for(let j=SK.length-1; j>=0; j--)if(SK[j].x==e.x&&SK[j].y==e.y)blastSK(SK.splice(j, 1)[0], 55, .45, '#fbcfe8');
      if(!e.sp)for(let j=IT.length-1; j>=0; j--)if(IT[j].x==e.x&&IT[j].y==e.y&&!(IT[j].inv>0)) {
        const t=IT[j].type;
        IT.splice(j, 1);
        if(isSn()||t=='skull'||t=='spell')respawnSkull(e.x, e.y, t)
      }
      for(const p of PS)if(p.al&&!(e.sp&&p.ch==1)&&d2(p.rx, p.ry, e.x, e.y)<.3025)koPlayer(p, e.ow||0)
    }
    if(TS<=0) {
      e.t-=dt;
      if(e.t<=0)EX.splice(i, 1)
    }
  }
  for(let i=IT.length-1; i>=0; i--) {
    const it=IT[i];
    if(it.inv>0)it.inv-=dt;
    if(it.ft>0) {
      it.ft-=dt;
      continue
    }
    const p=PS.find(o=>o.al&&d2(o.rx, o.ry, it.x, it.y)<.3025);
    if(p) {
      const t=it.type;
      if(t=='bomb')p.mb=clamp(p.mb+1, MB_MIN, MB_MAX);
      else if(t=='fire')p.fr=clamp(p.fr+1, FR_MIN, FR_MAX);
      else if(t=='speed')p.spd=clamp(p.spd+1, SP_MIN, SP_MAX);
      else if(t=='kick'||t=='pierce'||t=='remote'||t=='mine')p[t]=1;
      else if(t=='spell') {
        if(p.ch==1&&!RM) {
          sfxSpell();
          RM={
            p, ph:0, t:.45, sx:p.rx, sy:p.ry, ox:p.x, oy:p.y, tx:W>>1, ty:H>>1, bx:0, by:0
          };
          p.inv=1;
          p.mt=0;
          p.d=1
        } else if(p.ch==2&&!MS) {
          sfxSpell();
          const rs=[...new Set(otherAlive(p.id).map(q=>clamp(round(q.ry), 2, H-3)))], ty=rs.length?rs[rnd()*rs.length|0]:5;
          MS={
            p, ph:0, t:.45, sx:p.rx, sy:p.ry, ox:p.x, oy:p.y, tx:0, ty, bx:0, by:0
          };
          p.inv=1;
          p.mt=0;
          p.d=3
        } else if(p.ch==6&&!CN) {
          sfxSpell();
          CN={
            p, ph:0, t:.45, sx:p.rx, sy:p.ry, ox:p.x, oy:p.y, tx:W>>1, ty:H>>1
          };
          p.inv=1;
          p.mt=0;
          p.d=1
        } else if(p.ch==3&&!SN) {
          sfxSpell();
          SN={
            p, ph:0, t:.45, sx:p.rx, sy:p.ry, ox:p.x, oy:p.y, tx:W>>1, ty:0, it:0, bx:0, by:0
          };
          p.inv=1;
          p.mt=0;
          p.d=1
        } else if(p.ch==4) {
          sfxSpell();
          TS=5;
          TSO=p.id;
          TSKT=0
        } else if(p.ch==5&&!YM) {
          sfxSpell();
          const pt=[[(3+(rnd()*9|0)), 0], [(10+(rnd()*4|0)), H-1], [0, (2+(rnd()*4|0))], [W-1, (2+(rnd()*4|0))], [(1+(rnd()*4|0)), H-1]];
          YM={
            p, ph:0, t:.45, sx:p.rx, sy:p.ry, ox:p.x, oy:p.y, tx:W>>1, ty:H>>1, bx:0, by:0, pt, ln:0, wt:0
          };
          p.inv=1;
          p.mt=0;
          p.d=1
        } else if(p.ch==7&&!UD) {
          sfxSpell();
          UD={
            p, t:2, cnt:4, w:1
          }
        } else if(p.ch==8&&!AY) {
          sfxSpell();
          const sd=rnd()*4|0, ps=[[W>>1, 0, 1], [W>>1, H-1, 0], [0, H>>1, 3], [W-1, H>>1, 2]][sd];
          AY={
            p, ph:0, t:.45, sx:p.rx, sy:p.ry, ox:p.x, oy:p.y, tx:ps[0], ty:ps[1], dir:ps[2], sd, cnt:0, x1:0, y1:0, x2:0, y2:0, bx:0, by:0, lv:[]
          };
          p.inv=1;
          p.mt=0;
          p.d=ps[2]
        }
      } else {
        const pens=['slow', 'minfire', 'rev', 'autobomb'];
        p.sk=pens[rnd()*pens.length|0];
        p.hsk=1
      }
      IT.splice(i, 1)
    }
  }
  const dm=.93**(dt*60);
  for(let i=PT.length-1; i>=0; i--) {
    const o=PT[i];
    o.t-=dt;
    o.x+=o.vx*dt;
    o.y+=o.vy*dt;
    o.vx*=dm;
    o.vy*=dm;
    o.a+=o.va*dt;
    if(o.t<=0)PT.splice(i, 1)
  }
  for(let i=PC.length-1; i>=0; i--) {
    const o=PC[i];
    o.t-=dt;
    o.r=o.mr*(1-max0(o.t)/o.mt);
    if(o.t<=0)PC.splice(i, 1)
  }
  flushKo();
  if(isSn()) {
    if(REM<=0&&!WIN) {
      WIN=1;
      WINT=3;
      sfxFinish();
      const fw=PS.find(p=>(p.fl||0)>0)||PS.find(p=>p.id==SN_LAST);
      PS.forEach(p=> {
        p.pt=p.fl||0; p.mv=0; p.d=1; p.al=0
      });
      if(fw)fw.al=1
    }
  } else if(isCq()) {
    if(REM<=0&&!WIN) {
      WIN=1;
      WINT=3;
      sfxFinish();
      const cnt={
      };
      for(let y=0; y<H; y++)for(let x=0; x<W; x++)if(PM[y][x])cnt[PM[y][x]]=(cnt[PM[y][x]]||0)+1;
      const sr=PS.slice().sort((a, b)=>((cnt[b.id]||0)-(cnt[a.id]||0))||((b.kl||0)-(a.kl||0))||((b.fl||0)-(a.fl||0)));
      PS.forEach(p=> {
        p.pt=cnt[p.id]||0; p.mv=0; p.d=1; p.al=0
      });
      if(sr[0])sr[0].al=1
    }
  } else if(PS.filter(p=>p.al).length<=1) {
    if(!BT&&!WIN) {
      BT=1;
      if(FG==2&&FGI==1) {
        FG=3;
        FGT=0;
        setSilM(1)
      }
    }
    if(BT&&!PT.some(o=>o.ko)&&!PC.some(o=>o.ko)) {
      BT=0;
      WIN=1;
      WINT=3;
      sfxFinish();
      for(const p of PS)if(p.al) {
        p.d=1;
        p.mv=0
      }
    }
  }
}
const _koQ=[];
// 残り生存者が1人（または1チーム）以下か判定する
function isLastAlive(p) {
  const al=PS.filter(o=>o.al);
  return al.length===1&&al[0]===p
}
// プレイヤーの撃破（KO）状態と演出を処理する
function koPlayer(p, kid=0) {
  if(!p.al||p.inv>0||p.invb>0||_koQ.includes(p))return;
  p._kid=kid;
  _koQ.push(p)
}
// 同一フレーム内のKO判定をまとめて確定する
function flushKo() {
  if(!_koQ.length)return;
  const hs=shuffle(_koQ.splice(0).filter(p=>p.al&&!(p.inv>0)&&!(p.invb>0))), al=PS.filter(o=>o.al);
  if(!hs.length||(!isCq()&&!isSn()&&al.length<=1))return;
  if(!isCq()&&!isSn()) {
    const rem=al.filter(o=>!hs.includes(o));
    if(rem.length===0)hs.pop()
  }
  const seq=++KO_SEQ;
  for(const p of hs) {
    p.al=0;
    p.ko=seq;
    if(isCq()||isSn()) {
      p.rsp=5;
      if(p._kid&&p._kid!=p.id) {
        const kl=PS.find(o=>o.id==p._kid);
        if(kl)kl.kl++
      }
      if(isSn()) {
        if((p.fl||0)>0) {
          p.fl--;
          const es=occCells([SN_FL, B, PS]);
          if(es.length) {
            const[fx, fy]=es[rnd()*es.length|0];
            SN_FL.push({
              x:fx, y:fy
            });
            sfxFlagSpawn()
          }
        }
        const dl=[];
        if(p.mb>1)dl.push('bomb');
        if(p.fr>2)dl.push('fire');
        if(p.spd>0)dl.push('speed');
        if(p.kick)dl.push('kick');
        if(dl.length) {
          const dt0=dl[rnd()*dl.length|0];
          if(dt0=='bomb')p.mb--;
          else if(dt0=='fire')p.fr--;
          else if(dt0=='speed')p.spd--;
          else p.kick=0;
          respawnSkull(p.rx, p.ry, dt0)
        }
      }
    }
    sfxPichuun();
    spawnPichuun(p);
    if(!isCq()&&!isSn())dropItems(p);
    if(p.hsk)respawnSkull(p.rx, p.ry)
  }
}
// ドクロ効果をリスポーン処理する
function respawnSkull(fx, fy, type='skull') {
  const empty=emptyItemCells();
  if(empty.length) {
    const[nx, ny]=empty[rnd()*empty.length|0];
    IT.push({
      x:nx, y:ny, type, inv:.75, fx:fx??nx, fy:fy??ny, ft:.5, fmt:.5
    })
  }
}
// 被弾時のピチューン演出（エフェクト・音）を生成する
function spawnPichuun(p) {
  const cx=p.rx*T+OX+16, cy=p.ry*T+OY+14, cf=CH[p.ch??p.id], cols=[cf.ac||'#facc15', cf.sk1||'#ef4444', '#fff', cf.rb||'#f8fafc'];
  PC.push({
    x:cx, y:cy, r:4, mr:58, t:.48, mt:.48, c:'#fff', ko:1
  },{
    x:cx, y:cy, r:2, mr:42, t:.38, mt:.38, c:cols[1], ko:1
  });
  for(let i=0; i<16; i++) {
    const a=PI*2*i/16+(rnd()-.5)*.22, sp=90+rnd()*110, mt=.55+rnd()*.35;
    PT.push({
      x:cx, y:cy, vx:cos(a)*sp, vy:sin(a)*sp, a, va:(rnd()-.5)*14, t:mt, mt, c:cols[i%cols.length], k:i%3==0?1:0, ko:1
    })
  }
}
// 撃破時などに所持アイテムをマップ上へばら撒く
function dropItems(p) {
  const pool=[];
  for(let i=MB_INIT; i<p.mb; i++)pool.push('bomb');
  for(let i=FR_INIT; i<p.fr; i++)pool.push('fire');
  for(let i=SP_INIT; i<p.spd; i++)pool.push('speed');
  for(const k of['kick', 'pierce', 'remote', 'mine'])if(p[k])pool.push(k);
  if(!pool.length)return;
  const empty=emptyItemCells();
  shuffle(empty);
  for(let i=0; i<pool.length&&i<empty.length; i++)IT.push({
    x:empty[i][0], y:empty[i][1], type:pool[i]
  })
}

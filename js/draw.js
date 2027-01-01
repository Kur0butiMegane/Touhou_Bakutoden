// ============================================================
// draw.js: Canvas 描画処理全般
// マップ、キャラクター、爆弾・爆風、エフェクト、HUD、各メニューUIを描画します。
// ============================================================

const _flrC=CE('canvas');
_flrC.width=480;
_flrC.height=392;
const _flrX=_flrC.getContext('2d');
_flrX.imageSmoothingEnabled=false;
let _flrSid='';
const _HUD_STYLE={
  eientei:['#0f2419', '#163827', '#15803d', '#fde047', '#4ade80', '#08140e', '#f8fafc', '#4ade80', '#dcfce7', '#143323', '#86efac', '#fde047', '#fb7185', '#fef08a'], mistlake:['#0d2633', '#163b4d', '#215a70', '#cfe4ed', '#5ba4c7', '#071821', '#cfe4ed', '#7ebad6', '#e6f2f7', '#103040', '#7ebad6', '#cfe4ed', '#fb7185', '#fef08a'], youkai:['#1c1917', '#292524', '#9a3412', '#fdba74', '#f97316', '#0c0a09', '#fdba74', '#fb923c', '#ffedd5', '#2c1810', '#fb923c', '#fde047', '#fb7185', '#fef08a'], hakugyoku:['#2e1024', '#4c1d3d', '#9d174d', '#fbcfe8', '#f472b6', '#1a0814', '#fbcfe8', '#f472b6', '#fdf2f8', '#3b152f', '#f472b6', '#fbcfe8', '#fb7185', '#fef08a'], moriya:['#0e2426', '#163a3e', '#2a9d8f', '#f3d87a', '#38bdf8', '#081617', '#f8fafc', '#2a9d8f', '#e0f7fa', '#123033', '#5eead4', '#f3d87a', '#fb7185', '#fef08a'], magic:['#0c1a14', '#142e22', '#1f5c3e', '#6ee7b7', '#7c3aed', '#07100c', '#67e8f9', '#a855f7', '#d1fae5', '#13261d', '#6ee7b7', '#a78bfa', '#f472b6', '#a7f3d0'], kouma:['#1a0b12', '#2e111e', '#6e1d32', '#9e96a6', '#991b2b', '#0f060a', '#9e96a6', '#e11d48', '#e2d9e8', '#240e18', '#c9a24b', '#d4af37', '#f43f5e', '#fde047'], hakurei:['#1a060a', '#3b0d16', '#5c1118', '#d4af37', '#991b25', '#120408', '#d4af37', '#f3d27a', '#fff7e6', '#26090e', '#e7d4b5', '#f3d27a', '#fb7185', '#fde047']
};
let _uiBg, _ovBg;
const UI_FONT="'Courier New',Consolas,'MS Gothic',monospace", _spv={
}, _ipv={
}, _pf={
}, _pfS={
}, _rbC=document.createElement('canvas'), _rbS=document.createElement('canvas'), _rbX=_rbC.getContext('2d'), _rbSX=_rbS.getContext('2d');
_rbC.width=_rbS.width=48;
_rbC.height=_rbS.height=72;
// 指定矩形領域にCanvasのクリッピングを設定する
function _clip(x, y, w, h) {
  X.save();
  X.beginPath();
  X.rect(x, y, w, h);
  X.clip()
}
const F=(c, x, y, w, h)=> {
  X.fillStyle=c;
  X.fillRect(x, y, w, h)
}, _addH=(x, y, w, h, fn)=>_hit.push([x, y, w, h, fn]), _strokeRect=(x, y, w, h, c, lw)=> {
  X.strokeStyle=c;
  X.lineWidth=lw;
  X.strokeRect(x, y, w, h)
}, _drwDot=(x, y, r, c)=> {
  X.fillStyle=c;
  X.beginPath();
  X.arc(x, y, r, 0, PI*2);
  X.fill()
}, _drwRing=(o)=> {
  X.save();
  X.globalAlpha=max0(o.t/o.mt);
  X.strokeStyle=o.c;
  X.lineWidth=3*(o.t/o.mt)+1;
  X.beginPath();
  X.arc(o.x, o.y, o.r, 0, PI*2);
  X.stroke();
  X.restore()
}, _drwFlag=(fx, fy, fc)=> {
  const rb=`hsl(${(TM*180)|0},95%,62%)`;
  X.save();
  F('rgba(0,0,0,.35)', fx+10, fy+24, 12, 4);
  X.beginPath();
  X.moveTo(fx+10, fy+4);
  X.lineTo(fx+12, fy+4);
  X.lineTo(fx+12, fy+5);
  X.lineTo(fx+26, fy+10);
  X.lineTo(fx+12, fy+16);
  X.lineTo(fx+12, fy+26);
  X.lineTo(fx+10, fy+26);
  X.closePath();
  X.lineJoin='round';
  X.lineWidth=2;
  X.strokeStyle=rb;
  X.stroke();
  F('#e2e8f0', fx+10, fy+4, 2, 22);
  X.beginPath();
  X.moveTo(fx+12, fy+5);
  X.lineTo(fx+26, fy+10);
  X.lineTo(fx+12, fy+16);
  X.closePath();
  X.fillStyle=fc;
  X.fill();
  X.restore()
};
// 選択状態に応じた枠線付きUIボックスを描画する
function uiSelBox(x, y, w, h, sel) {
  uiBox(x, y, w, h, sel?'#5c1118':'#240e18', sel?'#fde047':'#9e96a6', sel?3:1.5)
}
// ドット絵配列を指定座標・スケールでCanvasに描画する
function drwPix(im, x, y, w, h) {
  X.imageSmoothingEnabled=false;
  X.drawImage(im, x, y, w, h)
}
// スクロールバーを描画する
function uiScroll(x, y, h, ty, th) {
  uiBox(x, y, 6, h, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.22)', 1);
  uiBox(x, ty, 6, th, '#d4af37', '#fef08a', 1)
}
// 画面左上の戻るボタンを描画してヒット領域を登録する
function uiBackBtn() {
  uiBox(150, 338, 180, 34, '#5c1118', '#d4af37', 2);
  uiTxt('タイトルへ戻る', 240, 355, 14, '#fef08a');
  _addH(150, 338, 180, 34, ()=> {
    sfxBack(); openTitle()
  })
}
// ステージサムネイル用のプレビュー画像を取得・生成する
function stgP(n) {
  if(!_spv[n]) {
    const c=CE('canvas');
    c.width=c.height=128;
    drawStagePreview(n, c);
    _spv[n]=c
  }
  return _spv[n]
}
// アイテムアイコンのプレビュー画像を取得・生成する
function itmP(t) {
  if(!_ipv[t]) {
    const c=CE('canvas');
    c.width=c.height=32;
    const g=c.getContext('2d');
    g.imageSmoothingEnabled=false;
    drawItemOn(g, t);
    _ipv[t]=c
  }
  return _ipv[t]
}
// 指定位置・サイズ・色のUIテキストを描画する
function uiTxt(t, x, y, s, c, al='center', wt='900') {
  X.save();
  X.font=`${wt} ${s}px ${UI_FONT}`;
  X.textAlign=al;
  X.textBaseline='middle';
  X.lineWidth=max(2, s*.18);
  X.strokeStyle='rgba(0,0,0,.85)';
  X.strokeText(t, x, y);
  X.fillStyle=c;
  X.fillText(t, x, y);
  X.restore()
}
// 指定幅でテキストを折り返して複数行描画する
function uiWrap(t, x, y, mw, lh, s, c, al='left', wt='700') {
  X.save();
  X.font=`${wt} ${s}px ${UI_FONT}`;
  let ln='', cy=y;
  for(const ch of t) {
    if(ln&&X.measureText(ln+ch).width>mw) {
      uiTxt(ln, x, cy, s, c, al, wt);
      ln=ch;
      cy+=lh
    } else ln+=ch
  }
  if(ln)uiTxt(ln, x, cy, s, c, al, wt);
  X.restore();
  return cy+lh
}
// 塗りつぶし・枠線付きのUI矩形を描画する
function uiBox(x, y, w, h, bg, bd, lw=2) {
  F(bg, x, y, w, h);
  if(bd)_strokeRect(x, y, w, h, bd, lw)
}
// タイトル・待機・リザルト等の Canvas UI を描画する
function drwCanvasUI() {
  X.globalAlpha=1;
  _hit=[];
  const bg=_uiBg||(_uiBg=X.createLinearGradient(0, 0, 0, 392), _uiBg.addColorStop(0, '#2b0d14'), _uiBg.addColorStop(.5, '#14070c'), _uiBg.addColorStop(1, '#090407'), _uiBg), now=performance.now(), dots=['.  ', '.. ', '...'][Math.floor(now/400)%3];
  F(bg, 0, 0, 480, 392);
  if(ST==99) {
    uiTxt('☯', 240, 120, 32, '#f5d076');
    uiTxt('少女爆装中'+dots, 240, 168, 20, '#fff7e6');
    const lp=clamp(typeof _loadP=='number'?_loadP:0, 0, 1);
    uiBox(90, 204, 300, 16, '#1e0d14', '#d4af37', 2);
    if(lp>0)uiBox(92, 206, round(296*lp), 12, '#fde047', '#f59e0b', 0);
    uiTxt((typeof _loadTxt=='string'?_loadTxt:'')+' '+round(lp*100)+'%', 240, 242, 12, '#d1d5db');
    return
  }
  if(ST==0) {
    const btn=(x, y, w, h, lb, sel, fn)=> {
      uiBox(x, y, w, h, sel?'#5c1118':'#240e18', sel?'#fde047':'#d4af37', sel?2.5:1.5);
      uiTxt((sel?'▶':'')+lb, x+w/2, y+h/2, 11, '#fef08a');
      _addH(x, y, w, h, fn)
    };
    uiBox(10, 14, 94, 26, '#240e18', '#d4af37', 1.5);
    uiTxt('ビルドID', 57, 27, 11, '#fef08a');
    _addH(10, 14, 94, 26, ()=> {
      if(typeof sfxOk=='function')sfxOk(); if(typeof msgBox=='function')msgBox('Build GUID:\n9338710d-252d-4298-a21a-c315505f96fe')
    });
    uiTxt('☯', 240, 56, 28, '#f5d076');
    uiBox(120, 80, 240, 2, '#d4af37');
    uiTxt('東方爆闘劇', 240, 118, 42, '#fff7e6');
    uiBox(120, 148, 240, 2, '#d4af37');
    uiTxt('～次の主人公は私だッ！～', 240, 174, 16, '#f3d27a');
    [['ゲームスタート', ()=> {
      TEST_MODE=0;
      openModeSelect()
    }], ['サウンドアルバム', openAlbum], ['アイテム図鑑', ()=> {
      TEST_MODE=0;
      openCodex()
    }]].forEach(([lb, fn], i)=> {
      const sel=TITLE_SEL==i, y=210+i*42; uiSelBox(110, y, 260, 34, sel); uiTxt((sel?'▶ ':'')+lb, 240, y+17, 15, sel?'#fef08a':'#f3e8ee'); _addH(110, y, 260, 34, ()=> {
        setTitleSel(i); fn()
      })
    });
    uiTxt('上下: 選択   A / Z / Enter: 決定', 240, 352, 11, '#d4af37');
    uiTxt('© 2026 東方爆闘劇', 240, 374, 10, '#9e96a6');
    btn(376, 14, 94, 26, '音量設定', TITLE_SEL==3, ()=> {
      setTitleSel(3); openVol()
    });
    btn(376, 356, 94, 26, 'クレジット', TITLE_SEL==5, ()=> {
      setTitleSel(5); openCredits()
    });
    btn(10, 356, 94, 26, 'マニュアル', TITLE_SEL==4, ()=> {
      setTitleSel(4); window.open('manual.html', '_blank', 'noopener')
    })
  } else if(ST==11) {
    uiTxt('ゲームモード選択', 240, 34, 24, '#fef08a');
    GAME_MODES.forEach((m, i)=> {
      const y=74+i*62, sel=MODE_SEL==i; uiSelBox(60, y, 360, 54, sel); uiTxt((sel?'▶ ':'')+m.n, 240, y+20, 16, sel?'#fef08a':'#f3e8ee'); uiTxt(m.d, 240, y+40, 11, '#d1d5db'); _addH(60, y, 360, 54, ()=> {
        sfxOk(); MODE_SEL=i; GAME_MODE=i; openSelect()
      })
    });
    const hs=MODE_SEL==GAME_MODES.length, bs=MODE_SEL==GAME_MODES.length+1;
    uiSelBox(60, 268, 360, 36, hs);
    uiTxt((hs?'▶ ':'')+'ホストへ接続', 240, 286, 14, hs?'#fef08a':'#7dd3fc');
    _addH(60, 268, 360, 36, ()=> {
      sfxOk(); MODE_SEL=GAME_MODES.length; openNetJoin()
    });
    uiBox(150, 318, 180, 32, bs?'#5c1118':'#2a1118', bs?'#fde047':'#9e96a6', bs?3:1.5);
    uiTxt((bs?'▶ ':'')+'タイトルへ戻る', 240, 334, 12, bs?'#fef08a':'#f3e8ee');
    _addH(150, 318, 180, 32, ()=> {
      MODE_SEL=GAME_MODES.length+1; sfxBack(); openTitle()
    });
    uiTxt('上下: 選択   A / Z / Enter: 決定   B / X: 戻る', 240, 374, 10, '#d4af37')
  } else if(ST==12) {
    uiTxt('ホストへ接続', 240, 48, 24, '#fef08a');
    uiTxt('ホストから共有されたルームIDを入力してください', 240, 92, 12, '#d1d5db');
    uiBox(90, 112, 300, 174, '#1d0e15', '#d4af37', 2);
    const bl=Math.floor(now/500)%2==0&&!_msgTxt, s=[0, 1, 2, 3, 4].map(i=>JOIN_SEL==i), fld=(x, y, w, val, ph, fs, i)=> {
      uiBox(x, y, w, 34, '#140a0e', s[i]?'#fde047':'#6e4c58', s[i]?2.5:1.5);
      uiTxt(val?val+(s[i]&&bl?'|':''):(s[i]?(bl?'|':''):ph), x+w/2, y+17, fs, val?'#fef08a':'#9ca3af');
      _addH(x, y, w, 34, ()=>_focusJoinIme(i))
    };
    fld(120, 130, 240, JOIN_NAME, 'プレイヤー名', 14, 0);
    fld(120, 178, 186, JOIN_ROOM, 'ルームIDを入力', 13, 1);
    uiBox(312, 178, 48, 34, s[2]?'#6b1d2f':'#3b1525', s[2]?'#fde047':'#d4af37', s[2]?2.5:1.5);
    uiTxt((s[2]?'▶':'')+'貼付', 336, 195, 12, '#fde047');
    _addH(312, 178, 48, 34, ()=> {
      JOIN_SEL=2; if(typeof pasteJoinRoom=='function')pasteJoinRoom()
    });
    uiBox(160, 230, 160, 36, JOIN_BUSY?'#5a1d24':(s[3]?'#b91c28':'#991b25'), s[3]?'#fef08a':'#fde047', s[3]?3:2);
    uiTxt(JOIN_BUSY?'接続中...':((s[3]?'▶ ':'')+'接続'), 240, 248, 14, JOIN_BUSY?'#d1d5db':'#fff7e6');
    _addH(160, 230, 160, 36, ()=> {
      JOIN_SEL=3; doNetJoin()
    });
    uiBox(150, 310, 180, 36, s[4]?'#5c1118':'#2a1118', s[4]?'#fde047':'#9e96a6', s[4]?3:1.5);
    uiTxt((s[4]?'▶ ':'')+'戻る', 240, 328, 13, s[4]?'#fef08a':'#f3e8ee');
    _addH(150, 310, 180, 36, ()=> {
      JOIN_SEL=4; sfxBack(); openModeSelect()
    });
    uiTxt('↑↓: 選択   Enter: 決定/接続   Esc: 戻る', 240, 374, 10, '#d4af37')
  } else if(ST==13) {
    uiTxt('少女集合中'+dots, 240, 32, 22, '#fef08a');
    const gmName=GAME_MODES[GAME_MODE]?GAME_MODES[GAME_MODE].n:'';
    if(gmName)uiTxt('モード: '+gmName, 240, 56, 12, '#fde047');
    uiBox(60, 72, 360, 52, '#1d0e15', '#d4af37', 2);
    const _n=typeof NET!='undefined'?NET:{
      conns:{
      }, names:{
      }, cfg:null, role:'', rm:'', ok:0, pid:0, name:''
    }, rmId=(_n.rm||'').replace(/^THB/i, ''), isHost=_n.role=='host';
    uiTxt('ルームID: '+(rmId||'生成中...'), 224, 98, 18, '#fef08a');
    const ws=typeof WAIT_SEL!='undefined'?WAIT_SEL:(isHost?1:0), cpSel=rmId&&ws==0;
    if(rmId) {
      uiBox(352, 82, 60, 32, window._rmCopied?'#1a3b2a':(cpSel?'#6b1d2f':'#3b1826'), cpSel?'#fff7e6':'#fde047', cpSel?2.5:1.5);
      uiTxt((cpSel?'▶':'')+(window._rmCopied?'コピー済':'コピー'), 382, 98, 11, '#fef08a');
      _addH(352, 82, 60, 32, ()=> {
        if(typeof WAIT_SEL!='undefined')WAIT_SEL=0; if(typeof copyWaitRoomId=='function')copyWaitRoomId()
      })
    }
    const need=isHost?netNeedSlots():[], got=need.filter(id=>_n.conns[id]&&_n.conns[id].open).length, rdy=isHost&&netReady(), myNm=(_n.name||_n.names[_n.pid]||'').trim()||'ゲスト', hPids=(typeof P_CFG!='undefined'?P_CFG:[]).map((c, i)=>c&&c.t==1&&c.d!='online'?'P'+(i+1):'').filter(Boolean), role=isHost?'ホスト ('+(hPids.length?hPids.join(','):'P1')+')':_n.role=='guest'?myNm+' (P'+(_n.pid||2)+')':'待機中', stTxt=isHost?`  [${rdy?'準備完了':'待機中'} ${got}/${need.length}]`:(_n.ok?'  [接続済み]':'  [待機中]');
    uiTxt(role+stTxt, 240, 142, 12, (isHost?rdy:_n.ok)?'#86efac':'#fbbf24');
    for(let i=0; i<4; i++) {
      const py=162+i*32, pid=i+1, isMe=pid==_n.pid, cfg=P_CFG[i]|| {
        t:0, d:''
      };
      let okS=0, lbl='';
      if(isHost) {
        if(cfg.t==0)lbl='不参加';
        else if(cfg.t==2) {
          okS=1;
          lbl='CPU'
        } else if(cfg.d=='online') {
          okS=!!(_n.conns[pid]&&_n.conns[pid].open);
          lbl=okS?((_n.names[pid]||'ゲスト')+' (接続済み)'):'オンライン待機中'+dots
        } else {
          okS=1;
          lbl='ローカル ('+(cfg.d=='kb'?'キーボード':'パッド')+')'
        }
      } else {
        const gc=_n.cfg&&_n.cfg[i];
        if(gc) {
          if(gc.t==0)lbl='不参加';
          else if(gc.t==2) {
            okS=1;
            lbl='CPU'
          } else if(gc.d=='online') {
            okS=(isMe&&_n.ok)||!!_n.names[pid];
            lbl=okS?((_n.names[pid]||(isMe?_n.name:'')||'ゲスト')+' (接続済み)'):'オンライン待機中'+dots
          } else {
            okS=1;
            lbl='ホスト (接続済み)'
          }
        } else {
          okS=pid==1||(isMe&&_n.ok);
          lbl=okS?(pid==1?'ホスト (接続済み)':(_n.names[pid]||(isMe?_n.name:'')||'ゲスト')+' (接続済み)'):'未接続 (CPU/待機)'
        }
      }
      uiBox(80, py, 320, 26, okS?'#1a2e22':'#1d0e15', okS?'#4ade80':'#6e4c58', okS?2:1);
      uiTxt('P'+pid+' : '+lbl, 240, py+13, 12, okS?'#dcfce7':'#9ca3af')
    }
    const stSel=isHost&&ws==(rmId?1:0), cnSel=ws==(rmId?(isHost?2:1):(isHost?1:0));
    if(isHost) {
      uiBox(150, 300, 180, 34, stSel?'#b91c28':'#5a1d24', stSel?'#fde047':'#9e96a6', stSel?3:1.5);
      uiTxt((stSel?'▶ ':'')+'対戦開始', 240, 317, 13, stSel?'#fff7e6':'#d1d5db');
      _addH(150, 300, 180, 34, ()=> {
        if(typeof WAIT_SEL!='undefined')WAIT_SEL=rmId?1:0; sfxOk(); netStart()
      })
    }
    uiBox(150, 340, 180, 30, cnSel?'#5c1118':'#2a1118', cnSel?'#fde047':'#9e96a6', cnSel?2.5:1.5);
    uiTxt((cnSel?'▶ ':'')+'キャンセル', 240, 355, 12, cnSel?'#fef08a':'#f3e8ee');
    _addH(150, 340, 180, 30, ()=> {
      if(typeof cancelNetWait=='function')cancelNetWait(); else {
        sfxBack(); netClose(); hasOnline()?openSelect():openModeSelect()
      }
    });
    uiTxt('A / Z / Enter: 開始(ホスト)   B / X: キャンセル', 240, 382, 10, '#d4af37')
  } else if(ST==14) {
    const wt=now/1e3;
    X.save();
    X.translate(240, 188);
    X.rotate(wt*.28);
    X.globalAlpha=.14;
    X.strokeStyle='#fde047';
    X.lineWidth=2;
    X.beginPath();
    X.arc(0, 0, 86, 0, PI*2);
    X.stroke();
    X.beginPath();
    X.arc(0, 0, 64, 0, PI*2);
    X.stroke();
    for(let k=0; k<6; k++) {
      const a=k*1.0472;
      X.beginPath();
      X.moveTo(cos(a)*86, sin(a)*86);
      X.lineTo(cos(a+2.0944)*86, sin(a+2.0944)*86);
      X.stroke()
    }
    X.restore();
    const lap=((wt*64)/544)|0;
    if(window._wlap!==lap) {
      window._wlap=lap;
      window._wc=(Math.random()*8|0)+1
    }
    drwP({
      id:0, ch:window._wc||1, lb:'', rx:(((wt*64)%544)-32)/32+.5, ry:10.35, d:3, mv:1, al:1
    });
    const dt='.'.repeat(((wt*2)|0)%3+1);
    if(window._stgInfo) {
      const si=window._stgInfo, sg=STAGES[si.idx]||null, nm=si.nm||(sg&&(sg.n||sg.name))||'', sb=si.sub||(sg&&sg.sub)||'';
      uiBox(90, 140, 300, 96, 'rgba(29,14,21,.92)', '#fde047', 2);
      uiTxt('ステージ決定', 240, 162, 12, '#fde047');
      uiTxt(nm, 240, 192, 20, '#fff7e6');
      if(sb)uiTxt(sb, 240, 218, 11, '#cbd5e1')
    }
    uiTxt('少女待機中', 364, 374, 14, '#fef08a', 'left');
    uiTxt(dt, 440, 374, 14, '#fef08a', 'left')
  } else if(ST==2) {
    uiTxt('プレイヤー選択', 240, 34, 24, '#fef08a');
    const ok=P_CFG.filter(c=>c.t>0).length>=2&&(!hasOnline()||hasLocal());
    P_CFG.forEach((c, i)=> {
      const y=66+i*54, sel=P_SEL==i, av=availDevs(i); uiBox(24, y, 432, 46, sel?'#3b1525':'#1d0e15', sel?'#fde047':'#6e4c58', sel?3:1.5); uiTxt('Player'+(i+1), 40, y+23, 14, sel?'#fde047':'#f3e8ee', 'left'); [[1, '人間'], [2, 'CPU'], [0, 'なし']].forEach(([v, t], j)=> {
        const bx=136+j*64, on=c.t==v, dis=v==1&&!av.length&&c.t!=1; uiBox(bx, y+9, 58, 28, on?'#991b25':'#2a1820', on?'#fde047':'#6b7280', on?2:1); uiTxt(t, bx+29, y+23, 12, dis?'#6b7280':on?'#fff7e6':'#d1d5db'); if(!dis)_addH(bx, y+9, 58, 28, ()=> {
          P_SEL=i; if(v==1) {
            const a2=availDevs(i); if(c.t==1) {
              if(a2.length>1) {
                const ci=max(0, a2.findIndex(a=>a.v==c.d)); c.d=a2[(ci+1)%a2.length].v; sfxOk()
              }
            } else {
              c.t=1; c.d=a2.length?a2[0].v:''; if(!c.d)c.t=2; sfxCur()
            }
          } else {
            if(c.t!=v)sfxCur(); c.t=v; c.d=''
          }
          renderPS()
        })
      }); const dlb=c.t==2?'AI操作':c.t==0?'不参加':((av.find(a=>a.v==c.d)|| {
      }).lb||'---'); uiBox(336, y+9, 108, 28, '#140a0e', c.t==1?'#7dd3fc':'#4b5563', 1); uiTxt(dlb, 390, y+23, 11, c.t==1?'#bae6fd':'#9ca3af'); if(c.t==1&&av.length>1)_addH(336, y+9, 108, 28, ()=> {
        P_SEL=i; const ci=max(0, av.findIndex(a=>a.v==c.d)); c.d=av[(ci+1)%av.length].v; sfxOk(); renderPS()
      }); _addH(24, y, 432, 46, ()=> {
        if(P_SEL!=i)sfxCur(); P_SEL=i; renderPS()
      })
    });
    const gSel=P_SEL==4;
    uiBox(160, 296, 160, 38, ok?(gSel?'#991b25':'#5c1118'):'#27272a', ok?(gSel?'#fde047':'#d4af37'):'#52525b', gSel?3:2);
    uiTxt('決定', 240, 315, 16, ok?'#fef08a':'#71717a');
    if(ok)_addH(160, 296, 160, 38, ()=> {
      sfxOk(); confirmPlayers()
    });
    uiTxt('上下: 選択  左右: 変更  Z/Enter: 決定  X/Esc: 戻る', 240, 364, 11, '#d4af37')
  } else if(ST==3) {
    uiTxt('自機選択', 240, 32, 24, '#fef08a');
    const hs=humIdxs(), lk=window._stgWait||window._stgLock;
    for(let i=0; i<8; i++) {
      const id=i+1, col=i%4, row=i>>2, x=28+col*110, y=62+row*132, cur=hs.some(h=>P_CUR[h]==id&&!P_DONE[h]), pk=hs.some(h=>P_DONE[h]&&P_CUR[h]==id);
      uiBox(x, y, 96, 118, pk?'#1e293b':cur?'#4c111e':'#1f0e16', cur?'#fde047':pk?'#38bdf8':'#6e4c58', cur?3:1.5);
      drwPix(hudP(id), x+16, y+10, 64, 64);
      uiTxt(CH_NAMES[id], x+48, y+92, 11, '#fff7e6');
      const badge=hs.filter(h=>P_CUR[h]==id).map(h=>'P'+(h+1)+(P_DONE[h]?'✓':'')).join(' ');
      if(badge)uiTxt(badge, x+48, y+109, 10, '#fde047');
      _addH(x, y, 96, 118, ()=>clickChar(id))
    }
    uiTxt(lk?'ステージ決定中... 待機中です':'左右上下: 選択   A / Z / Enter: 決定   B / X / Esc: 戻る', 240, 356, 11, lk?'#fde047':'#d4af37')
  } else if(ST==4) {
    uiTxt('舞台選択', 240, 34, 24, '#fef08a');
    const m=STAGE_META[SEL_STAGE]||['?', '', ''];
    uiBox(44, 68, 392, 232, '#1e0d14', '#d4af37', 2);
    drwPix(stgP(SEL_STAGE), 62, 88, 160, 160);
    _strokeRect(62, 88, 160, 160, '#fde047', 2);
    uiTxt(m[0], 238, 104, 17, '#fef08a', 'left');
    const gy=max(uiWrap(m[1], 238, 132, 184, 15, 11, '#f3e8ee', 'left')+8, 184);
    uiTxt('ギミック:', 238, gy, 11, '#7dd3fc', 'left');
    uiWrap(m[2], 238, gy+16, 184, 15, 11, '#bae6fd', 'left');
    _addH(62, 88, 356, 192, init);
    const ar=(x, t, f)=> {
      uiBox(x, 166, 28, 36, '#3b1525', '#d4af37', 1.5);
      uiTxt(t, x+14, 184, 16, '#fde047');
      _addH(x, 166, 28, 36, f)
    };
    ar(12, '◀', ()=>setStage(SEL_STAGE<=0?STAGES.length:SEL_STAGE-1));
    ar(440, '▶', ()=>setStage(SEL_STAGE>=STAGES.length?0:SEL_STAGE+1));
    for(let i=0; i<STAGE_META.length; i++) {
      const dx=240-(STAGE_META.length*18)/2+i*18+9;
      _drwDot(dx, 322, i==SEL_STAGE?5:3.5, i==SEL_STAGE?'#fde047':'#6b7280');
      _addH(dx-8, 312, 16, 20, ()=>setStage(i))
    }
    uiTxt('左右: 選択   A / Z / Enter: 開幕   B / X / Esc: 戻る', 240, 360, 11, '#d4af37')
  } else if(ST==5) {
    uiTxt('アイテム図鑑', 240, 28, 22, '#fef08a');
    const items=_ixItems(), totH=items.length*58+4, viewH=274, mx=max0(totH-viewH), rw=mx>0?420:432;
    _clip(18, 52, 444, viewH);
    items.forEach(([t, nm, ds], i)=> {
      const y=58+i*58-IXL.scrollTop; if(y>340||y+52<48)return; uiBox(24, y, rw, 50, '#1e0d14', '#6e4c58', 1.5); drwPix(itmP(t), 34, y+9, 32, 32); uiTxt(nm, 78, y+17, 13, '#fde047', 'left'); uiTxt(ds.slice(0, 26), 78, y+35, 10, '#f3e8ee', 'left')
    });
    X.restore();
    if(mx>0) {
      const th=max(24, 270*viewH/totH), ty=54+(270-th)*(IXL.scrollTop/mx);
      uiScroll(450, 54, 270, ty, th)
    }
    uiBackBtn()
  } else if(ST==8) {
    uiTxt('クレジット', 240, 34, 24, '#fef08a');
    uiBox(90, 64, 300, 2, '#d4af37');
    uiBox(44, 92, 392, 226, '#1e0d14', '#6e4c58', 1.5);
    if(_crLines&&_crLines.length) {
      const totH=_crLines.length*20+8, viewH=210, mx=max0(totH-viewH);
      _crScr=clamp(_crScr, 0, mx);
      _clip(52, 100, 376, viewH);
      _crLines.forEach((ln, i)=> {
        const y=116+i*20-_crScr; if(y>=92&&y<=322)uiTxt(ln, 240, y, 13, '#f3e8ee')
      });
      X.restore();
      if(mx>0) {
        const th=max(24, 206*viewH/totH), ty=102+(206-th)*(_crScr/mx);
        uiScroll(424, 102, 206, ty, th)
      }
    } else {
      uiTxt('現在、クレジット表記はありません。', 240, 192, 15, '#f3e8ee');
      uiTxt('表示する内容が追加され次第、こちらに掲載されます。', 240, 220, 11, '#9e96a6')
    }
    uiBackBtn()
  } else if(ST==9) {
    uiTxt('サウンドアルバム', 240, 28, 22, '#fef08a');
    uiBox(90, 46, 300, 2, '#d4af37');
    BGM_LIST.forEach(([id, nm], i)=> {
      const c=i&1, r=i>>1, x=26+c*220, y=62+r*42, sel=ALB_SEL==i, act=_albId==id; uiBox(x, y, 208, 34, act?'#4c1d24':(sel?'#3b1525':'#1e0d14'), act?'#fde047':(sel?'#d4af37':'#6e4c58'), act?2.5:1.5); uiTxt((act?'♪ ':'')+nm, x+14, y+17, 12, act?'#fef08a':'#f3e8ee', 'left'); uiTxt(act?'再生中':'▶', x+194, y+17, 11, act?'#6ee7b7':'#d4af37', 'right'); _addH(x, y, 208, 34, ()=> {
        setAlbSel(i); playBgmById(id)
      })
    });
    const sSt=ALB_SEL==BGM_LIST.length, sBk=ALB_SEL==BGM_LIST.length+1;
    uiBox(36, 338, 160, 34, sSt?'#3b1525':'#2d1a22', sSt?'#fde047':'#9e96a6', sSt?2.5:1.5);
    uiTxt((sSt?'▶ ':'')+'停止', 116, 355, 14, sSt?'#fef08a':'#f3e8ee');
    _addH(36, 338, 160, 34, ()=> {
      setAlbSel(BGM_LIST.length); stopAllBgm()
    });
    uiBox(224, 338, 220, 34, sBk?'#5c1118':'#3d0f1a', sBk?'#fde047':'#d4af37', sBk?2.5:2);
    uiTxt((sBk?'▶ ':'')+'タイトルへ戻る', 334, 355, 14, '#fef08a');
    _addH(224, 338, 220, 34, ()=> {
      ALB_SEL=BGM_LIST.length+1; sfxBack(); openTitle()
    })
  } else if(ST==10) {
    uiTxt('音量設定', 240, 36, 24, '#fef08a');
    uiBox(90, 56, 300, 2, '#d4af37');
    const s0=VOL_SEL==0;
    uiBox(40, 86, 400, 52, s0?'#3b1525':'#1e0d14', s0?'#fde047':'#6e4c58', s0?2.5:1.5);
    uiTxt('音声', 64, 112, 15, '#f3e8ee', 'left');
    uiBox(280, 96, 136, 32, SND_ON?'#1e3a2f':'#2d1a22', SND_ON?'#6ee7b7':'#6b7280', 1.5);
    uiTxt(SND_ON?'ON':'OFF', 348, 112, 14, SND_ON?'#a7f3d0':'#9ca3af');
    _addH(40, 86, 400, 52, ()=> {
      setVolSel(0); toggleSnd()
    });
    const sl=(idx, y, lb, val, fg, bd, setFn)=> {
      const sel=VOL_SEL==idx, pct=round(val*100);
      uiBox(40, y, 400, 56, sel?'#3b1525':'#1e0d14', sel?'#fde047':'#6e4c58', sel?2.5:1.5);
      uiTxt(lb, 64, y+28, 14, '#f3e8ee', 'left');
      uiTxt(pct+'%', 422, y+28, 12, '#fef08a', 'right');
      uiBox(152, y+14, 30, 28, '#2a1820', '#d4af37', 1.5);
      uiTxt('-', 167, y+28, 16, '#fef08a');
      _addH(152, y+14, 30, 28, ()=> {
        setVolSel(idx); setFn(val-.05)
      });
      uiBox(190, y+20, 152, 16, '#140a0e', '#6e4c58', 1);
      if(pct>0)uiBox(192, y+22, 148*val, 12, fg, bd, 0);
      uiBox(350, y+14, 30, 28, '#2a1820', '#d4af37', 1.5);
      uiTxt('+', 365, y+28, 16, '#fef08a');
      _addH(350, y+14, 30, 28, ()=> {
        setVolSel(idx); setFn(val+.05)
      });
      _addH(40, y, 400, 56, ()=>setVolSel(idx))
    };
    sl(1, 154, 'BGM音量', BGM_VOL, '#d4af37', '#fef08a', setBgmVol);
    sl(2, 226, 'SE音量', SE_VOL, '#38bdf8', '#bae6fd', v=> {
      setSeVol(v); sfxCur()
    });
    const s3=VOL_SEL==3;
    uiBox(140, 320, 200, 36, s3?'#5c1118':'#3d0f1a', s3?'#fde047':'#d4af37', s3?2.5:2);
    uiTxt((s3?'▶ ':'')+'タイトルへ戻る', 240, 338, 14, '#fef08a');
    _addH(140, 320, 200, 36, ()=> {
      VOL_SEL=3; sfxBack(); openTitle()
    })
  } else if(ST==7) {
    uiTxt('対戦結果', 240, 30, 24, '#fef08a');
    const totH=_resList.length*56, viewH=248, mx=max0(totH-viewH), rw=mx>0?388:392;
    _clip(36, 58, 416, viewH);
    _resList.forEach(({
      p, rank, w
    }, i)=> {
      const y=62+i*56-RSL.scrollTop; if(y>308||y+48<56)return; uiBox(44, y, rw, 48, rank==1?'#4c1d24':'#1e0d14', rank==1?'#fde047':'#6e4c58', rank==1?2.5:1.5); uiTxt(rank+'位', 72, y+24, 15, rank==1?'#fde047':'#d1d5db'); drwPix(hudP36(p.ch), 104, y+6, 36, 36); uiTxt(`P${p.id} ${CH_NAMES[p.ch]}`, 154, y+24, 14, '#fff7e6', 'left'); uiTxt(`${w}勝`, mx>0?416:418, y+24, 15, '#fde047', 'right')
    });
    X.restore();
    if(mx>0) {
      const th=max(24, 244*viewH/totH), ty=60+(244-th)*(RSL.scrollTop/mx);
      uiScroll(442, 60, 244, ty, th)
    }
    const _n2=typeof NET!='undefined'?NET:{
      role:'', ok:0, pid:1
    }, isNet=(_n2.role=='host'||_n2.role=='guest')&&_n2.ok, hids=isNet?humIdxs():[], tot=hids.length, stObj=_resChamp?window._ng:window._nr, cntRaw=isNet?hids.filter(i=>stObj&&stObj[i+1]).length:0;
    if(_resChamp) {
      if(cntRaw>0)window._ngLast=cntRaw;
      const gd=(tot>0&&window._ngDone)?tot:cntRaw, meNg=isNet&&stObj&&stObj[_n2.pid||1];
      uiBox(70, 318, 160, 38, !RS_SEL?'#991b25':'#2a1118', !RS_SEL?'#fde047':'#9e96a6', !RS_SEL?3:1.5);
      uiTxt('タイトルへ戻る', 150, 337, 13, '#fef08a');
      _addH(70, 318, 160, 38, ()=> {
        sfxOk(); triggerResTitle()
      });
      uiBox(250, 318, 160, 38, meNg?'#1a3b2a':RS_SEL?'#991b25':'#2a1118', RS_SEL?'#fde047':'#9e96a6', RS_SEL?3:1.5);
      uiTxt(isNet?('次のゲームへ '+gd+'/'+tot):'次のゲームへ', 330, 337, 13, '#fef08a');
      _addH(250, 318, 160, 38, ()=> {
        sfxOk(); triggerNextGame()
      })
    } else {
      if(cntRaw>0)window._nrLast=cntRaw;
      const rd=(tot>0&&window._nrDone)?tot:cntRaw, meDone=isNet&&stObj&&stObj[_n2.pid||1];
      uiBox(150, 318, 180, 38, meDone?'#1a3b2a':'#991b25', '#fde047', 2.5);
      uiTxt(isNet?('次のラウンドへ '+rd+'/'+tot):'次のラウンドへ', 240, 337, 14, '#fef08a');
      _addH(150, 318, 180, 38, ()=> {
        sfxOk(); triggerNextRound()
      })
    }
  }
}
// HUD用プレイヤーアイコンを描画する
function hudP(cid) {
  if(!_pf[cid]) {
    const c=document.createElement('canvas');
    c.width=c.height=64;
    drawPortrait(c, cid);
    _pf[cid]=c
  }
  return _pf[cid]
}
// 96pxサイズのキャラクターポートレートを描画する
function hudP96(cid) {
  return hudPS(cid, 96)
}
const _crnC=(()=> {
  const c=document.createElement('canvas'); c.width=19; c.height=13; const x=c.getContext('2d'), f=(col, px, py, w, h)=> {
    x.fillStyle=col; x.fillRect(px, py, w, h)
  }; f('#f59e0b', 1, 6, 17, 6); f('#fde047', 1, 2, 3, 6); f('#fde047', 8, 1, 3, 7); f('#fde047', 15, 2, 3, 6); f('#ef4444', 9, 7, 2, 3); f('#38bdf8', 4, 8, 2, 2); f('#38bdf8', 14, 8, 2, 2); x.strokeStyle='#78350f'; x.lineWidth=1; x.strokeRect(.5, 5.5, 18, 6); return c
})();
// 小サイズのHUD用プレイヤーアイコンを描画する
function hudPS(cid, sz) {
  const k=cid+':'+sz;
  if(!_pfS[k]) {
    const c=document.createElement('canvas');
    c.width=c.height=sz;
    const x=c.getContext('2d');
    x.imageSmoothingEnabled=false;
    x.drawImage(hudP(cid), 0, 0, sz, sz);
    _pfS[k]=c
  }
  return _pfS[k]
}
// 20pxサイズのミニキャラクターアイコンを描画する
function hudP20(cid) {
  return hudPS(cid, 20)
}
// 36pxサイズのキャラクターアイコンを描画する
function hudP36(cid) {
  return hudPS(cid, 36)
}
// 全キャラクターのポートレートをオフスクリーンCanvasにキャッシュする
function cacheAllPortraits() {
  for(const id in CH) {
    hudP(+id);
    hudP20(+id);
    hudP36(+id);
    hudP96(+id)
  }
}
// 初回フレーム落ち防止のため各種スプライトを事前描画する
function warmupSprites() {
  try {
    X.save();
    X.globalAlpha=0;
    for(const id in CH)for(let d=0; d<4; d++)drwP({
      id:0, ch:+id, lb:'', rx:1, ry:1, d, mv:1, al:1
    })
  } catch(e) {
    console.error('warmupSprites', e)
  } finally {
    LBS=[];
    X.restore();
    X.globalAlpha=1
  }
}
// 指定サイズのキャラクターポートレートを描画する
function drawPortrait(cv, cid) {
  const ctx=cv.getContext('2d'), cf=CH[cid];
  ctx.imageSmoothingEnabled=false;
  const p=(x, y, w, h, c)=> {
    ctx.fillStyle=c;
    ctx.fillRect(x|0, y|0, w|0, h|0)
  }, bgs={
    1:['#3a1019', '#6e1d2b'], 2:['#292010', '#5e481a'], 3:['#0d2e21', '#1e6649'], 4:['#13223b', '#2a4b82'], 5:['#122e30', '#2a6f75'], 6:['#0c2a44', '#1d5c91'], 7:['#2a133b', '#592478'], 8:['#1e2129', '#434959']
  }
  [cid];
  p(0, 0, 64, 64, bgs[0]);
  p(4, 4, 56, 56, bgs[1]);
  p(2, 2, 60, 1, 'rgba(255,240,200,.35)');
  p(2, 61, 60, 1, 'rgba(255,240,200,.35)');
  p(2, 2, 1, 60, 'rgba(255,240,200,.35)');
  p(61, 2, 1, 60, 'rgba(255,240,200,.35)');
  if(cf.t=='reimu') {
    p(6, 10, 16, 12, cf.rb2);
    p(7, 11, 14, 10, cf.rb);
    p(42, 10, 16, 12, cf.rb2);
    p(43, 11, 14, 10, cf.rb);
    p(10, 14, 8, 4, cf.rb2);
    p(46, 14, 8, 4, cf.rb2);
    p(22, 12, 20, 8, cf.rb2);
    p(24, 13, 16, 6, cf.rb)
  }
  p(12, 18, 40, 36, cf.h2);
  p(14, 16, 36, 38, cf.h1);
  p(16, 14, 32, 40, cf.h1);
  if(cf.t=='sanae') {
    p(10, 28, 44, 36, cf.h2);
    p(12, 28, 40, 36, cf.h1)
  } else if(cf.t=='reimu'||cf.t=='marisa') {
    p(12, 28, 40, 32, cf.h2);
    p(14, 28, 36, 32, cf.h1)
  }
  p(28, 49, 8, 6, '#ffe6d4');
  p(29, 49, 6, 2, '#eab89c');
  p(14, 54, 36, 10, cf.tp);
  p(16, 53, 32, 11, cf.tp);
  if(cf.t=='reimu'||cf.t=='sanae') {
    p(12, 55, 10, 9, cf.sl1);
    p(42, 55, 10, 9, cf.sl1);
    p(24, 54, 16, 4, '#fff');
    p(26, 58, 12, 2, '#fff');
    p(28, 60, 8, 2, '#fff');
    p(26, 56, 12, 3, cf.ac);
    p(28, 59, 8, 3, cf.ac)
  } else if(cf.t=='marisa') {
    p(24, 54, 16, 4, '#fff');
    p(26, 58, 12, 2, '#fff');
    p(29, 56, 6, 8, '#facc15')
  } else {
    p(24, 54, 16, 4, '#fff');
    p(26, 58, 12, 2, '#fff');
    p(27, 56, 10, 3, cf.ac);
    p(29, 59, 6, 4, cf.ac)
  }
  p(18, 24, 28, 22, '#c99377');
  p(16, 26, 32, 18, '#c99377');
  p(19, 25, 26, 20, '#ffead9');
  p(17, 27, 28, 16, '#ffead9');
  p(22, 45, 20, 3, '#ffead9');
  p(23, 47, 18, 1, '#c99377');
  p(18, 39, 5, 3, '#ffb3ba');
  p(41, 39, 5, 3, '#ffb3ba');
  p(19, 40, 3, 1, '#ff8c9a');
  p(42, 40, 3, 1, '#ff8c9a');
  const eye=ex=> {
    p(ex, 30, 9, 9, '#fff');
    p(ex+1, 31, 7, 8, cf.e2);
    p(ex+2, 32, 5, 6, cf.e1);
    p(ex+3, 33, 3, 4, '#2a1824');
    p(ex+2, 37, 5, 1, '#ffe8ef');
    p(ex+1, 31, 2, 2, '#fff');
    p(ex+6, 36, 1, 1, '#fff');
    p(ex-1, 29, 11, 2, '#36222c');
    p(ex, 28, 9, 1, '#36222c');
    p(ex+1, 25, 7, 1, cf.h2)
  };
  eye(20);
  eye(35);
  p(31, 39, 2, 1, '#e0a68b');
  p(29, 43, 6, 1, '#c46d68');
  p(30, 44, 4, 1, '#c46d68');
  p(16, 16, 32, 10, cf.h2);
  p(17, 15, 30, 10, cf.h1);
  p(14, 20, 36, 8, cf.h1);
  p(15, 24, 6, 8, cf.h1);
  p(22, 23, 4, 6, cf.h1);
  p(29, 22, 6, 6, cf.h1);
  p(38, 23, 4, 6, cf.h1);
  p(43, 24, 6, 8, cf.h1);
  p(19, 19, 8, 2, cf.hh);
  p(37, 19, 8, 2, cf.hh);
  p(14, 26, 4, 22, cf.h2);
  p(15, 26, 3, 21, cf.h1);
  p(46, 26, 4, 22, cf.h2);
  p(46, 26, 3, 21, cf.h1);
  if(cf.t=='reimu') {
    p(13, 38, 5, 12, '#cbd5e1');
    p(14, 39, 3, 10, '#fff');
    p(46, 38, 5, 12, '#cbd5e1');
    p(47, 39, 3, 10, '#fff');
    p(13, 36, 6, 3, cf.rb);
    p(45, 36, 6, 3, cf.rb)
  } else if(cf.t=='marisa') {
    p(6, 16, 52, 5, '#15111c');
    p(8, 17, 48, 3, '#2c2638');
    p(16, 10, 32, 7, '#15111c');
    p(18, 6, 26, 6, '#241f2e');
    p(22, 3, 16, 4, '#15111c');
    p(17, 14, 30, 3, '#fff');
    p(29, 12, 6, 5, '#facc15')
  } else if(cf.t=='sanae') {
    p(14, 14, 10, 8, '#175e34');
    p(15, 15, 8, 6, '#34b364');
    p(15, 12, 3, 3, '#34b364');
    p(20, 12, 3, 3, '#34b364');
    p(16, 13, 1, 1, '#fff');
    p(21, 13, 1, 1, '#fff');
    p(46, 24, 3, 18, '#3b73d6');
    p(48, 30, 3, 6, '#3b73d6')
  } else if(cf.t=='youmu') {
    p(18, 10, 28, 6, '#18181b');
    p(20, 12, 24, 2, '#3f3f46');
    p(46, 12, 10, 10, '#f8fafc');
    p(48, 14, 6, 6, '#d1fae5')
  } else if(cf.t=='cirno') {
    p(12, 10, 16, 8, '#0284c7');
    p(36, 10, 16, 8, '#0284c7');
    p(24, 12, 16, 6, '#38bdf8');
    p(14, 12, 10, 4, '#bae6fd');
    p(40, 12, 10, 4, '#bae6fd')
  } else if(cf.t=='reisen') {
    p(16, 2, 8, 16, '#e9d5ff');
    p(18, 4, 4, 12, '#f472b6');
    p(40, 2, 8, 16, '#e9d5ff');
    p(42, 4, 4, 12, '#f472b6');
    p(14, 12, 6, 4, '#ef4444')
  } else if(cf.t=='aya') {
    p(22, 6, 20, 10, '#dc2626');
    p(24, 8, 16, 6, '#991b1b');
    p(28, 4, 8, 4, '#18181b')
  } else {
    p(16, 14, 32, 5, '#94a3b8');
    p(18, 12, 28, 5, '#fff');
    p(22, 10, 20, 3, '#fff');
    p(12, 40, 6, 4, '#34b364');
    p(46, 40, 6, 4, '#34b364')
  }
}
// キャラ選択画面の各キャラクタープレビューを描画する
function drawCharPreviews() {
  CSEL.querySelectorAll('canvas[data-prev]').forEach(cv=> {
    const x=cv.getContext('2d'); x.imageSmoothingEnabled=false; x.clearRect(0, 0, cv.width, cv.height); x.drawImage(hudP(+cv.dataset.prev), 0, 0, cv.width, cv.height)
  })
}
// ステージ選択画面のステージプレビューを描画する
function drawStagePreview(n, cv) {
  n++;
  cv=cv||$('spv');
  if(!cv)return;
  const ctx=cv.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const p=(x, y, w, h, c)=> {
    ctx.fillStyle=c;
    ctx.fillRect(x|0, y|0, w|0, h|0)
  }, fr=()=> {
    p(0, 0, 128, 2, 'rgba(243,210,122,.7)');
    p(0, 126, 128, 2, 'rgba(243,210,122,.7)');
    p(0, 0, 2, 128, 'rgba(243,210,122,.7)');
    p(126, 0, 2, 128, 'rgba(243,210,122,.7)')
  };
  if(n==1) {
    p(0, 0, 128, 56, '#f29cb8');
    p(0, 20, 128, 36, '#ffd1dc');
    p(0, 42, 128, 20, '#ffeef2');
    p(84, 12, 24, 24, '#fff7d6');
    p(86, 14, 20, 20, '#fffbeb');
    p(0, 56, 128, 72, '#c9bc9f');
    p(44, 56, 40, 72, '#b3a898');
    p(48, 56, 32, 72, '#d6ccc0');
    for(let y=60; y<128; y+=12)p(48, y, 32, 2, '#998e7f');
    p(14, 42, 100, 10, '#3b1a14');
    p(18, 44, 92, 6, '#c9322c');
    p(24, 52, 80, 6, '#8c1f1f');
    p(30, 58, 12, 48, '#c9322c');
    p(32, 58, 3, 48, '#e04f46');
    p(86, 58, 12, 48, '#c9322c');
    p(88, 58, 3, 48, '#e04f46');
    p(26, 102, 20, 8, '#4a3c35');
    p(82, 102, 20, 8, '#4a3c35');
    p(58, 52, 12, 14, '#d4af37');
    p(60, 54, 8, 10, '#f2ece1');
    p(63, 56, 2, 6, '#b82925');
    [[12, 28], [28, 18], [108, 26], [96, 68], [22, 88], [112, 92], [62, 32]].forEach(([sx, sy])=> {
      p(sx, sy, 4, 3, '#ffb3c6'); p(sx+1, sy+1, 2, 2, '#ffe4ec')
    })
  } else if(n==2) {
    p(0, 0, 128, 60, '#1f0814');
    p(0, 22, 128, 38, '#4a1228');
    p(0, 44, 128, 18, '#781c32');
    p(46, 8, 36, 36, '#b91c3e');
    p(48, 10, 32, 32, '#f43f5e');
    p(52, 14, 24, 24, '#ffe4e6');
    p(12, 32, 104, 48, '#2b232e');
    p(18, 36, 92, 40, '#44384a');
    p(24, 42, 16, 24, '#4a0e1e');
    p(26, 44, 12, 20, '#facc15');
    p(88, 42, 16, 24, '#4a0e1e');
    p(90, 44, 12, 20, '#facc15');
    p(54, 48, 20, 32, '#1c1621');
    p(56, 50, 16, 28, '#6e1d32');
    p(63, 50, 2, 28, '#d4af37');
    p(10, 20, 16, 16, '#1f0c14');
    p(18, 12, 2, 12, '#1f0c14');
    p(102, 20, 16, 16, '#1f0c14');
    p(108, 12, 2, 12, '#1f0c14');
    p(0, 80, 128, 48, '#36303d');
    p(42, 80, 44, 48, '#781c32');
    p(44, 80, 2, 48, '#c9a24b');
    p(82, 80, 2, 48, '#c9a24b')
  } else if(n==3) {
    p(0, 0, 128, 128, '#0c1a14');
    p(0, 24, 128, 44, '#142e22');
    p(0, 68, 128, 60, '#162b20');
    [[8, 14, 20, 76], [36, 8, 16, 68], [82, 12, 18, 72], [104, 4, 22, 82]].forEach(([tx, ty, tw, th])=> {
      p(tx, ty, tw, th, '#261d15'); p(tx+3, ty, tw-6, th, '#3b2e22'); p(tx+5, ty, 3, th, '#524030')
    });
    p(40, 66, 48, 38, '#cbd5e1');
    p(44, 68, 40, 34, '#e2e8f0');
    p(56, 82, 16, 22, '#524030');
    p(24, 52, 80, 16, '#3b1c5c');
    p(34, 38, 60, 16, '#6d28d9');
    p(46, 24, 36, 16, '#8b5cf6');
    p(58, 14, 12, 12, '#6d28d9');
    p(40, 46, 6, 6, '#67e8f9');
    p(74, 40, 6, 6, '#67e8f9');
    p(56, 30, 5, 5, '#a78bfa');
    [[18, 96], [92, 92], [106, 108], [30, 112], [64, 118]].forEach(([fx, fy])=> {
      p(fx, fy, 10, 8, '#6d28d9'); p(fx+3, fy+8, 4, 6, '#cbd5e1'); p(fx+2, fy+2, 2, 2, '#67e8f9')
    })
  } else if(n==4) {
    p(0, 0, 128, 16, '#0284c7');
    p(0, 16, 128, 16, '#0ea5e9');
    p(0, 32, 128, 14, '#38bdf8');
    p(0, 46, 128, 14, '#7dd3fc');
    p(0, 60, 128, 12, '#e0f2fe');
    p(12, 12, 24, 4, '#f8fafc');
    p(16, 9, 14, 3, '#fff');
    p(86, 16, 28, 4, '#f8fafc');
    p(92, 13, 16, 3, '#fff');
    for(let i=0; i<22; i++) {
      p(24-i, 42+i, 2+i*2, 2, '#3b82f6');
      p(24-i, 42+i, 2+i, 2, '#60a5fa')
    }
    for(let i=0; i<18; i++) {
      p(96-i, 40+i, 2+i*2, 2, '#2563eb');
      p(96-i, 40+i, 2+i, 2, '#60a5fa')
    }
    p(22, 42, 4, 4, '#f8fafc');
    p(94, 40, 4, 4, '#f8fafc');
    p(0, 56, 128, 18, '#bae6fd');
    p(0, 60, 128, 14, '#e0f2fe');
    [[0, 52, 26, 12], [18, 48, 28, 16], [42, 53, 24, 12], [62, 49, 30, 15], [86, 52, 28, 12], [108, 49, 22, 15]].forEach(([cx, cy, cw, ch])=> {
      p(cx, cy+2, cw, ch, '#93c5fd'); p(cx+1, cy, cw-2, ch-1, '#e0f2fe'); p(cx+3, cy-1, cw-6, 4, '#fff')
    });
    p(0, 68, 128, 60, '#2e7d5b');
    p(0, 68, 128, 6, '#3da374');
    p(44, 72, 40, 56, '#cbd5d8');
    p(48, 72, 32, 56, '#dae3e6');
    for(let y=78; y<128; y+=10)p(48, y, 32, 2, '#9eb0b5');
    p(22, 46, 84, 8, '#134e4a');
    p(24, 47, 80, 5, '#0d9488');
    p(28, 45, 72, 3, '#2dd4bf');
    p(28, 54, 72, 6, '#b58d2b');
    p(30, 55, 68, 4, '#d4b483');
    p(36, 60, 10, 40, '#a88654');
    p(37, 60, 4, 40, '#e0c496');
    p(82, 60, 10, 40, '#a88654');
    p(83, 60, 4, 40, '#e0c496');
    p(58, 54, 12, 13, '#134e4a');
    p(60, 56, 8, 9, '#2dd4bf');
    p(63, 58, 2, 5, '#f8fafc');
    p(12, 92, 16, 12, '#526166');
    p(16, 78, 8, 14, '#d4b483');
    p(100, 92, 16, 12, '#526166');
    p(104, 78, 8, 14, '#d4b483');
    p(14, 72, 8, 4, '#f8fafc');
    p(106, 72, 8, 4, '#f8fafc');
    p(16, 66, 4, 6, '#2a9d8f');
    p(108, 66, 4, 6, '#2a9d8f')
  } else if(n==5) {
    p(0, 0, 128, 128, '#0f1f18');
    p(0, 0, 128, 54, '#181838');
    p(82, 10, 28, 28, '#fde047');
    p(85, 13, 22, 22, '#fef9c3');
    [[10, 0], [24, 0], [40, 0], [112, 0]].forEach(([bx])=> {
      p(bx, 0, 6, 74, '#15803d'); p(bx+2, 0, 2, 74, '#4ade80')
    });
    p(0, 68, 128, 60, '#1e3a2f');
    p(42, 68, 44, 60, '#d6d3d1');
    p(46, 68, 36, 60, '#e7e5e4');
    p(18, 44, 92, 28, '#3f2a1d');
    p(24, 48, 80, 22, '#f8fafc');
    p(28, 52, 20, 16, '#fef08a');
    p(80, 52, 20, 16, '#fef08a');
    p(54, 48, 20, 22, '#7f1d1d');
    p(14, 40, 100, 8, '#1c1917');
    p(22, 34, 84, 6, '#292524')
  } else if(n==6) {
    p(0, 0, 128, 128, '#0c2a3e');
    p(0, 0, 128, 48, '#1e4d6b');
    p(0, 26, 128, 22, '#3b7394');
    p(0, 40, 128, 16, '#7ba6bd');
    for(let i=0; i<30; i++) {
      p(22-i, 34+i, 18+i*2, 2, '#1e3a2f');
      p(96-i, 30+i, 22+i*2, 2, '#264a3b')
    }
    p(0, 52, 128, 76, '#0f3b54');
    p(0, 66, 128, 62, '#155170');
    p(0, 86, 128, 42, '#1a658c');
    for(let y=58; y<128; y+=10)p((y*7)%40, y, 26, 2, '#3882a8');
    for(let y=62; y<128; y+=14)p(60+(y*5)%40, y, 30, 2, '#5ba4c7');
    p(16, 80, 32, 20, '#265c3e');
    p(18, 78, 28, 16, '#3a8257');
    p(84, 72, 26, 16, '#265c3e');
    p(86, 70, 22, 12, '#3a8257');
    p(46, 96, 36, 14, '#6b5344');
    p(48, 94, 32, 12, '#8c6e5b');
    p(0, 38, 128, 12, 'rgba(220,238,245,.42)');
    p(0, 48, 128, 14, 'rgba(220,238,245,.28)');
    p(12, 56, 48, 10, 'rgba(240,248,255,.35)');
    p(68, 60, 52, 10, 'rgba(240,248,255,.32)')
  } else if(n==7) {
    p(0, 0, 128, 128, '#292524');
    p(0, 0, 128, 52, '#ea580c');
    p(0, 22, 128, 30, '#fb923c');
    p(0, 44, 128, 14, '#fde047');
    for(let i=0; i<36; i++)p(20-i, 42+i, 20+i*2, 2, '#44403c');
    for(let i=0; i<44; i++)p(92-i, 34+i, 24+i*2, 2, '#57534e');
    p(0, 66, 128, 62, '#3f3f46');
    p(48, 54, 18, 74, '#38bdf8');
    p(52, 54, 10, 74, '#bae6fd');
    [[14, 72], [96, 80], [26, 104], [104, 108]].forEach(([rx, ry])=> {
      p(rx, ry, 14, 8, '#dc2626'); p(rx+2, ry-3, 10, 5, '#f97316')
    })
  } else if(n==8) {
    p(0, 0, 128, 128, '#3b1c2e');
    p(0, 0, 128, 56, '#1e1b38');
    p(0, 32, 128, 24, '#4c1d3d');
    p(0, 56, 128, 72, '#d6d3d1');
    for(let y=64; y<128; y+=10)p(36, y, 56, 2, '#a8a29e');
    p(10, 36, 28, 44, '#78350f');
    p(6, 24, 36, 24, '#f472b6');
    p(12, 18, 24, 18, '#fbcfe8');
    p(90, 36, 28, 44, '#78350f');
    p(86, 24, 36, 24, '#f472b6');
    p(92, 18, 24, 18, '#fbcfe8');
    p(46, 44, 36, 26, '#1e293b');
    p(50, 48, 28, 18, '#f8fafc');
    p(42, 38, 44, 8, '#0f172a');
    [[24, 84], [82, 92], [60, 26], [104, 64], [40, 68]].forEach(([sx, sy])=> {
      p(sx, sy, 4, 3, '#fbcfe8'); p(sx+1, sy+1, 2, 2, '#fff')
    })
  } else if(n==9) {
    p(0, 0, 128, 128, '#1a0d16');
    for(let y=0; y<8; y++)for(let x=0; x<8; x++)p(x*16, y*16, 16, 16, (x+y)%2?'#2c1420':'#3d1c2b');
    p(44, 20, 40, 12, '#f3d27a');
    p(72, 32, 12, 24, '#f3d27a');
    p(58, 54, 26, 12, '#f3d27a');
    p(58, 66, 12, 16, '#f3d27a');
    p(58, 92, 12, 12, '#f3d27a');
    p(46, 22, 36, 8, '#fff7e6');
    p(74, 30, 8, 24, '#fff7e6');
    p(60, 56, 22, 8, '#fff7e6');
    p(60, 64, 8, 16, '#fff7e6');
    p(60, 94, 8, 8, '#fff7e6')
  }
  fr()
}
// 指定Canvasコンテキスト上にアイテムアイコンを描画する
function drawItemOn(ctx, type, ox=0, oy=0) {
  const st={
    bomb:['#2b4a8c', '#4169bd', '#1c3161', '#f5d042'], fire:['#9e2b2b', '#c94040', '#6e1b1b', '#fce077'], speed:['#267346', '#3a9e64', '#184d2e', '#f5d042'], kick:['#663094', '#8a46c4', '#431e63', '#f5d042'], pierce:['#9f1239', '#e11d48', '#4c0519', '#fde047'], remote:['#0f766e', '#14b8a6', '#134e4a', '#fef08a'], mine:['#475569', '#64748b', '#1e293b', '#facc15'], skull:['#2b2633', '#473f54', '#18141f', '#c084fc'], spell:['#7f101d', '#b91c3e', '#450a0a', '#fde047']
  }
  [type], r=(x, y, w, h, c)=> {
    ctx.fillStyle=c;
    ctx.fillRect(ox+x, oy+y, w, h)
  }, cx=16, y=4;
  r(6, y, 20, 24, st[2]);
  r(4, y+2, 24, 20, st[2]);
  r(6, y+1, 20, 21, st[1]);
  r(5, y+2, 22, 19, st[1]);
  r(6, y+2, 20, 20, st[0]);
  r(7, y+2, 18, 2, 'rgba(255,255,255,.22)');
  if(type=='bomb') {
    r(cx-5, y+8, 10, 10, '#1b2436');
    r(cx-6, y+9, 12, 8, '#1b2436');
    r(cx-4, y+9, 5, 5, '#3b4c6b');
    r(cx-3, y+10, 2, 2, '#e2e8f0');
    r(cx, y+5, 3, 3, '#cbd5e1');
    r(cx+3, y+4, 3, 3, '#f97316');
    r(cx+4, y+5, 1, 1, '#fef08a')
  } else if(type=='fire') {
    r(cx-4, y+11, 8, 8, '#ea580c');
    r(cx-3, y+8, 6, 11, '#ea580c');
    r(cx-1, y+6, 2, 3, '#ea580c');
    r(cx-2, y+12, 4, 6, '#facc15');
    r(cx-1, y+10, 2, 3, '#facc15');
    r(cx-1, y+14, 2, 3, '#fef9c3')
  } else if(type=='speed') {
    r(cx-5, y+7, 5, 10, '#f1f5f9');
    r(cx-5, y+13, 11, 5, '#f1f5f9');
    r(cx-5, y+16, 11, 2, '#22c55e');
    r(cx-5, y+7, 5, 2, '#cbd5e1')
  } else if(type=='kick') {
    r(cx-5, y+7, 5, 10, '#facc15');
    r(cx-5, y+13, 11, 5, '#facc15');
    r(cx-5, y+16, 11, 2, '#ef4444');
    r(cx-5, y+7, 5, 2, '#fef08a')
  } else if(type=='pierce') {
    r(cx-6, y+11, 12, 3, '#fde047');
    r(cx+3, y+9, 3, 7, '#fde047');
    r(cx-5, y+12, 9, 1, '#fff');
    r(cx-2, y+7, 4, 11, '#ef4444')
  } else if(type=='remote') {
    r(cx-4, y+8, 8, 10, '#1e293b');
    r(cx-1, y+5, 2, 3, '#94a3b8');
    r(cx-2, y+10, 4, 3, '#ef4444');
    r(cx-2, y+14, 4, 2, '#22c55e')
  } else if(type=='mine') {
    r(cx-6, y+11, 12, 5, '#334155');
    r(cx-4, y+9, 8, 2, '#475569');
    r(cx-2, y+8, 4, 2, '#ef4444');
    r(cx-1, y+9, 2, 1, '#fde047')
  } else if(type=='spell') {
    r(cx-5, y+5, 10, 14, '#fde047');
    r(cx-4, y+6, 8, 12, '#fff7e6');
    r(cx-2, y+8, 4, 2, '#e11d48');
    r(cx-1, y+8, 2, 8, '#e11d48');
    r(cx-3, y+11, 6, 2, '#e11d48')
  } else {
    r(cx-5, y+6, 10, 8, '#e2e8f0');
    r(cx-6, y+7, 12, 6, '#e2e8f0');
    r(cx-3, y+14, 6, 4, '#e2e8f0');
    r(cx-4, y+9, 3, 3, '#18141f');
    r(cx+1, y+9, 3, 3, '#18141f');
    r(cx-1, y+12, 2, 2, '#18141f')
  }
  return st[3]
}
// 爆弾スプライト本体の生描画を行う
function _drwBRaw(px, py, v, isBorder) {
  const B=c=> {
    F(c, px+1, py, T-2, T);
    X.fillRect(px, py+1, T, T-2)
  };
  if(CUR_STAGE.id=='eientei') {
    if(v==1) {
      if(isBorder) {
        B('#0f2419');
        F('#166534', px+2, py+2, T-4, T-4);
        F('#4ade80', px+4, py+2, 4, T-4);
        F('#4ade80', px+16, py+2, 4, T-4);
        F('#14532d', px+2, py+22, T-4, 8);
        F('#fde047', px+12, py+6, 8, 6)
      } else {
        B('#1c1917');
        F('#44403c', px+2, py+2, T-4, 22);
        F('#78716c', px+3, py+2, T-6, 3);
        F('#292524', px+2, py+24, T-4, 6);
        F('#e7e5e4', px+8, py+6, T-16, 14);
        F('#fef08a', px+10, py+8, T-20, 10);
        F('#dc2626', px+15, py+8, 2, 10)
      }
    } else {
      B('#3b2a1a');
      F('#78552b', px+2, py+2, T-4, 22);
      F('#a37b45', px+3, py+2, T-6, 2);
      F('#523a1d', px+2, py+24, T-4, 6)
    }
    return
  }
  if(CUR_STAGE.id=='mistlake') {
    if(v==1) {
      if(isBorder) {
        B('#132a26');
        F('#234a3f', px+2, py+2, T-4, 22);
        F('#3b735c', px+4, py+3, T-8, 4);
        F('#1a3830', px+2, py+24, T-4, 6);
        F('#528c72', px+6, py+8, 10, 5);
        F('#487a64', px+18, py+12, 8, 4)
      } else {
        B('#1e2f38');
        F('#48616e', px+2, py+2, T-4, 22);
        F('#7493a3', px+4, py+3, T-8, 4);
        F('#2c404a', px+2, py+24, T-4, 6);
        F('#2d6a4f', px+4, py+2, 10, 5);
        F('#40916c', px+5, py+3, 6, 3);
        F('#7ba6bd', px+16, py+9, 8, 4)
      }
    } else {
      B('#3b2a1e');
      F('#755338', px+2, py+2, T-4, 22);
      F('#9c7352', px+3, py+2, T-6, 3);
      F('#4f3826', px+2, py+24, T-4, 6);
      F('#3b2a1e', px+2, py+9, T-4, 2);
      F('#3b2a1e', px+2, py+16, T-4, 2);
      F('#a3b8ad', px+6, py+4, 4, 2);
      F('#a3b8ad', px+20, py+19, 4, 2)
    }
    return
  }
  if(CUR_STAGE.id=='youkai') {
    if(v==1) {
      if(isBorder) {
        B('#1c1917');
        F('#57534e', px+2, py+2, T-4, 22);
        F('#78716c', px+3, py+2, T-6, 4);
        F('#44403c', px+2, py+24, T-4, 6);
        F('#dc2626', px+6, py+6, T-12, 10);
        F('#f97316', px+8, py+8, T-16, 6)
      } else {
        B('#292524');
        F('#78716c', px+2, py+2, T-4, 22);
        F('#a8a29e', px+3, py+2, T-6, 3);
        F('#44403c', px+2, py+24, T-4, 6);
        F('#ea580c', px+10, py+8, 12, 8);
        F('#fde047', px+12, py+10, 8, 4)
      }
    } else {
      B('#431407');
      F('#9a3412', px+2, py+2, T-4, 22);
      F('#f97316', px+3, py+2, T-6, 2);
      F('#7c2d12', px+2, py+24, T-4, 6)
    }
    return
  }
  if(CUR_STAGE.id=='hakugyoku') {
    if(v==1) {
      if(isBorder) {
        B('#1e1b2e');
        F('#475569', px+2, py+2, T-4, 22);
        F('#94a3b8', px+3, py+2, T-6, 3);
        F('#334155', px+2, py+24, T-4, 6);
        F('#f472b6', px+6, py+6, T-12, 10);
        F('#fbcfe8', px+8, py+8, T-16, 6)
      } else {
        B('#27272a');
        F('#d6d3d1', px+2, py+2, T-4, 22);
        F('#f5f5f4', px+3, py+2, T-6, 3);
        F('#a8a29e', px+2, py+24, T-4, 6);
        F('#ec4899', px+10, py+8, 12, 10);
        F('#fdf2f8', px+12, py+10, 8, 6)
      }
    } else {
      B('#4c1d3d');
      F('#9d174d', px+2, py+2, T-4, 22);
      F('#f472b6', px+3, py+2, T-6, 2);
      F('#831843', px+2, py+24, T-4, 6)
    }
    return
  }
  if(CUR_STAGE.id=='moriya') {
    if(v==1) {
      if(isBorder) {
        B('#102026');
        F('#1f474f', px+1, py+1, T-2, T-2);
        F('#d4b483', px+2, py+2, T-4, 22);
        F('#e8cfa5', px+3, py+2, T-6, 3);
        F('#8a6f47', px+2, py+24, T-4, 6);
        F('#1d6b6e', px+6, py+6, T-12, 14);
        F('#2a9d8f', px+7, py+7, T-14, 12);
        F('#f8fafc', px+14, py+8, 4, 4);
        X.fillRect(px+13, py+12, 3, 3);
        X.fillRect(px+16, py+14, 3, 3);
        [[3, 3], [T-6, 3], [3, 20], [T-6, 20]].forEach(([rx, ry])=> {
          F('#b58d2b', px+rx, py+ry, 3, 3); F('#f3d87a', px+rx, py+ry, 2, 2)
        })
      } else {
        B('#132226');
        F('#526166', px+3, py+24, T-6, 6);
        F('#788c94', px+4, py+24, T-8, 2);
        F('#c4a474', px+7, py+4, 18, 20);
        F('#e0c496', px+9, py+4, 6, 20);
        F('#8c6f46', px+22, py+4, 3, 20);
        F('#a89060', px+6, py+10, 20, 4);
        F('#e8d5a8', px+7, py+10, 18, 2);
        F('#f8fafc', px+11, py+14, 3, 4);
        X.fillRect(px+18, py+14, 3, 4);
        F('#2a9d8f', px+14, py+5, 4, 3)
      }
    } else {
      B('#182b2e');
      F('#2a5257', px+1, py+1, T-2, T-2);
      F('#3b7a75', px+2, py+2, T-4, 22);
      F('#52a39b', px+3, py+2, T-6, 2);
      F('#1d3b3e', px+2, py+24, T-4, 6)
    }
    return
  }
  if(CUR_STAGE.id=='magic') {
    if(v==1) {
      if(isBorder) {
        B('#0e1a12');
        F('#24301f', px+1, py+1, T-2, T-2);
        F('#3b2e22', px+2, py+2, T-4, 22);
        F('#524030', px+4, py+2, 4, 22);
        X.fillRect(px+14, py+2, 5, 22);
        X.fillRect(px+24, py+2, 4, 22);
        F('#261d15', px+2, py+24, T-4, 6);
        F('#1f5c35', px+2, py+2, T-4, 6);
        F('#328c52', px+4, py+2, 10, 4);
        X.fillRect(px+18, py+3, 10, 4);
        F('#6ee7b7', px+7, py+4, 2, 2);
        X.fillRect(px+23, py+5, 2, 2);
        F('#a78bfa', px+15, py+14, 2, 2)
      } else {
        B('#121f18');
        F('#1f472e', px+4, py+24, T-8, 6);
        F('#2d6a4f', px+6, py+24, T-12, 2);
        F('#cbd5e1', px+11, py+15, 10, 10);
        F('#94a3b8', px+18, py+15, 3, 10);
        F('#f8fafc', px+12, py+16, 3, 8);
        F('#3b1c5c', px+4, py+6, T-8, 10);
        X.fillRect(px+7, py+3, T-14, 4);
        F('#6d28d9', px+5, py+7, T-10, 7);
        X.fillRect(px+8, py+4, T-16, 4);
        F('#8b5cf6', px+8, py+5, 10, 4);
        F('#67e8f9', px+8, py+9, 3, 3);
        X.fillRect(px+18, py+7, 3, 3);
        X.fillRect(px+13, py+11, 2, 2);
        F('#ecfeff', px+9, py+10, 1, 1);
        X.fillRect(px+19, py+8, 1, 1)
      }
    } else {
      B('#13261a');
      F('#1e4d30', px+1, py+1, T-2, T-2);
      F('#2e7548', px+2, py+2, T-4, 22);
      F('#459c62', px+3, py+2, T-6, 2);
      F('#143621', px+2, py+24, T-4, 6)
    }
    return
  }
  if(CUR_STAGE.id=='kouma') {
    if(v==1) {
      if(isBorder) {
        B('#1f0c14');
        F('#4a1525', px+1, py+1, T-2, T-2);
        F('#6e1d32', px+2, py+2, T-4, 22);
        F('#8c2640', px+3, py+2, T-6, 3);
        X.fillRect(px+2, py+3, 2, 19);
        F('#2b232e', px+2, py+24, T-4, 6);
        F('#44384a', px+2, py+24, T-4, 2);
        F('#3b101d', px+6, py+6, T-12, 14);
        F('#9e96a6', px+15, py+8, 2, 10);
        X.fillRect(px+11, py+11, 10, 2);
        F('#d1cbd6', px+15, py+8, 1, 9);
        X.fillRect(px+11, py+11, 9, 1);
        [[3, 3], [T-6, 3], [3, 20], [T-6, 20]].forEach(([rx, ry])=> {
          F('#26212b', px+rx, py+ry, 3, 3); F('#8a8294', px+rx, py+ry, 2, 2)
        })
      } else {
        B('#1c1621');
        F('#3b3242', px+2, py+2, T-4, 22);
        F('#564a61', px+3, py+2, T-6, 3);
        F('#27202b', px+2, py+24, T-4, 6);
        F('#43384a', px+2, py+24, T-4, 2);
        F('#4a0e1e', px+8, py+6, T-16, 14);
        F('#b91c3e', px+10, py+8, T-20, 10);
        F('#f43f5e', px+12, py+9, 4, 6);
        F('#ffe4e6', px+13, py+10, 2, 3);
        F('#9e96a6', px+15, py+6, 2, 14);
        X.fillRect(px+8, py+12, T-16, 2)
      }
    } else {
      B('#261311');
      F('#4f2622', px+1, py+1, T-2, T-2);
      F('#753a34', px+2, py+2, T-4, 22);
      F('#944e47', px+3, py+2, T-6, 2);
      F('#381a17', px+2, py+24, T-4, 6)
    }
    return
  }
  if(CUR_STAGE.id=='hakurei') {
    if(v==1) {
      if(isBorder) {
        B('#3b1a14');
        F('#8c1f1f', px+1, py+1, T-2, T-2);
        F('#c9322c', px+2, py+2, T-4, 22);
        F('#e04f46', px+3, py+2, T-6, 3);
        X.fillRect(px+2, py+3, 2, 19);
        F('#4a3c35', px+2, py+24, T-4, 6);
        F('#6e5c52', px+2, py+24, T-4, 2);
        F('#f2ece1', px+6, py+6, T-12, 14);
        F('#d4c9b8', px+6, py+6, T-12, 2);
        X.fillRect(px+6, py+6, 2, 12);
        F('#b82925', px+15, py+6, 2, 14);
        X.fillRect(px+6, py+12, T-12, 2);
        [[3, 3], [T-6, 3], [3, 20], [T-6, 20]].forEach(([rx, ry])=> {
          F('#9e781f', px+rx, py+ry, 3, 3); F('#f2d16b', px+rx, py+ry, 2, 2)
        })
      } else {
        B('#2a2c29');
        F('#4d504a', px+3, py+24, T-6, 6);
        F('#6b6f67', px+4, py+24, T-8, 2);
        F('#5c5f58', px+11, py+18, 10, 6);
        F('#7c8077', px+12, py+18, 4, 6);
        F('#3d403a', px+8, py+11, 16, 7);
        F('#f59e0b', px+12, py+12, 8, 5);
        F('#fef08a', px+14, py+13, 4, 3);
        F('#4a4d47', px+4, py+6, T-8, 5);
        F('#6e7369', px+5, py+6, T-10, 2);
        F('#3d403a', px+2, py+9, T-4, 3);
        F('#6e7369', px+13, py+2, 6, 4);
        F('#9aa095', px+14, py+2, 3, 2);
        F('#4d7c3f', px+4, py+7, 4, 2);
        X.fillRect(px+22, py+25, 5, 2);
        F('#6ca358', px+5, py+7, 2, 1);
        X.fillRect(px+23, py+25, 2, 1)
      }
    } else {
      B('#402815');
      F('#784d27', px+1, py+1, T-2, T-2);
      F('#c4955e', px+2, py+2, T-4, 22);
      F('#d9b07c', px+3, py+2, T-6, 2);
      F('#633d1d', px+2, py+24, T-4, 6)
    }
  }
}
const _blkC={
};
// 爆弾（通常・特殊）をアニメーション付きで描画する
function drwB(px, py, v, isBorder) {
  const k=CUR_STAGE.id+'_'+v+'_'+(isBorder?1:0);
  let c=_blkC[k];
  if(!c) {
    c=CE('canvas');
    c.width=c.height=T;
    const ox=X;
    X=c.getContext('2d');
    X.imageSmoothingEnabled=false;
    _drwBRaw(0, 0, v, isBorder);
    X=ox;
    _blkC[k]=c
  }
  X.drawImage(c, px, py)
}
// プレイヤーキャラクターを状態・向き・演出付きで描画する
function drwP(p) {
  if(p.invb>0&&((TM*16|0)&1))return;
  const cf=CH[p.ch??p.id], cx=round(p.rx*T+OX+16), by=round(p.ry*T+OY+28), d=p.d, stp=p.mv?(TM*10+p.id|0)%4:0, bob=WIN?round(abs(sin(TM*10))*10):(stp===1||stp===3)?1:0, lf=stp===1?2:stp===3?-2:0, x0=cx-16, y0=by-62-bob;
  F('rgba(15,25,18,.32)', cx-10, by-3, 20, 4);
  X.fillRect(cx-8, by-4, 16, 6);
  const flO=isSn()&&(p.fl||0)>0, ox=X, rx=x0-8, ry=y0-6;
  if(flO) {
    _rbX.clearRect(0, 0, 48, 72);
    _rbX.save();
    _rbX.translate(-rx, -ry);
    X=_rbX
  }
  const r=(ix, iy, w, h, c)=>F(c, x0+ix, y0+iy, w, h), drawFront=back=> {
    if(cf.t=='reisen') {
      r(10, 4, 4, 11, '#e9d5ff');
      r(11, 5, 2, 9, '#f472b6');
      r(18, 4, 4, 11, '#e9d5ff');
      r(19, 5, 2, 9, '#f472b6')
    }
    if(cf.t=='marisa'&&back) {
      r(11, 3, 10, 3, '#1a1821');
      r(9, 6, 14, 4, '#25222e');
      r(7, 10, 18, 4, '#1a1821');
      r(8, 12, 16, 2, '#e2e8f0');
      r(4, 14, 24, 3, '#25222e');
      r(2, 16, 28, 2, '#121017')
    }
    if(cf.t=='reimu') {
      r(4, 9, 7, 7, cf.rb);
      r(5, 10, 5, 5, cf.rb2);
      r(21, 9, 7, 7, cf.rb);
      r(22, 10, 5, 5, cf.rb2);
      r(11, 12, 10, 4, cf.rb);
      r(14, 12, 4, 4, cf.rb2);
      if(back) {
        r(7, 16, 4, 10, cf.rb);
        r(21, 16, 4, 10, cf.rb);
        r(8, 17, 2, 8, cf.rb2);
        r(22, 17, 2, 8, cf.rb2)
      }
    }
    r(7, 15, 18, 22, cf.h2);
    r(8, 16, 16, 20, cf.h1);
    if(cf.t=='sanae') {
      r(5, 20, 22, 25, cf.h2);
      r(6, 21, 20, 23, cf.h1);
      r(7, 22, 18, 4, cf.hh)
    } else if(cf.t=='reimu'||cf.t=='marisa') {
      r(6, 20, 20, 20, cf.h2);
      r(7, 21, 18, 18, cf.h1)
    } else {
      r(6, 20, 20, 16, cf.h2);
      r(7, 21, 18, 14, cf.h1)
    }
    const l1=lf, l2=-lf;
    r(11, 53+l1, 4, 6, '#f1f5f9');
    r(17, 53+l2, 4, 6, '#f1f5f9');
    r(11, 53+l1, 4, 1, '#cbd5e1');
    r(17, 53+l2, 4, 1, '#cbd5e1');
    r(10, 58+l1, 6, 4, cf.sh);
    r(16, 58+l2, 6, 4, cf.sh);
    r(11, 58+l1, 4, 1, 'rgba(255,255,255,.2)');
    r(17, 58+l2, 4, 1, 'rgba(255,255,255,.2)');
    r(9, 41, 14, 4, cf.sk1);
    r(8, 45, 16, 4, cf.sk1);
    r(7, 49, 18, 4, cf.sk2);
    r(6, 52, 20, 2, '#f1f5f9');
    r(6, 53, 20, 1, '#cbd5e1');
    [10, 14, 18, 22].forEach(px=>r(px, 42, 1, 10, cf.sks));
    if(!back&&(cf.t=='marisa'||cf.t=='sakuya')) {
      r(11, 41, 10, 10, '#f5f7fa');
      r(11, 49, 10, 2, '#cbd5e1')
    }
    r(9, 34, 14, 8, cf.tp);
    r(9, 40, 14, 2, cf.tps);
    r(5, 34, 4, 9, cf.sl1);
    r(5, 41, 4, 2, cf.sl2);
    r(23, 34, 4, 9, cf.sl1);
    r(23, 41, 4, 2, cf.sl2);
    r(5, 43, 3, 3, '#fce0c8');
    r(24, 43, 3, 3, '#fce0c8');
    if(!back) {
      if(cf.t=='reimu'||cf.t=='sanae') {
        r(13, 34, 6, 1, cf.ac);
        r(14, 35, 4, 3, cf.ac)
      } else if(cf.t=='marisa') {
        r(13, 34, 6, 2, '#f5f7fa');
        r(14, 36, 4, 3, '#eab308')
      } else {
        r(13, 34, 6, 2, '#f5f7fa');
        r(14, 36, 4, 4, cf.ac)
      }
      r(9, 20, 14, 13, '#fce0c8');
      r(10, 32, 12, 2, '#e3b594');
      r(11, 33, 10, 1, '#fce0c8');
      r(10, 28, 2, 1, '#f2a7a0');
      r(20, 28, 2, 1, '#f2a7a0');
      r(11, 25, 3, 3, '#231b24');
      r(18, 25, 3, 3, '#231b24');
      r(12, 26, 2, 2, cf.e1);
      r(19, 26, 2, 2, cf.e1);
      r(12, 27, 2, 1, cf.e2);
      r(19, 27, 2, 1, cf.e2);
      r(11, 25, 1, 1, '#fff');
      r(18, 25, 1, 1, '#fff');
      r(15, 30, 2, 1, '#c48676');
      r(8, 14, 16, 8, cf.h1);
      r(7, 16, 18, 5, cf.h2);
      r(8, 16, 16, 5, cf.h1);
      r(9, 17, 14, 2, cf.hh);
      r(8, 21, 2, 4, cf.h1);
      r(15, 21, 2, 3, cf.h1);
      r(22, 21, 2, 4, cf.h1);
      if(cf.t=='reimu') {
        r(7, 25, 2, 6, '#f1f5f9');
        r(23, 25, 2, 6, '#f1f5f9');
        r(7, 24, 2, 2, '#cf3438');
        r(23, 24, 2, 2, '#cf3438')
      } else if(cf.t=='marisa') {
        r(11, 2, 10, 3, '#1a1821');
        r(9, 5, 14, 4, '#25222e');
        r(7, 9, 18, 4, '#1a1821');
        r(8, 11, 16, 2, '#f1f5f9');
        r(14, 10, 4, 3, '#eab308');
        r(3, 13, 26, 3, '#25222e');
        r(2, 15, 28, 2, '#121017')
      } else if(cf.t=='sanae') {
        r(7, 14, 4, 4, '#299c58');
        r(8, 14, 1, 1, '#fff');
        r(10, 14, 1, 1, '#fff');
        r(22, 18, 2, 6, '#3266c7')
      } else if(cf.t=='youmu') {
        r(10, 12, 12, 3, '#18181b');
        r(24, 18, 5, 5, '#f8fafc');
        r(25, 19, 3, 3, '#d1fae5')
      } else if(cf.t=='cirno') {
        r(8, 11, 5, 4, '#0284c7');
        r(19, 11, 5, 4, '#0284c7');
        r(13, 12, 6, 3, '#38bdf8')
      } else if(cf.t=='aya') {
        r(11, 9, 10, 5, '#dc2626');
        r(12, 10, 8, 3, '#991b1b');
        r(14, 7, 4, 2, '#18181b')
      } else if(cf.t=='sakuya') {
        r(8, 14, 16, 3, '#f5f7fa');
        r(9, 13, 14, 1, '#cbd5e1');
        r(7, 25, 2, 4, '#299c58');
        r(23, 25, 2, 4, '#299c58')
      }
    }
  };
  if(d<2)drawFront(d===0);
  else {
    X.save();
    X.translate(cx, 0);
    X.scale(d===2?-1:1, 1);
    const sr=(ix, iy, w, h, c)=>F(c, -16+ix, y0+iy, w, h);
    if(cf.t=='marisa') {
      sr(12, 2, 8, 3, '#1a1821');
      sr(10, 5, 12, 4, '#25222e');
      sr(8, 9, 16, 4, '#1a1821');
      sr(9, 11, 14, 2, '#f1f5f9');
      sr(4, 13, 24, 3, '#25222e');
      sr(3, 15, 26, 2, '#121017')
    }
    if(cf.t=='reimu') {
      sr(5, 10, 7, 7, cf.rb);
      sr(6, 11, 5, 5, cf.rb2);
      sr(5, 17, 4, 9, cf.rb)
    }
    if(cf.t=='reisen') {
      sr(12, 4, 4, 12, '#e9d5ff');
      sr(14, 5, 2, 10, '#f472b6')
    }
    sr(13+lf, 53, 4, 6, '#f1f5f9');
    sr(13-lf, 53, 4, 6, '#f1f5f9');
    sr(13+lf, 58, 6, 4, cf.sh);
    sr(13-lf, 58, 6, 4, cf.sh);
    sr(10, 41, 12, 4, cf.sk1);
    sr(9, 45, 14, 4, cf.sk1);
    sr(8, 49, 16, 4, cf.sk2);
    sr(7, 52, 18, 2, '#f1f5f9');
    sr(11, 34, 10, 8, cf.tp);
    sr(14+lf, 35, 4, 8, cf.sl1);
    sr(15+lf, 43, 3, 3, '#fce0c8');
    sr(11, 20, 11, 13, '#fce0c8');
    sr(12, 32, 9, 2, '#e3b594');
    sr(18, 25, 3, 3, '#231b24');
    sr(19, 26, 2, 2, cf.e1);
    sr(19, 27, 2, 1, cf.e2);
    sr(18, 25, 1, 1, '#fff');
    sr(7, 15, 15, 20, cf.h2);
    sr(8, 16, 13, 16, cf.h1);
    sr(9, 17, 11, 2, cf.hh);
    if(cf.t=='sanae'||cf.t=='reimu'||cf.t=='marisa')sr(7, 22, 9, 18, cf.h1);
    if(cf.t=='reimu') {
      sr(16, 25, 2, 6, '#f1f5f9');
      sr(16, 24, 2, 2, '#cf3438')
    } else if(cf.t=='sanae') {
      sr(11, 14, 4, 4, '#299c58');
      sr(12, 14, 1, 1, '#fff')
    } else if(cf.t=='sakuya') {
      sr(10, 14, 11, 3, '#f5f7fa');
      sr(16, 25, 2, 4, '#299c58')
    }
    X.restore()
  }
  if(flO) {
    _rbX.restore();
    X=ox;
    _rbSX.globalCompositeOperation='source-over';
    _rbSX.clearRect(0, 0, 48, 72);
    _rbSX.drawImage(_rbC, 0, 0);
    _rbSX.globalCompositeOperation='source-in';
    _rbSX.fillStyle=`hsl(${(TM*180)|0},95%,62%)`;
    _rbSX.fillRect(0, 0, 48, 72);
    for(const[dx, dy]of[[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]])X.drawImage(_rbS, rx+dx, ry+dy);
    X.drawImage(_rbC, rx, ry)
  }
  if(p.sk||(PF>0&&p.id!=PFO&&!p.fz)) {
    F('rgba(147,51,234,.45)', cx-12, by-6, 24, 8);
    for(let i=0; i<3; i++) {
      const a=TM*4+p.id+i*2.094;
      F(i%2?'#e879f9':'#67e8f9', (cx+cos(a)*13)|0, (by-32+sin(a*1.3)*14)|0, 3, 3)
    }
  }
  if(p.sf) {
    F('rgba(244,114,182,.45)', cx-12, by-6, 24, 8);
    F('#fbcfe8', cx-10, by-5, 20, 6)
  }
  if(p.fz) {
    F('rgba(125,211,252,.55)', cx-14, by-48, 28, 50);
    F('rgba(224,242,254,.7)', cx-12, by-46, 6, 46);
    _strokeRect(cx-14, by-48, 28, 50, '#e0f2fe', 2)
  }
  LBS.push([p.sk?`!${p.lb}`:p.sf?`❀${p.lb}`:p.lb, cx, y0+(cf.t=='marisa'?0:6)])
}
// マップ上のアイテムを描画する
function drwItem(it) {
  const lbl={
    kick:'K', pierce:'P', remote:'R', mine:'M', skull:'!', spell:'S'
  }
  [it.type]||'+1';
  if(it.ft>0) {
    const u=1-it.ft/it.fmt, up=u<.5, k=up?u*2:(u-.5)*2, tx=up?it.fx:it.x, ty=up?it.fy:it.y, px=tx*T+OX, py=ty*T+OY, z=up?k*k*200:(1-k)*(1-k)*200, sh=max(4, 18*(1-z/220))|0;
    F('rgba(15,25,18,.28)', px+16-sh/2|0, py+26, sh, 3);
    pxT(lbl, px+16, py+13-z|0, 8, drawItemOn(X, it.type, px, py-z|0), 1);
    return
  }
  const px=it.x*T+OX, py=it.y*T+OY, bob=round(sin(TM*5+it.x+it.y)*1.2);
  F('rgba(15,25,18,.28)', px+7, py+26, 18, 3);
  pxT(lbl, px+16, py+13+bob, 8, drawItemOn(X, it.type, px, py+bob), 1)
}
// 画面遷移用の暗転（Dip to Black）オーバーレイを描画する
function drwFade() {
  if(_fd&&_fdA>0)F(`rgba(0,0,0,${_fdA.toFixed(3)})`, 0, 0, 480, 392)
}
// 観戦・リプレイ・タイム停止時の時計演出を描画する
function drwWatch(cx, cy, r, rem) {
  const u=clamp(rem/5, 0, 1);
  X.save();
  F('#d4af37', cx-4, cy-r-8, 8, 5);
  X.fillRect(cx-2, cy-r-11, 4, 4);
  _drwDot(cx, cy, r+3, '#926c15');
  _drwDot(cx, cy, r, '#0f172a');
  X.lineWidth=2;
  X.strokeStyle='#facc15';
  X.stroke();
  if(u>0) {
    X.beginPath();
    X.moveTo(cx, cy);
    X.arc(cx, cy, r-2, -PI/2, -PI/2+PI*2*u, false);
    X.closePath();
    X.fillStyle='rgba(226,232,240,.32)';
    X.fill()
  }
  for(let i=0; i<12; i++) {
    const a=i*PI/6, p0=i%3?r-5:r-7;
    X.beginPath();
    X.moveTo(cx+cos(a)*p0, cy+sin(a)*p0);
    X.lineTo(cx+cos(a)*(r-2), cy+sin(a)*(r-2));
    X.strokeStyle=i%3?'#94a3b8':'#fef08a';
    X.lineWidth=i%3?1:1.6;
    X.stroke()
  }
  const ha=-PI/2+PI*2*(1-u), ma=-PI/2+PI*2*(1-u)*3;
  X.beginPath();
  X.moveTo(cx, cy);
  X.lineTo(cx+cos(ha)*(r-6), cy+sin(ha)*(r-6));
  X.strokeStyle='#f8fafc';
  X.lineWidth=2.2;
  X.stroke();
  X.beginPath();
  X.moveTo(cx, cy);
  X.lineTo(cx+cos(ma)*(r-9), cy+sin(ma)*(r-9));
  X.strokeStyle='#38bdf8';
  X.lineWidth=1.4;
  X.stroke();
  _drwDot(cx, cy, 3, '#ef4444');
  X.restore()
}
// モーダルメッセージボックスを描画する
function drwMsgBox() {
  if(!_msgTxt)return;
  F('rgba(0,0,0,.62)', 0, 0, 480, 392);
  uiBox(70, 132, 340, 128, '#1d0e15', '#d4af37', 2);
  const ls=String(_msgTxt).split('\n'), lh=18, sy=174-(ls.length-1)*lh/2;
  ls.forEach((l, i)=>uiTxt(l, 240, sy+i*lh, 14, '#fef08a'));
  uiBox(180, 210, 120, 32, '#991b25', '#fde047', 2);
  uiTxt('▶ 閉じる', 240, 226, 13, '#fff7e6');
  _hit=[[180, 210, 120, 32, ()=> {
    sfxOk();
    closeMsgBox()
  }]]
}
// 現在の画面状態に応じた描画を実行する
function drw() {
  X.globalAlpha=1;
  if(ST!=1&&ST!=6) {
    drwCanvasUI();
    drwMsgBox();
    drwFade();
    return
  }
  if(!M||!PS)return;
  const sid=CUR_STAGE.id;
  if(_flrSid!==sid) {
    _flrSid=sid;
    _flrX.clearRect(0, 0, 480, 392);
    const ox=X;
    X=_flrX;
    for(let y=0; y<H; y++)for(let x=0; x<W; x++) {
      const fx=x*T+OX, fy=y*T+OY;
      if(sid=='eientei') {
        if(x==7||(y>=4&&y<=6)) {
          F((x+y)%2?'#d6d3d1':'#e7e5e4', fx, fy, T, T);
          F('#a8a29e', fx, fy, T, 1);
          X.fillRect(fx, fy, 1, T)
        } else {
          F((x+y)%2?'#1e3a2f':'#25483a', fx, fy, T, T);
          if((x*3+y*7)%6==0)F('#4ade80', fx+10, fy+12, 2, 2)
        }
      } else if(sid=='mistlake') {
        if(x<=2||x>=W-3||y<=2||y>=H-3) {
          F((x+y)%2?'#3a6e4b':'#457f57', fx, fy, T, T);
          if((x*3+y*5)%4==0) {
            F('#2d593c', fx+4, fy+7, 3, 2);
            X.fillRect(fx+21, fy+20, 3, 2)
          }
          if((x*5+y*7)%6==0)F('#629e74', fx+12, fy+14, 2, 2);
          if((x*7+y*3)%9==0) {
            F('#8a7b63', fx+18, fy+8, 4, 3);
            F('#b09f84', fx+19, fy+9, 2, 1)
          }
          if(x==2&&y>=2&&y<=H-3) {
            F('#8f7d60', fx+T-3, fy, 3, T);
            F('#bfe3f2', fx+T-1, fy+4, 1, 8);
            X.fillRect(fx+T-1, fy+18, 1, 8)
          }
          if(x==W-3&&y>=2&&y<=H-3) {
            F('#8f7d60', fx, fy, 3, T);
            F('#bfe3f2', fx, fy+6, 1, 8);
            X.fillRect(fx, fy+20, 1, 8)
          }
          if(y==2&&x>=2&&x<=W-3) {
            F('#8f7d60', fx, fy+T-3, T, 3);
            F('#bfe3f2', fx+5, fy+T-1, 8, 1);
            X.fillRect(fx+19, fy+T-1, 8, 1)
          }
          if(y==H-3&&x>=2&&x<=W-3) {
            F('#8f7d60', fx, fy, T, 3);
            F('#bfe3f2', fx+3, fy, 8, 1);
            X.fillRect(fx+17, fy, 8, 1)
          }
        } else {
          F((x+y)%2?'#144a63':'#185673', fx, fy, T, T);
          if((x*5+y*3)%4==0) {
            F('#3b7f9e', fx+5, fy+9, 8, 2);
            X.fillRect(fx+17, fy+21, 6, 2)
          }
          if((x*3+y*7)%7==0)F('#8fc4db', fx+12, fy+15, 4, 1);
          if((x*7+y*2)%11==0) {
            F('#2a6e4c', fx+8, fy+14, 6, 5);
            F('#3e9669', fx+9, fy+15, 4, 3);
            F('#144a63', fx+11, fy+14, 2, 2)
          }
        }
      } else if(sid=='youkai') {
        if(x>=6&&x<=8) {
          {
            F((x+y)%2?'#38bdf8':'#0ea5e9', fx, fy, T, T);
            F('#bae6fd', fx+6, fy+8, 4, 2)
          }
        } else {
          F((x+y)%2?'#3f3f46':'#52525b', fx, fy, T, T);
          if((x*3+y*5)%5==0)F('#f97316', fx+14, fy+12, 3, 3)
        }
      } else if(sid=='hakugyoku') {
        if(x>=5&&x<=9) {
          F((x+y)%2?'#d6d3d1':'#e7e5e4', fx, fy, T, T);
          F('#a8a29e', fx, fy, T, 1)
        } else {
          F((x+y)%2?'#4c1d3d':'#5b2349', fx, fy, T, T);
          if((x*3+y*7)%4==0)F('#fbcfe8', fx+12, fy+10, 3, 2)
        }
      } else if(sid=='moriya') {
        if(y==5||(x>=6&&x<=8)) {
          F((x+y)%2?'#cbd5d8':'#dae3e6', fx, fy, T, T);
          F('#9eb0b5', fx, fy, T, 1);
          X.fillRect(fx, fy, 1, T);
          F('#eef4f5', fx+2, fy+2, T-4, 2)
        } else {
          F((x+y)%2?'#3d8c6e':'#489e7c', fx, fy, T, T);
          F((x+y)%2?'#2e7057':'#378265', fx+6, fy+8, 2, 2);
          X.fillRect(fx+20, fy+20, 2, 2);
          if((x*3+y*5)%6==0)F('#e0f2fe', fx+13, fy+11, 2, 2)
        }
      } else if(sid=='magic') {
        if(y>=2&&y<=8&&x>=4&&x<=10&&abs(x-7)+abs(y-5)<=4) {
          F((x+y)%2?'#1d3b2c':'#234735', fx, fy, T, T);
          if((x*7+y*3)%5==0)F('#34d399', fx+8, fy+12, 2, 2);
          else if((x*3+y*5)%7==0)F('#a78bfa', fx+22, fy+18, 2, 2)
        } else {
          F((x+y)%2?'#162b20':'#1b3326', fx, fy, T, T);
          F((x+y)%2?'#112119':'#15291e', fx+6, fy+8, 2, 2);
          X.fillRect(fx+20, fy+22, 2, 2);
          if((x*5+y*7)%6==0)F('#2f6b47', fx+14, fy+6, 3, 2)
        }
      } else if(sid=='kouma') {
        if(y>=4&&y<=6&&x>=2&&x<=12) {
          F((x+y)%2?'#6b182c':'#781c32', fx, fy, T, T);
          if(y==4) {
            F('#c9a24b', fx, fy+2, T, 2);
            F('#4a0f1d', fx, fy, T, 2)
          }
          if(y==6) {
            F('#c9a24b', fx, fy+T-4, T, 2);
            F('#4a0f1d', fx, fy+T-2, T, 2)
          }
        } else {
          F((x+y)%2?'#36303d':'#4d4554', fx, fy, T, T);
          F((x+y)%2?'#29242e':'#3f3845', fx, fy, T, 1);
          X.fillRect(fx, fy, 1, T);
          if((x+y)%2==0)F('#5f5569', fx+2, fy+2, T-4, 2)
        }
      } else if(sid=='hakurei') {
        if(x>=6&&x<=8) {
          F((x+y)%2?'#b3a898':'#c4b9a9', fx, fy, T, T);
          F('#998e7f', fx, fy, T, 1);
          X.fillRect(fx, fy, 1, T);
          F('#d6ccc0', fx+2, fy+2, T-4, 2)
        } else {
          F((x+y)%2?'#c9bc9f':'#d6c9ae', fx, fy, T, T);
          F((x+y)%2?'#b3a588':'#c2b497', fx+5, fy+7, 2, 2);
          X.fillRect(fx+21, fy+19, 2, 2);
          if((x*3+y*7)%5==0)F('#e8a7b4', fx+12, fy+13, 2, 2);
          else if((x*5+y*3)%7==0)F('#6c9c59', fx+23, fy+8, 2, 2)
        }
      }
    }
    X=ox
  }
  X.drawImage(_flrC, 0, 0);
  if(sid=='mistlake'||sid=='youkai')for(let y=0; y<H; y++)for(let x=0; x<W; x++)if(isIce(x, y)) {
    const fx=x*T+OX, fy=y*T+OY;
    F((x+y)%2?'#bae6fd':'#e0f2fe', fx, fy, T, T);
    F('#fff', fx+4, fy+4, 8, 2);
    F('#7dd3fc', fx+18, fy+20, 10, 3)
  }
  if(PF>0)F('rgba(125,211,252,.35)', OX, OY, W*T, H*T);
  if(UD)F('rgba(220,38,38,.42)', OX, OY, W*T, H*T);
  const cq=isCq(), sn=isSn(), cqc={
  };
  if(cq&&PM.length) {
    const pbm={
    };
    for(const q of PS)pbm[q.id]=CH_BG[q.ch]||CH_BG[1];
    X.save();
    for(let y=0; y<H; y++)for(let x=0; x<W; x++) {
      const ow=PM[y][x];
      if(ow&&M[y][x]==0) {
        cqc[ow]=(cqc[ow]||0)+1;
        const bg=pbm[ow]||CH_BG[1], fx=x*T+OX, fy=y*T+OY;
        X.globalAlpha=.55;
        F(bg[1], fx, fy, T, T);
        X.globalAlpha=.42;
        F(bg[0], fx, fy, T, 2);
        X.fillRect(fx, fy+T-2, T, 2);
        X.fillRect(fx, fy, 2, T);
        X.fillRect(fx+T-2, fy, 2, T);
        X.globalAlpha=.22;
        F('rgba(255,240,200,.9)', fx+2, fy+2, T-4, 1);
        X.fillRect(fx+2, fy+T-3, T-4, 1);
        X.fillRect(fx+2, fy+2, 1, T-4);
        X.fillRect(fx+T-3, fy+2, 1, T-4)
      }
    }
    X.restore()
  }
  const L=[];
  LBS=[];
  for(let y=0; y<H; y++)for(let x=0; x<W; x++)if(M[y][x]>0)L.push({
    y:y+.5, b:M[y][x]==2, f:()=>sid=='youkai'&&M[y][x]==1&&(y==0||y==H-1)&&x>=6&&x<=8?(()=> {
      const px=x*T+OX, py=y*T+OY; F('#e0f2fe', px+2, py+20, T-4, 6); F('#bae6fd', px+4, py+24, T-8, 4); F('#1c1917', px+4, py+6, T-8, 18); F('#1c1917', px+6, py+4, T-12, 22); F('#44403c', px+6, py+7, T-12, 16); F('#57534e', px+8, py+6, T-16, 12); F('#78716c', px+10, py+7, T-20, 6); F('#a8a29e', px+12, py+8, 8, 3); F('#292524', px+6, py+19, T-12, 4); F('#fff', px+4, py+21, 5, 2); F('#fff', px+22, py+22, 6, 2)
    })():drwB(x*T+OX, y*T+OY, M[y][x], !x||!y||x==W-1||y==H-1)
  });
  for(const g of GT)if(g.al)L.push({
    y:g.y+.25, b:1, f:()=> {
      const f=(c, x, y, w, h)=> {
        X.fillStyle=c; X.fillRect(x|0, y|0, w|0, h|0)
      }, px=g.x*T+OX, py=g.y*T+OY, cx=px+16, cy=py+18, ph=TM*5+g.x+g.y; f('#0f172a', px+6, py+8, 20, 22); f('#3b0764', px+8, py+10, 16, 18); for(let i=0; i<6; i++) {
        const a=ph+i*1.047; for(let r=2; r<10; r+=2)f(i%3==0?'#22d3ee':i%3==1?'#a855f7':'#4ade80', cx+cos(a+r*.35)*r-1, cy+sin(a+r*.35)*r-1, 2, 2)
      }
      f('#ecfeff', cx-2, cy-2, 4, 4); f('#fff', cx-1+cos(ph*2)*4, cy-1+sin(ph*2)*4, 1, 1); f('#0f2419', px+1, py+2, 30, 5); f('#15803d', px+2, py+3, 28, 3); f('#4ade80', px+4, py+3, 24, 1); f('#0f2419', px+3, py+7, 5, 23); f('#0f2419', px+24, py+7, 5, 23); f('#15803d', px+4, py+7, 3, 22); f('#15803d', px+25, py+7, 3, 22); f('#4ade80', px+4, py+7, 1, 22); f('#4ade80', px+25, py+7, 1, 22); f('#57534e', px+2, py+27, 7, 4); f('#57534e', px+23, py+27, 7, 4); f('#d4b483', px+7, py+7, 18, 2); f('#fff', px+11, py+9, 2, 3); f('#fff', px+15, py+9, 2, 4); f('#fff', px+19, py+9, 2, 3); f('#22d3ee', px+2+(sin(ph)>0?1:0), py+14, 2, 2); f('#22d3ee', px+28-(sin(ph)>0?1:0), py+19, 2, 2)
    }
  });
  for(const s of SP)L.push({
    y:s.y+.1, b:1, f:()=> {
      const px=s.x*T+OX, py=s.y*T+OY, pu=.28+sin(TM*8+s.x+s.y)*.08; X.save(); X.globalAlpha=min(1, s.t)*pu; F('#9333ea', px+1, py+1, T-2, T-2); X.globalAlpha=min(1, s.t)*.7; F('#e879f9', px+6+((TM*12+s.x*7)%16|0), py+8+((TM*9+s.y*5)%14|0), 3, 3); X.fillRect(px+18-((TM*10+s.y*3)%14|0), py+18-((TM*8+s.x*5)%12|0), 2, 2); X.restore()
    }
  });
  for(const m of MR)L.push({
    y:m.y+.3, b:1, f:()=> {
      const px=m.x*T+OX, py=m.y*T+OY, pu=sin(TM*6+m.x+m.y)>0, bo=round(sin(TM*5+m.x+m.y)*1.5); F('rgba(0,0,0,.35)', px+9, py+25, 14, 4); F('rgba(192,38,211,.28)', px+6, py+22, 20, 7); F('#9f1239', px+13, py+18+bo, 6, 8); F('#fda4af', px+14, py+18+bo, 2, 7); F('#701a75', px+8, py+11+bo, 16, 8); X.fillRect(px+10, py+8+bo, 12, 4); F(pu?'#e879f9':'#c026d3', px+9, py+12+bo, 14, 5); X.fillRect(px+11, py+9+bo, 10, 4); F(pu?'#bef264':'#fde047', px+10, py+13+bo, 2, 2); X.fillRect(px+18, py+11+bo, 2, 2); X.fillRect(px+14, py+14+bo, 2, 2)
    }
  });
  for(const l of LF) {
    const rev=PS.some(p=>p.al&&hypot(p.rx-l.x, p.ry-l.y)<1.1);
    L.push({
      y:l.y+.7, b:1, f:()=> {
        const px=l.x*T+OX, py=l.y*T+OY; X.save(); X.globalAlpha=rev?.38:.96; F('#9a3412', px+2, py+6, T-4, T-10); X.fillRect(px+5, py+3, T-10, T-4); F('#ea580c', px+4, py+7, 12, 10); X.fillRect(px+16, py+10, 12, 11); F('#dc2626', px+10, py+4, 12, 9); X.fillRect(px+6, py+16, 10, 9); F('#f59e0b', px+8, py+9, 6, 4); X.fillRect(px+18, py+14, 6, 4); F('#facc15', px+13, py+6, 4, 3); X.restore()
      }
    })
  }
  for(const o of ORB)L.push({
    y:o.y+2, b:1, f:()=> {
      X.save(); for(let i=0; i<o.tr.length; i++) {
        const[tx, ty]=o.tr[i], k=(i+1)/o.tr.length, tr=max(1, round(7*k)), px=tx*T+OX+16, py=ty*T+OY+14; X.globalAlpha=k*.45; F(o.c, px-tr, py-tr, tr*2, tr*2); X.globalAlpha=k*.35; F('#fff', px-tr/2, py-tr/2, tr, tr)
      }
      X.restore(); const cx=o.x*T+OX+16, cy=o.y*T+OY+14, w=o.t<=2, r=8+round(sin(TM*(w?32:18)+o.t*8)*1.2); X.save(); X.globalAlpha=w?.65:.45; F(o.c, cx-r-2, cy-r-2, (r+2)*2, (r+2)*2); X.globalAlpha=1; F(o.c, cx-r, cy-r+2, r*2, r*2-4); X.fillRect(cx-r+2, cy-r, r*2-4, r*2); F('#fff', cx-3, cy-3, 6, 6); X.restore(); if(w)pxT(max0(o.t).toFixed(1), cx, cy+1, 9, o.t<=.8?'#ef4444':'#fef08a', 1)
    }
  });
  for(const s of SK)L.push({
    y:s.y+.2, b:1, f:()=> {
      const px=s.x*T+OX+16, py=s.y*T+OY+16, pu=10+round(sin(TM*6+s.x+s.y)*2); X.save(); X.globalAlpha=min(1, s.t); F('rgba(244,114,182,.35)', px-pu, py-pu, pu*2, pu*2); F('#fbcfe8', px-4, py-8, 8, 16); X.fillRect(px-8, py-4, 16, 8); F('#f472b6', px-5, py-5, 10, 10); F('#fff', px-2, py-2, 4, 4); X.restore()
    }
  });
  if(sn&&SN_FL.length)for(const fl of SN_FL)_drwFlag(fl.x*T+OX, fl.y*T+OY, '#fde047');
  if(cq&&CQ_FL) {
    const ow=PM[CQ_FL.y]?.[CQ_FL.x]||0, q=ow?PS.find(o=>o.id==ow):null;
    _drwFlag(CQ_FL.x*T+OX, CQ_FL.y*T+OY, q?(CH_BG[q.ch]||CH_BG[1])[1]:'#fde047')
  }
  for(const it of IT)L.push({
    y:it.ft>0?H+2:it.y+.35, b:1, f:()=>drwItem(it)
  });
  for(const b of B)L.push({
    y:(b.ry??b.y)+.4, b:1, f:()=> {
      const px=round((b.rx??b.x)*T+OX+16), py=round((b.ry??b.y)*T+OY+18), rm=b.rm, mn=b.mn, ch=b.ch??b.ow, pu=(FG==2&&FGI==1)?0:(sin(b.t*(b.fk?11:16))>0?1:0), r=10+pu, O=(c1, c2)=> {
        F(c1, px-r, py-r+2, r*2, r*2-4); F(c1, px-r+2, py-r, r*2-4, r*2); F(c2, px-r+2, py-r+2, r*2-4, r*2-4)
      }, A=(c='#94a3b8', o=8, h=5)=>rm&&(F(c, px-1, py-r-o, 2, h), F(sin(TM*16)>0?'#ef4444':'#22c55e', px-2, py-r-o-2, 4, 3)); if(mn) {
        F('rgba(0,0,0,.35)', px-11, py+3, 22, 8); F('#1e293b', px-9, py+2, 18, 7); F('#475569', px-7, py+1, 14, 6); F('#64748b', px-5, py, 10, 4); F(sin(TM*8)>0?'#ef4444':'#7f1d1d', px-2, py-1, 4, 3); F('#fef08a', px-1, py, 2, 1); return
      }
      F('rgba(0,0,0,.4)', px-10, py+7, 20, 4); if(ch==1) {
        O('#7f101d', '#e11d48'); F('#fff7e6', px-r+2, py-r+2, r-2, r*2-4); F('#fff7e6', px, py-r+2, r-2, r-2); F('#e11d48', px-3, py-4, 4, 4); F('#fff7e6', px+1, py+2, 4, 4); F('#facc15', px-2, py-r-4, 4, 4); A('#0f766e', 9)
      } else if(ch==2) {
        O('#1c1917', '#78350f'); F('#f59e0b', px-r+3, py-r+3, r*2-6, r*2-6); F('#fef08a', px-2, py-r+4, 4, r*2-8); F('#fef08a', px-r+4, py-2, r*2-8, 4); F('#fff', px-3, py-3, 6, 6); A()
      } else if(ch==3) {
        O('#14532d', '#16a34a'); F('#4ade80', px-r+4, py-r+4, r-2, r-4); F('#e0f2fe', px-5, py-6, 4, 4); F('#fff', px-2, py-r-5, 4, 4); F('#38bdf8', px-1, py-r-4, 2, 2); A('#94a3b8', 9, 4)
      } else if(ch==4) {
        O('#1e3a8a', '#64748b'); F('#e2e8f0', px-r+3, py-r+3, r*2-6, r*2-6); F('#1e3a8a', px-1, py-6, 2, 6); F('#1e3a8a', px, py-1, 5, 2); F('#d4af37', px-3, py-r-3, 6, 3); A()
      } else if(ch==5) {
        O('#064e3b', '#a7f3d0'); F('#f8fafc', px-r+4, py-r+4, r*2-8, r*2-8); F('#18181b', px-2, py-r-4, 4, 4); A('#94a3b8', 9)
      } else if(ch==6) {
        O('#0c4a6e', '#0284c7'); F('#7dd3fc', px-2, py-r+3, 4, r*2-6); F('#7dd3fc', px-r+3, py-2, r*2-6, 4); F('#f0f9ff', px-4, py-4, 8, 8); A()
      } else if(ch==7) {
        O('#4c1d95', '#9333ea'); F('#ef4444', px-4, py-4, 8, 8); F('#fff', px-2, py-2, 4, 4); A()
      } else if(ch==8) {
        O('#18181b', '#dc2626'); F('#f8fafc', px-r+4, py-2, r*2-8, 4); F('#f8fafc', px-2, py-r+4, 4, r*2-8); A()
      } else {
        O('#0f172a', '#334155'); F('#64748b', px-6, py-6, 5, 5); F('#e2e8f0', px-5, py-5, 2, 2); F('#cbd5e1', px-1, py-r-4, 3, 4); F(sin(TM*20)>0?'#f97316':'#ef4444', px+1, py-r-6, 4, 4); F('#fef08a', px+2, py-r-5, 2, 2)
      }
      if(PF>0&&b.ow!=PFO) {
        F('rgba(56,189,248,.42)', px-r-2, py-r-2, (r+2)*2, (r+2)*2); F('#e0f2fe', px-r, py-r, 4, 4); F('#e0f2fe', px+r-4, py+r-4, 4, 4)
      }
      if(b.sf) {
        F('rgba(244,114,182,.35)', px-r-2, py-r-2, (r+2)*2, (r+2)*2); pxT('❀', px, py-r-7, 10, '#fbcfe8', 1)
      }
      if(!(FG==2&&FGI==1)) {
        const ct=max0(b.t); pxT(rm?'B':ct.toFixed(1), px, py+1, 10, rm?'#fef08a':ct<=.8?'#ef4444':ct<=1.5?'#facc15':'#f8fafc', 1)
      }
    }
  });
  for(const e of EX)L.push({
    y:e.y+.6, b:1, f:()=> {
      const px=e.x*T+OX, py=e.y*T+OY, fl=(e.t*20|0)%2, ch=e.ch||0, P={
        1:[fl?'#991b1b':'#e11d48', fl?'#fda4af':'#fff1f2', '#fef08a'], 2:[fl?'#d97706':'#f59e0b', fl?'#fde047':'#fef08a', '#fff'], 3:[fl?'#047857':'#10b981', fl?'#6ee7b7':'#38bdf8', '#f0fdf4'], 4:[fl?'#1e40af':'#3b82f6', fl?'#93c5fd':'#e0f2fe', '#f8fafc'], 5:[fl?'#065f46':'#10b981', fl?'#a7f3d0':'#f8fafc', '#fff'], 6:[fl?'#0369a1':'#0ea5e9', fl?'#7dd3fc':'#e0f2fe', '#fff'], 7:[fl?'#6b21a8':'#c026d3', fl?'#f472b6':'#fbcfe8', '#fff1f2'], 8:[fl?'#991b1b':'#dc2626', fl?'#27272a':'#f8fafc', '#fef08a'], 9:[fl?'#db2777':'#f472b6', fl?'#fbcfe8':'#fdf2f8', '#fff']
      }
      [ch]||[fl?'#dc2626':'#ea580c', fl?'#f59e0b':'#facc15', '#fef08a']; F(P[0], px+2, py+2, T-4, T-4); F(P[1], px+5, py+5, T-10, T-10); F(P[2], px+9, py+9, T-18, T-18); if(e.t>.2)F('#fff', px+12, py+12, T-24, T-24)
    }
  });
  for(const p of PS)if(p.al)L.push({
    y:p.ry+.5, b:1, f:()=>drwP(p)
  });
  for(const f of FB) {
    const px=f.x*T+OX, py=f.y*T+OY, pu=sin(TM*24)>0;
    F(pu?'rgba(239,68,68,.55)':'rgba(250,204,21,.45)', px+2, py+2, T-4, T-4);
    _strokeRect(px+3, py+3, T-6, T-6, pu?'#ef4444':'#facc15', 2);
    L.push({
      y:f.y+1.5, f:()=>drwB(px, py-f.z, 1)
    })
  }
  for(const f of RB) {
    const px=f.x*T+OX, py=f.y*T+OY, pu=sin(TM*24)>0;
    F(pu?'rgba(249,115,22,.5)':'rgba(250,204,21,.35)', px+2, py+2, T-4, T-4);
    _strokeRect(px+4, py+4, T-8, T-8, '#f97316', 2);
    F('#ef4444', px+15, py+4, 2, T-8);
    X.fillRect(px+4, py+15, T-8, 2);
    L.push({
      y:f.y+1.5, f:()=> {
        const cx=px+16, cy=py-f.z+18, r=10; F('#0f172a', cx-r, cy-r+2, r*2, r*2-4); F('#0f172a', cx-r+2, cy-r, r*2-4, r*2); F('#334155', cx-r+2, cy-r+2, r*2-4, r*2-4); F('#64748b', cx-6, cy-6, 5, 5); F('#e2e8f0', cx-5, cy-5, 2, 2); F('#cbd5e1', cx-1, cy-r-4, 3, 4); F(sin(TM*20)>0?'#f97316':'#ef4444', cx+1, cy-r-6, 4, 4); F('#fef08a', cx+2, cy-r-5, 2, 2)
      }
    })
  }
  for(const o of PC)if(!o.ko&&!o.top)_drwRing(o);
  L.sort((a, b)=>a.y-b.y);
  if(SN||MS||RM||YM||AY) {
    for(const o of L)if(!o.b)o.f();
    F('rgba(0,0,0,.55)', 0, OY, 480, 392-OY);
    for(const o of L)if(o.b)o.f()
  } else for(const o of L)o.f();
  const drwFX=ko=> {
    if(ko)for(const o of PC)if(o.ko)_drwRing(o);
    for(const o of PT)if(!!o.ko==ko) {
      X.save();
      X.globalAlpha=max0(o.t/o.mt);
      X.translate(o.x, o.y);
      X.rotate(o.a);
      if(o.k) {
        F('#fff', -3, -6, 6, 12);
        F(o.c, -2, -5, 4, 10);
        F('#fff', -1, -3, 2, 6)
      } else {
        F(o.c, -2, -4, 4, 8);
        F('#fff', -1, -2, 2, 4)
      }
      X.restore()
    }
  };
  drwFX(0);
  if(sid=='kouma'&&TIME_LIMIT-REM>=30) {
    const cyc=(TIME_LIMIT-REM-30)%18, ma=cyc<2?cyc/2:cyc<8?1:cyc<10?(10-cyc)/2:0;
    if(ma>0) {
      _mx.globalCompositeOperation='source-over';
      _mx.clearRect(0, OY, 480, 392-OY);
      _mx.fillStyle=`rgba(58,8,18,${(ma*.88).toFixed(3)})`;
      _mx.fillRect(0, OY, 480, 392-OY);
      _mx.globalCompositeOperation='destination-out';
      const cut=(cx, cy, rad)=> {
        const g=_mx.createRadialGradient(cx, cy, rad*.22, cx, cy, rad);
        g.addColorStop(0, '#000');
        g.addColorStop(1, '#0000');
        _mx.fillStyle=g;
        _mx.beginPath();
        _mx.arc(cx, cy, rad, 0, PI*2);
        _mx.fill()
      };
      for(const p of PS)if(p.al)cut(p.rx*T+OX+16, p.ry*T+OY+16, (p.hum?T*3.2:T*2.4)*(p.ch==4?1.4:1));
      for(const e of EX)cut(e.x*T+OX+16, e.y*T+OY+16, T*(2.4+e.t*2));
      X.drawImage(_mc, 0, 0);
      for(const e of EX) {
        const px=e.x*T+OX+16, py=e.y*T+OY+16, g=X.createRadialGradient(px, py, 4, px, py, T*2.5);
        g.addColorStop(0, `rgba(255,190,110,${(ma*.38).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255,80,80,0)');
        X.fillStyle=g;
        X.beginPath();
        X.arc(px, py, T*2.5, 0, PI*2);
        X.fill()
      }
      for(const b of B) {
        const px=(b.rx??b.x)*T+OX+16, py=(b.ry??b.y)*T+OY+18, bl=b.mn?sin(TM*8)>0:sin((b.t||0)*18)>0;
        if(bl) {
          F(`rgba(255,50,70,${(ma*.9).toFixed(3)})`, px-3, py-3, 6, 6);
          F(`rgba(255,220,220,${(ma*.9).toFixed(3)})`, px-1, py-1, 2, 2)
        }
      }
    }
    if(TIME_LIMIT-REM<35)pxT('妖気を帯びた紅い霧が陽の光を遮る…', 240, OY+26, 12, '#fff7e6', 1)
  }
  if(sid=='mistlake') {
    const fc=FG==1||FG==2?(FGI==0?'255,235,140':FGI==1?'180,200,255':'210,225,255'):'220,240,248';
    X.fillStyle=`rgba(${fc},.2)`;
    for(let i=0; i<6; i++) {
      const mx=((TM*(12+i*3)+i*97)%620)-120, my=OY+18+i*56+sin(TM*.7+i)*8;
      X.fillRect(mx|0, my|0, 130, 22);
      F(`rgba(${fc},.14)`, (mx+20)|0, (my-4)|0, 90, 10);
      X.fillStyle=`rgba(${fc},.2)`
    }
    if(FG==1||FG==2) {
      if(FG==1) {
        const a=.12+sin(TM*12)*.08;
        F(`rgba(${fc},${a.toFixed(3)})`, 0, OY, 480, 392-OY)
      }
      pxT(FG==1?(FGI==0?'♪ サニーミルクのいたずら！':FGI==1?'☽ ルナチャイルドのいたずら！':'★ スターサファイアのいたずら！'):(FGI==0?'虹光『プリズムフラッシュ』':FGI==1?'月光『サイレントストーム』':'星粒『スプリンクルピース』'), 240, OY+26, 12, '#fff7e6', 1)
    }
    if(FG==2&&FGI==2&&FSL.length) {
      X.save();
      X.strokeStyle=`rgba(255,255,255,${min(1,FGT).toFixed(2)})`;
      X.lineWidth=2;
      for(const[x1, y1, x2, y2]of FSL) {
        X.beginPath();
        X.moveTo(x1, y1);
        X.lineTo(x2, y2);
        X.stroke()
      }
      X.restore()
    }
  }
  if(sid=='moriya'&&WK) {
    const[dx, dy]=D[WKD];
    if(WK==2) {
      X.save();
      X.strokeStyle='rgba(224,242,254,.55)';
      X.lineWidth=2;
      for(let i=0; i<18; i++) {
        const sp=320+(i%3)*90;
        let lx, ly;
        if(dx) {
          lx=(((TM*sp*dx+i*73)%520)+520)%520-20;
          ly=OY+((i*37)%(392-OY));
          X.beginPath();
          X.moveTo(lx, ly);
          X.lineTo(lx+dx*28, ly);
          X.stroke()
        } else {
          lx=(i*53)%480;
          ly=OY+((((TM*sp*dy+i*41)%(392-OY))+(392-OY))%(392-OY));
          X.beginPath();
          X.moveTo(lx, ly);
          X.lineTo(lx, ly+dy*28);
          X.stroke()
        }
      }
      X.restore()
    }
    if(WK==1||WKM>0)pxT(`山から${['北','南','西','東'][WKD]}へ向かう神風が吹いてきた…！`, 240, OY+26, 12, '#fff7e6', 1)
  }
  if(sid=='magic'&&MRM>0)pxT('魔法の胞子キノコが生えてきた…', 240, OY+26, 12, '#fff7e6', 1);
  if(sid=='youkai'&&LFN) {
    for(let i=0; i<22; i++) {
      const sp=160+(i%4)*45, px=((TM*sp+i*53)%520+520)%520-20, py=((TM*(35+(i%3)*12)+i*41+sin(TM*4+i)*14)%(392-OY))+OY;
      F(i%3==0?'#facc15':i%3==1?'#ea580c':'#dc2626', px|0, py|0, 6, 3);
      X.fillRect((px+2)|0, (py+2)|0, 4, 2)
    }
    if(LFM>0)pxT('紅葉が舞い上がり、落ち葉の山を積み上げる…', 240, OY+26, 12, '#fff7e6', 1)
  }
  if(RM&&(RM.ph==0||RM.ph==1)) {
    const cx=RM.tx*T+OX+16, cy=RM.ty*T+OY+16, u=RM.ph==0?1-max0(RM.t)/.45:1;
    X.save();
    X.globalAlpha=u*.5;
    X.strokeStyle='#f43f5e';
    X.lineWidth=2;
    X.beginPath();
    X.arc(cx, cy, 32+sin(TM*20)*4, 0, PI*2);
    X.stroke();
    X.strokeStyle='#fde047';
    X.lineWidth=1.5;
    X.beginPath();
    for(let i=0; i<6; i++) {
      const a=TM*4+i*1.0472, x=cx+cos(a)*28, y=cy+sin(a)*28;
      i?X.lineTo(x, y):X.moveTo(x, y)
    }
    X.closePath();
    X.stroke();
    X.restore()
  }
  if(MS&&MS.ph==1) {
    const cy=OY+MS.ty*T+16;
    F('rgba(254,240,138,.75)', OX+T+32, cy-2, 13*T, 4);
    F('#fff', OX+T+32, cy-1, 13*T, 2);
    const cr=10+round(sin(TM*30)*3);
    F('#fde047', OX+T+32-cr, cy-cr, cr*2, cr*2);
    F('#fff', OX+T+32-cr/2, cy-cr/2, cr, cr)
  }
  if(MS&&MS.ph==2) {
    const y0=OY+(MS.ty-1)*T, h=3*T, fl=sin(TM*45)>0, R=(c, dy, rh)=> {
      X.fillStyle=c;
      X.beginPath();
      X.roundRect(OX+T+12, y0+dy, 14*T-12, rh, [rh/2, 0, 0, rh/2]);
      X.fill()
    };
    R(fl?'rgba(234,179,8,.65)':'rgba(250,204,21,.75)', -4, h+8);
    R('#facc15', 4, h-8);
    R('#fef08a', 14, h-28);
    R('#fff', 28, h-56)
  }
  if(AY&&(AY.ph==1||AY.ph==2)) {
    const ax=AY.x1*T+OX+16, ay=AY.y1*T+OY+16, bx=AY.x2*T+OX+16, by=AY.y2*T+OY+16;
    for(const l of AY.lv) {
      const lu=(l.u+TM*l.sp)%1;
      let lx, ly;
      if(AY.sd==0) {
        lx=(l.u*480+sin(TM*4+l.o)*16)|0;
        ly=(OY+lu*(392-OY))|0
      } else if(AY.sd==1) {
        lx=(l.u*480+sin(TM*4+l.o)*16)|0;
        ly=(392-lu*(392-OY))|0
      } else if(AY.sd==2) {
        lx=(lu*480)|0;
        ly=(OY+l.u*(392-OY)+sin(TM*4+l.o)*16)|0
      } else {
        lx=(480-lu*480)|0;
        ly=(OY+l.u*(392-OY)+sin(TM*4+l.o)*16)|0
      }
      F(l.c, lx, ly, 5, 3);
      F('#fde047', lx+1, ly+1, 2, 1)
    }
    X.save();
    X.strokeStyle=AY.ph==1&&sin(TM*30)>0?'#fef08a':'rgba(248,113,113,.85)';
    X.lineWidth=AY.ph==1?3:2;
    X.setLineDash([8, 6]);
    X.beginPath();
    X.moveTo(ax, ay);
    X.lineTo(bx, by);
    X.stroke();
    X.restore();
    if(AY.ph==2) {
      const u=1-max0(AY.t)/.9, tx=ax+(bx-ax)*u, ty=ay+(by-ay)*u;
      X.save();
      const g=X.createRadialGradient(tx, ty+8, 4, tx, ty+8, 34);
      g.addColorStop(0, 'rgba(224,242,254,.55)');
      g.addColorStop(.5, 'rgba(249,115,22,.28)');
      g.addColorStop(1, 'rgba(220,38,38,0)');
      X.fillStyle=g;
      X.beginPath();
      X.ellipse(tx, ty+10, 34, 14, 0, 0, PI*2);
      X.fill();
      for(let i=0; i<11; i++) {
        const k=i/10, y=ty+18-i*9, sw=sin(TM*32+i*.9)*(3+k*8), w=12+i*6.5+sin(TM*44+i)*4, x=tx+sw;
        F(i%2?'rgba(241,245,249,.88)':'rgba(186,230,253,.72)', x-w/2, y-5, w, 8);
        F(i%3?'rgba(255,255,255,.55)':'rgba(251,146,60,.45)', x-w*.35, y-3, w*.7, 3);
        X.strokeStyle=i%2?'rgba(255,255,255,.75)':'rgba(125,211,252,.65)';
        X.lineWidth=2;
        X.beginPath();
        X.ellipse(x, y, w/2, 3+k*3, 0, 0, PI*2);
        X.stroke();
        const la=TM*18+i*1.9, lx=x+cos(la)*(w/2+4), ly=y+sin(la)*5;
        F(i%3==0?'#facc15':i%3==1?'#f97316':'#dc2626', lx-3, ly-2, 6, 4);
        F('#fef08a', lx-1, ly-1, 2, 2)
      }
      X.restore()
    }
  }
  if(YM&&(YM.ph==1||YM.ph==2||YM.ph==3)) {
    const pts=YM.pt.map(v=>[v[0]*T+OX+16, v[1]*T+OY+16]), n=YM.ph==1?YM.ln:5;
    X.save();
    for(let i=0; i<n; i++) {
      const a=pts[i], b=pts[(i+1)%5];
      if(YM.ph==3) {
        const al=max0(YM.t/.45);
        X.globalAlpha=al;
        X.strokeStyle='#d1fae5';
        X.lineWidth=14*al+4;
        X.beginPath();
        X.moveTo(a[0], a[1]);
        X.lineTo(b[0], b[1]);
        X.stroke();
        X.strokeStyle='#fff';
        X.lineWidth=6*al+2;
        X.stroke()
      } else {
        X.globalAlpha=.85;
        X.strokeStyle=YM.ph==2&&sin(TM*40)>0?'#fef08a':'#6ee7b7';
        X.lineWidth=2;
        X.beginPath();
        X.moveTo(a[0], a[1]);
        X.lineTo(b[0], b[1]);
        X.stroke();
        F('#fff', a[0]-3, a[1]-3, 6, 6)
      }
    }
    X.restore()
  }
  for(const s of SPB) {
    const px=s.x*T+OX, py=s.y*T+OY;
    if(s.w>0) {
      const pu=sin(TM*24)>0;
      F(pu?'rgba(255,255,255,.45)':'rgba(254,240,138,.35)', px+2, py+2, T-4, T-4);
      _strokeRect(px+3, py+3, T-6, T-6, pu?'#fff':'#fde047', 2);
      pxT(s.w.toFixed(1), px+16, py+16, 10, '#fff', 1)
    } else {
      const al=min(1, s.l/.5), cx=px+16;
      F(`rgba(255,255,255,${(al*.4).toFixed(2)})`, px-2, OY, T+4, py+T-OY);
      F(`rgba(224,242,254,${(al*.75).toFixed(2)})`, px+2, OY, T-4, py+T-OY);
      F(`rgba(255,255,255,${al.toFixed(2)})`, cx-8, OY, 16, py+T-OY);
      F(`rgba(255,255,255,${(al*.8).toFixed(2)})`, px-4, py+T-10, T+8, 10);
      F(`rgba(224,242,254,${(al*.6).toFixed(2)})`, px-8, py+T-6, T+16, 8)
    }
  }
  if(TS>0) {
    F('rgba(148,163,184,.28)', 0, OY, 480, 392-OY);
    _strokeRect(1, OY+1, 478, 390-OY, 'rgba(226,232,240,.55)', 2);
    const tsp=PS.find(p=>p.al&&p.id==TSO);
    if(tsp)drwP(tsp)
  }
  for(const k of TSK) {
    const kx=k.x*T+OX+16, ky=k.y*T+OY+16;
    if(k.a&&!k.fly) {
      X.save();
      X.strokeStyle=sin(TM*24)>0?'#f87171':'rgba(248,113,113,.6)';
      X.lineWidth=1.5;
      X.setLineDash([5, 4]);
      X.beginPath();
      X.moveTo(kx, ky);
      X.lineTo(k.ex*T+OX+16, k.ey*T+OY+16);
      X.stroke();
      X.restore()
    }
    X.save();
    X.translate(kx, ky);
    X.rotate(k.a?atan2(k.vy, k.vx):-1.5708);
    F('#1e3a8a', -9, -2, 5, 4);
    F('#d4af37', -4, -4, 2, 8);
    F('#94a3b8', -2, -2, 8, 4);
    F('#f8fafc', -2, -1, 10, 2);
    F('#fff', 6, -1, 4, 2);
    X.restore()
  }
  if(sid=='hakugyoku'&&TIME_LIMIT-REM>=30) {
    for(let i=0; i<24; i++) {
      const sp=20+(i%5)*7, px=((TM*sp+i*47+sin(TM*1.8+i)*18)%500+500)%500-10, py=((TM*(24+(i%4)*8)+i*37)%(392-OY))+OY;
      F(i%3?'rgba(251,207,232,.85)':'rgba(244,114,182,.8)', px|0, py|0, 4, 3);
      F('#fff', (px+1)|0, py|0, 2, 1)
    }
    if(SKM>0)pxT('西行妖が満開を迎え、桜の紋章が現れた…', 240, OY+26, 12, '#fff7e6', 1)
  }
  drwFX(1);
  const sec=ceil(REM), HS=_HUD_STYLE[sid];
  F(HS[0], 0, 0, 480, OY);
  F(HS[1], 0, 2, 480, OY-4);
  F(HS[2], 0, OY-4, 480, 2);
  F(HS[3], 0, OY-2, 480, 2);
  F(HS[3], 0, 0, 480, 1);
  for(const x of[2, 470]) {
    F(HS[4], x, 6, 8, 28);
    F(HS[3], x+2, 8, 4, 24)
  }
  const tx=240, tw=68, th=30, tx0=tx-tw/2|0, ty0=4;
  F(HS[5], tx0, ty0, tw, th);
  _strokeRect(tx0, ty0, tw, th, sec<=15?'#f87171':HS[6], 2);
  F(sec<=15?'#ef4444':HS[7], tx0-3, ty0+th/2-3|0, 6, 6);
  X.fillRect(tx0+tw-3, ty0+th/2-3|0, 6, 6);
  hudT(`${sec}`, tx, ty0+th/2+1, 21, sec<=15?'#fca5a5':HS[8]);
  PS.forEach((p, i)=> {
    const sx=i<2?14+i*88:296+(i-2)*88, sw=84, sh=30, sy=4; F(HS[9], sx, sy, sw, sh); _strokeRect(sx, sy, sw, sh, p.al?HS[3]:'#57534e', 2); F(p.al?HS[10]:'#57534e', sx+2, sy+2, 3, 3); X.fillRect(sx+sw-5, sy+2, 3, 3); const pf=hudP20(p.ch); X.imageSmoothingEnabled=false; if(p.al) {
      X.drawImage(pf, sx+4, sy+5, 20, 20); _strokeRect(sx+4, sy+5, 20, 20, HS[3], 1); hudT(p.lb, sx+27, sy+10, 10, HS[11], 'left'); hudT(`${WINS[p.id]||0}勝`, sx+sw-4, sy+10, 9, '#fde047', 'right'); if(cq)hudT(`${cqc[p.id]||0}マス`, sx+27, sy+23, 9, '#fde047', 'left'); else if(sn) {
        if((p.fl||0)>0)X.drawImage(_crnC, sx+44, sy+14)
      } else {
        hudT(`B${p.mb} F${p.fr}`, sx+27, sy+23, 9, HS[12], 'left'); hudT(`S${p.spd}`, sx+sw-4, sy+23, 9, HS[13], 'right')
      }
    } else {
      X.save(); X.globalAlpha=.4; X.drawImage(pf, sx+4, sy+5, 20, 20); X.restore(); _strokeRect(sx+4, sy+5, 20, 20, '#57534e', 1); hudT(p.lb, sx+27, sy+10, 10, '#a8a29e', 'left'); hudT(`${WINS[p.id]||0}勝`, sx+sw-4, sy+10, 9, '#a8a29e', 'right'); hudT((cq||sn)&&p.rsp>0?`あと${ceil(p.rsp)}秒`:'OUT', sx+27, sy+23, 10, '#f87171', 'left')
    }
  });
  for(const[lb, lx, ly]of LBS)hudT(lb, lx, ly-4, 11, '#fff7e6');
  if(cq&&CQ_FL)hudT(ceil(max0(CQ_FL.t)), CQ_FL.x*T+OX+16, CQ_FL.y*T+OY-2, 11, '#fde047');
  if(MS)hudT('恋符『マスタースパーク』', 240, OY+26, 14, '#fef08a');
  if(RM)hudT('霊符『夢想封印』', 240, OY+26, 14, '#fbcfe8');
  if(CN)hudT('凍符『パーフェクトフリーズ』', 240, OY+26, 14, '#7dd3fc');
  if(SN)hudT('奇跡『客星の明るすぎる夜』', 240, OY+26, 14, '#a7f3d0');
  if(TS>0) {
    hudT('時符『プライベートスクウェア』', 240, OY+26, 14, '#e2e8f0');
    drwWatch(446, OY+36, 19, TS)
  }
  if(YM)hudT('断命剣『冥想斬』', 240, OY+26, 14, '#a7f3d0');
  if(UD)hudT('狂符『幻視調律（ビジョナリチューニング）』', 240, OY+26, 14, '#f472b6');
  if(AY)hudT('風符『天狗道の開風』', 240, OY+26, 14, '#fca5a5');
  if(CD>0&&!_fd)hudT(ceil(CD), 240, OY+H*T/2, 64, '#fde047');
  if(ST==6) {
    F('rgba(0,0,0,.62)', 0, 0, 480, 392);
    const bg=_ovBg||(_ovBg=X.createLinearGradient(0, 96, 0, 272), _ovBg.addColorStop(0, 'rgba(44,12,24,.94)'), _ovBg.addColorStop(.5, 'rgba(72,18,32,.96)'), _ovBg.addColorStop(1, 'rgba(36,10,20,.94)'), _ovBg);
    F(bg, 0, 96, 480, 176);
    F('#d4af37', 0, 96, 480, 3);
    X.fillRect(0, 269, 480, 3);
    F('#fef08a', 0, 101, 480, 1);
    X.fillRect(0, 266, 480, 1);
    X.fillStyle='rgba(254,240,138,.35)';
    for(const[dx, dy]of[[18, 184], [462, 184]]) {
      X.beginPath();
      X.moveTo(dx, dy-14);
      X.lineTo(dx+10, dy);
      X.lineTo(dx, dy+14);
      X.lineTo(dx-10, dy);
      X.closePath();
      X.fill();
      X.strokeStyle='#fef08a';
      X.lineWidth=1;
      X.stroke()
    }
    for(const x of[44, 436]) {
      F('#d4af37', x-1, 106, 2, 156);
      F('#fef08a', x-3, 181, 6, 6)
    }
    if(_ovW) {
      drwPix(hudP96(_ovW.ch), 192, 110, 96, 96);
      uiTxt(`${CH_NAMES[_ovW.ch]}の勝利！`, 240, 238, 28, '#fde047')
    } else uiTxt('引き分け！', 240, 196, 34, '#f3e8ee')
  }
  for(const o of PC)if(o.top)_drwRing(o);
  drwMsgBox();
  drwFade()
}
window.drw=drw;

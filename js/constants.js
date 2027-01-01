// ============================================================
// constants.js: ゲーム定数・キャラクター定義・ステージ定義・スペルカード情報
// 画面サイズ、タイル種別、モード定義、BGM/SE定数などを一元管理します。
// ============================================================

const $=i=>document.getElementById(i), CE=t=>document.createElement(t), C=$('c'), IXL={
  scrollTop:0
}, RSL={
  scrollTop:0
};
let X=C.getContext('2d');
const W=15, H=11, T=32, OX=0, OY=40, TIME_LIMIT=90, D=[[0, -1], [0, 1], [-1, 0], [1, 0]], MB_MIN=1, MB_MAX=16, MB_INIT=1, FR_MIN=1, FR_MAX=16, FR_INIT=2, SP_MIN=0, SP_MAX=15, SP_INIT=0, BASE_MD_HUM=.24, BASE_MD_CPU=.24;
X.imageSmoothingEnabled=false;
const _tc=CE('canvas'), _tx=_tc.getContext('2d',{
  willReadFrequently:true
});
_tx.imageSmoothingEnabled=false;
const _mc=CE('canvas');
_mc.width=480;
_mc.height=392;
const _mx=_mc.getContext('2d'), STAGES=[{
  id:'hakurei', name:'博麗神社'
},{
  id:'kouma', name:'紅魔館'
},{
  id:'magic', name:'魔法の森'
},{
  id:'moriya', name:'守矢神社'
},{
  id:'eientei', name:'永遠亭'
},{
  id:'mistlake', name:'霧の湖'
},{
  id:'youkai', name:'妖怪の山'
},{
  id:'hakugyoku', name:'白玉楼'
}];
let CUR_STAGE=STAGES[0], M, HM, PS, B, EX, BW, IT, SD, SD2, FB, SDT, RB, RBT, GT=[], PT=[], PC=[], SC=[], SCT=0, SCB=[], ORB=[], MS=null, RM=null, CN=null, SN=null, YM=null, AY=null, UD=null, SPB=[], PF=0, PFO=0, TS=0, TSO=0, TSK=[], TSKT=0, SK=[], SKT=0, SKM=0, LF=[], LFT=0, LFM=0, LFN=0, MR=[], MRT=0, MRM=0, MRN=0, SP=[], WK=0, WKT=12, WKD=0, WKM=0, LBS=[], K={
}, PINP={
}, ST=0, LT=0, TM=0, REM=TIME_LIMIT, CD=0, _cdW=0, BT=0, WIN=0, WINT=0, PCOUNT=4, PSEL_CUR=4, SEL_CHAR=1, SEL_STAGE=0, TITLE_SEL=0, RS_SEL=0, GAME_MODE=0, MODE_SEL=0, TEST_MODE=0, WINS={
}, CPU_PICKS=[], CPU_AIS=[], KO_SEQ=0, OVT=0, FG=0, FGT=0, FGI=-1, FSL=[];
const CH_NAMES={
  1:'博麗霊夢', 2:'霧雨魔理沙', 3:'東風谷早苗', 4:'十六夜咲夜', 5:'魂魄妖夢', 6:'チルノ', 7:'鈴仙', 8:'射命丸文'
}, CH={
  1:{
    h1:'#2b2233', h2:'#17121c', hh:'#4d3e59', e1:'#c9363b', e2:'#7a1b20', sk1:'#cf3438', sk2:'#962025', sks:'#661418', tp:'#f5f7fa', tps:'#cbd5e1', sl1:'#cf3438', sl2:'#962025', ac:'#e8b931', rb:'#cf3438', rb2:'#8f1d22', sh:'#4a2c20', t:'reimu'
  }, 2:{
    h1:'#d9ad2b', h2:'#946f16', hh:'#f5d86e', e1:'#c48a1f', e2:'#78520e', sk1:'#34343b', sk2:'#1f1f24', sks:'#121216', tp:'#2c2833', tps:'#1b1820', sl1:'#f5f7fa', sl2:'#cbd5e1', ac:'#e8b931', rb:'#2c2833', rb2:'#18161c', sh:'#2b2626', t:'marisa'
  }, 3:{
    h1:'#38a85c', h2:'#1f6b38', hh:'#6ed68d', e1:'#2b8a4a', e2:'#17542b', sk1:'#3266c7', sk2:'#20448a', sks:'#152e5e', tp:'#f5f7fa', tps:'#cbd5e1', sl1:'#3266c7', sl2:'#20448a', ac:'#e8b931', rb:'#f5f7fa', rb2:'#94a3b8', sh:'#4a2c20', t:'sanae'
  }, 4:{
    h1:'#b8c4d4', h2:'#6d7c91', hh:'#e6edf5', e1:'#3568bd', e2:'#1d3f7a', sk1:'#28457a', sk2:'#192c52', sks:'#0f1c36', tp:'#28457a', tps:'#192c52', sl1:'#f5f7fa', sl2:'#cbd5e1', ac:'#299c58', rb:'#f5f7fa', rb2:'#94a3b8', sh:'#262930', t:'sakuya'
  }, 5:{
    h1:'#e2e8f0', h2:'#94a3b8', hh:'#fff', e1:'#15803d', e2:'#14532d', sk1:'#166534', sk2:'#14532d', sks:'#052e16', tp:'#f8fafc', tps:'#cbd5e1', sl1:'#f8fafc', sl2:'#cbd5e1', ac:'#18181b', rb:'#18181b', rb2:'#3f3f46', sh:'#1e293b', t:'youmu'
  }, 6:{
    h1:'#38bdf8', h2:'#0284c7', hh:'#bae6fd', e1:'#0369a1', e2:'#0c4a6e', sk1:'#0284c7', sk2:'#0369a1', sks:'#075985', tp:'#f8fafc', tps:'#bae6fd', sl1:'#f8fafc', sl2:'#bae6fd', ac:'#ef4444', rb:'#0284c7', rb2:'#0369a1', sh:'#1e293b', t:'cirno'
  }, 7:{
    h1:'#d8b4fe', h2:'#9333ea', hh:'#f3e8ff', e1:'#dc2626', e2:'#7f1d1d', sk1:'#7e22ce', sk2:'#581c87', sks:'#3b0764', tp:'#f8fafc', tps:'#cbd5e1', sl1:'#1e1b24', sl2:'#09090b', ac:'#ef4444', rb:'#e9d5ff', rb2:'#c084fc', sh:'#18181b', t:'reisen'
  }, 8:{
    h1:'#27272a', h2:'#09090b', hh:'#52525b', e1:'#dc2626', e2:'#7f1d1d', sk1:'#18181b', sk2:'#09090b', sks:'#000', tp:'#f8fafc', tps:'#cbd5e1', sl1:'#f8fafc', sl2:'#cbd5e1', ac:'#dc2626', rb:'#dc2626', rb2:'#7f1d1d', sh:'#18181b', t:'aya'
  }
}, STAGE_META=[['博麗神社', '桜舞う境内の参道。朱色の鳥居と石畳が舞台を彩る。', '特別なギミックなし。純粋な実力勝負。'], ['紅魔館', '深紅の絨毯が敷かれた洋館の広間。赤い月が妖しく照らす。', '開始30秒後、紅い霧が周期的に視界を覆う。'], ['魔法の森', '光るキノコが生い茂る深い森。静かな暗がりで爆戦が始まる。', '爆風で壊れる胞子キノコが状態異常の胞子を撒く。'], ['守矢神社', '青空と雲海に浮かぶ山の神社。御柱と澄んだ石道が特徴。', '5秒の予告後、神風が全爆弾を吹き飛ばす。'], ['永遠亭', '満月に照らされた竹林の屋敷。静寂の庭園を駆け抜けよう。', '四隅の鳥居が対角線上の鳥居とワープで繋がる。'], ['霧の湖', '深い霧に包まれた静かな湖畔。水面と草木の小島を舞台に戦う。', '光の三妖精のいたずらで偽爆弾・無音・位置入替が発生。'], ['妖怪の山', '夕焼けに染まる渓谷と清流。険しい岩肌が戦場を囲む。', '中央の清流は移動低下。落ち葉の下に物や爆弾が隠れる。'], ['白玉楼', '夜桜が咲き誇る冥界の庭園。石段を舞う花びらが印象的。', '開始30秒後に現れる桜の紋章で強力な桜花ボムが使える。'], ['ランダム', '全ての舞台からランダムで1つが選ばれて開幕する。', '選ばれた舞台に応じたギミックが発生する。']], ITEM_DOCS=[['bomb', 'ボムアップ', '同時に設置できる爆弾の数が1つ増える（最大16個）。'], ['fire', 'ファイヤーアップ', '爆風の射程が1マス伸びる（最大16マス）。'], ['speed', 'スピードアップ', '移動速度が少し上昇する（最大15段階）。'], ['kick', 'ボムキック', '爆弾に向かって歩くと、爆弾を前方に蹴り飛ばせる。'], ['pierce', '貫通ボム', '爆風がソフトブロックを貫通して奧まで届くようになる。'], ['remote', 'リモコンボム', '設置した爆弾をBボタン（X/Bキー）で任意に起爆できる。'], ['mine', '地雷', 'ステージに1つだけ地雷を設置できる。時間経過では爆発せず、他の爆弾の爆風で誘爆する。'], ['skull', 'ドクロ', '取ると移動低下・火力最小・操作反転・自動設置のいずれかの悪影響を受ける。'], ['spell', 'スペルカード', '取ると自機固有のスペルカードを発動する。']];
let P_CUR={
}, P_DONE={
}, P_CFG=[{
  t:1, d:'kb'
},{
  t:2, d:''
},{
  t:2, d:''
},{
  t:2, d:''
}], P_SEL=0;
const GAME_MODES=[{
  id:'basic', n:'デスマッチ', d:'最後の一人になるまで戦い抜け！'
},{
  id:'conquest', n:'コンクエスト', d:'陣地を染め上げろ！タイムアップで勝敗決定'
},{
  id:'snatch', n:'スナッチ', d:'フラッグを奪え！守れ！奪い返せ！'
}], CH_BG={
  1:['#3a1019', '#6e1d2b'], 2:['#292010', '#5e481a'], 3:['#16421d', '#308a3b'], 4:['#0d182b', '#1e3762'], 5:['#122e30', '#2a6f75'], 6:['#134066', '#2d82c4'], 7:['#2a133b', '#592478'], 8:['#363b45', '#6d7485']
};
let PM=[], CQ_ST=0, CQ_FL=null, CQ_FT=0, SN_FL=[], SN_LAST=0;
const _gm=()=>GAME_MODES[GAME_MODE]||GAME_MODES[0], isCq=()=>_gm().id=='conquest', isSn=()=>_gm().id=='snatch';

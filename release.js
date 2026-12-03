// 公開向け:iPhoneの歩数の取り込み・はじめての説明・設定・セーブ
(function(){
const SFX='hosuSfx';
// 開発用ボタンは、自分のパソコンでファイルを開いた時だけ出す
const dev=location.protocol==='file:';

/* ---- 効果音のオンオフ ---- */
let sfx=localStorage.getItem(SFX)!=='off';
const sound=beep;
beep=(...a)=>{if(sfx)sound(...a)};

/* ---- 設定とセーブ ---- */
// 読み込むデータは中身を確かめてから使う
window.cleanSave=o=>{
  const int=(v,max=1e9)=>Number.isInteger(v)&&v>=0&&v<=max;
  if(!o||!Array.isArray(o.inv)||!Array.isArray(o.eq)||!int(o.total)||!int(o.nextId))return null;
  const inv=o.inv.filter(x=>x&&int(x.id)&&int(x.i,SLOTS.length-1)&&int(x.j,SLOTS[x.i].items.length-1))
    .map(x=>({id:x.id,i:x.i,j:x.j,seed:int(x.seed,999)?x.seed:0,f:x.f>=0&&x.f<=1?+x.f:0,st:!!x.st,kills:int(x.kills)?x.kills:0}));
  const base=fresh(), num=k=>int(o[k])?o[k]:base[k];
  return {...base,season:String(o.season),date:String(o.date),today:num('today'),total:o.total,used:num('used'),bonus:num('bonus'),pity:num('pity'),
    daily:!!o.daily,nextId:o.nextId,inv,eq:SLOTS.map((_,i)=>inv.some(x=>x.id===o.eq[i]&&x.i===i)?o.eq[i]:-1),best:int(o.best)?o.best:0,rule2:true,
    streak:o.streak&&int(o.streak.n,100000)?{last:String(o.streak.last),n:o.streak.n,got:int(o.streak.got,10)?o.streak.got:1}:undefined,
    fd:o.fd&&int(o.fd.n,8)?{date:String(o.fd.date),n:o.fd.n}:undefined,
    ad:o.ad&&int(o.ad.n,5)?{date:String(o.ad.date),n:o.ad.n}:undefined,
    fm:int(o.fm)?o.fm:0,mile:int(o.mile,369)?o.mile:0};
};
const box=document.createElement('section');box.dataset.page='record';box.hidden=true;
box.innerHTML=`<h2>設定</h2>
  <button class="sub" id="sfxBtn"></button> <button class="sub" id="helpBtn">遊び方</button>
  <h2 style="margin-top:12px">セーブ</h2>
  <div id="saveState"></div>
  <div class="small">操作するたびに自動で保存されます。ボタンを押す必要はありません。</div>
  <details style="margin-top:8px"><summary>機種変更・別の端末への引き継ぎ</summary>
    <div class="small">保存先は、この端末のこのブラウザです。別の端末やブラウザには自動で移りません。移す時は、コードをコピーして移動先で読み込んでください。</div>
    <button class="sub" id="exportBtn">引き継ぎコードをコピー</button>
    <textarea id="saveText" rows="3" style="width:100%;box-sizing:border-box"></textarea>
    <button class="sub" id="importBtn">コードを読み込む</button>
    <div id="saveMsg" class="small"></div>
  </details>
  <div class="small" id="privacy" style="margin-top:10px">持ち物などを外部へ送ることはありません。「順位をXに投稿」を押した時だけ、投稿画面が開きます。対戦相手と順位はすべてCPUです。課金はありません。</div>`;
document.querySelector('details[data-page]').before(box);
const sfxLabel=()=>$('sfxBtn').textContent=sfx?'効果音:オン':'効果音:オフ';
$('sfxBtn').onclick=()=>{sfx=!sfx;localStorage.setItem(SFX,sfx?'on':'off');sfxLabel()};sfxLabel();
$('exportBtn').onclick=()=>{
  $('saveText').value=JSON.stringify(s);$('saveText').select();
  const manual=()=>$('saveMsg').textContent='下の文字を全部コピーしてください';
  if(navigator.clipboard)navigator.clipboard.writeText($('saveText').value).then(()=>$('saveMsg').textContent='コピーしました',manual);
  else manual();
};
$('importBtn').onclick=()=>{
  let o=null;try{o=cleanSave(JSON.parse($('saveText').value))}catch(e){}
  if(!o){$('saveMsg').textContent='読み込めないコードです';return}
  if(!confirm('今のデータをコードの内容で置き換えます。よいですか?'))return;
  s=o;render();$('saveMsg').textContent='読み込みました';
};

/* ---- 自動セーブの確認 ---- */
// 保存できたかを毎回読み戻して確かめる。できない時は画面の上に出す
const warn=document.createElement('div');warn.id='saveWarn';
warn.style.cssText='border:3px solid #ffd700;padding:8px;margin:8px 0';warn.hidden=true;
document.querySelector('h1').after(warn);
const inApp=/ Line\/|Instagram|FBAN|FBAV|Twitter/i.test(navigator.userAgent);
const check=()=>{
  let ok=false;try{ok=localStorage.getItem(KEY)===JSON.stringify(s)}catch(e){}
  $('saveState').textContent=ok?'✔ 自動セーブ中':'セーブできていません';
  warn.textContent=!ok?'この画面ではセーブできません。SafariやChromeで開き直してください(プライベートモードは使わないでください)。'
    :inApp?'アプリ内の画面で開いています。記録が引き継がれないので、SafariやChromeで開いてください。':'';
  warn.hidden=!warn.textContent;
};
const drawn=render;
render=function(){drawn();check()};
// 画面を閉じる・隠す時にも保存する
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
addEventListener('pagehide',keep);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')keep()});
// 容量不足の時にブラウザが勝手に消さないよう頼む
if(location.protocol==='https:'&&navigator.storage&&navigator.storage.persist&&!/Firefox/.test(navigator.userAgent))navigator.storage.persist().catch(()=>{});
/* ---- はじめての説明 ---- */
const PAGES=[
  ['集中して券を集める','30分集中するごとにガチャ券が1枚。毎日開くと連続ログインでも券がもらえます。最初の10連ぶんは配布済みです。'],
  ['装備を集める','8段階のレアリティ。武器は1つずつ模様と傷が違います。全部の種類を集めると節目ごとに券がもらえます。'],
  ['戦って順位を上げる','撃ち合い・早撃ち・読み合いの3種類。勝つと券がもらえます。']
];
const help=document.createElement('div');help.id='help';help.hidden=true;
help.innerHTML='<div><h2 id="helpTitle"></h2><p id="helpText"></p><div class="small" id="helpNo"></div><button id="helpNext"></button></div>';
document.body.appendChild(help);
let page=0;
const show=()=>{$('helpTitle').textContent=PAGES[page][0];$('helpText').textContent=PAGES[page][1];$('helpNo').textContent=`${page+1} / ${PAGES.length}`;$('helpNext').textContent=page<PAGES.length-1?'次へ':'はじめる'};
window.openHelp=()=>{page=0;show();help.hidden=false};
$('helpBtn').onclick=openHelp;
$('helpNext').onclick=()=>{if(page<PAGES.length-1){page++;show()}else{help.hidden=true;const first=!s.seen&&!s.inv.length;s.seen=true;render();if(first&&window.showPage)showPage('gacha')}};

/* ---- 公開版の調整 ---- */
if(!dev){
  document.querySelectorAll('[data-step]').forEach(b=>b.hidden=true);
  document.querySelector('details[data-page]').remove();
  $('sample').closest('label').querySelector('input').checked=false;
  document.querySelector('h1').nextElementSibling.nextElementSibling.textContent='対戦相手と順位はすべてCPUです。';
}
if(window.PORTAL){ // 掲載サイト版:投稿ボタンと「試作」の表示を出さない
  $('share').remove();document.title='Focus Arsenal';
  document.querySelector('h1').parentNode.querySelectorAll(':scope>div.small').forEach(d=>{if(/試作|CPU/.test(d.textContent))d.remove()});
  $('privacy').textContent='持ち物などを外部へ送ることはありません。対戦相手と順位はすべてCPUです。課金はありません。';
}
if(!window.PORTAL&&'serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});

render();
if(!s.seen&&!s.inv.length)openHelp();
})();

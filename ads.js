// 動画を見るとガチャ券1枚(1日5回まで)。本物の広告はまだ無く、仮の画面を出す。
// 広告サービスにつなぐ時は window.showRewardedAd を差し替える(最後まで見たら true を返す)
(function(){
if(window.PORTAL||!window.ADS)return; // 掲載サイトでは自前の広告画面を出せない。ADSがfalseの間は欄ごと出さない
const DAY_CAP=5, SECONDS=15;
const screen=document.createElement('div');screen.id='ad';screen.hidden=true;
screen.style.cssText='position:fixed;inset:0;background:#000;z-index:11;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;padding:20px';
screen.innerHTML='<div class="small">テスト表示(本物の広告ではありません)</div><div id="adLeft" class="big"></div><button class="sub" id="adQuit">やめる(券はもらえません)</button>';
document.body.appendChild(screen);
const show=()=>{screen.hidden=false;screen.style.display='flex'}, hide=()=>{screen.hidden=true;screen.style.display='none'};
hide();

window.showRewardedAd=()=>new Promise(done=>{
  let left=SECONDS;show();$('adLeft').textContent=`あと ${left} 秒`;
  const close=ok=>{clearInterval(timer);hide();done(ok)};
  const timer=setInterval(()=>{
    if(document.visibilityState!=='visible')return; // 見ていない間は進まない
    left--;$('adLeft').textContent=`あと ${left} 秒`;
    if(left<=0)close(true);
  },1000);
  $('adQuit').onclick=()=>close(false);
});

const count=()=>{if(!s.ad||s.ad.date!==date())s.ad={date:date(),n:0};return s.ad};
const box=document.createElement('div');
box.innerHTML='<h2 style="margin-top:12px">動画でガチャ券</h2><button id="adBtn">動画を見る(券+1)</button><div id="adInfo" class="small"></div>';
$('walk').appendChild(box);

let playing=false;
window.watchAd=async()=>{
  if(playing||count().n>=DAY_CAP)return;
  playing=true;
  let ok=false;
  try{ok=await showRewardedAd()}catch(e){}
  playing=false;
  if(ok&&count().n<DAY_CAP){s.ad.n++;s.bonus++;render()}
};
$('adBtn').onclick=watchAd;

const base=render;
render=function(){
  base();
  const n=count().n;
  $('adBtn').disabled=n>=DAY_CAP;
  $('adInfo').textContent=`今日の動画 ${n}/${DAY_CAP}回`;
};
render();
})();

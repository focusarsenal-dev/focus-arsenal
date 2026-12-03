// ガチャ券の集め方:集中タイマー(30分ごとに1枚)と連続ログイン
(function(){
const SLICE=30*60*1000, DAY_CAP=8, AWAY=15000; // 画面を離れてよいのは15秒まで
const dayName=back=>{const d=new Date();d.setDate(d.getDate()-back);return d.toDateString()};
// その日の枚数。区切りの日は増える(7日ごと3枚、30日ごと5枚、100日ごと10枚)
window.streakReward=n=>n%100===0?10:n%30===0?5:n%7===0?3:1;
const nextBonus=n=>{let d=n+1;while(streakReward(d)===1)d++;return [d,streakReward(d)]};

window.checkLogin=()=>{
  const t=dayName(0);
  if(s.streak&&new Date(t)<=new Date(s.streak.last))return 0;
  const n=s.streak&&s.streak.last===dayName(1)?s.streak.n+1:1, got=streakReward(n);
  s.streak={last:t,n,got};s.bonus+=got;
  return got;
};
const todayCount=()=>{if(!s.fd||s.fd.date!==dayName(0))s.fd={date:dayName(0),n:0};return s.fd};

const box=$('walk');
box.innerHTML=`<h2>集中タイマー</h2>
  <div class="small">30分集中するごとにガチャ券1枚(1日8枚まで)。ほかの画面に移ると終了します。</div>
  <div id="fClock" class="big">30:00</div>
  <button id="fStart">集中を始める</button><button class="sub" id="fStop" hidden>終わる</button>
  <div id="fMsg" class="small"></div><div id="fToday" class="small"></div>
  <h2 style="margin-top:12px">連続ログイン</h2><div id="streak"></div>`;

let lock=null;
const awake=async()=>{try{lock=await navigator.wakeLock.request('screen')}catch(e){}};
const asleep=()=>{if(lock){lock.release().catch(()=>{});lock=null}};
const save=()=>localStorage.setItem(KEY,JSON.stringify(s));

function end(message){
  s.focus=null;asleep();$('fMsg').textContent=message;render();
}
// 時刻の差で数える。seen は最後に画面を見ていた時刻
window.focusTick=(now=Date.now())=>{
  const f=s.focus;if(!f)return;
  if(now-f.seen>AWAY){end('画面を離れたので終了しました');return}
  f.seen=now;
  let got=false;
  while(now>=f.next&&todayCount().n<DAY_CAP){s.fd.n++;s.bonus++;s.fm=(s.fm||0)+30;f.next+=SLICE;got=true}
  if(todayCount().n>=DAY_CAP){end('今日の上限に届きました。おつかれさま!');return}
  if(got){$('fMsg').textContent='30分達成! ガチャ券+1';beep(1047,0.3);render()}
  else save();
  draw4(now);
};
window.startFocus=()=>{
  if(s.focus)return;
  if(todayCount().n>=DAY_CAP){$('fMsg').textContent='今日の上限に届きました。おつかれさま!';return}
  const now=Date.now();s.focus={next:now+SLICE,seen:now};$('fMsg').textContent='';awake();save();draw4(now);
};
function draw4(now=Date.now()){
  const f=s.focus, left=Math.max(0,Math.ceil(((f?f.next-now:SLICE))/1000));
  $('fClock').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
  $('fStart').hidden=!!f;$('fStop').hidden=!f;
  $('fToday').textContent=`今日の集中ぶん ${todayCount().n}/${DAY_CAP}枚`;
  if(s.streak){const [d,r]=nextBonus(s.streak.n);
    $('streak').innerHTML=`<div><span class="big">${s.streak.n}</span> 日連続</div><div class="small">今日のログインで券+${s.streak.got}</div><div class="small">${d}日目は券${r}枚</div>`}
}
$('fStart').onclick=startFocus;
$('fStop').onclick=()=>end('タイマーを終了しました');
setInterval(()=>{if(document.visibilityState==='visible')focusTick()},1000);
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible')return;
  focusTick();if(s.focus)awake();
  rollover();
});
// 開いたまま日付や月が変わった時の切り替え
window.rollover=()=>{
  let changed=false;
  if(s.season!==month()){s=nextSeason(s);changed=true}
  if(s.date!==date()){newDay();changed=true}
  if(checkLogin())changed=true;
  if(changed)render();
};
setInterval(()=>{if(document.visibilityState==='visible')rollover()},30000);

addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{s=JSON.parse(e.newValue)}catch(x){}}});

const base=render;
render=function(){base();draw4()};
checkLogin();
focusTick(); // 閉じていた間の分を判定する
render();
})();

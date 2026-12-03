// 自作の8ビット風ループ。ホーム用と戦闘用の2曲。ガチャ中と勝敗が決まった後は止まる。
(function(){
const $=id=>document.getElementById(id), KEY='hosuMusic';
const BPM=96, STEP=60/BPM/2; // 8分音符
// 8小節。コード進行 Am F C G / Am F G E。数字はMIDI番号、0は休み
const BASS=[45,41,48,43,45,41,43,40];
const CHORD=[[57,60,64],[53,57,60],[55,60,64],[55,59,62],[57,60,64],[53,57,60],[55,59,62],[52,56,59]];
const LEAD=[
 [69,0,0,72,76,0,74,72],[72,0,69,0,65,0,0,0],[67,0,0,72,76,0,79,76],[74,0,0,0,71,0,67,0],
 [69,0,72,76,81,0,79,76],[77,0,76,0,72,0,69,0],[71,0,74,0,79,0,77,74],[76,0,0,0,0,0,68,71]
];
// 戦闘曲:速いテンポ。コード進行 Em Em C D / Em G C B
const B_STEP=60/148/2;
const B_BASS=[40,40,36,38,40,43,36,35];
const B_LEAD=[
  [64,0,64,67,0,64,71,0],[64,0,64,67,0,71,74,71],[72,0,72,76,0,72,67,0],[74,0,74,78,0,74,69,0],
  [76,0,71,0,76,79,78,76],[74,0,71,0,67,0,71,74],[72,76,79,0,76,72,0,0],[71,0,75,0,78,0,83,0]
];
let fighting=false, track='home';
let ctx, master, step=0, next=0, on=localStorage.getItem(KEY)!=='off', started=false;
const hz=n=>440*Math.pow(2,(n-69)/12);
function note(n,t,len,type,vol){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.value=hz(n);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+len);
  o.connect(g).connect(master);o.start(t);o.stop(t+len+0.02);
}
const busy=()=>['case','reel','ten'].some(id=>$(id)&&!$(id).hidden);
const shown=id=>$(id)&&!$(id).hidden;
function homeNote(bar,i){
  if(i===0||i===4)note(BASS[bar],next,STEP*3.6,'triangle',0.09);
  note(CHORD[bar][[0,1,2,1][i%4]],next,STEP*0.9,'square',0.008);
  if(LEAD[bar][i])note(LEAD[bar][i],next,STEP*1.8,'square',0.022);
  if(i===0||i===4)note(28,next,0.12,'sine',0.14);       // 太鼓
  if(i===2||i===6)note(96,next,0.03,'triangle',0.015);  // 刻み
}
function battleNote(bar,i){
  note(B_BASS[bar]+(i%2?12:0),next,B_STEP*0.8,'sawtooth',0.035); // 走るベース
  if(B_LEAD[bar][i])note(B_LEAD[bar][i],next,B_STEP*1.4,'square',0.02);
  if(i%2===0)note(28,next,0.1,'sine',0.16);             // 太鼓
  if(i===2||i===6)note(52,next,0.07,'square',0.03);     // 小太鼓
  note(100,next,0.02,'triangle',0.01);                  // 刻み
}
function schedule(){
  const inArena=shown('arenaBox');
  const now=inArena?(fighting?'battle':'none'):'home';
  const quiet=!on||busy()||document.hidden||now==='none';
  if(now!==track){track=now;step=0;next=ctx.currentTime+0.05}
  master.gain.setTargetAtTime(quiet?0:1,ctx.currentTime,0.08);
  const len=track==='battle'?B_STEP:STEP;
  while(next<ctx.currentTime+0.25){
    const bar=Math.floor(step/8)%8, i=step%8;
    if(!quiet)(track==='battle'?battleNote:homeNote)(bar,i);
    step++;next+=len;
  }
}
// 対戦の開始と終了を見て曲を切り替える
const stopFight=window.stopBattle, startFight=window.startBattle;
window.stopBattle=()=>{fighting=false;stopFight()};
window.startBattle=opt=>{
  startFight({...opt,onEnd:win=>{fighting=false;opt.onEnd(win)}});
  fighting=true;
};
window.musicState=()=>({fighting,track,on,started});
// ブラウザの決まりで、最初に画面を操作するまで音は出せない
function start(){
  if(started)return;
  try{ctx=new AudioContext()}catch(e){return}
  started=true;master=ctx.createGain();master.connect(ctx.destination);
  next=ctx.currentTime+0.1;setInterval(schedule,60);
}
const btn=document.createElement('button');btn.className='sub';btn.id='bgm';
const label=()=>btn.textContent=on?'♪ 音楽:オン':'♪ 音楽:オフ';
btn.onclick=()=>{on=!on;localStorage.setItem(KEY,on?'on':'off');label();start()};
label();document.querySelector('h1').after(btn);
addEventListener('pointerdown',start,{once:true});
addEventListener('keydown',start,{once:true});
})();

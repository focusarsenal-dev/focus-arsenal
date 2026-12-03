// 読み合い決闘:装填・撃つ・防ぐ・必殺を同時に出し合う。2本先取。
(function(){
const $=id=>document.getElementById(id);
const NAME={load:'装填',shot:'撃つ',guard:'防ぐ',ult:'必殺'};
const COST={load:0,shot:1,guard:0,ult:3};
// 1回の手の結果。'me' / 'foe' はそのラウンドを取った側、null は続行
window.mindJudge=(a,b)=>{
  const beats=(x,y)=>(x==='shot'&&y==='load')||(x==='ult'&&y!=='ult');
  return beats(a,b)?'me':beats(b,a)?'foe':null;
};
// 相手の考え方。こちらの今回の手は見ない(後出しはしない)
window.mindAI=(ammo,foeAmmo,level,history)=>{
  const can=['load','guard'];if(ammo>=1)can.push('shot');if(ammo>=3)can.push('ult');
  const any=()=>can[Math.floor(Math.random()*can.length)];
  if(Math.random()<[0.7,0.35,0.12][level])return any();
  if(ammo>=3)return 'ult';
  if(foeAmmo===0)return ammo>=1&&Math.random()<0.5?'shot':'load';   // 相手は撃てない
  // 強敵は、弾がある時のプレイヤーの癖を数える
  if(level===2&&history.length>=3){
    const loads=history.filter(h=>h==='load').length/history.length;
    if(ammo>=1&&loads>0.45)return 'shot';
  }
  if(ammo===0)return Math.random()<0.55?'guard':'load';
  const r=Math.random();return r<0.4?'shot':r<0.7?'guard':'load';
};

let M=null, timer=0;
const sprite=(look,dir)=>{const c=document.createElement('canvas');c.width=64;c.height=84;drawCharacter(c.getContext('2d'),look,dir);return c};
const foeLook=()=>SLOTS.map((s,i)=>i===2||i===6||i===SET_SLOT?null:{j:Math.floor(Math.random()*s.items.length),seed:Math.floor(Math.random()*1000),f:0.1});

const pad=document.createElement('div');pad.id='mindPad';pad.hidden=true;
pad.innerHTML=Object.keys(NAME).map(k=>`<button data-act="${k}" style="width:23%;padding:16px 0">${NAME[k]}</button>`).join('');
$('arenaBox').appendChild(pad);

function paint(){
  const g=$('arena').getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#1c2440';g.fillRect(0,0,220,104);g.fillStyle='#3a2c30';g.fillRect(0,104,220,26);
  g.fillStyle='#e8e0b0';g.beginPath();g.arc(110,34,14,0,7);g.fill();
  g.drawImage(M.meImg,6,28);g.drawImage(M.foeImg,150,28);
  const txt=(t,x,y,c='#fff',a='center',s=10)=>{g.font=`bold ${s}px monospace`;g.textAlign=a;g.fillStyle=c;g.fillText(t,x,y)};
  txt('自分 '+'★'.repeat(M.win),4,11,'#ffd700','left');txt('★'.repeat(M.lose)+' 敵',216,11,'#ffd700','right');
  txt('弾 '+'▮'.repeat(M.ammo),4,24,'#8fe8ff','left');txt('▮'.repeat(M.foeAmmo)+' 弾',216,24,'#8fe8ff','right');
  if(M.last){txt(NAME[M.last[0]],42,125,'#fff');txt(NAME[M.last[1]],178,125,'#fff')}
  if(M.shown){ // 撃った側から光の線
    g.fillStyle='#ffe14a';
    if(M.shown[0]==='shot'||M.shown[0]==='ult')g.fillRect(66,M.shown[0]==='ult'?58:62,84,M.shown[0]==='ult'?8:2);
    if(M.shown[1]==='shot'||M.shown[1]==='ult')g.fillRect(70,M.shown[1]==='ult'?68:66,84,M.shown[1]==='ult'?8:2);
    g.strokeStyle='#8fe8ff';g.lineWidth=2;
    if(M.shown[0]==='guard'){g.beginPath();g.arc(40,66,26,-1,1);g.stroke()}
    if(M.shown[1]==='guard'){g.beginPath();g.arc(180,66,26,2.14,4.14);g.stroke()}
  }
  txt(M.msg,110,92,'#fff','center',11);
  pad.querySelectorAll('button').forEach(b=>b.disabled=M.busy||M.over||M.ammo<COST[b.dataset.act]);
}
function newRound(){M.ammo=0;M.foeAmmo=M.level===2?1:0;M.last=M.shown=null;M.busy=false;M.msg='手を選べ';paint()}

function play(a){
  if(!M||M.busy||M.over||M.ammo<COST[a])return;
  const b=mindAI(M.foeAmmo,M.ammo,M.level,M.history);
  if(M.ammo>0)M.history.push(a);
  M.ammo+=a==='load'?1:-COST[a];M.foeAmmo+=b==='load'?1:-COST[b];
  const r=mindJudge(a,b);
  M.last=M.shown=[a,b];M.busy=true;M.msg=r==='me'?'一本!':r==='foe'?'やられた!':'…';
  beep(a==='load'?440:a==='guard'?600:900,0.1);
  if(r==='me')M.win++;if(r==='foe')M.lose++;
  paint();
  timer=setTimeout(()=>{
    M.shown=null;
    if(M.win===2||M.lose===2){
      M.over=true;const won=M.win===2;M.msg=won?'勝利!':'敗北…';paint();
      if(won)[523,659,784,1047].forEach((f,k)=>beep(f,0.2,k*0.1));
      M.onEnd(won);
    }else if(r)newRound();
    else{M.busy=false;M.msg='手を選べ';paint()}
  },r?1300:650);
}
pad.onclick=e=>{const b=e.target.closest('[data-act]');if(b)play(b.dataset.act)};

const stopMain=window.stopBattle, startMain=window.startBattle;
window.stopBattle=()=>{M=null;clearTimeout(timer);pad.hidden=true;stopMain()};
window.startBattle=opt=>{
  window.stopBattle();
  if(opt.mode!=='mind')return startMain(opt);
  $('arenaBox').hidden=false;pad.hidden=false;
  const ratio=opt.foe/opt.me;
  M={...opt,level:ratio>1.5?2:ratio>1.1?1:0,win:0,lose:0,history:[],over:false,meImg:sprite(opt.look,1),foeImg:sprite(opt.foeLook||foeLook(),3)};
  newRound();
};
window.mindState=()=>M;
})();

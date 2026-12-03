// 対戦:撃ち合い。遮蔽物から顔を出した敵を、撃たれる前にクリックして撃つ。
(function(){
const $=id=>document.getElementById(id);
const COVER=[62,114,166], TOP=44, CRATE=40; // 敵の左端、上端、遮蔽物の高さ(上端から)

// 敵の強さ:格上ほど撃つのが速く、硬く、痛い
window.battleStats=(me,foe)=>{
  const r=foe/me, p=Math.pow(r,1.5);
  return {
    time:Math.round(Math.max(480,Math.min(1300,1200-(r-1)*900))), // 撃たれるまでのミリ秒
    head:Math.max(1,Math.round(34/p)), body:Math.max(1,Math.round(17/p)),
    enemy:Math.round(20*p)
  };
};
// 弾が当たった場所。x,y は画面の座標、ex は敵の左端
window.hitPart=(x,y,ex)=>{
  const dx=x-ex, dy=y-TOP;
  if(dx>=18&&dx<=30&&dy>=8&&dy<=22)return 'head';
  if(dx>=12&&dx<=36&&dy>22&&dy<CRATE)return 'body';
  return null;
};

let B=null, frame=0;
const sprite=(look,dir)=>{const c=document.createElement('canvas');c.width=64;c.height=84;drawCharacter(c.getContext('2d'),look,dir);return c};
function enemyLook(power){
  const g=Math.max(0,Math.min(7,Math.floor(power/450)));
  return SLOTS.map((slot,i)=>{
    if(i===SET_SLOT||((i===2||i===6)&&Math.random()<0.4))return null;
    const want=Math.max(0,g-Math.floor(Math.random()*2));
    const pool=slot.items.map((it,j)=>it.g===want?j:-1).filter(j=>j>=0);
    return {j:pool[Math.floor(Math.random()*pool.length)],seed:Math.floor(Math.random()*1000),f:Math.random()*0.5};
  });
}

// 早撃ち決闘:敵が撃つまでのミリ秒。格上ほど速い
window.duelTime=(me,foe)=>foe/me>1.5?230:foe/me>1.1?330:430;
let D=null;
function startDuel(opt,now){
  D={...opt,limit:duelTime(opt.me,opt.foe),win:0,lose:0,meImg:sprite(opt.look,1),foeImg:sprite(opt.foeLook||enemyLook(opt.foe),3)};
  duelRound(now);frame=requestAnimationFrame(duelLoop);
}
function duelRound(now){D.phase='wait';D.go=now+1500+Math.random()*2500;D.msg='まだ撃つな…';D.flash=null}
function duelPoint(me,msg,now){
  me?D.win++:D.lose++;D.msg=msg;D.flash=me?'me':'foe';D.at=now;D.phase='result';beep(me?1200:120,0.2);
  if(D.win===2||D.lose===2){D.phase='end';D.msg=(D.win===2?'勝利! ':'敗北… ')+msg;if(D.win===2)[523,659,784,1047].forEach((f,k)=>beep(f,0.2,k*0.1));D.onEnd(D.win===2)}
}
function duelShot(){
  if(!D||D.auto)return;
  const now=performance.now();
  if(D.phase==='wait')duelPoint(false,'反則(早すぎ)',now);
  else if(D.phase==='go'){const t=Math.round(now-D.go);duelPoint(t<D.limit,t+'ミリ秒'+(t<D.limit?'で先制!':' 敵が先だった'),now)}
}
function duelLoop(now){
  if(!D)return;
  if(D.phase==='wait'&&now>=D.go){D.phase='go';D.go=now;D.msg='撃て!';beep(900,0.2)}
  else if(D.phase==='go'){
    if(D.auto){if(now-D.go>200){const t=Math.round(280+Math.random()*300);duelPoint(t<D.limit,'おまかせ '+t+'ミリ秒',now)}}
    else if(now-D.go>=D.limit)duelPoint(false,'敵が先に撃った',now);
  }else if(D.phase==='result'&&now-D.at>1500)duelRound(now);
  const g=$('arena').getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle=D.phase==='go'?'#8c3a24':'#c8784a';g.fillRect(0,0,220,104);g.fillStyle='#8a6438';g.fillRect(0,104,220,26);
  g.fillStyle='#ffd870';g.fillRect(100,40,20,20);
  g.drawImage(D.meImg,4,30);g.drawImage(D.foeImg,152,30);
  if(D.flash&&now-D.at<180){g.fillStyle='#fff3a0';g.fillRect(D.flash==='me'?64:150,62,8,5)}
  g.fillStyle='#12101c';g.textAlign='left';g.font='bold 10px monospace';g.fillText('自分 '+'●'.repeat(D.win),6,14);
  g.textAlign='right';g.fillText('●'.repeat(D.lose)+' 敵 '+D.foe,214,14);g.fillText('敵の速さ '+D.limit+'ms',214,26);
  g.textAlign='center';g.fillStyle='#fff';g.font=D.phase==='go'?'bold 22px monospace':'bold 10px monospace';g.fillText(D.msg,110,D.phase==='go'?32:122);
  if(D)frame=requestAnimationFrame(duelLoop);
}

window.startBattle=function(opt){ // {me,foe,look,auto,mode,onEnd}
  const now=performance.now();
  stopBattle();$('arenaBox').hidden=false;
  if(opt.mode==='duel'){startDuel(opt,now);return}  B={...opt,st:battleStats(opt.me,opt.foe),hpMe:100,hpFoe:100,phase:'hide',next:now+1200,spot:1,t0:0,
     meImg:sprite(opt.look,2),foeImg:sprite(opt.foeLook||enemyLook(opt.foe),0),aim:{x:110,y:65},fx:null,msg:'敵が出たら撃て!',msgT:now,cool:0,shots:0,heads:0};
  $('arenaBox').hidden=false;
  cancelAnimationFrame(frame);frame=requestAnimationFrame(loop);
};
window.stopBattle=()=>{B=null;D=null;cancelAnimationFrame(frame);$('arenaBox').hidden=true};

function say(text,now){B.msg=text;B.msgT=now}
function hide(now){B.phase='hide';B.next=now+500+Math.random()*1100}
function finish(){
  B.phase='end';const win=B.hpFoe<=0;
  say(win?'勝利!':'敗北…',performance.now());
  if(win)[523,659,784,1047].forEach((f,k)=>beep(f,0.2,k*0.1));
  B.onEnd(win);
}
function hitEnemy(part,now){
  const d=B.st[part];B.hpFoe=Math.max(0,B.hpFoe-d);
  if(part==='head')B.heads++;
  B.fx={t:now,type:part,dmg:d,spot:B.spot};say(part==='head'?'ヘッドショット!':'命中',now);
  beep(part==='head'?1500:700,0.12);
  if(B.hpFoe<=0)finish();else hide(now);
}
function hitMe(now){
  B.hpMe=Math.max(0,B.hpMe-B.st.enemy);
  B.fx={t:now,type:'hurt',dmg:B.st.enemy,spot:B.spot};say('撃たれた!',now);beep(120,0.25);
  if(B.hpMe<=0)finish();else hide(now);
}

// 1発撃つ。外すと少しの間、次が撃てない
window.shoot=function(x,y){
  if(!B||B.auto||B.phase==='end')return;
  const now=performance.now();if(now<B.cool)return;
  B.aim={x,y};B.shot=now;B.shots++;beep(260,0.06);
  const part=B.phase==='up'?hitPart(x,y,COVER[B.spot]):null;
  if(part){B.cool=now+120;hitEnemy(part,now)}
  else{B.cool=now+420;say('外した',now)}
};

function loop(now){
  if(!B)return;
  if(B.phase==='hide'&&now>=B.next){
    B.phase='up';B.t0=now;
    B.spot=(B.spot+1+Math.floor(Math.random()*2))%3; // 同じ場所に続けて出ない
  }else if(B.phase==='up'){
    if(B.auto){
      if(now-B.t0>B.st.time*0.7){ // おまかせは腕前が平均的
        const x=Math.random(), chance=Math.min(0.75,B.st.time/1600);
        if(x<chance*0.2)hitEnemy('head',now);else if(x<chance)hitEnemy('body',now);else hitMe(now);
      }
    }else if(now-B.t0>=B.st.time)hitMe(now);
  }
  if(B){paint(now);frame=requestAnimationFrame(loop)}
}

function paint(now){
  const g=$('arena').getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#4a5a6a';g.fillRect(0,0,220,70);g.fillStyle='#6b5a44';g.fillRect(0,70,220,60);
  g.fillStyle='#3d4650';for(let x=0;x<220;x+=44){g.fillRect(x,30+(x%88?8:0),38,40)}
  const age=B.fx?now-B.fx.t:1e9;
  // 敵(顔を出している間、または撃たれた直後)
  const showing=B.phase==='up'||(age<220&&B.fx.type!=='hurt')||(B.phase==='end'&&B.hpMe<=0);
  const spot=B.phase==='up'?B.spot:B.fx?B.fx.spot:B.spot;
  if(showing)g.drawImage(B.foeImg,0,0,64,54,COVER[spot],TOP,48,40.5);
  if(B.phase==='up'){ // 撃たれるまでの残り時間
    const left=Math.max(0,1-(now-B.t0)/B.st.time);
    g.fillStyle='#12101c';g.fillRect(COVER[spot]+8,TOP-6,32,4);g.fillStyle=left>0.4?'#ffd700':'#ff4058';g.fillRect(COVER[spot]+9,TOP-5,30*left,2);
  }
  COVER.forEach(x=>{ // 遮蔽物
    g.fillStyle='#12101c';g.fillRect(x+3,TOP+CRATE-1,42,29);g.fillStyle='#8a5a2c';g.fillRect(x+4,TOP+CRATE,40,27);
    g.fillStyle='#5f3d1c';g.fillRect(x+4,TOP+CRATE+8,40,2);g.fillRect(x+4,TOP+CRATE+18,40,2);g.fillRect(x+22,TOP+CRATE,3,27);
  });
  if(age<150&&B.fx.type==='hurt'){g.fillStyle='#ffe14a';g.fillRect(COVER[spot]+18,TOP+26,12,6);g.fillStyle='rgba(255,40,60,.4)';g.fillRect(0,0,220,130)}
  g.drawImage(B.meImg,-2,64); // 自分の後ろ姿
  if(B.shot&&now-B.shot<90){g.strokeStyle='#ffe14a';g.beginPath();g.moveTo(42,100);g.lineTo(B.aim.x,B.aim.y);g.stroke()}
  if(!B.auto&&B.phase!=='end'){ // 照準
    const {x,y}=B.aim;g.fillStyle='#4dff88';
    g.fillRect(x-7,y,5,1);g.fillRect(x+3,y,5,1);g.fillRect(x,y-7,1,5);g.fillRect(x,y+3,1,5);
  }
  const bar=(x,hp,name)=>{g.fillStyle='#12101c';g.fillRect(x,4,92,9);g.fillStyle=hp>35?'#5cd65c':'#eb4b4b';g.fillRect(x+1,5,90*hp/100,7);g.fillStyle='#fff';g.font='9px monospace';g.textAlign='left';g.fillText(name,x,23)};
  bar(4,B.hpMe,'自分 '+B.me);bar(124,B.hpFoe,'敵 '+B.foe);
  g.textAlign='center';g.font='bold 10px monospace';
  if(now-B.msgT<800||B.phase==='end'){g.fillStyle=B.msg==='ヘッドショット!'?'#ffd700':'#fff';g.fillText(B.msg,110,35)}
  if(age<500&&B.fx.type!=='hurt'){g.fillStyle='#fff';g.fillText('-'+B.fx.dmg,COVER[B.fx.spot]+24,TOP-8-age/60)}
}

const pos=e=>{const r=$('arena').getBoundingClientRect();return [(e.clientX-r.left-2)*220/(r.width-4),(e.clientY-r.top-2)*130/(r.height-4)]};
$('arena').onpointermove=e=>{if(B&&!B.auto){const [x,y]=pos(e);B.aim={x,y}}};
$('arena').onpointerdown=e=>{e.preventDefault();if(D)duelShot();else shoot(...pos(e))};
})();

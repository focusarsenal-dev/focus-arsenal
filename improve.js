// 遊び続ける理由を足す:勝利報酬・今日の目標・図鑑・画面の切り替え
(function(){
const REWARD_CAP=5; // 勝利でもらえる券の1日の上限
function today(){
  if(!s.day||s.day.date!==date())s.day={date:date(),reward:0,walk:false,win:false};
  return s.day;
}
// 勝った時の報酬。強い相手ほど多い
window.winReward=k=>{
  const d=today(), got=Math.min(k>1.5?3:k>1.1?2:1,REWARD_CAP-d.reward);
  d.reward+=got;s.bonus+=got;
  let text=got>0?`ガチャ券+${got}`:'今日の勝利報酬は上限です';
  if(!d.win){d.win=true;s.bonus+=1;text+=' / 目標「1勝」達成で券+1'}
  return text;
};

const panel=(page,html)=>{const el=document.createElement('section');el.dataset.page=page;el.innerHTML=html;document.querySelector('details').before(el);return el};
const sections=[...document.querySelectorAll('body>section')];
['home','gacha','gacha','battle'].forEach((p,i)=>sections[i].dataset.page=p);
document.querySelector('details').dataset.page='record';

const mission=panel('gacha','<h2>今日の目標</h2><div id="missions"></div>');
sections[1].before(mission);
panel('record','<h2>図鑑</h2><div id="book"></div>');
function draw2(){
  const d=today();
  $('missions').innerHTML=[
    [`対戦で1勝(券+1)`,d.win],
    [`勝利報酬 ${d.reward}/${REWARD_CAP}枚(同格1・格上2・強敵3)`,d.reward>=REWARD_CAP]
  ].map(([t,ok])=>`<div class="small">${ok?'✔':'□'} ${t}</div>`).join('')+
  `<div class="small">あと${50-(s.pity||0)}回以内にレジェンド以上が必ず出る</div>`;
  const have=new Set(s.inv.map(x=>x.i+'-'+x.j));
  const total=SLOTS.reduce((a,x)=>a+x.items.length,0);
  $('book').innerHTML=`<div>集めた種類 <span class="big">${have.size}</span> / ${total}</div>`+SLOTS.map((slot,i)=>{
    const n=slot.items.filter((_,j)=>have.has(i+'-'+j)).length;
    return `<div class="small">${slot.name} ${n}/${slot.items.length}<div style="background:#000;height:6px"><div style="background:#ffd700;height:6px;width:${n/slot.items.length*100}%"></div></div></div>`;
  }).join('');
}
const base=render;
render=function(){
  base();draw2();
};

// 下の切り替えボタン
const nav=document.createElement('nav');
nav.innerHTML=[['home','装備'],['gacha','ガチャ'],['battle','対戦'],['record','記録']].map(([k,n])=>`<button data-go="${k}">${n}</button>`).join('');
document.body.appendChild(nav);
window.showPage=page=>{
  stopBattle();
  document.querySelectorAll('[data-page]').forEach(el=>el.hidden=el.dataset.page!==page);
  nav.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.go===page));
  scrollTo(0,0);
};
nav.onclick=e=>{const b=e.target.closest('[data-go]');if(b){showPage(b.dataset.go);render()}};
showPage('home');render();
})();

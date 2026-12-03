// オンライン対戦(非同期型):他の人が保存した装備と戦う。接続先は config.js
(function(){
const KEY2='hosuOnline';
const cfg=window.ONLINE||{}, base=String(cfg.url||'').replace(/\/+$/,''), ready=!!(base&&cfg.key);
if(window.PORTAL&&!ready)return; // 掲載サイト版では「準備中」の欄を出さない
let me=null;
try{me=JSON.parse(localStorage.getItem(KEY2))}catch(e){}
const keep=()=>localStorage.setItem(KEY2,JSON.stringify(me));
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ---- 通信 ---- */
async function call(path,{method='GET',body,token,prefer}={}){
  const headers={apikey:cfg.key,'Content-Type':'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  if(prefer)headers.Prefer=prefer;
  const r=await fetch(base+path,{method,headers,body:body&&JSON.stringify(body),signal:AbortSignal.timeout(10000)});
  const text=await r.text();
  if(!r.ok)throw new Error('通信エラー '+r.status);
  return {data:text?JSON.parse(text):null,range:r.headers.get('content-range')};
}
const session=d=>({id:d.user.id,token:d.access_token,refresh:d.refresh_token,until:Date.now()+(d.expires_in-60)*1000});
async function token(){
  if(Date.now()>=me.until){
    Object.assign(me,session((await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:me.refresh}})).data));keep();
  }
  return me.token;
}
const db=async(path,opt={})=>call('/rest/v1/'+path,{...opt,token:await token()});

/* ---- 装備のやり取り ---- */
const packLook=()=>equipped().map(x=>x?{j:x.j,seed:x.seed,f:x.f}:null);
// 他の人のデータは中身を確かめてから使う
const cleanLook=a=>SLOTS.map((slot,i)=>{
  const x=Array.isArray(a)?a[i]:null;
  if(!x||!Number.isInteger(x.j)||!slot.items[x.j])return null;
  return {j:x.j,seed:Number.isInteger(x.seed)&&x.seed>=0&&x.seed<1000?x.seed:0,f:x.f>=0&&x.f<=1?+x.f:0};
});
const cleanRow=r=>({id:String(r.id),name:String(r.name).slice(0,12),power:Math.max(1,Math.min(100000,Math.floor(r.power)||1)),wins:Math.max(0,Math.floor(r.wins)||0),look:cleanLook(r.look)});

const upload=()=>db('players?on_conflict=id',{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',
  body:{id:me.id,name:me.name,power:power(),wins:me.wins,look:packLook()}});

async function join(name){
  name=name.trim().slice(0,12);
  if(!name)throw new Error('ニックネームを入れてください');
  if(!me){me={...session((await call('/auth/v1/signup',{method:'POST',body:{}})).data),wins:0};keep()}
  me.name=name;keep();
  await upload();
}
async function leave(){
  await db('players?id=eq.'+me.id,{method:'DELETE'});
  me=null;localStorage.removeItem(KEY2);
}
const COLS='players?select=id,name,power,wins,look';
// 戦力が近い相手を、上と下から探す
async function opponents(){
  await upload();
  const p=power(), q=`${COLS}&id=neq.${me.id}&limit=3`;
  const up=(await db(`${q}&power=gte.${p}&order=power.asc,updated_at.desc`)).data;
  const down=(await db(`${q}&power=lt.${p}&order=power.desc,updated_at.desc`)).data;
  return [...up.reverse(),...down].map(cleanRow);
}
async function ranking(){
  await upload();
  const top=(await db(COLS+'&order=power.desc&limit=20')).data.map(cleanRow);
  const above=await db(`players?select=id&power=gt.${power()}&limit=1`,{prefer:'count=exact'});
  const total=await db('players?select=id&limit=1',{prefer:'count=exact'});
  const count=r=>Number((r.range||'').split('/')[1]);
  return {top,rank:count(above)+1,total:count(total)};
}

/* ---- 画面 ---- */
const box=document.createElement('section');box.dataset.page='battle';box.id='online';
box.hidden=document.querySelector('nav button.on').dataset.go!=='battle';
[...document.querySelectorAll('section[data-page="battle"]')].pop().after(box);
let list=[], busy=false;
const say=t=>{const el=$('onMsg');if(el)el.textContent=t};

function draw3(){
  if(!ready){box.innerHTML='<h2>オンライン対戦</h2><div class="small">準備中です(サーバーが未設定)。</div>';return}
  box.innerHTML='<h2>オンライン対戦</h2>'+(me&&me.name
    ?`<div><span translate="no">${esc(me.name)}</span> / オンライン勝利 <span id="onWins">${me.wins}</span></div>
      <button id="onFind">相手を探す</button><button class="sub" id="onRank">順位を見る</button><button class="sub" id="onLeave">参加をやめる</button>`
    :`<div class="small">参加すると、ニックネーム・戦力・装備中の見た目・勝利数がサーバーに保存され、他の参加者に表示されます。本名は使わないでください。</div>
      <label class="small">ニックネーム <input id="onName" maxlength="12" size="12"></label><button id="onJoin">参加する</button>`)+
    '<div id="onMsg" class="small"></div><div id="onList"></div>';
}
async function run(fn){
  if(busy)return;busy=true;say('通信中…');
  try{await fn()}catch(e){say(e.message.startsWith('通信エラー')||e.message.startsWith('ニックネーム')?e.message:'つながりませんでした。時間をおいて試してください')}
  busy=false;
}
function fight(foe){
  const mine=power();
  $('battle').innerHTML='';
  startBattle({me:mine,foe:foe.power,auto:$('auto').checked,mode:document.querySelector('[name=mode]:checked').value,look:equipped(),foeLook:foe.look,onEnd:win=>{
    let note='';
    if(win){
      me.wins++;keep();note=winReward(foe.power/mine);
      const w=byId(s.eq[0]);if(w&&w.st)w.kills++;
      upload().catch(()=>{});
    }
    $('battle').innerHTML=`<p><b>${esc(foe.name)}に${win?'勝利!':'敗北…'}</b><br><span class="small">${note}</span></p>`;
    render();if($('onWins'))$('onWins').textContent=me.wins;
  }});
  $('arenaBox').scrollIntoView({block:'center'});
}
box.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='onJoin')run(async()=>{await join($('onName').value);draw3()});
  else if(b.id==='onFind')run(async()=>{
    list=await opponents();say(list.length?'':'まだ他の参加者がいません');
    $('onList').innerHTML=list.map((o,n)=>`<div><span translate="no">${esc(o.name)}</span> <span class="small">戦力${o.power} / ${o.wins}勝</span> <button class="sub" data-foeid="${n}">戦う</button></div>`).join('');
  });
  else if(b.id==='onRank')run(async()=>{
    const r=await ranking();say(`あなたは ${r.total}人中 ${r.rank}位(戦力順)`);
    $('onList').innerHTML=r.top.map((o,n)=>`<div class="small">${n+1}. <span translate="no">${esc(o.name)}</span>${o.id===me.id?'(あなた)':''} 戦力${o.power}</div>`).join('');
  });
  else if(b.id==='onLeave'){
    if(confirm('サーバーに保存した自分のデータを消します。よいですか?'))run(async()=>{await leave();draw3()});
  }
  else if(b.dataset.foeid!==undefined)fight(list[+b.dataset.foeid]);
};
draw3();
if(ready){ // 説明文を実際の動きに合わせる
  const note=$('privacy');
  if(note)note.textContent='オンライン対戦に参加した場合だけ、ニックネーム・戦力・装備中の見た目・勝利数をサーバーに保存します。「順位をXに投稿」を押した時だけ投稿画面が開きます。課金はありません。';
  document.querySelector('h1 ~ div.small').textContent='試作版。';
}
})();

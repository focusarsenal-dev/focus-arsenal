// 続ける理由と広まるきっかけ:集中の記録、図鑑の節目ボーナス、キャラクター画像の共有
(function(){
// [種類の数, もらえる券]
const MILES=[[10,3],[25,3],[50,5],[100,10],[150,10],[200,15],[300,20],[369,30]];
const kinds=()=>new Set(s.inv.map(x=>x.i+'-'+x.j)).size;
const panel=html=>{const el=document.createElement('section');el.dataset.page='record';el.hidden=true;el.innerHTML=html;$('book').closest('section').before(el);return el};

const rec=panel('<h2>集中の記録</h2><div id="fRec"></div>');
const card=panel('<h2>自分のキャラクター</h2><button id="cardBtn">画像を保存・共有</button><div id="cardMsg" class="small"></div>');
$('book').insertAdjacentHTML('afterend','<div id="mile" class="small"></div>');
const privacy=document.createElement('div');privacy.className='small';
privacy.innerHTML='<a href="privacy.html" style="color:#8fe8ff">プライバシーポリシー</a>';
$('privacy').after(privacy);

// 節目は一度だけ。まとめて超えた時は全部受け取る
window.claimMiles=()=>{
  const have=kinds();let got=0;
  for(const [n,t] of MILES)if(have>=n&&(s.mile||0)<n){s.mile=n;got+=t}
  if(got){s.bonus+=got;s.mileMsg=got}
  return got;
};

window.makeCard=()=>{
  const c=document.createElement('canvas');c.width=600;c.height=750;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#12101c';g.fillRect(0,0,600,750);
  g.fillStyle='#2b2550';g.fillRect(30,100,540,500);
  const ch=document.createElement('canvas');ch.width=64;ch.height=84;drawCharacter(ch.getContext('2d'),equipped(),0);
  g.drawImage(ch,0,0,64,84,108,100,384,504);
  g.textAlign='center';g.fillStyle='#ffd700';g.font='bold 48px monospace';g.fillText('FOCUS ARSENAL',300,68);
  g.fillStyle='#fff';g.font='bold 30px monospace';
  g.fillText(`POWER ${power()}`,300,648);
  g.fillText(`FOCUS ${Math.floor((s.fm||0)/60)}h ${(s.fm||0)%60}m`,300,690);
  g.fillText(`COLLECTION ${kinds()}`,300,732);
  return c;
};
$('cardBtn').onclick=()=>makeCard().toBlob(async blob=>{
  const file=new File([blob],'focus-arsenal.png',{type:'image/png'});
  try{
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text:'#FocusArsenal'});return}
  }catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);$('cardMsg').textContent='画像を保存しました';
});

const base=render;
render=function(){
  const got=claimMiles();
  base();
  if(got)localStorage.setItem(KEY,JSON.stringify(s));
  const m=s.fm||0;
  $('fRec').innerHTML=`<div>累計 <span class="big">${Math.floor(m/60)}</span> 時間 ${m%60} 分</div>`;
  const next=MILES.find(([n])=>(s.mile||0)<n);
  $('mile').textContent=(s.mileMsg?`節目ボーナス 券+${s.mileMsg} を受け取りました。`:'')+(next?`次の節目は ${next[0]}種類で券${next[1]}枚`:'すべての節目を達成');
};
render();
})();

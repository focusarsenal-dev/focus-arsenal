// ドット絵の装備データと描画。外部素材なし。
// 保存できない状態(容量切れなど)でもゲームは止めない
(function(){const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){try{set.call(this,k,v)}catch(e){window.saveFailed=true}}})();
const GRADES=[
 {n:'ノーマル',c:'#8d9299',rate:40,power:10},
 {n:'ファイン',c:'#b07a48',rate:25,power:18},
 {n:'レア',c:'#d5dee8',rate:20,power:30},
 {n:'エピック',c:'#3f8cff',rate:9,power:55},
 {n:'レジェンド',c:'#9d5cf0',rate:4,power:100},
 {n:'ミシック',c:'#2fd9cf',rate:1.5,power:170},
 {n:'ディバイン',c:'#ffcc33',rate:0.45,power:300},
 {n:'フォービドゥン',c:'#e02447',rate:0.05,power:500}
];
// 武器は1グレード1種類(模様と傷あり)。ほかは1グレード2種類で、色は種類ごとに固定
const mk=(key,name,per,list)=>({key,name,items:list.split(',').map((x,j)=>{const [n,k,c]=x.trim().split(':');return {n,k,c,g:Math.floor(j/per)}})});
const SLOTS=[
 mk('weapon','武器',1,'軍用ナイフ:knife,回転拳銃:pistol,猟銃:hunt,騎士の剣:sword,氷結の魔杖:staff,黒鷲の狙撃銃:sniper,妖刀 村正:katana,神殺しの魔弾銃:demon'),
 mk('hat','帽子',2,`赤バンダナ:bandana:#a8323a,黒キャップ:cap:#2b2d35,
  紺キャップ:cap:#2c4670,茶のフード:hood:#6b4a2e,
  森番のフード:hood:#35562f,軍用ヘルメット:helmet:#58603a,
  黒鉄ヘルメット:helmet:#3b404c,見習い魔女帽:wizard:#4a3a66,
  大魔導士の帽子:wizard:#2f1f7a,足軽の兜:kabuto:#4b4b52,
  赤備えの兜:kabuto:#a51e22,黒騎士の角兜:horns:#262833,
  冥王の兜:horns:#3a0f45,聖王の冠:crown:#e8b92e,
  覇王の王冠:crown:#ffcf3a,白銀の神冠:crown:#dfe8f5`),
 mk('glasses','メガネ',2,`黒丸メガネ:round:#23232b,銀角メガネ:square:#9aa2b0,
  金丸メガネ:round:#d4a82c,黒サングラス:sun:#17171d,
  赤サングラス:sun:#9c2530,射撃ゴーグル:goggle:#e8932a,
  氷雪ゴーグル:goggle:#58c8f0,海賊の眼帯:patch:#1c1a1e,
  真紅の眼帯:patch:#8e1822,暗視ゴーグル:night:#3d4433,
  黒鷲の暗視装置:night:#22252e,蒼の魔眼:visor:#2a7dff,
  真紅の魔眼:visor:#ff2d4e,赤鬼の面:mask:#b8222c,
  白狐の面:mask:#eeeae0,黄金の鬼面:mask:#e0ac22`),
 mk('top','トップス',2,`白Tシャツ:tee:#d9d6cc,黒Tシャツ:tee:#2a2b33,
  青の作業シャツ:shirt:#3d5f8f,赤の作業シャツ:shirt:#8e3434,
  野戦ジャケット:jacket:#55623a,革ジャケット:jacket:#6a3f22,
  黒の防弾ベスト:vest:#2d3038,砂漠の防弾ベスト:vest:#a8905e,
  狙撃手の外套:coat:#3e4a30,漆黒のロングコート:coat:#1d1d25,
  紅蓮の魔導衣:robe:#a1222c,蒼天の魔導衣:robe:#1f4a9a,
  黒騎士の鎧:armor:#2c2f3a,竜王の鎧:armor:#6e121c,
  聖騎士の鎧:god:#c9d3e3,神将の鎧:god:#e3b634`),
 mk('pants','ズボン',2,`灰の短パン:shorts:#6b6e78,茶の短パン:shorts:#7a5a38,
  青ジーンズ:jeans:#38598c,黒ジーンズ:jeans:#262833,
  緑のカーゴ:cargo:#57633b,砂色のカーゴ:cargo:#a08a5c,
  黒の戦闘ズボン:tactical:#2a2c34,都市迷彩ズボン:tactical:#6c7480,
  茶革の脚衣:leather:#6a4024,黒革の脚衣:leather:#1f1b20,
  紺の袴:hakama:#222a58,緋の袴:hakama:#9c2028,
  黒騎士の脚甲:greave:#2c2f3a,竜王の脚甲:greave:#6e121c,
  聖騎士の脚甲:god:#c9d3e3,神将の脚甲:god:#e3b634`),
 mk('shoes','靴',2,`茶サンダル:sandal:#7a5632,黒サンダル:sandal:#2a2a30,
  白スニーカー:sneaker:#d8dae0,赤スニーカー:sneaker:#b02a34,
  黄の作業靴:work:#b8862a,黒の作業靴:work:#2e2d33,
  茶の軍用ブーツ:boot:#6a4526,黒の軍用ブーツ:boot:#1e1e25,
  騎士の鉄靴:iron:#7d8696,黒騎士の鉄靴:iron:#343844,
  疾風のブーツ:wing:#1f8a7c,雷鳴のブーツ:wing:#d0b020,
  影渡りの具足:shadow:#231a3a,血月の具足:shadow:#5c0f1c,
  天翔の黄金靴:god:#e3b634,天翔の白銀靴:god:#dfe8f5`),
 mk('acc','アクセサリー',2,`銀の認識票:tag:#aab2c0,金の認識票:tag:#e0b030,
  赤いスカーフ:scarf:#b0242e,青いスカーフ:scarf:#2456a8,
  茶の弾帯:belt:#7a5428,黒の弾帯:belt:#2c2c34,
  鉄の肩当て:pad:#6c7482,赤鉄の肩当て:pad:#8c2028,
  軍師の羽扇:fan:#e8e2d0,黒羽の扇:fan:#34303e,
  真紅のマント:cape:#9a1a24,英雄の黄金マント:cape:#c8951c,
  堕天の黒翼:wings:#2a2236,熾天の白翼:wings:#e8eefc,
  神の光輪:halo:#ffd83a,蒼の光輪:halo:#6fe0ff`),
 mk('hero','英雄',2,`名もなき傭兵:merc:#4a3022,赤毛の傭兵:merc:#8c3a1c,
  義賊:thief:#2d5a48,紅の義賊:thief:#8a2030,
  くノ一:kunoichi:#1c1a28,白銀のくノ一:kunoichi:#c8ccda,
  ジャンヌ・ダルク:jeanne:#e0b85a,黒のジャンヌ:jeanne:#b8bcc8,
  宮本武蔵:musashi:#221c1c,佐々木小次郎:musashi:#3a2c5c,
  諸葛孔明:koumei:#26222a,司馬懿:koumei:#5a5560,
  織田信長:nobunaga:#141016,真田幸村:nobunaga:#5a1418,
  アーサー王:arthur:#e8c04a,獅子心王:arthur:#b8622a`)
];
// 迷彩:[名前, 型, 色, 希少度0〜3]
const CAMOS=[
 ['ウッドランド','blob',['#4d5a32','#2f3b22','#6b4a2c','#1c1d16'],0],
 ['砂漠','blob',['#c4ab78','#a8895a','#8a6c44','#d8c494'],0],
 ['緑デジタル','digi',['#5c6b42','#3d4a2e','#7d8458','#2a2f22'],1],
 ['灰デジタル','digi',['#9aa096','#767d76','#b8bcae','#596058'],0],
 ['多地形','blob',['#8d8660','#667048','#b3a67c','#51432e'],2],
 ['タイガーストライプ','tiger',['#6c7440','#1b1e14','#3f4d2a','#8a7c4e'],2],
 ['斑点','fleck',['#7a7c50','#3a4a2a','#7c4a2c','#1e2018'],1],
 ['夜戦ブラック','blob',['#2b2e36','#1b1d24','#3d4250','#101116'],3],
 ['雪原','blob',['#e8ecf0','#c2c8d2','#f8fafc','#98a0ac'],3],
 ['密林擬装','fleck',['#3f5a28','#6a8a34','#27381a','#8a7a3a'],3]
];
(function(){
  // 形:[分類, 名前, 形の番号, 希少度0〜4]
  const SHAPES=[
   ['hat','ブーニーハット','boonie',0],['hat','迷彩キャップ','cap',0],['hat','タクティカルヘルメット','fast',2],['hat','バラクラバ','balaclava',3],
   ['glasses','フェイスガード','facemesh',1],
   ['top','迷彩服','bdu',0],['top','コンバットシャツ','combat',1],['top','チェストリグ','rig',2],['top','プレートキャリア','plate',3],['top','ギリースーツ上衣','ghillie',4],
   ['pants','迷彩ズボン','cargo',0],['pants','コンバットパンツ','combatpants',2],['pants','ギリースーツ下衣','ghilliepants',4],
   ['shoes','迷彩ブーツ','boot',0],['shoes','ジャングルブーツ','jungle',2],
   ['acc','シュマグ','shemagh',0],['acc','ニーパッド','kneepad',1],['acc','バックパック','backpack',2]
  ];
  for(const [key,name,k,tier] of SHAPES){
    const slot=SLOTS.find(s=>s.key===key);
    CAMOS.forEach((c,n)=>slot.items.push({n:`${c[0]} ${name}`,k,camo:n,c:c[2][0],g:Math.min(7,tier+c[3])}));
  }
})();
function camoPaint(n){
  const [,type,c]=CAMOS[n];
  const hash=(x,y)=>{let v=(x*374761393+y*668265263+n*1274126177)|0;v=Math.imul(v^(v>>>13),1103515245);return ((v^(v>>>16))>>>0)/4294967296};
  const noise=(x,y,s)=>{const X=x/s,Y=y/s,i=Math.floor(X),j=Math.floor(Y),a=X-i,b=Y-j,m=(p,q,t)=>p+(q-p)*t;return m(m(hash(i,j),hash(i+1,j),a),m(hash(i,j+1),hash(i+1,j+1),a),b)};
  return (x,y)=>{
    if(type==='digi'){const v=noise(Math.floor(x/2)*2,Math.floor(y/2)*2,4)*0.75+hash(x,y)*0.25;return c[v<0.38?1:v<0.55?0:v<0.68?2:3]}
    if(type==='tiger'){const v=Math.sin(y*1.25+noise(x,y,4)*6);return v>0.55?c[1]:v>0.1?c[2]:noise(x+40,y,3)>0.6?c[3]:c[0]}
    if(type==='fleck'){const v=noise(x,y,2.2);return v>0.66?c[1]:v<0.3?c[2]:hash(x,y)>0.9?c[3]:c[0]}
    return noise(x,y,4)>0.6?c[1]:noise(x+31,y+17,3.5)>0.62?c[2]:noise(x+71,y+53,3)>0.7?c[3]:c[0];
  };
}
// 世界の服装:「分類:名前:形:色:柄:グレード」
(function(){
  const list=`
  hat:黒のシルクハット:tophat:#1d1d24::3, hat:灰のシルクハット:tophat:#6c6e78::2, hat:麦わら帽子:straw:#d9b865::0,
  hat:黒の中折れ帽:fedora:#202026::3, hat:茶の中折れ帽:fedora:#6a4428::2, hat:ソンブレロ:sombrero:#c8a050::3,
  hat:カウボーイハット:cowboy:#7a5030::2, hat:黒のカウボーイハット:cowboy:#24202a::4, hat:菅笠:kasa:#c9a862::1,
  glasses:金の片眼鏡:monocle:#e0b030::3,
  top:黒の燕尾服:tailcoat:#1c1d26::4, top:紺の燕尾服:tailcoat:#1e2a52::3, top:赤のアロハシャツ:aloha:#c8323c:flower:1,
  top:青のアロハシャツ:aloha:#2266b8:flower:1, top:黄のアロハシャツ:aloha:#d8a420:flower:2, top:白タンクトップ(ストリート風):tank:#e4e2da::0,
  top:赤チェックシャツ(ストリート風):flannel:#a82a30:plaid:2, top:青チェックシャツ(ストリート風):flannel:#2c4c8c:plaid:2, top:黒ストライプスーツ(伊クラシック):suit:#1f2028:pin:5,
  top:紺ストライプスーツ(伊クラシック):suit:#232c4c:pin:4, top:白スーツ(伊クラシック):suit:#e8e4d8:pin:5, top:藍の着物:kimono:#2c3c74:dots:2,
  top:紅の着物:kimono:#a8243a:dots:3, top:黒紋付の着物:kimono:#18161e::5, top:桜の着物:kimono:#e58fa8:flower:4,
  top:浅葱の羽織:haori:#3aa0b8:wave:4, top:黒の羽織:haori:#1e1c24:wave:3, top:アンデスのポンチョ:poncho:#b04428:stripe:2,
  top:青のポンチョ:poncho:#285c90:stripe:2, top:漢服:hanfu:#8c1c28::4, top:韓服:hanbok:#d8588c::3, top:ウエスタンベスト:western:#6a4024::2,
  pants:黒の礼装ズボン:dress:#1d1e26::3, pants:灰の縞ズボン:dress:#5c5e6a:pin:2, pants:黒ストライプスラックス:dress:#1f2028:pin:4,
  pants:紺ストライプスラックス:dress:#232c4c:pin:3, pants:白スラックス:dress:#e4e0d4::4, pants:太めのデニム(ストリート風):baggy:#3c5a8a::1,
  pants:太めのチノ(ストリート風):baggy:#a89468::1, pants:藍の袴:hakama:#27386c::2, pants:白の袴:hakama:#e4e0d6::4,
  pants:縞の袴:hakama:#4a4650:pin:3, pants:赤のキルト:kilt:#a02830:plaid:3, pants:緑のキルト:kilt:#2c6a40:plaid:3,
  shoes:黒の革靴:dressshoe:#14141a::3, shoes:茶の革靴:dressshoe:#6a3c20::2, shoes:白黒コンビ靴:spectator:#e8e4da::4,
  shoes:下駄:geta:#b8864c::1, shoes:黒塗りの下駄:geta:#201c20::3, shoes:ウエスタンブーツ:boot:#8a4c24::2,
  acc:紳士のステッキ:cane:#2a1c14::4, acc:金の首飾り(ストリート風):chain:#e8b92e::3, acc:銀の首飾り:chain:#c8d0dc::1,
  acc:白の扇子:fan:#f0ece0::2, acc:紅の扇子:fan:#c02838::3`;
  for(const row of list.split(',')){
    const [key,n,k,c,pat,g]=row.trim().split(':');
    SLOTS.find(s=>s.key===key).items.push({n,k,c,pat,g:+g});
  }
})();
function patternPaint(c,pat){
  const m=(a,b)=>((a%b)+b)%b;
  return (x,y)=>{
    if(pat==='flower'){const a=m(x+(Math.floor(y/7)%2)*4,8),b=m(y,7);if((a===2&&b>=1&&b<=3)||(b===2&&a>=1&&a<=3))return a===2&&b===2?'#ffd84a':'#fff4ee';if(a===6&&b===5)return '#4ca860'}
    if(pat==='plaid'){const v=m(x,6)<2,w=m(y,6)<2;if(v&&w)return '#16141c';if(v||w)return '#e8e0d0'}
    if(pat==='pin'&&m(x,4)===1)return '#b8bcc8';
    if(pat==='dots'&&m(x+y*3,11)===0)return '#e8e4f0';
    if(pat==='wave'&&y>43&&m(y-Math.abs(m(x,8)-4),5)<2)return '#f4f4f4';
    if(pat==='stripe'){const b=m(y,11);if(b===3||b===4)return '#f0d060';if(b===7)return '#1c1a22';if(b===8)return '#e8e4d8'}
    return c;
  };
}
const paintOf=d=>d.camo!==undefined?camoPaint(d.camo):d.pat?patternPaint(d.c,d.pat):d.c;
const WEAR=[[0.07,'新品同様'],[0.15,'わずかな使用感'],[0.38,'実戦使用'],[0.45,'かなり消耗'],[1.01,'歴戦の傷']];
const wearName=f=>WEAR.find(w=>f<w[0])[1];

(function(){
const W=64,H=84;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}

// 模様番号(0〜999)ごとのグラデーション。上位ほど鮮やか
function paintFor(seed,grade){
  const h1=(seed*137.508)%360, h2=h1+40+(seed*53)%180, ang=(seed%16)/16*Math.PI, bands=1+Math.floor(seed/16)%4, off=(seed%97)/97;
  const sat=28+grade*9, dx=Math.cos(ang), dy=Math.sin(ang);
  return (x,y)=>{
    let t=((x*dx+y*dy)/26*bands+off)%2;t=Math.abs(t);if(t>1)t=2-t;
    t=Math.round(t*7)/7; // 段階を粗くして昔のゲーム風に
    let d=((h2-h1)%360+540)%360-180;
    return `hsl(${(h1+d*t+360)%360},${sat}%,${36+t*22}%)`;
  };
}
// ctx に四角と点を打つ道具。color に関数を渡すと模様になる
function pen(g){
  const R=(x,y,w,h,c)=>{
    if(typeof c!=='function'){g.fillStyle=c;g.fillRect(x,y,w,h);return}
    for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){g.fillStyle=c(i,j);g.fillRect(i,j,1,1)}
  };
  const L=(x0,y0,x1,y1,c,t=1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)R(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),t,t,c)};
  return {R,L};
}
// 傷:数値が大きいほど塗装がはげ、全体がくすむ
function wear(c,f,seed){
  const g=c.getContext('2d'), im=g.getImageData(0,0,c.width,c.height), d=im.data, rnd=rng(seed*7919+Math.floor(f*1e6));
  const solid=[];for(let p=0;p<d.length;p+=4)if(d[p+3])solid.push(p);
  if(!solid.length)return;
  for(const p of solid){const gray=(d[p]+d[p+1]+d[p+2])/3;for(let k=0;k<3;k++)d[p+k]=(d[p+k]*(1-f*0.45)+gray*f*0.45)*(1-f*0.22)}
  const set=(x,y,v)=>{if(x<0||y<0||x>=c.width||y>=c.height)return;const p=(y*c.width+x)*4;if(d[p+3]){d[p]=v;d[p+1]=v-6;d[p+2]=v-14}};
  const scratches=Math.round(solid.length*Math.max(0,f-0.03)*0.07);
  for(let i=0;i<scratches;i++){
    const p=solid[Math.floor(rnd()*solid.length)]/4, x=p%c.width, y=Math.floor(p/c.width), v=rnd()<0.6?175:55, len=1+Math.floor(rnd()*(1+f*3));
    for(let k=0;k<len;k++)set(x+k,y+(rnd()<0.5?k:0),v);
  }
  g.putImageData(im,0,0);
}
// 黒いふちどり
function outline(c){
  const g=c.getContext('2d'), im=g.getImageData(0,0,c.width,c.height), d=im.data, w=c.width, h=c.height, add=[];
  const on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!on(x,y)&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))add.push((y*w+x)*4);
  for(const p of add){d[p]=14;d[p+1]=12;d[p+2]=18;d[p+3]=255}
  g.putImageData(im,0,0);
}
// 1つの層を描いて、傷とふちどりを付ける
function layer(w,h,draw,it){
  const c=canvas(w,h);draw(pen(c.getContext('2d')));
  if(it&&it.f!==undefined)wear(c,it.f,it.seed);
  outline(c);return c;
}

const WOOD='#8a5226',WOOD2='#5f3517',STEEL='#8d95a3',DARK='#2a2c35',GOLD='#e8b92e',SKIN='#e0a87a',SKIN2='#b97f58';
/* 武器:48x20、右向き。持つ位置は (14,11) */
function weaponArt(k,P){return({R,L})=>{
  if(k==='knife'){R(10,9,6,3,WOOD2);R(16,7,2,7,STEEL);R(18,9,11,3,P);R(29,10,2,2,P);R(18,9,11,1,'#e8eef5')}
  if(k==='pistol'){R(14,7,14,4,P);R(28,8,4,2,STEEL);L(14,11,12,15,WOOD,3);R(18,9,4,4,STEEL);R(19,11,3,1,DARK);R(14,6,2,1,DARK)}
  if(k==='hunt'){L(2,13,10,10,WOOD,3);R(2,12,3,5,WOOD2);R(10,9,10,4,P);R(20,10,10,3,WOOD);R(20,8,25,2,STEEL);R(44,7,1,1,DARK);L(12,13,11,15,WOOD,2);R(15,13,3,1,DARK)}
  if(k==='sword'){R(8,10,7,2,WOOD2);R(7,9,2,4,GOLD);R(15,6,2,10,GOLD);R(17,9,26,4,P);R(43,10,3,2,P);R(17,11,24,1,'#e8eef5')}
  if(k==='staff'){R(2,10,36,2,WOOD);R(36,8,2,6,GOLD);R(39,8,5,6,P);R(41,6,2,10,P);R(44,9,2,4,P);R(41,9,1,2,'#ffffff')}
  if(k==='katana'){R(5,11,10,2,'#3b1b55');for(let x=6;x<14;x+=2)R(x,11,1,2,'#d9d2c0');R(15,9,2,6,GOLD);L(17,11,30,10,P,2);L(30,10,45,6,P,2);L(18,10,30,9,'#eef2ff');L(30,9,44,5,'#eef2ff')}
  if(k==='sniper'||k==='demon'){
    const a=k==='demon'?'#ff4058':'#58a6ff';
    R(2,10,9,4,P);R(2,10,2,7,DARK);R(11,9,13,4,P);R(24,10,9,3,P);R(33,10,13,2,DARK);R(45,9,3,4,DARK);
    R(13,5,14,3,DARK);R(26,4,3,5,DARK);R(28,5,1,3,a);R(16,8,2,1,DARK);R(22,8,2,1,DARK);
    R(19,13,4,5,DARK);L(13,13,11,16,DARK,2);L(30,13,27,18,STEEL);L(31,13,34,18,STEEL);
    if(k==='demon'){for(let x=34;x<45;x+=3)R(x,8,1,6,a);R(11,11,22,1,a);R(5,8,4,2,GOLD);R(2,8,3,2,GOLD)}
  }
}}

/* 人物:64x84。dir 0=正面 1=右向き 2=背中 3=左向き(右向きを反転) */
function heroHair(k,side,back,P){return({R,L})=>{
  if(side){R(26,13,11,4,P);R(25,15,5,9,P)}
  else if(back){R(25,13,14,13,P)}
  else{R(25,13,14,4,P);R(25,16,2,6,P);R(37,16,2,6,P)}
  const bx=side?23:back?29:37;
  if(k==='thief')R(25,12,14,2,P);
  if(k==='kunoichi'){R(side?22:30,10,5,4,P);L(side?22:34,13,side?18:38,32,P,3)}
  if(k==='jeanne'){R(side?23:23,15,side?6:3,20,P);if(!side)R(38,15,3,20,P);if(back)R(24,20,16,15,P)}
  if(k==='musashi'){R(side?24:29,8,6,6,P);R(side?22:25,12,3,10,P)}
  if(k==='koumei'){R(side?28:27,9,10,5,'#2f4a78');if(!back)R(side?35:30,28,side?3:4,7,P)}
  if(k==='nobunaga'){R(side?25:30,7,4,7,P);if(!back){R(side?35:28,24,side?4:8,1,P);R(side?35:30,28,3,3,P)}}
  if(k==='arthur'){R(side?24:23,16,side?6:3,12,P);if(!side)R(38,16,3,12,P);if(!back)R(side?33:27,26,side?6:10,4,P)}
}}
function hatArt(k,side,back,P){return({R,L})=>{
  const x=25,w=side?13:14;
  if(k==='tophat'){R(x+2,2,w-4,13,P);R(x-3,15,w+6,2,P);R(x+2,12,w-4,2,'#a8243a')}
  if(k==='straw'){R(x+2,9,w-4,6,P);R(x-5,15,w+10,2,P);R(x+2,13,w-4,2,'#a8243a')}
  if(k==='fedora'){R(x+1,9,w-2,6,P);R(x+4,9,w-8,2,DARK);R(x-3,15,w+6,2,P);R(x+1,13,w-2,2,'#0e0c12')}
  if(k==='sombrero'){R(x+3,3,w-6,12,P);R(x-9,15,w+18,3,P);R(x-10,13,2,3,P);R(x+w+8,13,2,3,P);R(x+3,12,w-6,2,'#b02830')}
  if(k==='cowboy'){R(x+1,8,w-2,7,P);R(x+5,8,w-10,2,DARK);R(x-5,15,w+10,2,P);R(x-6,13,2,2,P);R(x+w+4,13,2,2,P);R(x+1,13,w-2,1,GOLD)}
  if(k==='kasa'){for(let i=0;i<6;i++)R(x+5-i*2,8+i*2,w-10+i*4,2,P)}
  if(k==='boonie'){R(x+1,9,w-2,6,P);R(x-4,15,w+8,3,P);R(x+1,13,w-2,1,DARK)}
  if(k==='fast'){R(x-1,10,w+2,7,P);R(x+2,8,w-4,2,P);R(side?27:24,15,side?9:2,4,DARK);if(!back)R(side?35:30,10,4,3,DARK)}
  if(k==='balaclava'){R(x,11,w,7,P);if(back){R(x,17,w,12,P)}else{R(x,22,w,7,P);R(side?25:25,17,side?7:2,5,P);if(!side)R(37,17,2,5,P)}}  if(k==='bandana'){R(x,14,w,4,P);R(side?21:38,15,4,2,P)}
  if(k==='cap'){R(x,11,w,6,P);R(x+2,10,w-4,1,P);if(side)R(38,15,6,2,P);else if(!back)R(27,16,10,2,P)}
  if(k==='hood'){R(x-1,10,w+2,6,P);R(x-2,13,3,17,P);if(!side)R(x+w-1,13,3,17,P);if(back)R(x,14,w,16,P)}
  if(k==='helmet'){R(x-1,11,w+2,7,P);R(x+2,9,w-4,2,P);R(x-2,17,w+4,2,P)}
  if(k==='wizard'){R(x-5,15,w+10,3,P);R(x+1,10,w-2,5,P);R(x+3,5,w-6,5,P);R(x+5,2,4,3,P);R(x+1,13,w-2,2,GOLD)}
  if(k==='kabuto'){R(x-1,11,w+2,7,P);R(x-3,17,4,7,P);if(!side)R(x+w-1,17,4,7,P);L(x+2,11,x-2,3,GOLD,2);L(x+w-4,11,x+w,3,GOLD,2);R(31,12,3,3,'#e0303c')}
  if(k==='horns'){R(x-1,11,w+2,7,P);L(x,12,x-5,5,'#b3202e',3);L(x+w-3,12,x+w+2,5,'#b3202e',3);if(!back)R(side?32:27,16,side?7:10,1,'#ff4058')}
  if(k==='crown'){R(x,11,w,5,GOLD);for(let i=0;i<3;i++){R(x+i*5,7,3,4,GOLD);R(x+i*5+1,6,1,1,GOLD);R(x+i*5+1,12,2,2,P)}}
}}
function glassesArt(k,side,P){return({R})=>{
  if(k==='monocle'){const x=side?33:33;R(x,17,6,6,P);R(x+1,18,4,4,'#cfe6ff');R(x+3,19,1,2,'#20141a');R(x+5,23,1,7,P)}
  if(k==='facemesh'){const x=side?31:26,w=side?8:12;R(x,22,w,6,P);for(let i=x+1;i<x+w-1;i+=2)R(i,24,1,2,DARK);R(side?26:25,22,side?6:1,1,DARK)}
  const lens={round:'#cfe6ff',square:'#cfe6ff',sun:'#15161c'}[k];
  if(k==='round'||k==='square'||k==='sun'){
    if(side){R(33,18,6,4,P);R(34,19,4,2,lens);R(27,19,6,1,P)}
    else{[26,33].forEach(x=>{R(x,18,5,4,P);R(x+1,19,3,2,lens)});R(31,19,2,1,P);if(k==='square'){R(26,17,5,1,P);R(33,17,5,1,P)}}
  }
  if(k==='goggle'){R(side?26:25,18,side?13:14,4,DARK);R(side?33:27,19,side?6:10,2,P)}
  if(k==='patch'){R(side?27:25,17,side?12:14,1,DARK);R(side?34:33,18,4,4,P)}
  if(k==='night'){R(side?26:25,18,side?12:14,3,DARK);(side?[37,40]:[26,30,34]).forEach(x=>{R(x,17,4,5,P);R(x+1,18,2,2,'#5cff9a')})}
  if(k==='visor'){R(side?29:24,17,side?11:16,4,P);R(side?31:26,19,side?9:12,1,'#ffffff')}
  if(k==='mask'){R(side?32:26,17,side?7:12,11,P);R(side?36:28,19,2,2,'#ffe14a');if(!side)R(34,19,2,2,'#ffe14a');R(side?34:29,24,side?5:6,2,DARK);R(side?35:29,14,2,3,'#fff');if(!side)R(33,14,2,3,'#fff')}
}}
function topArt(k,side,back,P){return({R,L})=>{
  if(!k){R(side?28:25,29,side?9:14,20,'#d8d4c8');return}
  const x=side?27:24, w=side?11:16;
  R(x,29,w,20,P);
  if(k==='gakuran'){R(x,29,w,20,P);R(x-1,49,w+2,k?14:0,P);if(side){R(29,30,6,18,P)}else{R(19,30,5,18,P);R(40,30,5,18,P)}
    R(x+1,27,w-2,3,P);if(!back&&!side){R(31,29,2,34,'#a8243a');for(let y=33;y<48;y+=4)R(29,y,2,2,GOLD)}return}
  if(k==='sailor'){R(x,29,w,18,P);if(side){R(29,30,6,10,P)}else{R(19,30,5,10,P);R(40,30,5,10,P)}
    const c='#24346a';if(back){R(x+2,29,w-4,8,c)}else if(side){R(28,29,5,7,c)}else{L(25,29,30,36,c,3);L(37,29,32,36,c,3);R(30,36,4,3,'#c02838');R(31,39,2,5,'#c02838')}return}
  const long=!['tee','vest','aloha','tank'].includes(k);  const arms=(c,len,wide=5)=>{if(side)R(29,30,6,len,c);else{R(24-wide,30,wide,len,c);R(40,30,wide,len,c)}};
  const front=!back&&!side;
  if(k==='tank'){R(x,33,w,16,P);R(x+1,29,3,4,P);R(x+w-4,29,3,4,P);R(x+4,29,w-8,4,SKIN);if(side)R(29,31,6,16,SKIN);else{R(19,30,5,19,SKIN);R(40,30,5,19,SKIN)}return}
  if(k==='aloha'){R(x,29,w,20,P);arms(P,9);if(!back){if(side)R(36,29,2,5,SKIN);else{R(30,29,4,3,SKIN);R(31,32,2,3,SKIN);L(27,29,31,35,'#fff4ee');L(36,29,32,35,'#fff4ee')}}return}
  if(['tailcoat','suit','flannel','western'].includes(k)){
    R(x,29,w,20,P);arms(k==='western'?'#d8cfb8':P,18);
    if(k==='tailcoat'){if(side)R(24,47,5,19,P);else if(back){R(25,49,6,16,P);R(33,49,6,16,P)}else{R(22,47,3,17,P);R(39,47,3,17,P)}}
    if(k==='flannel'){R(x,47,w,2,DARK);if(front){R(29,31,6,16,'#e4e2da');R(28,29,2,18,P);R(34,29,2,18,P)}}
    if(k==='western'&&!back){R(side?35:29,29,side?3:6,18,'#d8cfb8');if(!side){R(26,38,2,2,GOLD);R(31,29,2,6,'#a8243a')}}
    if((k==='tailcoat'||k==='suit')&&!back){
      const cx=side?36:32;R(cx-3,29,side?3:6,9,'#f2efe8');if(!side){R(31,37,2,3,'#f2efe8');L(27,29,31,40,DARK);L(36,29,32,40,DARK)}
      if(k==='tailcoat'){R(side?35:29,29,side?3:6,2,'#0e0c12');if(!side)R(31,29,2,3,'#a8243a')}
      else{R(side?35:31,30,2,10,'#a8243a');if(!side)R(36,35,3,2,'#f2efe8')}
    }
    return;
  }
  if(['kimono','haori','hanfu'].includes(k)){
    R(x,29,w,20,P);R(x-1,49,w+2,k==='haori'?10:21,P);
    if(side){R(27,31,10,22,P)}else{R(15,30,9,19,P);R(40,30,9,19,P)}
    if(front){if(k==='haori'){R(29,29,6,30,'#3a3842');R(28,29,1,30,'#fff');R(35,29,1,30,'#fff')}else{L(27,29,35,43,'#f2efe8',2);L(36,29,32,36,'#f2efe8',2)}}
    if(k!=='haori'){R(x,43,w,k==='hanfu'?4:6,k==='hanfu'?GOLD:'#d8b048');if(back)R(27,41,10,10,'#d8b048')}
    return;
  }
  if(k==='hanbok'){R(x,29,w,10,'#f2ead8');arms('#f2ead8',17,6);for(let i=0;i<9;i++)R(x-Math.floor(i/2)-1,39+i*3,w+Math.floor(i/2)*2+2,3,P);if(front){R(31,33,3,14,'#c02840');R(28,33,8,2,'#c02840')}return}
  if(k==='poncho'){for(let i=0;i<12;i++){const s=side?Math.floor(i/3):i;R(x-s,29+i*2,w+s*2,2,P)}if(front)R(30,29,4,2,SKIN2);for(let i=x-(side?3:11);i<x+w+(side?3:11);i+=3)R(i,53,1,3,'#f0d060');return}  if(k==='rig'||k==='plate'){
    R(x,29,w,20,'#4a4d44');
    if(side){R(29,30,6,16,'#4a4d44')}else{R(19,30,5,18,'#4a4d44');R(40,30,5,18,'#4a4d44')}
    if(k==='plate'){R(x,31,w,16,P);R(x+1,28,3,4,P);R(x+w-4,28,3,4,P)}
    else{R(x,39,w,8,P);L(x+1,29,x+3,39,P,2);L(x+w-3,29,x+w-5,39,P,2)}
    if(!back){for(let i=x+1;i+4<=x+w;i+=5){R(i,41,4,6,P);R(i,41,4,1,DARK);R(i,46,4,1,DARK)}if(k==='plate')R(side?34:29,33,side?3:6,3,DARK)}
    R(x,47,w,2,DARK);return;
  }  if(side){R(29,30,6,long?16:8,P)}else{R(19,30,5,long?18:8,P);R(40,30,5,long?18:8,P)}
  if(k==='shirt'&&!back){R(side?36:31,29,2,20,DARK);R(side?30:26,34,5,4,DARK)}
  if(k==='jacket'){R(x,45,w,2,DARK);if(!back){R(side?36:31,29,1,16,DARK);if(!side){R(25,34,5,4,DARK);R(34,34,5,4,DARK)}}}
  if(k==='bdu'){R(x,47,w,2,DARK);if(!back){R(side?36:31,29,1,18,DARK);if(!side){[25,34].forEach(i=>{R(i,34,5,1,DARK);R(i,34,1,5,DARK);R(i+4,34,1,5,DARK);R(i,38,5,1,DARK)});L(27,29,31,33,DARK);L(37,29,32,33,DARK)}}}
  if(k==='combat'){R(x+(side?2:3),29,w-(side?4:6),18,'#555a4e');R(x,47,w,2,DARK);(side?[30]:[20,41]).forEach(i=>R(i,37,3,4,DARK))}
  if(k==='ghillie'){let v=3;const tuft=(i,j)=>{v=(v*29+17)%101;R(i,j,1,2+v%4,P);R(i+(v%2?1:-1),j+1,1,2,P)};for(let i=x-3;i<x+w+3;i+=2)for(let j=28;j<52;j+=5)tuft(i,j+(i%3))}
  if(k==='vest'){R(x+1,31,w-2,16,'#3b4032');for(let i=x+2;i<x+w-3;i+=5)R(i,40,4,5,P)}
  if(k==='coat'){R(x-1,49,w+2,15,P);R(x,29,w,3,DARK);if(!back&&!side)R(31,33,2,31,DARK)}
  if(k==='robe'){R(x-2,49,w+4,17,P);R(x-2,63,w+4,2,GOLD);if(!back&&!side){R(29,29,2,36,GOLD);R(33,29,2,36,GOLD)}}
  if(k==='armor'||k==='god'){
    const e=k==='god'?'#fff3b0':GOLD;
    [35,41,47].forEach(y=>R(x,y,w,1,e));
    if(side)R(27,27,10,6,e);else{R(17,27,8,6,e);R(39,27,8,6,e)}
    if(!back)R(side?35:30,31,side?3:4,4,k==='god'?'#58e0ff':'#ff4058');
    if(k==='god'){R(x,29,w,2,e);if(!side){L(17,26,14,21,e,2);L(45,26,48,21,e,2)}}
  }
}}
function pantsArt(k,side,P){return({R})=>{
  const c=k?P:'#454b59', short=!k||k==='shorts', h=short?10:22;
  const legs=side?[[27,6],[33,6]]:[[25,6],[33,6]];
  R(side?27:24,47,side?11:16,6,c);
  legs.forEach(([x,w],i)=>{
    R(x,53,w,h-3,c);
    if(short)R(x+1,53+h-3,w-2,15,SKIN);
    if(k==='dress')R(x+2,55,1,17,DARK);
    if(k==='skirt'){R(x,53,w,19,SKIN);R(x,66,w,6,'#f0f0f4');R(x-3,47,w+6,12,c);R(x+1,50,1,9,DARK)}
    if(k==='baggy'){R(x-1,53,w+2,19,c);R(x,69,w,1,DARK)}
    if(k==='kilt'){R(x,62,w,10,SKIN);R(x,67,w,5,'#e8e4da');R(x-2,47,w+4,15,c)}
    if(k==='combatpants'){R(x,59,w,5,DARK);R(x+1,60,w-2,3,'#555a4e');R(side?x+1:(i?x+4:x),54,3,3,DARK)}
    if(k==='ghilliepants'){for(let a=x-2;a<x+w+2;a+=2)for(let j=52;j<72;j+=5)R(a,j+(a%3),1,3+(a+j)%3,c)}
    if(k==='cargo'||k==='tactical')R(side?x+1:(i?x+4:x-1),57,4,5,DARK);
    if(k==='leather')R(x,62,w,1,DARK);
    if(k==='hakama'){R(x-1,60,w+2,13,c);R(x+2,56,1,17,DARK)}
    if(k==='greave'||k==='god'){R(x-1,61,w+2,3,GOLD);R(x,65,w,7,GOLD);R(x+2,66,2,5,k==='god'?'#58e0ff':'#ff4058')}
  });
  R(side?27:24,47,side?11:16,2,'#3a2616');R(side?35:30,47,3,2,GOLD);
}}
function shoesArt(k,side,P){return({R,L})=>{
  const c=k?P:'#7c7f88';
  (side?[27,34]:[24,33]).forEach((x,i)=>{
    const w=side?8:7;
    if(k==='geta'){R(x+1,71,w-2,3,SKIN);R(x,74,w,2,c);R(x+1,76,2,2,c);R(x+w-3,76,2,2,c);R(x+3,71,1,3,'#a8243a');return}
    if(k==='dressshoe'||k==='spectator'){R(x,73,w,4,c);R(x+1,72,w-3,1,c);R(x,76,w,1,DARK);if(k==='spectator'){R(x+w-3,73,3,3,'#18161c');R(x,73,2,3,'#18161c')}else R(x+w-3,73,2,1,'#fff');return}
    if(k==='sandal'){R(x+1,72,w-2,4,SKIN);R(x,75,w,2,c);R(x+2,72,1,3,c);return}
    R(x,72,w,5,c);R(x,76,w,1,k==='sneaker'?'#fff':DARK);
    if(['work','boot','jungle','iron','shadow','god','wing'].includes(k))R(x+1,67,5,5,c);
    if(k==='jungle'){R(x+1,65,5,2,'#3b3e32');R(x+2,69,3,1,DARK);R(x+2,71,3,1,DARK)}
    if(k==='sneaker')R(x+1,72,3,1,'#fff');
    if(k==='iron'){R(x+1,69,5,1,STEEL);R(x+w-2,73,2,2,STEEL)}
    if(k==='wing'||k==='god'){const wx=side?x-4:(i?x+w:x-4);R(wx,66,4,2,'#fff');R(wx+1,69,3,2,'#fff');if(k==='god')R(x,75,w,1,GOLD)}
  });
}}
function accArt(k,dir,P){return({R,L})=>{
  const side=dir===1, back=dir===2;
  if(k==='cane'){const x=side?41:46;R(x,47,2,30,P);R(x-3,46,5,2,GOLD);R(x,75,2,2,GOLD)}
  if(k==='chain'&&!back){if(side){L(33,29,36,38,P,2)}else{L(28,29,31,39,P,2);L(36,29,33,39,P,2);R(30,39,5,4,P)}}
  if(k==='shemagh'){R(side?27:24,26,side?12:16,5,P);if(!back){R(side?33:28,31,8,2,P);R(side?35:30,33,4,3,P)}else{R(28,31,8,5,P)}}
  if(k==='kneepad'){(side?[27,34]:[25,34]).forEach(x=>{R(x,59,5,6,P);R(x+1,60,3,3,DARK)})}
  if(k==='tag'&&!back){L(side?33:28,29,side?35:32,36,STEEL);if(!side)L(36,29,32,36,STEEL);R(side?34:30,36,4,5,P)}
  if(k==='scarf'){R(side?27:25,27,side?11:14,4,P);if(!back)R(side?36:34,31,4,11,P);else R(28,31,4,11,P)}
  if(k==='belt'){L(side?28:25,31,side?35:37,46,'#4a3018',3);for(let i=0;i<5;i++)R((side?28:26)+i*(side?2:3),32+i*3,2,2,P)}
  if(k==='pad'){if(side){R(27,28,10,7,P)}else{R(16,27,9,7,P);R(39,27,9,7,P)}R(side?30:19,29,3,2,STEEL)}
  if(k==='fan'&&!back){const x=side?39:44,y=44;for(let i=-3;i<=3;i++)L(x+2,y+8,x+2+i*3,y-4+Math.abs(i),i%2?'#f4f0e4':P,2);R(x+2,y+8,2,5,WOOD)}
}}
// 背中側に描くもの(正面では先に、背面では最後に)
function behindArt(k,side,P,back){return({R,L})=>{
  if(k==='backpack'){if(side){R(19,31,9,17,P);R(18,36,3,9,P);R(20,34,7,1,DARK)}else if(back){R(24,30,16,18,P);R(26,39,12,7,P);R(26,38,12,1,DARK)}else{R(21,28,22,18,P)}}
  if(k==='cape'){if(side){R(20,29,8,38,P);R(17,45,3,22,P)}else{R(20,29,24,34,P);R(17,48,30,20,P)}}
  if(k==='wings'){const s=side?[-1]:[-1,1];s.forEach(d=>{const x=side?27:32+d*6;for(let i=0;i<5;i++)L(x,34+i,x+d*(22-i*2),14+i*9,P,3)})}
  if(k==='halo'){const x=side?25:24;R(x+3,3,10,2,GOLD);R(x,5,3,2,GOLD);R(x+13,5,3,2,GOLD);R(x+3,7,10,2,GOLD);R(x+6,5,4,1,P)}
}}

// look[分類] = {j,seed,f} または null
window.drawCharacter=function(ctx,look,dir){
  const side=dir===1||dir===3, back=dir===2, d=side?1:dir;
  const out=canvas(W,H), g=out.getContext('2d');g.imageSmoothingEnabled=false;
  const info=i=>{const it=look[i];if(!it)return {k:null,it:null,P:'#888'};const d=it.def||SLOTS[i].items[it.j];
    // 模様と傷が付くのは武器だけ
    return i===0?{k:d.k,it,P:paintFor(it.seed,d.g)}:{k:d.k,it:{},P:paintOf(d)}};
  const [w,hat,gl,top,pants,shoes,acc,hero]=SLOTS.map((_,i)=>info(i));
  const put=(draw,it)=>g.drawImage(layer(W,H,draw,it),0,0,W,H);
  const behind=['cape','wings','halo','backpack'].includes(acc.k);
  const gun=['pistol','hunt','sniper','demon'].includes(w.k);
  const weapon=()=>{
    if(!w.it)return;
    const c=layer(48,20,weaponArt(w.k,w.P),w.it);
    g.save();
    if(back){g.translate(32,42);g.rotate(-1.0);g.drawImage(c,-24,-10,48,20)}
    else if(side){
      if(gun){g.drawImage(c,w.k==='pistol'?28:19,w.k==='pistol'?25:24,48,20)}
      else{g.translate(41,43);g.rotate(w.k==='staff'?-1.5:-1.0);g.drawImage(c,w.k==='staff'?-20:-12,-11,48,20)}
    }else{
      if(gun){g.translate(32,41);g.rotate(-0.45);g.drawImage(c,w.k==='pistol'?-16:-22,-11,48,20)}
      else{g.translate(18,46);g.rotate(-1.75);g.drawImage(c,w.k==='staff'?-20:-12,-11,48,20)}
    }
    g.restore();
  };
  if(behind&&!back)put(behindArt(acc.k,side,acc.P),acc.it);
  if(back)weapon();
  // 素体
  put(({R})=>{
    R(side?29:28,25,side?6:8,5,SKIN2);
    if(!side){R(19,30,5,19,SKIN);R(40,30,5,19,SKIN);R(19,49,5,4,SKIN2);R(40,49,5,4,SKIN2)}
    R(side?28:25,53,side?5:6,20,SKIN);R(side?33:33,53,side?5:6,20,SKIN);
  });
  put(pantsArt(pants.k,side,pants.P),pants.it);
  put(shoesArt(shoes.k,side,shoes.P),shoes.it);
  put(topArt(top.k,side,back,top.P),top.it);
  // 顔
  put(({R})=>{
    R(26,14,side?12:12,14,SKIN);R(27,28,10,1,SKIN2);
    if(side){R(38,20,2,3,SKIN);R(35,19,2,2,'#20141a');R(35,24,3,1,'#8d4a44');R(29,19,2,4,SKIN2)}
    else if(!back){R(25,19,1,4,SKIN);R(38,19,1,4,SKIN);R(28,19,2,2,'#20141a');R(34,19,2,2,'#20141a');R(28,17,3,1,'#4a2c1c');R(33,17,3,1,'#4a2c1c');R(31,22,2,2,SKIN2);R(30,25,4,1,'#8d4a44')}
  });
  put(heroHair(hero.k||'merc',side,back,hero.it?hero.P:'#4a3022'),hero.it);
  if(gl.it&&!back)put(glassesArt(gl.k,side,gl.P),gl.it);
  if(hat.it)put(hatArt(hat.k,side,back,hat.P),hat.it);
  if(acc.it&&!behind)put(accArt(acc.k,d,acc.P),acc.it);
  if(!back)weapon();
  // 手前の腕
  if(side){
    const sleeve=top.k&&!['tee','vest','aloha','tank','western','hanbok'].includes(top.k)?top.P:SKIN;
    put(({R,L})=>{
      if(w.it&&gun){L(29,32,30,38,sleeve,5);L(30,38,w.k==='pistol'?38:34,w.k==='pistol'?34:36,sleeve,4);R(w.k==='pistol'?40:33,w.k==='pistol'?33:34,4,4,SKIN);if(w.k!=='pistol')R(43,34,4,3,SKIN)}
      else if(w.it){L(29,32,33,40,sleeve,5);L(33,40,39,41,sleeve,4);R(40,41,4,4,SKIN)}
      else{R(29,31,5,17,sleeve);R(29,48,5,4,SKIN)}
    });
  }
  if(behind&&back)put(behindArt(acc.k,side,acc.P,true),acc.it);
  ctx.clearRect(0,0,W,H);ctx.save();ctx.imageSmoothingEnabled=false;
  if(dir===3){ctx.translate(W,0);ctx.scale(-1,1)}
  ctx.drawImage(out,0,0);ctx.restore();
};

// 一覧用の画像:装備だけを描く
const cache={};
window.thumb=function(i,it){
  const key=i===0?[i,it.j,it.seed,it.f].join():i+','+it.j;if(cache[key])return cache[key];
  const s=SLOTS[i], def=s.items[it.j], k=def.k, P=i===0?paintFor(it.seed,def.g):paintOf(def);
  let c;
  if(s.key==='weapon'){c=layer(48,20,weaponArt(k,P),it)}
  else{
    const art={hat:()=>hatArt(k,false,false,P),glasses:()=>glassesArt(k,false,P),top:()=>topArt(k,false,false,P),pants:()=>pantsArt(k,false,P),
      shoes:()=>shoesArt(k,false,P),hero:()=>heroHair(k,false,false,P),
      acc:()=>['cape','wings','halo','backpack'].includes(k)?behindArt(k,false,P):accArt(k,0,P)}[s.key]();
    c=layer(W,H,s.key==='hero'?(p)=>{p.R(26,14,12,14,SKIN);p.R(28,19,2,2,'#20141a');p.R(34,19,2,2,'#20141a');art(p)}:art);
  }
  // 描いた部分だけ切り出して中央に置く
  const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  let x0=c.width,y0=c.height,x1=0,y1=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  const w=x1-x0+1,h=y1-y0+1,size=Math.max(w,h)+2, sq=canvas(size,size);
  sq.getContext('2d').drawImage(c,x0,y0,w,h,Math.floor((size-w)/2),Math.floor((size-h)/2),w,h);
  return cache[key]=sq.toDataURL();
};
})();

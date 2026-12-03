// アニメ・漫画風のセットアップ衣装(すべてミシック)。実在の作品やキャラクターは使わない独自デザイン。
(function(){
const p=(k,c)=>({k,c});
const set=(n,hair,hairColor,top,pants,shoes,hat,acc)=>({n,g:5,parts:{hero:p(hair,hairColor),top,pants,shoes,hat,acc}});
const SETS=[
 set('影の里の忍装束','thief','#6a7a9a',p('combat','#26304a'),p('combatpants','#26304a'),p('shadow','#1a1a24'),p('bandana','#3a4a6a'),p('scarf','#c02838')),
 set('番長の長ラン','merc','#16141a',p('gakuran','#17171f'),p('baggy','#17171f'),p('dressshoe','#101014'),null,null),
 set('セーラー服の剣士','kunoichi','#3a2418',p('sailor','#f0f0f4'),p('skirt','#24346a'),p('dressshoe','#4a2c1c'),null,p('scarf','#c02838')),
 set('大海賊の船長','merc','#7a2a1a',p('tailcoat','#8c1c24'),p('baggy','#26222a'),p('boot','#3a2416'),p('cowboy','#201a22'),p('belt','#7a5428')),
 set('冥府の黒装束','musashi','#7a5ac8',p('kimono','#14121a'),p('hakama','#14121a'),p('geta','#201c20'),null,p('belt','#8c2438')),
 set('星の魔法少女','jeanne','#f08ac0',p('sailor','#ffc4de'),p('skirt','#e8488c'),p('wing','#f4f0ff'),p('crown','#e8488c'),p('wings','#f4f0ff')),
 set('熱血の道着','thief','#141418',p('tank','#2c7a4c'),p('baggy','#2c7a4c'),p('boot','#26222a'),null,p('belt','#c8a030')),
 set('王国の勇者','jeanne','#c88a30',p('armor','#2c58b0'),p('greave','#2c58b0'),p('iron','#8a94a8'),null,p('cape','#b02430')),
 set('星海の戦闘服','merc','#c8ccd8',p('god','#e4e8f0'),p('god','#3a4258'),p('god','#e4e8f0'),null,p('pad','#3858c8')),
 set('黒の執事','musashi','#16141c',p('tailcoat','#121218'),p('dress','#121218'),p('dressshoe','#101014'),null,null),
 set('給仕服の戦闘メイド','kunoichi','#d8dce8',p('sailor','#24222c'),p('skirt','#24222c'),p('dressshoe','#101014'),p('bandana','#f4f4f4'),null),
 set('陰陽師の狩衣','koumei','#201c24',p('hanfu','#e8e4f0'),p('hakama','#4a2c7a'),p('geta','#201c20'),p('tophat','#17151c'),p('fan','#f0ece0')),
 set('夜の吸血伯爵','arthur','#d8d8e4',p('tailcoat','#1c1018'),p('dress','#1c1018'),p('dressshoe','#101014'),null,p('cape','#7a0c1c')),
 set('紅白の巫女','jeanne','#18141c',p('kimono','#f4f0ea'),p('hakama','#c02430'),p('geta','#8c1c24'),null,null)
];
SLOTS.push({key:'set',name:'アニメ風セット',items:SETS});
window.SET_SLOT=SLOTS.length-1;

// セットを着ていると、帽子・服・靴・髪(と小物)をセットの見た目にする
const wear=(look)=>{
  const it=look[SET_SLOT];if(!it)return look;
  const parts=SLOTS[SET_SLOT].items[it.j].parts, out=look.slice();
  for(const [key,def] of Object.entries(parts)){
    const i=SLOTS.findIndex(s=>s.key===key);
    if(def)out[i]={def,seed:0,f:0};else if(key==='hat')out[i]=null;
  }
  out[2]=null;
  return out;
};
const draw=window.drawCharacter, thumb=window.thumb, cache={};
window.drawCharacter=(ctx,look,dir)=>draw(ctx,wear(look),dir);
window.thumb=(i,it)=>{
  if(i!==SET_SLOT)return thumb(i,it);
  if(!cache[it.j]){
    const c=document.createElement('canvas');c.width=64;c.height=84;
    const look=SLOTS.map(()=>null);look[i]=it;window.drawCharacter(c.getContext('2d'),look,0);
    const sq=document.createElement('canvas');sq.width=sq.height=84;sq.getContext('2d').drawImage(c,10,0);
    cache[it.j]=sq.toDataURL();
  }
  return cache[it.j];
};
})();

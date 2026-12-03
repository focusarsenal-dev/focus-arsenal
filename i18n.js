// 英語版:装備の名前を差し替え、画面・canvas・確認ダイアログの日本語を表示する時に訳す
(function(){
const KEY='hosuLang';
const q=new URLSearchParams(location.search).get('lang');
if(q==='ja'||q==='en')localStorage.setItem(KEY,q);
// 掲載サイト版は、切り替えるまで英語で始める
const LANG=localStorage.getItem(KEY)||(!window.PORTAL&&(navigator.language||'ja').startsWith('ja')?'ja':'en');
window.LANG=LANG;

const sw=document.createElement('button');sw.className='sub';sw.id='langBtn';sw.translate=false;
sw.textContent=LANG==='en'?'日本語':'English';
sw.style.cssText='position:absolute;top:6px;right:6px;z-index:4';
sw.onclick=()=>{localStorage.setItem(KEY,LANG==='en'?'ja':'en');const u=new URL(location.href);u.searchParams.delete('lang');location.replace(u)};
document.body.appendChild(sw);
if(LANG!=='en')return;
document.documentElement.lang='en';

/* ---- 装備・グレードの名前 ---- */
const list=t=>t.trim().split('|').map(x=>x.trim());
const NAMES={
 weapon:list(`Army Knife|Revolver|Hunting Rifle|Knight's Sword|Frost Staff|Black Eagle Sniper|Cursed Blade Muramasa|God-Slayer Magic Gun`),
 hat:list(`Red Bandana|Black Cap|Navy Cap|Brown Hood|Ranger Hood|Army Helmet|Black Iron Helmet|Apprentice Witch Hat|Archmage Hat|Foot Soldier Kabuto|Red Armor Kabuto|Black Knight Horned Helm|Underlord Helm|Holy King Crown|Conqueror Crown|Silver God Crown`),
 glasses:list(`Round Black Glasses|Silver Square Glasses|Round Gold Glasses|Black Shades|Red Shades|Shooting Goggles|Snow Goggles|Pirate Eyepatch|Crimson Eyepatch|Night Vision Goggles|Black Eagle Night Vision|Azure Magic Eye|Crimson Magic Eye|Red Oni Mask|White Fox Mask|Golden Oni Mask`),
 top:list(`White T-Shirt|Black T-Shirt|Blue Work Shirt|Red Work Shirt|Field Jacket|Leather Jacket|Black Ballistic Vest|Desert Ballistic Vest|Sniper Cloak|Jet Black Long Coat|Crimson Mage Robe|Azure Mage Robe|Black Knight Armor|Dragon King Armor|Paladin Armor|War God Armor`),
 pants:list(`Gray Shorts|Brown Shorts|Blue Jeans|Black Jeans|Green Cargo Pants|Sand Cargo Pants|Black Tactical Pants|Urban Camo Pants|Brown Leather Pants|Black Leather Pants|Navy Hakama|Scarlet Hakama|Black Knight Greaves|Dragon King Greaves|Paladin Greaves|War God Greaves`),
 shoes:list(`Brown Sandals|Black Sandals|White Sneakers|Red Sneakers|Yellow Work Boots|Black Work Boots|Brown Combat Boots|Black Combat Boots|Knight Sabatons|Black Knight Sabatons|Gale Boots|Thunder Boots|Shadow Walker Greaves|Blood Moon Greaves|Golden Sky Boots|Silver Sky Boots`),
 acc:list(`Silver Dog Tag|Gold Dog Tag|Red Scarf|Blue Scarf|Brown Bandolier|Black Bandolier|Iron Pauldrons|Red Iron Pauldrons|Strategist Feather Fan|Black Feather Fan|Crimson Cape|Hero's Golden Cape|Fallen Black Wings|Seraph White Wings|Divine Halo|Azure Halo`),
 hero:list(`Nameless Mercenary|Redhead Mercenary|Noble Thief|Crimson Thief|Kunoichi|Silver Kunoichi|Joan of Arc|Black Joan|Miyamoto Musashi|Sasaki Kojiro|Zhuge Liang|Sima Yi|Oda Nobunaga|Sanada Yukimura|King Arthur|Lionheart`),
 set:list(`Hidden Village Shinobi|Gang Boss Long Coat|Sailor Swordswoman|Great Pirate Captain|Underworld Black Garb|Star Magical Girl|Fiery Dojo Gi|Kingdom Hero|Star Sea Battle Suit|Black Butler|Battle Maid|Onmyoji Robe|Night Vampire Count|Shrine Maiden`)
};
const CAMO=list(`Woodland|Desert|Green Digital|Gray Digital|Multi-Terrain|Tiger Stripe|Fleck|Night Black|Snow|Jungle Ghillie`);
const SHAPE={'ブーニーハット':'Boonie Hat','迷彩キャップ':'Camo Cap','タクティカルヘルメット':'Tactical Helmet','バラクラバ':'Balaclava','フェイスガード':'Face Guard','迷彩服':'BDU Jacket','コンバットシャツ':'Combat Shirt','チェストリグ':'Chest Rig','プレートキャリア':'Plate Carrier','ギリースーツ上衣':'Ghillie Top','迷彩ズボン':'Camo Pants','コンバットパンツ':'Combat Pants','ギリースーツ下衣':'Ghillie Pants','迷彩ブーツ':'Camo Boots','ジャングルブーツ':'Jungle Boots','シュマグ':'Shemagh','ニーパッド':'Knee Pads','バックパック':'Backpack'};
// 世界の服装(pixel.jsの並び順)
const WORLD={
 hat:list(`Black Top Hat|Gray Top Hat|Straw Hat|Black Fedora|Brown Fedora|Sombrero|Cowboy Hat|Black Cowboy Hat|Sedge Hat`),
 glasses:list(`Gold Monocle`),
 top:list(`Black Tailcoat|Navy Tailcoat|Red Aloha Shirt|Blue Aloha Shirt|Yellow Aloha Shirt|White Tank (Street)|Red Plaid Shirt (Street)|Blue Plaid Shirt (Street)|Black Pinstripe Suit (Italian Classic)|Navy Pinstripe Suit (Italian Classic)|White Suit (Italian Classic)|Indigo Kimono|Scarlet Kimono|Black Crest Kimono|Sakura Kimono|Pale Blue Haori|Black Haori|Andean Poncho|Blue Poncho|Hanfu|Hanbok|Western Vest`),
 pants:list(`Black Dress Pants|Gray Striped Pants|Black Pinstripe Slacks|Navy Pinstripe Slacks|White Slacks|Baggy Denim (Street)|Baggy Chinos (Street)|Indigo Hakama|White Hakama|Striped Hakama|Red Kilt|Green Kilt`),
 shoes:list(`Black Leather Shoes|Brown Leather Shoes|Spectator Shoes|Geta|Black Lacquer Geta|Western Boots`),
 acc:list(`Gentleman's Cane|Gold Chain (Street)|Silver Chain|White Folding Fan|Scarlet Folding Fan`)
};
SLOTS.forEach(slot=>{
  let a=0,w=0;
  slot.items.forEach(it=>{
    if(it.camo!==undefined)it.n=CAMO[it.camo]+' '+(SHAPE[it.n.slice(CAMOS[it.camo][0].length+1)]||'Gear');
    else if(it.pat!==undefined)it.n=(WORLD[slot.key]||[])[w++]||it.n;
    else it.n=NAMES[slot.key][a++]||it.n;
  });
});
const SLOT={weapon:'Weapon',hat:'Hat',glasses:'Eyewear',top:'Top',pants:'Pants',shoes:'Shoes',acc:'Accessory',hero:'Hero',set:'Anime Set'};
SLOTS.forEach(x=>x.name=SLOT[x.key]);
list(`Common|Fine|Rare|Epic|Legend|Mythic|Divine|Forbidden`).forEach((n,i)=>GRADES[i].n=n);
list(`Pristine|Light Marks|Used|Heavily Used|War-Torn`).forEach((n,i)=>WEAR[i][1]=n);

/* ---- 画面の文章 ---- */
const D=`
Focus Arsenal(試作)=Focus Arsenal (beta)
試作版。対戦相手はすべてCPUです。=Beta. All opponents are CPU.
試作版。=Beta.
対戦相手と順位はすべてCPUです。=Opponents and ranking are all CPU.
キャラクター=Character
◀ 回す=◀ Turn
回す ▶=Turn ▶
横にドラッグしても回ります(4方向)=Drag sideways to rotate (4 directions)
見本モード(全装備を確認。戦力には反映しない)=Preview mode (see all gear; no effect on power)
武器の模様番号=Weapon pattern
武器の傷の値=Weapon wear
レアリティで絞り込む=Filter by rarity
すべて=All
はずす=Unequip
この条件の装備はまだ持っていません。ガチャを引くか、見本モードで確認できます。=You don't own any gear like this yet. Pull the gacha or use preview mode.
ガチャ(券=Gacha (tickets:
枚)=)
引く装備の種類を選ぶ=Choose a gear type
どの種類でも、ミシックが出た時は半分の確率でアニメ風セットになる=Any Mythic drop has a 50% chance to be an Anime Set
1回引く=Pull x1
10連(券10枚)=Pull x10 (10 tickets)
1日1回の無料ガチャ=Free daily pull
排出率=Drop rates
対戦 / 戦力=Battle / Power
8分類すべて装備するとセット効果=Equip all 8 types for a set bonus
順位=Rank
位 / 100人(CPU 99人)=of 100 (99 CPU)
撃ち合い=Shootout
早撃ち決闘=Quick Draw
読み合い決闘(新)=Mind Duel (new)
同格=Even
格上=Stronger
強敵=Elite
おまかせ(操作しない)=Auto (no input)
順位をXに投稿=Post rank on X
開発テスト用(完成版では消す)=Developer test tools
ガチャ券+10=Tickets +10
次の日にする=Next day
最初から=Reset
開ける=Open
やめる=Cancel
装備する=Equip
スキップ=Skip
しまう=Keep
閉じる=Close
受け取る=Collect
10個の結果を見る=See all 10
10連の最高レア(強い装備は自動で装備)=Best of 10 (stronger gear auto-equipped)
装備した!=Equipped!
持ち物に入れた=Added to inventory
木箱から出た敵を、撃たれる前にタップ。頭は大ダメージ。外すと一瞬撃てない。=Tap enemies popping out of cover before they shoot. Headshots hit hard. Missing delays your next shot.
「撃て!」が出た瞬間にタップ。早すぎると反則。2本先取。制限は同格430・格上330・強敵230ミリ秒。=Tap the moment "FIRE!" appears. Too early is a foul. First to 2. Limit: Even 430 / Stronger 330 / Elite 230 ms.
装填で弾をためて撃つ。撃つは装填中の相手に当たり、防ぐで止まる。弾3発の必殺は防げない。2本先取。強敵は弾を1発持って始まり、癖も読む。=Load to store ammo. Shoot hits a loading enemy; Guard blocks it. Special (3 ammo) can't be blocked. First to 2. Elites start with 1 ammo and read your habits.
勝利!=Victory!
敗北…=Defeat…
勝利!=Victory!
格上は撃つのが速くて硬い。装備を強くするか、頭を狙おう=Stronger foes shoot faster and are tougher. Upgrade or aim for the head.
もう一度挑戦しよう=Try again
まだ撃つな…=Wait…
撃て!=FIRE!
反則(早すぎ)=Foul (too early)
敵が先に撃った=Enemy shot first
敵が出たら撃て!=Shoot when they appear!
ヘッドショット!=Headshot!
命中=Hit
撃たれた!=You're hit!
外した=Miss
装填=Load
撃つ=Shoot
防ぐ=Guard
必殺=Special
手を選べ=Choose a move
一本!=Point!
やられた!=You lost it!
今日の目標=Daily goals
図鑑=Collection
集めた種類=Collected
装備=Gear
ガチャ=Gacha
対戦=Battle
記録=Records
今日の勝利報酬は上限です=Daily win reward limit reached
♪ 音楽:オン=♪ Music: On
♪ 音楽:オフ=♪ Music: Off
設定=Settings
効果音:オン=Sound effects: On
効果音:オフ=Sound effects: Off
遊び方=How to play
セーブ=Save
持ち物などを外部へ送ることはありません。対戦相手と順位はすべてCPUです。課金はありません。=Your items and records are never sent anywhere. Opponents and ranking are all CPU. No purchases.
操作するたびに自動で保存されます。ボタンを押す必要はありません。=Your progress is saved automatically after every action. No button needed.
機種変更・別の端末への引き継ぎ=Move to another device
保存先は、この端末のこのブラウザです。別の端末やブラウザには自動で移りません。移す時は、コードをコピーして移動先で読み込んでください。=Progress is stored in this browser on this device and does not move automatically. To move it, copy the code and load it on the other device.
引き継ぎコードをコピー=Copy transfer code
コードを読み込む=Load code
下の文字を全部コピーしてください=Copy all of the text below
コピーしました=Copied
読み込めないコードです=This code can't be read
今のデータをコードの内容で置き換えます。よいですか?=Replace your current data with this code?
読み込みました=Loaded
✔ 自動セーブ中=✔ Auto-save is on
セーブできていません=Not saved
この画面ではセーブできません。SafariやChromeで開き直してください(プライベートモードは使わないでください)。=This screen can't save. Please open it in Safari or Chrome (not in private mode).
アプリ内の画面で開いています。記録が引き継がれないので、SafariやChromeで開いてください。=You are in an in-app browser. Open this in Safari or Chrome so your progress is kept.
持ち物などを外部へ送ることはありません。「順位をXに投稿」を押した時だけ、投稿画面が開きます。対戦相手と順位はすべてCPUです。課金はありません。=Your items and records are never sent anywhere. A post window opens only when you press "Post rank on X". Opponents and ranking are all CPU. No purchases.
オンライン対戦に参加した場合だけ、ニックネーム・戦力・装備中の見た目・勝利数をサーバーに保存します。「順位をXに投稿」を押した時だけ投稿画面が開きます。課金はありません。=Only if you join online battle, your nickname, power, equipped look and wins are saved to a server. A post window opens only when you press "Post rank on X". No purchases.
集中して券を集める=Focus to earn tickets
30分集中するごとにガチャ券が1枚。毎日開くと連続ログインでも券がもらえます。最初の10連ぶんは配布済みです。=1 ticket per 30 minutes of focus, plus daily login tickets. Your first 10-pull is already on us.
集中タイマー=Focus Timer
30分集中するごとにガチャ券1枚(1日8枚まで)。ほかの画面に移ると終了します。=1 ticket per 30 minutes of focus (max 8 a day). Leaving this screen ends the session.
集中を始める=Start focus
終わる=Stop
連続ログイン=Login streak
日連続=day streak
画面を離れたので終了しました=Ended because you left the screen
今日の上限に届きました。おつかれさま!=Daily limit reached. Great work!
30分達成! ガチャ券+1=30 minutes done! Tickets +1
タイマーを終了しました=Timer stopped
装備を集める=Collect gear
集中の記録=Focus record
累計=Total
時間=h
分=min
自分のキャラクター=Your character
画像を保存・共有=Save / share image
画像を保存しました=Image saved
プライバシーポリシー=Privacy Policy
すべての節目を達成=All milestones complete
テスト表示(本物の広告ではありません)=Test screen (not a real ad)
やめる(券はもらえません)=Quit (no ticket)
動画でガチャ券=Tickets from videos
動画を見る(券+1)=Watch a video (+1 ticket)
8段階のレアリティ。武器は1つずつ模様と傷が違います。全部の種類を集めると節目ごとに券がもらえます。=8 rarity grades. Every weapon has its own pattern and wear. Collection milestones reward you with tickets.
戦って順位を上げる=Fight and climb the ranks
撃ち合い・早撃ち・読み合いの3種類。勝つと券がもらえます。=Shootout, Quick Draw and Mind Duel. Win to earn tickets.
次へ=Next
はじめる=Start
データを消して最初からにしますか?=Erase all data and start over?
オンライン対戦=Online Battle
準備中です(サーバーが未設定)。=Coming soon (server not set up).
オンライン勝利=Online wins:
相手を探す=Find opponents
順位を見る=Show ranking
参加をやめる=Leave
参加すると、ニックネーム・戦力・装備中の見た目・勝利数がサーバーに保存され、他の参加者に表示されます。本名は使わないでください。=If you join, your nickname, power, equipped look and wins are saved to a server and shown to other players. Don't use your real name.
ニックネーム=Nickname
参加する=Join
戦う=Fight
通信中…=Connecting…
ニックネームを入れてください=Enter a nickname
つながりませんでした。時間をおいて試してください=Couldn't connect. Please try again later.
まだ他の参加者がいません=No other players yet
(あなた)=(you)
サーバーに保存した自分のデータを消します。よいですか?=Delete your data from the server?
`.trim().split('\n');
const EXACT=new Map(D.map(l=>{const n=l.indexOf('=',l.startsWith('「')?l.lastIndexOf('」'):0);return [l.slice(0,n),l.slice(n+1)]}));
const tr=t=>{const k=t.trim();return EXACT.has(k)?t.replace(k,()=>EXACT.get(k)):rules(t)};
// 数字や名前が入る文
const RULES=[
 [/模様番号 #|模様#/g,'Pattern #'],[/傷の値/g,'wear value'],[/傷 /g,'Wear '],[/\/ (\d+)勝$/g,'/ $1 wins'],
 [/★撃破記録 /g,'★Kill Tracker '],[/宝箱\((.+)\)/g,(m,a)=>`Chest (${tr(a)})`],
 [/1回・券1枚/g,'x1 · 1 ticket'],[/10連・券10枚/g,'x10 · 10 tickets'],[/1日1回の無料$/g,'Free daily'],
 [/セット効果:(.+)以上でそろえ 戦力×([\d.]+)/g,'Set bonus: all $1 or better, power ×$2'],
 [/対戦で1勝\(券\+1\)/g,'Win 1 battle (+1 ticket)'],
 [/勝利報酬 (\d+)\/(\d+)枚\(同格1・格上2・強敵3\)/g,'Win rewards $1/$2 (Even 1, Stronger 2, Elite 3)'],
 [/あと(\d+)回以内にレジェンド以上が必ず出る/g,'Legend or better guaranteed within $1 pulls'],
 [/(.+)を10個使って、(.+)を1個もらいます。使った装備は戻りません。/g,'Use 10 $1 items to get 1 $2 item. Used items are gone.'],
 [/ガチャ券\+(\d+)/g,'Tickets +$1'],[/ \/ 目標「1勝」達成で券\+1/g,' / Goal "1 win": +1 ticket'],
 [/ \/ 順位が (\d+)位 → (\d+)位 に上がった!/g,' / Rank up: #$1 → #$2!'],
 [/(\d+)ミリ秒で先制!/g,'$1ms, you were first!'],[/(\d+)ミリ秒 敵が先だった/g,'$1ms, too slow'],[/おまかせ (\d+)ミリ秒/g,'Auto $1ms'],
 [/敵の速さ (\d+)ms/g,'Enemy $1ms'],[/^自分 /g,'You '],[/^弾 /g,'Ammo '],[/ 弾$/g,' Ammo'],[/ 敵 (\d+)$/g,' Foe $1'],[/^敵 /g,'Foe '],[/ 敵$/g,' Foe'],
 [/^(勝利!|敗北…) (.+)$/g,(m,a,b)=>tr(a)+' '+tr(b)],
 [/^(.+)に勝利!$/g,'You beat $1!'],[/^(.+)に敗北…$/g,'You lost to $1…'],
 [/戦力(\d+) \/ (\d+)勝/g,'Power $1 / $2 wins'],[/戦力(\d+)/g,'Power $1'],
 [/あなたは (\d+)人中 (\d+)位\(戦力順\)/g,'You are #$2 of $1 (by power)'],[/通信エラー/g,'Connection error'],
 [/今日の集中ぶん (\d+)\/(\d+)枚/g,'Focus tickets today $1/$2'],[/今日のログインで券\+(\d+)/g,'Login today: +$1 tickets'],[/(\d+)日目は券(\d+)枚/g,'Day $1: $2 tickets'],[/節目ボーナス 券\+(\d+) を受け取りました。/g,'Milestone bonus: +$1 tickets! '],[/次の節目は (\d+)種類で券(\d+)枚/g,'Next milestone: $1 kinds = $2 tickets'],[/^ (\d+) 分$/g,' $1 min'],[/時間 (\d+) 分/g,'h $1 min'],[/あと (\d+) 秒/g,'$1s left'],[/今日の動画 (\d+)\/(\d+)回/g,'Videos today $1/$2'],[/\/ オンライン勝利/g,'/ Online wins:'],
 [/Focus Arsenal\(試作\)でCPU込み100人中(\d+)位!/g,'Ranked #$1 of 100 (incl. CPU) in Focus Arsenal! '],
 [/\/愛用:/g,' / Favorite: '],[/ #FocusArsenal/g,' #FocusArsenal']
];
const rules=t=>RULES.reduce((a,[re,to])=>a.replace(re,to),t);
window.trText=tr;

function node(n){
  if(n.parentElement&&n.parentElement.closest('[translate=no],script,style,textarea'))return;
  const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;
}
function walk(root){
  if(root.nodeType===3)return node(root);
  if(root.nodeType!==1)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))node(n);
  [root,...root.querySelectorAll('[placeholder]')].forEach(el=>{if(el.placeholder)el.placeholder=tr(el.placeholder)});
}
new MutationObserver(list=>list.forEach(m=>m.type==='characterData'?node(m.target):m.addedNodes.forEach(walk)))
  .observe(document.documentElement,{childList:true,subtree:true,characterData:true});
walk(document.body);document.title=tr(document.title);

const fill=CanvasRenderingContext2D.prototype.fillText;
CanvasRenderingContext2D.prototype.fillText=function(t,x,y){fill.call(this,tr(String(t)),x,y,this.canvas.width-6)};
const ask=window.confirm.bind(window);window.confirm=t=>ask(tr(t));
const open=window.open.bind(window);
window.open=(url,...a)=>{const u=new URL(url,location.href),t=u.searchParams.get('text');if(t){u.searchParams.set('text',tr(t));url=u.href}return open(url,...a)};
})();

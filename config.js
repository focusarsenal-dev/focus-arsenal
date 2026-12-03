// オンライン対戦の接続先。空のままなら何も送らない。
// url: SupabaseのProject URL / key: 公開用のキー(publishable または anon)
// 注意: secret や service_role のキーは絶対に入れないこと
window.ONLINE={url:'',key:''};
// 掲載サイト(CrazyGamesなど)に出す版では true
window.PORTAL=false;
// 動画でガチャ券の欄。本物の広告につなぐまでは false
window.ADS=false;

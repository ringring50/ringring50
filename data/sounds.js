/* =========================================================
   聆鈴五0｜聲音清單（依「已有聲音表」整理）
   ---------------------------------------------------------
   每一行是一個聲音（＝造音城市裡的一戶）：
     name      顯示名稱（信、明信片上的標題）
     category  類別：自然／交通／宗教民俗／人文（決定住在城市哪一區，見 data/city.js）
     video     videos 資料夾裡的影片檔名（不含 .mp4）；還沒有影片就留空 ''
     date      錄音日期，例如 '2026.12.05'（信和明信片上的手寫日期）
     place     錄音地點
     by        錄音者
     story     這個聲音的故事（信和明信片背面的內文）
     vol       影片音量（0～1，不寫就是 1；太大聲的可以調小）
     photos    信旁邊的照片／影片明信片，例如 ['media/普渡-1.webp','media/普渡-2.mp4']（可以不寫）
     hidden    true = 先不放進城市（影片有了但還沒決定要不要用）
   改完存檔、重新整理網頁就會更新。
   ========================================================= */
window.SOUNDS = [
  /* ---------- 自然 ---------- */
  { name:'下雨聲',       category:'自然', video:'下雨鐵皮屋',       date:'', place:'宜蘭',       by:'', story:'臺灣總是多雨，梅雨季、颱風、季風，時常一下就數日，甚至在基隆和宜蘭等地方，又一次即數月。下雨聲對臺灣人是不陌生的，細小雨滴拍打水漥、鐵皮、樹葉、稻田，滴、滴、滴、滴......似乎又成就了一個好眠的夜晚。' },
  { name:'海浪拍打聲',   category:'自然', video:'',   date:'', place:'粉鳥林漁港', by:'', story:'', hidden:true },
  { name:'海浪礁岩',     category:'自然', video:'海浪礁岩粉鳥林漁港',   date:'', place:'粉鳥林漁港', by:'', story:'海浪拍擊礁岩，撞出一大片雪白，成就浪花，形成一片波濤洶湧。是海的絢爛共奏，卻也如此激烈的成了那無法下水之處。滋養了生態一片。' },
  { name:'旗津海浪',     category:'自然', video:'旗津海浪',                     date:'', place:'高雄旗津',   by:'', story:'高雄人的午後秘境，搭上渡輪前往旗津，走過星空隧道後放眼迎來遼闊的景色。海浪拍打在石苔上，夕陽映照在海面反射成華麗的波光，與浪共譜一場絕妙的演出。', photos:['media/旗津海浪-1.webp'] },
  { name:'礫石海灘',     category:'自然', video:'礫石海灘粉鳥林漁港',   date:'', place:'粉鳥林漁港', by:'', story:'滾動。遲遲緩緩地，隨著一波一波的海浪響起。鵝卵石的礫石海灘是東部海岸那最具特色之一，每一次的浪濤都帶著從山區下來的礫石，再打磨地細碎與圓潤，喀啦喀啦......喀拉喀拉......' },

  /* ---------- 交通 ---------- */
  { name:'公車刷卡',     category:'交通', video:'公車',             date:'', place:'', by:'', story:'對於學生、長者或沒有騎車的人來說，公車就是他們最好的夥伴，不論是上學上班，還是要看病看電影，都能完成你的需求。刷卡上下車的聲音就像在為這趟行程打卡，紀錄這趟出門的開始與結束。' },
  { name:'北捷',         category:'交通', video:'北捷關門',             date:'', place:'台北捷運藍線', by:'', story:'臺北捷運每日乘載著數百萬人的通勤，帶著一整個城市的起伏與移動。排列無數隊伍，吞吐著人流，響起每一次的關門鈴聲，又再更一批的人們魚貫進入列車。' },
  { name:'中捷',         category:'交通', video:'',                 date:'', place:'台中捷運', by:'', story:'', hidden:true },
  { name:'高捷',         category:'交通', video:'高捷',                 date:'', place:'高雄捷運', by:'', story:'高雄都會區大眾捷運系統aka高捷，在2008年正式通車，如今也陪伴我們將近二十年，日夜接送通勤族與觀光旅客，紅線與橘線延伸至高雄都會區的各處，在這幾年見證城市的發展與改變，載的人也越來越多了。' },
  { name:'高速公路',     category:'交通', video:'',           date:'', place:'', by:'', story:'', hidden:true },
  { name:'漁船',         category:'交通', video:'',   date:'', place:'粉鳥林漁港', by:'', story:'', hidden:true },
  { name:'火車',         category:'交通', video:'',                     date:'', place:'', by:'', story:'', hidden:true },

  /* ---------- 宗教民俗 ---------- */
  { name:'火傍龍',       category:'宗教民俗', video:'火傍龍',           date:'', place:'', by:'', story:'', vol:0.69 },
  { name:'北港進香',     category:'宗教民俗', video:'北港進香',         date:'', place:'雲林北港', by:'', story:'', vol:0.33 },
  { name:'北港過香火',   category:'宗教民俗', video:'',       date:'', place:'雲林北港', by:'', story:'', hidden:true },
  { name:'白沙屯出轎',   category:'宗教民俗', video:'白沙屯出轎',       date:'', place:'苗栗白沙屯', by:'', story:'', vol:0.35, hidden:true },
  { name:'白沙屯',       category:'宗教民俗', video:'白沙屯',           date:'', place:'苗栗白沙屯', by:'', story:'', photos:['videos/白沙屯出轎.mp4'], vol:0.36 },
  { name:'牽亡歌',       category:'宗教民俗', video:'牽亡歌遊花園',                 date:'', place:'', by:'', story:'', vol:0.53, hidden:true },
  { name:'唸歌',         category:'宗教民俗', video:'唸歌五孔小調',                 date:'', place:'', by:'', story:'', photos:['media/唸歌-1.webp','videos/牽亡歌遊花園.mp4'], vol:0.2 },
  { name:'點香',         category:'宗教民俗', video:'點香',             date:'', place:'', by:'', story:'', vol:0.55, hidden:true },
  { name:'廟宇音樂',     category:'宗教民俗', video:'廟宇音樂',         date:'', place:'', by:'', story:'鹿港廟宇的傳統正八音，由高亢的嗩吶領奏主旋律，弦、笛、鑼鼓與鈸相隨。每逢廟會、神明祝壽、出巡過場與歲時節慶，樂聲便會傳向廟埕與街巷，讓街坊居民一聽，便知附近正在進行神明的喜慶盛典。是台灣民間信仰宮廟裡熟悉的聲音。', photos:['videos/點香.mp4'], vol:0.58 },
  { name:'踏涼傘',       category:'宗教民俗', video:'涼傘',             date:'', place:'', by:'', story:'涼傘在台灣廟會文化中通常位在隊伍最前方，替神明遮擋穢物。在澎湖則發展出了特殊的「踏腳步」參禮動作，不同廟的涼傘手會互相切磋技藝。而傳到高雄後，則加入了武術動作，讓踏涼傘的技藝更具特色。', photos:['media/涼傘-1.webp','media/涼傘-2.mp4'], vol:0.21 },
  { name:'許願鐘',       category:'宗教民俗', video:'許願鐘',           date:'', place:'', by:'', story:'在台灣各大廟宇景點都能看到一些不一樣的裝置，用不同的方式和民眾互動，不同的願望造就了他們不同的面貌與聲音，擲硬幣敲打到銅罐子的瞬間，像是在和神明提醒，你有一個願望已送達！', photos:['media/許願鐘-1.webp'] },
  { name:'普渡',         category:'宗教民俗', video:'普渡',                 date:'', place:'', by:'', story:'農曆7月15日aka中元節，雖說是要準備給神明祖先和孤魂們，但選的其實都是自己愛吃的洋芋片、餅乾棒等等，相信鬼神們都能懂自己絕佳的零食品味吧！道士會進行所謂「化十」的誦經，讓貢品一化十，十化百，百化千，源源不絕的分享給飢餓的亡魂們。', photos:['media/普渡-1.webp','media/普渡-2.mp4'], vol:0.7 },

  /* ---------- 人文 ---------- */
  { name:'垃圾車',       category:'人文', video:'垃圾車',                     date:'', place:'', by:'', story:'' },
  { name:'切仙草',       category:'人文', video:'切仙草',               date:'', place:'', by:'', story:'' },
  { name:'切魚',         category:'人文', video:'切魚',                 date:'', place:'', by:'', story:'當刀版用力砸在砧板上，就知道有人今晚有好料可以享受了。富有節奏感的敲擊就像市場的樂手，手起刀落，不斷演奏。', photos:['media/切魚-1.webp'] },
  { name:'牛雜湯',       category:'人文', video:'牛雜湯',               date:'', place:'', by:'', story:'', photos:['media/牛雜湯-1.mp4'] },
  { name:'夜市射擊遊戲', category:'人文', video:'夜市射擊遊戲',                     date:'', place:'', by:'', story:'' },
  { name:'北極亭唱歌',   category:'人文', video:'',               date:'', place:'', by:'', story:'', hidden:true },
  { name:'去魚鱗',       category:'人文', video:'去魚鱗',               date:'', place:'', by:'', story:'' },
  { name:'市場',         category:'人文', video:'市場',                 date:'', place:'', by:'', story:'', photos:['media/市場-1.webp'] },
  { name:'打彈珠',       category:'人文', video:'打彈珠',               date:'', place:'', by:'', story:'', hidden:true },
  { name:'高雄同志遊行',         category:'人文', video:'高雄同志遊行',                     date:'', place:'', by:'', story:'2015年5月20日，當時尚未通過同婚的台灣，高雄率先開放同性伴侶註記，在平權的路上邁開一大步；2026的今天，熱鬧的高雄有你我勇敢的身影，就像映照在天空的一道彩虹，是整座城市最美的風景。', photos:['media/高雄同志遊行-1.webp','media/高雄同志遊行-2.webp'], vol:0.27 },
  { name:'刨冰',         category:'人文', video:'刨冰',                 date:'', place:'', by:'', story:'', photos:['media/刨冰-1.webp','videos/刨冰機.mp4'] },
  { name:'夜市釣魚遊戲', category:'人文', video:'夜市釣魚',             date:'', place:'', by:'', story:'' },
  { name:'夜市彈珠台', category:'人文', video:'夜市彈珠',                 date:'', place:'', by:'', story:'', photos:['videos/打彈珠.mp4'] },
  { name:'果汁機',       category:'人文', video:'果汁機',               date:'', place:'', by:'', story:'' },
  { name:'剉冰機',       category:'人文', video:'刨冰機',               date:'', place:'', by:'', story:'', vol:0.45, hidden:true },
  { name:'洗魚',         category:'人文', video:'洗魚',                 date:'', place:'', by:'', story:'一走進港口漁市，熟悉的洗魚聲與叫賣聲便貫穿周遭。此處為台中梧棲漁港，其魚貨直銷中心有全台最大之稱。水流沖過魚身，嘩嘩作響，檯前的師傅低頭清洗、整理，一旁的招呼與問價此起彼落。伴著海的鮮味，這樣的潮濕嘈雜，正是最貼切漁港與海線居民的日常。' },
  { name:'炸豬油',       category:'人文', video:'炸豬油',               date:'', place:'', by:'', story:'', hidden:true },
  { name:'美麗島公共鋼琴', category:'人文', video:'美麗島公共鋼琴',                   date:'', place:'高雄美麗島站', by:'', story:'' },
  { name:'套圈圈',       category:'人文', video:'套圈圈',               date:'', place:'', by:'', story:'夜市遊戲的不敗王者，不分老幼，沒有門檻都能一起同樂，高難度的挑戰讓人樂此不疲。木圈敲打在獎品上的聲音此起彼落，充滿節奏感。', photos:['media/套圈圈-1.webp'] },
  { name:'開票',         category:'人文', video:'開票',                     date:'', place:'', by:'', story:'在數位時代中仍然保有全人工公開開票。由民眾、選務人員、警察共同見證打開票匭、逐一唱票、清點、計算，開放所有民眾共同監票與拍攝，雖然過程繁瑣費時、費力，但卻是最能展現信任的開票「儀式」。', photos:['media/開票-1.webp','media/開票-2.mp4'] },
  { name:'開椰子',       category:'人文', video:'開椰子',               date:'', place:'', by:'', story:'遠處就能看到圓滾滾的新鮮椰子堆滿貨車，用力壓下，清脆的聲音與清爽的現榨椰子水噴湧而出，下', photos:['media/開椰子-1.mp4'] },
  { name:'蝦子',         category:'人文', video:'',                 date:'', place:'', by:'', story:'', hidden:true },
  { name:'糖炒栗子',     category:'人文', video:'糖炒栗子',             date:'', place:'', by:'', story:'黑砂與栗子在鐵鏟的督促下不斷翻湧，老闆用盡全力翻起驚濤駭浪，糖炒栗子也不負眾望的發出誘人香氣。用粉紅色的剝殼器喀的一下打開，甜味與快樂也一起出現。', photos:['media/糖炒栗子-1.webp'] },

  /* ---------- 有影片、但不在聲音表上（先藏起來，要用就把 hidden 改成 false） ---------- */
  { name:'鴨鴨',         category:'自然', video:'鴨鴨',                 date:'', place:'', by:'', story:'在公園池畔常能看到成群的鴨子、水鳥嬉戲納涼，鴨鴨的叫聲迴盪在整座公園，提醒著大家他們也是這座城市中的住民之一，也許小時候在看鴨子們的時候，他們也把我們當成有趣的風景也說不定。', photos:['media/鴨鴨-1.webp','media/鴨鴨-2.mp4'] },
  { name:'去魚鱗二',     category:'人文', video:'',             date:'', place:'', by:'', story:'', hidden:true },
  { name:'漁船卸魚',     category:'交通', video:'漁船卸魚粉鳥林漁港',   date:'', place:'粉鳥林漁港', by:'', story:'這似乎是漁港中的日常。一處東部的海港又再進入了幾艘漁船，似乎滿載著從', vol:0.68 },
  { name:'船支',         category:'交通', video:'船支',                 date:'', place:'', by:'', story:'離開漁市的喧鬧，港邊的聲音便慢了下來。停靠在漁港的船隻隨波輕晃，海水拍打船身，纜繩拉緊又鬆開，發出低沉的聲響，海風掠過桅杆，吹得旗幟啪啪作響。和熱鬧的叫賣聲不同，這裡展現出漁港安靜沉穩的另一面。', vol:0.64 },
  { name:'北捷入站',     category:'交通', video:'北捷進站',         date:'', place:'台北捷運藍線', by:'', story:'' },
  { name:'歌友會',       category:'人文', video:'歌友會',               date:'', place:'', by:'', story:'常發摟時事的朋友一定知道，這是知名日本歌手與高雄市長都唱過的北極亭歌友會，但比起他們更重要的是每天會聚在此的哥哥姊姊們，卡拉ok點唱機就是他們的變身道具，他們不害羞不畏縮，展現歌唱表演舞台給所有路過的人。', photos:['media/歌友會-1.mp4'] },
  { name:'平交道',       category:'交通', video:'平交道',               date:'', place:'', by:'', story:'' },
  { name:'輕軌警示',     category:'交通', video:'輕軌警示',             date:'', place:'', by:'', story:'' },
  { name:'麵包夾',       category:'人文', video:'麵包夾',               date:'', place:'', by:'', story:'' },
  { name:'手搖飲',       category:'人文', video:'手搖飲',               date:'', place:'', by:'', story:'' },
  { name:'煮泡麵',       category:'人文', video:'煮泡麵',               date:'', place:'', by:'', story:'' },
];

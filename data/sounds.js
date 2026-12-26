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
  { name:'下雨聲',       category:'自然', video:'下雨鐵皮屋',       date:'', place:'宜蘭',       by:'', story:'' },
  { name:'海浪拍打聲',   category:'自然', video:'',   date:'', place:'粉鳥林漁港', by:'', story:'', hidden:true },
  { name:'海浪礁岩',     category:'自然', video:'海浪礁岩粉鳥林漁港',   date:'', place:'粉鳥林漁港', by:'', story:'' },
  { name:'旗津海浪',     category:'自然', video:'旗津海浪',                     date:'', place:'高雄旗津',   by:'', story:'', photos:['media/旗津海浪-1.webp'] },
  { name:'礫石海灘',     category:'自然', video:'礫石海灘粉鳥林漁港',   date:'', place:'粉鳥林漁港', by:'', story:'' },

  /* ---------- 交通 ---------- */
  { name:'公車刷卡',     category:'交通', video:'公車',             date:'', place:'', by:'', story:'' },
  { name:'北捷',         category:'交通', video:'北捷關門',             date:'', place:'台北捷運藍線', by:'', story:'' },
  { name:'中捷',         category:'交通', video:'',                 date:'', place:'台中捷運', by:'', story:'', hidden:true },
  { name:'高捷',         category:'交通', video:'高捷',                 date:'', place:'高雄捷運', by:'', story:'' },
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
  { name:'廟宇音樂',     category:'宗教民俗', video:'廟宇音樂',         date:'', place:'', by:'', story:'', photos:['videos/點香.mp4'], vol:0.58 },
  { name:'踏涼傘',       category:'宗教民俗', video:'涼傘',             date:'', place:'', by:'', story:'', photos:['media/涼傘-1.webp','media/涼傘-2.mp4'], vol:0.21 },
  { name:'許願鐘',       category:'宗教民俗', video:'許願鐘',           date:'', place:'', by:'', story:'', photos:['media/許願鐘-1.webp'] },
  { name:'普渡',         category:'宗教民俗', video:'普渡',                 date:'', place:'', by:'', story:'', photos:['media/普渡-1.webp','media/普渡-2.mp4'], vol:0.7 },

  /* ---------- 人文 ---------- */
  { name:'垃圾車',       category:'人文', video:'垃圾車',                     date:'', place:'', by:'', story:'' },
  { name:'切仙草',       category:'人文', video:'切仙草',               date:'', place:'', by:'', story:'' },
  { name:'切魚',         category:'人文', video:'切魚',                 date:'', place:'', by:'', story:'', photos:['media/切魚-1.webp'] },
  { name:'牛雜湯',       category:'人文', video:'牛雜湯',               date:'', place:'', by:'', story:'', photos:['media/牛雜湯-1.mp4'] },
  { name:'夜市射擊遊戲', category:'人文', video:'夜市射擊遊戲',                     date:'', place:'', by:'', story:'' },
  { name:'北極亭唱歌',   category:'人文', video:'',               date:'', place:'', by:'', story:'', hidden:true },
  { name:'去魚鱗',       category:'人文', video:'去魚鱗',               date:'', place:'', by:'', story:'' },
  { name:'市場',         category:'人文', video:'市場',                 date:'', place:'', by:'', story:'', photos:['media/市場-1.webp'] },
  { name:'打彈珠',       category:'人文', video:'打彈珠',               date:'', place:'', by:'', story:'', hidden:true },
  { name:'高雄同志遊行',         category:'人文', video:'高雄同志遊行',                     date:'', place:'', by:'', story:'2015年5月20日，當時尚未通過同婚的台灣，高雄率先開放同性伴侶註記，在平權的路上邁開一大步；2026的今天，熱鬧的高雄有你我勇敢的身影，就像映照在天空的一道彩虹，是整座城市最美的風景。', photos:['media/高雄同志遊行-1.webp','media/高雄同志遊行-2.webp'], vol:0.27 },
  { name:'刨冰',         category:'人文', video:'刨冰',                 date:'', place:'', by:'', story:'', photos:['media/刨冰-1.webp'] },
  { name:'夜市釣魚遊戲', category:'人文', video:'夜市釣魚',             date:'', place:'', by:'', story:'' },
  { name:'夜市彈珠（電子）', category:'人文', video:'夜市彈珠',                 date:'', place:'', by:'', story:'', photos:['videos/打彈珠.mp4'] },
  { name:'果汁機',       category:'人文', video:'果汁機',               date:'', place:'', by:'', story:'' },
  { name:'剉冰機',       category:'人文', video:'刨冰機',               date:'', place:'', by:'', story:'', vol:0.45 },
  { name:'洗魚',         category:'人文', video:'洗魚',                 date:'', place:'', by:'', story:'' },
  { name:'炸豬油',       category:'人文', video:'炸豬油',               date:'', place:'', by:'', story:'', hidden:true },
  { name:'美麗島公共鋼琴', category:'人文', video:'美麗島公共鋼琴',                   date:'', place:'高雄美麗島站', by:'', story:'' },
  { name:'套圈圈',       category:'人文', video:'套圈圈',               date:'', place:'', by:'', story:'', photos:['media/套圈圈-1.webp'] },
  { name:'開票',         category:'人文', video:'開票',                     date:'', place:'', by:'', story:'', photos:['media/開票-1.webp','media/開票-2.mp4'] },
  { name:'開椰子',       category:'人文', video:'開椰子',               date:'', place:'', by:'', story:'', photos:['media/開椰子-1.mp4'] },
  { name:'蝦子',         category:'人文', video:'',                 date:'', place:'', by:'', story:'', hidden:true },
  { name:'糖炒栗子',     category:'人文', video:'糖炒栗子',             date:'', place:'', by:'', story:'', photos:['media/糖炒栗子-1.webp'] },

  /* ---------- 有影片、但不在聲音表上（先藏起來，要用就把 hidden 改成 false） ---------- */
  { name:'鴨鴨',         category:'自然', video:'鴨鴨',                 date:'', place:'', by:'', story:'', photos:['media/鴨鴨-1.webp','media/鴨鴨-2.mp4'] },
  { name:'去魚鱗二',     category:'人文', video:'',             date:'', place:'', by:'', story:'', hidden:true },
  { name:'漁船卸魚',     category:'交通', video:'漁船卸魚粉鳥林漁港',   date:'', place:'粉鳥林漁港', by:'', story:'', vol:0.68 },
  { name:'船支',         category:'交通', video:'船支',                 date:'', place:'', by:'', story:'', vol:0.64 },
  { name:'北捷入站',     category:'交通', video:'北捷進站',         date:'', place:'台北捷運藍線', by:'', story:'' },
  { name:'歌友會',       category:'人文', video:'歌友會',               date:'', place:'', by:'', story:'', photos:['media/歌友會-1.mp4'] },
  { name:'平交道',       category:'交通', video:'平交道',               date:'', place:'', by:'', story:'' },
  { name:'輕軌警示',     category:'交通', video:'輕軌警示',             date:'', place:'', by:'', story:'' },
  { name:'麵包夾',       category:'人文', video:'麵包夾',               date:'', place:'', by:'', story:'' },
  { name:'煮泡麵',       category:'人文', video:'煮泡麵',               date:'', place:'', by:'', story:'' },
];

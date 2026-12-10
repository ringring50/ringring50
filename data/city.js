/* =========================================================
   聆鈴五0｜造音城市的「樣子」設定
   ---------------------------------------------------------
   這個檔案只管「城市長什麼樣子」，不管聲音內容（聲音在 data/sounds.js）。
   之後房子畫好、換新風格，只要改這裡和 art/ 資料夾，不用動程式。
   詳細換圖步驟見 README.md「換新的房子素材」。
   ========================================================= */
window.CITY = {
  name: '造音城市',

  /* 城市背景：一張可以左右重複的長圖 + 底色 */
  background: {
    image: 'art/street.jpg',   // 換成新的背景圖就改這裡
    color: '#43649A',          // 圖還沒載入時的底色
    height: 2.8                // 背景圖高度 = 一層樓高的幾倍
  },

  /* 每一棟之間的巷子要放什麼：'pole' = 電線桿，'none' = 空白 */
  separator: 'pole',

  /* 類別 → 區域。聲音的 category 會用這張表找到它住哪一區 */
  categoryZone: {
    '自然': 'nature',
    '交通': 'traffic',
    '宗教民俗': 'folk',
    '人文': 'people'
  },

  /* 區域：由左到右的順序就是城市裡的順序
     building   用哪一種建築（下面 buildings 裡的名字）
     perBuilding 一棟最多住幾個聲音，超過就再蓋一棟
     tint       舊素材用的色調（hue 色相 / sat 飽和 / bright 亮度）；新素材已經畫好顏色就刪掉 */
  zones: [
    { id:'nature',  label:'自然',     building:'apartment', perBuilding:10, tint:{ hue:78,  sat:1.1,  bright:1.12 } },
    { id:'traffic', label:'交通',     building:'apartment', perBuilding:10, tint:{ hue:190, sat:1.05, bright:1.15 } },
    { id:'folk',    label:'宗教民俗', building:'apartment', perBuilding:10, tint:{ hue:0,   sat:1.35, bright:1.08 } },
    { id:'people',  label:'人文',     building:'apartment', perBuilding:10, tint:{ hue:16,  sat:1.45, bright:1.12 } }
  ],

  /* 建築種類 ------------------------------------------------
     kind:'tiles'  舊做法：一格一格的樓層圖疊起來（現在用的）
       floors.ground  一樓（每一欄最下面）
       floors.upper   二樓以上，會隨機挑一張
       maxFloors      一欄最多幾層
       ratio          一格的寬 ÷ 高

     kind:'image'  新做法：一整棟畫成一張去背 PNG，上面標出「門／窗」的位置
       image   圖檔路徑
       height  這棟在畫面上多高（一層樓高的幾倍）
       slots   每個聲音放在哪裡：x、y、w、h 都是 0～1 的比例（左上角為 0,0）
               例如 {x:.1, y:.6, w:.2, h:.25} = 從左邊 10%、上面 60% 開始，寬 20%、高 25%
               聲音比 slots 多的時候，會自動再蓋一棟一樣的
  ---------------------------------------------------------- */
  buildings: {
    apartment: {
      kind: 'tiles',
      floors: { ground: 'art/base.jpg', upper: ['art/top.jpg', 'art/mid.jpg'] },
      maxFloors: 5,
      ratio: 1.439
    }

    // ↓ 新素材範例：畫好後，刪掉下面兩行標著「刪掉這行」的，再把 zones 裡的 building 改成 'temple'
    /* 刪掉這行
    , temple: {
      kind: 'image',
      image: 'art/buildings/temple.png',
      height: 4,
      slots: [
        { x:.12, y:.62, w:.22, h:.30 },
        { x:.40, y:.62, w:.22, h:.30 },
        { x:.68, y:.62, w:.22, h:.30 },
        { x:.25, y:.25, w:.20, h:.22 },
        { x:.55, y:.25, w:.20, h:.22 }
      ]
    }
    刪掉這行 */
  }
};

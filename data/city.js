/* =========================================================
   聆鈴五0｜造音城市的「樣子」設定
   ---------------------------------------------------------
   這個檔案只管「城市長什麼樣子」，不管聲音內容（聲音在 data/sounds.js）。
   換房子、調順序、加新的房子，都只改這裡和 art/buildings/ 資料夾。
   ========================================================= */
window.CITY = {
  name: '造音城市',

  /* 城市背景：一張可以左右重複的長圖 + 底色 */
  background: {
    image: '',                 // 不要背景圖就留空 ''；要的話填 'art/street.jpg'
    color: '',                 // 底色；留空 = 用藍天（藍天的顏色在 css/style.css 搜尋 .sky）
    height: 2.8                // 背景圖高度 = 一層樓高的幾倍
  },

  /* 區和區之間的巷子要放什麼：'pole' = 電線桿，'none' = 空白 */

  /* 每一棟房子在畫面上的寬度（一層樓高的幾倍）。所有房子一樣寬；改大房子就變大 */
  buildingWidth:1.85,

  /* 下面要不要顯示「自然／交通…」分類牌：true / false */
  zoneSigns: false,

  separator: 'none',

  /* 類別 → 區域 */
  categoryZone: {
    '自然': 'nature',
    '交通': 'traffic',
    '宗教民俗': 'folk',
    '人文': 'people'
  },

  /* 區域：由左到右的順序就是城市裡的順序
     buildings：這一區用哪些房子、由左到右的順序（名字對應下面 buildings 裡的）
                聲音會從第一棟的一樓開始往上住，住滿再換下一棟；房子不夠會從頭再用一次 */
  zones: [
    { id:'nature',  label:'自然',     buildings:['b1391-0','b1391-1','b1416-0'] },
    { id:'traffic', label:'交通',     buildings:['b1416-1','b-stall','b-krt','b-bus'] },
    { id:'folk',    label:'宗教民俗', buildings:['b-temple','b1414-1','b1425-1'] },
    { id:'people',  label:'人文',     buildings:['b-truck','b-mrt','b1414-0','b1422-2','b-mk1','b-mk2','b-mk3','b1425-0','b1423-2','b1420-1','b1419-0'] }
  ],
  /* 還沒用到的房子：b1419-0（想用就加進上面任何一區的 buildings）
     一棟只住一個聲音的：b1415-0、b1391-1、b1415-1（slots 只有一個） */

  /* 房子 ------------------------------------------------
     每一棟是一張去背圖（art/buildings/）。
     height：在畫面上多高（一層樓高的幾倍），越大房子越大
     slots ：每一戶（一個聲音）在圖上的位置，x、y、w、h 都是 0～1 的比例（左上角是 0,0）
             第一個是一樓，往下是二樓、三樓……
  ---------------------------------------------------- */
  /* 裝飾房子（沒有門鈴）：售屋那棟放在「宗教民俗」區後面，大約在整條街中間 */
  extraBuildings: [ { id:'b-sale', after:'folk' } ],
  buildings: {
    'b-sale': { kind:'image', image:'art/buildings/b-sale.webp', slots:[] },
    /* 土地公廟（福德正神）＋金爐塔：比較寬，span 1.9 = 一般房子的 1.9 倍寬 */
    'b-temple': { kind:'image', image:'art/buildings/b-temple.webp', span:1.9,
      slots:[{x: 0.30, y: 0.47, w: 0.69, h: 0.52},{x: 0.02, y: 0.04, w: 0.27, h: 0.95}] },
    /* 小吃攤的兩層樓房子 */
    /* 垃圾車：只住「垃圾車」這個聲音（sound 指定聲音名稱）；span 是寬度倍數 */
    /* 捷運站入口：只住「北捷」（放在人文區垃圾車右邊）；公車站：只住「公車刷卡」 */
    'b-mrt': { kind:'image', image:'art/buildings/b-mrt.webp', span:1.05, sound:'北捷',
      slots:[{x:.0,y:.0,w:1,h:1}] },
    'b-bus': { kind:'image', image:'art/buildings/b-bus.webp', span:1, sound:'公車刷卡',
      slots:[{x:.0,y:.0,w:1,h:1}] },
    /* 市場攤位（陽傘）：三攤稍微疊在一起；各只住一個聲音 */
    'b-mk1': { kind:'image', image:'art/buildings/b-mk1.webp', span:.86, sound:'市場', slots:[{x:.0,y:.0,w:1,h:1}] },
    'b-mk2': { kind:'image', image:'art/buildings/b-mk2.webp', span:.78, sound:'糖炒栗子', slots:[{x:.0,y:.0,w:1,h:1}] },
    'b-mk3': { kind:'image', image:'art/buildings/b-mk3.webp', span:.81, sound:'開椰子', slots:[{x:.0,y:.0,w:1,h:1}] },
    /* 高捷站出入口立牌：只住「高捷」 */
    'b-krt': { kind:'image', image:'art/buildings/b-krt.webp', span:.22, sound:'高捷', slots:[{x:.0,y:.0,w:1,h:1}] },
    'b-truck': { kind:'image', image:'art/buildings/b-truck.webp', span:1.5, sound:'垃圾車',
      slots:[{x:.0,y:.0,w:1,h:1}] },
    'b-stall': { kind:'image', image:'art/buildings/b-stall.webp',
      slots:[{x: 0.03, y: 0.55, w: 0.94, h: 0.44},{x: 0.11, y: 0.10, w: 0.82, h: 0.43}] },
    'b1391-0': { kind:'image', image:'art/buildings/b1391-0.webp', height:3.37,
      slots:[{x: 0.06, y: 0.51, w: 0.88, h: 0.48}, {x: 0.06, y: 0.01, w: 0.88, h: 0.48}] },
    'b1391-1': { kind:'image', image:'art/buildings/b1391-1.webp', height:2.33,
      slots:[{x: 0.06, y: 0.08, w: 0.88, h: 0.88}] },
    'b1414-0': { kind:'image', image:'art/buildings/b1414-0.webp', height:3.35,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.38, w: 0.88, h: 0.35}, {x: 0.06, y: 0.01, w: 0.88, h: 0.35}] },
    'b1414-1': { kind:'image', image:'art/buildings/b1414-1.webp', height:2.27,
      slots:[{x: 0.06, y: 0.51, w: 0.88, h: 0.48}, {x: 0.06, y: 0.01, w: 0.88, h: 0.48}] },
    'b1415-0': { kind:'image', image:'art/buildings/b1415-0.webp', height:2.56,
      slots:[{x: 0.06, y: 0.08, w: 0.88, h: 0.88}] },
    'b1415-1': { kind:'image', image:'art/buildings/b1415-1.webp', height:2.09,
      slots:[{x: 0.06, y: 0.08, w: 0.88, h: 0.88}] },
    'b1416-0': { kind:'image', image:'art/buildings/b1416-0.webp', height:2.56,
      slots:[{x: 0.06, y: 0.51, w: 0.88, h: 0.48}, {x: 0.06, y: 0.01, w: 0.88, h: 0.48}] },
    'b1416-1': { kind:'image', image:'art/buildings/b1416-1.webp', height:3.4,
      slots:[{x: 0.06, y: 0.677, w: 0.88, h: 0.313}, {x: 0.06, y: 0.343, w: 0.88, h: 0.313}, {x: 0.06, y: 0.01, w: 0.88, h: 0.313}] },
    'b1419-0': { kind:'image', image:'art/buildings/b1419-0.webp', height:3.35,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.38, w: 0.88, h: 0.35}, {x: 0.06, y: 0.01, w: 0.88, h: 0.35}] },
    'b1419-1': { kind:'image', image:'art/buildings/b1419-1.webp', height:3.35,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.38, w: 0.88, h: 0.35}, {x: 0.06, y: 0.01, w: 0.88, h: 0.35}] },
    'b1420-0': { kind:'image', image:'art/buildings/b1420-0.webp', height:3.35,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.38, w: 0.88, h: 0.35}, {x: 0.06, y: 0.01, w: 0.88, h: 0.35}] },
    'b1420-1': { kind:'image', image:'art/buildings/b1420-1.webp', height:3.35,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.38, w: 0.88, h: 0.35}, {x: 0.06, y: 0.01, w: 0.88, h: 0.35}] },
    'b1422-0': { kind:'image', image:'art/buildings/b1422-0.webp', height:3.3,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.503, w: 0.88, h: 0.227}, {x: 0.06, y: 0.257, w: 0.88, h: 0.227}, {x: 0.06, y: 0.01, w: 0.88, h: 0.227}] },
    'b1422-1': { kind:'image', image:'art/buildings/b1422-1.webp', height:3.3,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.503, w: 0.88, h: 0.227}, {x: 0.06, y: 0.257, w: 0.88, h: 0.227}, {x: 0.06, y: 0.01, w: 0.88, h: 0.227}] },
    'b1422-2': { kind:'image', image:'art/buildings/b1422-2.webp', height:2.7,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.38, w: 0.88, h: 0.35}, {x: 0.06, y: 0.01, w: 0.88, h: 0.35}] },
    'b1423-0': { kind:'image', image:'art/buildings/b1423-0.webp', height:3.3,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.503, w: 0.88, h: 0.227}, {x: 0.06, y: 0.257, w: 0.88, h: 0.227}, {x: 0.06, y: 0.01, w: 0.88, h: 0.227}] },
    'b1423-1': { kind:'image', image:'art/buildings/b1423-1.webp', height:3.3,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.503, w: 0.88, h: 0.227}, {x: 0.06, y: 0.257, w: 0.88, h: 0.227}, {x: 0.06, y: 0.01, w: 0.88, h: 0.227}] },
    'b1423-2': { kind:'image', image:'art/buildings/b1423-2.webp', height:2.7,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.38, w: 0.88, h: 0.35}, {x: 0.06, y: 0.01, w: 0.88, h: 0.35}] },
    'b1425-0': { kind:'image', image:'art/buildings/b1425-0.webp', height:3.35,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.38, w: 0.88, h: 0.35}, {x: 0.06, y: 0.01, w: 0.88, h: 0.35}] },
    'b1425-1': { kind:'image', image:'art/buildings/b1425-1.webp', height:3.35,
      slots:[{x: 0.06, y: 0.75, w: 0.88, h: 0.24}, {x: 0.06, y: 0.503, w: 0.88, h: 0.227}, {x: 0.06, y: 0.257, w: 0.88, h: 0.227}, {x: 0.06, y: 0.01, w: 0.88, h: 0.227}] },

    /* 舊的一格一格樓層圖（目前沒有在用，留著備用） */
    apartment: {
      kind: 'tiles',
      floors: { ground: 'art/base.jpg', upper: ['art/top.jpg', 'art/mid.jpg'] },
      maxFloors: 5,
      ratio: 1.439
    }
  }
};

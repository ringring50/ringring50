/* =========================================================
   聆鈴五0｜互動程式
   資料：data/sounds.js（聲音）＋ data/city.js（城市長相）
   一般改內容、換素材都不用動這個檔案。
   ========================================================= */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const pad2=n=>String(n).padStart(2,'0');
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const CITY=window.CITY||{zones:[],buildings:{},categoryZone:{}};
const IN_PREVIEW=/claude/.test(location.hostname);
const ONLINE=location.protocol!=='file:'&&!IN_PREVIEW;
const ARTIFACT_URL='https://claude.ai/artifact/YCkGQdsuCUfK4RZzQA2NHg';
const PARAMS=new URLSearchParams(location.search);
const LISTEN_DELAY=Math.max(0,parseFloat(PARAMS.get('delay')||'2'))||0;

/* ---------- 共用小圖 ---------- */
const EMBLEM='<svg class="emblem" viewBox="0 0 52 40" aria-hidden="true"><ellipse cx="26" cy="20" rx="25" ry="19" fill="#43649A"/><g fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"><path d="M9 9 Q31 12 43 31 Q21 28 9 9Z"/><path d="M43 9 Q21 12 9 31 Q31 28 43 9Z"/></g></svg>';
const WAVE='<svg class="wave" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q5 2 10 6 T20 6 T30 6 T40 6 T50 6 T60 6 T70 6 T80 6 T90 6 T100 6 T110 6 T120 6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
/* 分隔線：用 art/divider.png（你們畫的那條） */
function fillDividers(root){(root||document).querySelectorAll('.divider').forEach(d=>{if(!d.childElementCount)d.innerHTML='<img class="divider-img" src="art/divider.png" alt="RING-RING 50 台灣日常聲音收藏">'})}
fillDividers();
const POLE='<svg class="pole" viewBox="0 0 220 340" aria-hidden="true"><g fill="none" stroke="#1F2B40" stroke-width="2.2" stroke-linecap="round"><path d="M74 44 Q-10 80 -110 70"/><path d="M146 44 Q230 80 330 70"/><path d="M84 74 Q0 116 -110 104"/><path d="M136 74 Q220 116 330 104"/></g><rect x="103" y="18" width="14" height="322" fill="#A3A6A8"/><rect x="103" y="18" width="5" height="322" fill="#C3C5C6"/><rect x="66" y="38" width="88" height="7" rx="2" fill="#4A4F5C"/><rect x="78" y="68" width="64" height="6" rx="2" fill="#4A4F5C"/><g fill="#E9E9E9" stroke="#8C8C8C"><circle cx="74" cy="36" r="4"/><circle cx="146" cy="36" r="4"/><circle cx="84" cy="66" r="3.5"/><circle cx="136" cy="66" r="3.5"/></g><rect x="118" y="104" width="30" height="48" rx="7" fill="#7F8B8F"/><rect x="118" y="104" width="30" height="8" rx="3" fill="#97A2A6"/><rect x="100" y="250" width="20" height="26" fill="#EFEFEF"/><rect x="100" y="282" width="20" height="10" fill="#BA5A3F"/></svg>';

/* ---------- 聲音 → 住戶 ---------- */
const zoneOfCat=c=>CITY.categoryZone[c]||(CITY.zones[0]&&CITY.zones[0].id);
const videoUrl=stem=>{if(!stem)return null;const m=window.VIDEO_PATHS;if(m&&m[stem])return m[stem];if(/^https?:\/\//.test(stem))return stem;return 'videos/'+encodeURIComponent(stem)+'.mp4'};
/* 整個網站的總音量（0～1）：所有影片和街道背景音都會乘上這個數字 */
const MASTER=.5;
/* 影片另外再乘上這個（只影響影片，不影響街道背景音） */
const VIDEO=.7;
/* 觀眾用左邊音量桿調的大小：每次打開都從中間開始（中間＝1，最上面＝2 倍，最下面＝靜音） */
let USER=1;
const vidVol=base=>Math.min(1,base*MASTER*VIDEO*USER);
let houses=[];
(function makeHouses(){
  const list=(window.SOUNDS||[]).filter(s=>s&&s.name&&!s.hidden);
  /* 依城市區域順序排號：從左到右 1、2、3… */
  const order=CITY.zones.map(z=>z.id);
  const byZone=id=>list.filter(s=>zoneOfCat(s.category)===id);
  let no=0;
  order.forEach(z=>byZone(z).forEach(s=>houses.push(Object.assign({},s,{id:++no,no,zone:z,url:videoUrl(s.video)}))));
  list.filter(s=>!order.includes(zoneOfCat(s.category))).forEach(s=>houses.push(Object.assign({},s,{id:++no,no,zone:null,url:videoUrl(s.video)})));
})();
const hasMedia=h=>!!h.url;
const houseBy=name=>houses.find(h=>h.name===name);
const noLabel=h=>`${CITY.name||'造音城市'} no.${pad2(h.no)}`;

/* ---------- 回答：存在這台電腦裡，所有觀眾共用一個公佈欄 ----------
   每位觀眾是一個「場次」（sid），按「完成，換下一位」或太久沒人操作就換新的場次。 */
const POOL_KEY='lingling50-pool';
let pool={};try{pool=JSON.parse(localStorage.getItem(POOL_KEY)||'{}')||{}}catch(e){pool={}}
(function migrate(){try{const old=JSON.parse(localStorage.getItem('lingling50-answers')||'null');if(old&&typeof old==='object'){Object.entries(old).forEach(([n,a])=>{if(a&&a.t){(pool[n]=pool[n]||[]).push({t:String(a.t),at:+a.at||0,s:'old'})}});localStorage.removeItem('lingling50-answers');savePool()}}catch(e){}})();
function savePool(){try{localStorage.setItem(POOL_KEY,JSON.stringify(pool))}catch(e){}}
let SID=Date.now().toString(36);
const heardNow={};          /* 這位觀眾聽過的戶（含「聽不出來」） */
const mine=name=>heardNow[name];
function answersFor(name){return (pool[name]||[]).filter(a=>a&&a.t).map(a=>({t:a.t,at:a.at,me:a.s===SID})).sort((a,b)=>b.at-a.at)}
function recordAnswer(name,text){heardNow[name]={t:text};if(text){(pool[name]=pool[name]||[]).push({t:text,at:Date.now(),s:SID});savePool()}}

/* ---------- 造音城市 ---------- */
const lane=$('lane'),laneWrap=$('laneWrap');
$('cityName').textContent=CITY.name||'造音城市';$('plateRoad').textContent=CITY.name||'造音城市';
(function background(){const b=CITY.background||{};if(b.color)laneWrap.style.backgroundColor=b.color;
  if(b.image){laneWrap.style.backgroundImage=`url("${b.image}")`;laneWrap.style.backgroundSize=`auto calc(var(--uh) * ${b.height||2.8})`}})();
const tintOf=(z,c,bi)=>{const t=z&&z.tint;if(!t)return 'none';const dh=[0,9,-8,4][c%4],db=[0,.06,-.05,.03][(c*3+bi)%4];return `hue-rotate(${(t.hue||0)+dh}deg) saturate(${t.sat||1}) brightness(${((t.bright||1)+db).toFixed(2)})`};
function badge(h){
  const done=!!mine(h.name);
  const s=document.createElement('span');s.className='ubadge'+(done?' done':hasMedia(h)?'':' soon');s.textContent=done?'✓':hasMedia(h)?'▶':'…';return s;
}
function label(h){const done=!!mine(h.name);return `${h.no}號${done?' '+h.name:''}${hasMedia(h)?'':'，還在錄音中'}${done?'，你已經聽過':''}`}
function tileUnit(h,src,tint){
  const b=document.createElement('button');b.type='button';b.className='unit'+(hasMedia(h)?' lit':'');b.dataset.id=h.id;b.setAttribute('aria-label',label(h));
  const img=document.createElement('img');img.src=src;img.alt='';img.loading='lazy';img.draggable=false;
  const pl=document.createElement('span');pl.className='uplate';pl.textContent=h.no;
  b.append(img,pl,badge(h));b.style.setProperty('--tint',tint);
  b.addEventListener('click',()=>openHouse(h,b));return b;
}
function tilesBuilding(def,list,zone,bi){
  const max=def.maxFloors||5,cols=Math.ceil(list.length/max),units=document.createElement('div');units.className='units';
  const fl=def.floors||{},up=[].concat(fl.upper||fl.ground||[]);
  for(let c=0;c<cols;c++){
    const col=document.createElement('div');col.className='col';const tint=tintOf(zone,c,bi);
    list.filter((_,s)=>s%cols===c).forEach((h,f)=>{
      const src=f===0?(fl.ground||up[0]):up[Math.floor(mulberry32(h.id*977+f*131+bi*7)()*up.length)];
      h.img=src;h.tint=tint;col.appendChild(tileUnit(h,src,tint));
    });
    units.appendChild(col);
  }
  return units;
}
function imageBuilding(def,list){
  const box=document.createElement('div');box.className='bimg';
  /* 所有房子一樣寬（data/city.js 的 buildingWidth）；沒設定就用每棟的 height */
  if(CITY.buildingWidth){box.classList.add('fixw');box.style.width=`calc(var(--uh) * ${CITY.buildingWidth*(def.span||1)})`}else box.style.height=`calc(var(--uh) * ${def.height||4})`;
  const img=document.createElement('img');img.src=def.image;img.alt='';img.draggable=false;box.appendChild(img);
  list.forEach((h,i)=>{const s=def.slots[i];if(!s)return;
    const b=document.createElement('button');b.type='button';b.className='slot';b.setAttribute('aria-label',label(h));
    Object.assign(b.style,{left:s.x*100+'%',top:s.y*100+'%',width:s.w*100+'%',height:s.h*100+'%'});
    /* 滑鼠移上去時，橘色只蓋在房子本身（用房子的圖當遮罩） */
    b.style.setProperty('--mask',`url("${new URL(def.image,location.href).href}")`);b.style.setProperty('--mw',(100/s.w)+'%');b.style.setProperty('--mh',(100/s.h)+'%');
    b.style.setProperty('--mx',(s.w<1?s.x/(1-s.w)*100:0)+'%');b.style.setProperty('--my',(s.h<1?s.y/(1-s.h)*100:0)+'%');
    b.append(badge(h));
    h.img=def.image;h.slotIdx=i;h.tint='none';b.addEventListener('click',()=>openHouse(h,b));box.appendChild(b)});
  return box;
}
/* 電線桿：三根，站在人行道上（房子前面），大約在整條街的 1/6、3/6、5/6，再對齊到最近的「兩棟房子之間」。
   圖在 art/pole1～3.webp；POLE_H 是高度（幾個樓層單位）；shaft 是桿子在圖裡的左右位置（0～1） */
/* 街上的小東西：請勿停車的架子、三角錐，各 count 個，每次打開網頁隨機擺在不同房子前面（h 是高度） */
/* 街上的小東西：src 圖、count 幾個、h 高度、edge 放在房子牆壁的左右邊緣，數字是離牆邊多遠（0～0.5，越小越貼牆） */
const PROPS=[{src:'art/prop-barrier.webp',count:2,h:.55},{src:'art/prop-cone.webp',count:2,h:.38},{src:'art/prop-hose.webp',count:2,h:.5,edge:.035},{src:'art/prop-plant.webp',count:2,h:.62,edge:.09},{src:'art/prop-plant2.webp',count:2,h:.81,edge:.1},{src:'art/prop-plant3.webp',count:2,h:.54,edge:.08},{src:'art/prop-plant4.webp',count:2,h:.38,edge:.07},{src:'art/prop-plant5.webp',count:2,h:.46,edge:.08},{src:'art/prop-mirror.webp',count:1,h:1.5,edge:.04},{src:'art/scooter1.webp',count:1,h:.72}];
const POLES=[{src:'art/pole1.webp',h:749,shaft:.49},{src:'art/pole2.webp',h:752,shaft:.2},{src:'art/pole3.webp',h:760,shaft:.55}],POLE_H=2.6;
function addPoles(){
  const box=document.createElement('div');box.className='poles';box.setAttribute('aria-hidden','true');
  POLES.forEach(p=>{const im=document.createElement('img');im.src=p.src;im.alt='';im.draggable=false;
    im.style.height=`calc(var(--uh) * ${POLE_H*p.h/760})`;im.style.translate=`${-p.shaft*100}% 0`;box.appendChild(im)});
  PROPS.forEach(p=>{for(let n=0;n<p.count;n++){const im=document.createElement('img');im.className='prop';im.src=p.src;im.alt='';im.draggable=false;
    im.style.height=`calc(var(--uh) * ${p.h})`;if(p.edge)im.dataset.edge=p.edge;
    /* 花盆的草隨風輕輕搖（底部不動、上面擺） */if(/prop-plant/.test(p.src)){im.classList.add('sway');im.style.animationDuration=(3.2+Math.random()*1.8).toFixed(2)+'s';im.style.animationDelay=(-Math.random()*4).toFixed(2)+'s'}box.appendChild(im)}});
  lane.appendChild(box);requestAnimationFrame(placePoles);
}
function placePoles(){
  const box=lane.querySelector('.poles');if(!box)return;
  const off=el=>{let x=0;while(el&&el!==lane){x+=el.offsetLeft;el=el.offsetParent}return x};
  /* 街上的小東西：放在某一棟房子前面（building 是 data/city.js 裡的房子名字，x 是在那棟房子的哪裡 0～1，h 是高度） */
  const bims=[...lane.querySelectorAll('.bimg')];
  /* 第一次排的時候隨機挑房子（每棟最多一個），之後視窗改大小只重新算位置、不重新抽 */
  const props=[...box.querySelectorAll('.prop')];
  if(props.some(im=>im.dataset.i==null)){
    const idx=bims.map((_,i)=>i).filter(i=>!/truck|b-mrt|b-bus|b-mk|b-krt/.test(bims[i].querySelector('img').src)).sort(()=>Math.random()-.5); /* 拒馬、三角錐不要擺在垃圾車前面 */
    props.forEach((im,k)=>{im.dataset.i=idx[k%idx.length];im.dataset.x=(im.dataset.edge?(e=>Math.random()<.5?e:1-e)(+im.dataset.edge+Math.random()*.015):.25+Math.random()*.5).toFixed(3);if(!/barrier|mirror/.test(im.src)&&Math.random()<.5)im.style.scale='-1 1'});
  }
  props.forEach(im=>{const b=bims[+im.dataset.i];if(b)im.style.left=(off(b)+b.offsetWidth*(+im.dataset.x))+'px';else im.style.display='none'});
  /* 垃圾車不能被小物件擋住：擋到的話換到那棟房子的另一邊，還是擋到就不放 */
  {const tb=bims.find(b=>/truck/.test(b.querySelector('img').src));if(tb){const ti=tb.querySelector('img'),t0=off(ti)-8,t1=t0+ti.offsetWidth+16;
    const hit=(im,x)=>{const w=im.offsetWidth||60;return x+w/2>t0&&x-w/2<t1};
    props.forEach(im=>{const b=bims[+im.dataset.i];if(!b)return;im.style.display='';let x=off(b)+b.offsetWidth*(+im.dataset.x);
      if(hit(im,x)){im.dataset.x=(1-im.dataset.x).toFixed(3);x=off(b)+b.offsetWidth*(+im.dataset.x);im.style.left=x+'px'}
      if(hit(im,x))im.style.display='none'})}}
  /* 小物件不要擋到房子上的播放圖標（▶）：擋到就換個位置，都擋到就不放 */
  {const badges=[...lane.querySelectorAll('.slot .ubadge')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);
   const hits=im=>{const r=im.getBoundingClientRect();if(!r.width)return false;return badges.some(b=>r.left<b.right+4&&r.right>b.left-4&&r.top<b.bottom+2&&r.bottom>b.top-2)};
   const tries=[.12,.88,.3,.7,.5,.2,.8];
   props.forEach(im=>{const b=bims[+im.dataset.i];if(!b||im.style.display==='none'||!hits(im))return;
     for(const x of tries){im.style.left=(off(b)+b.offsetWidth*x)+'px';if(!hits(im)){im.dataset.x=x;return}}
     im.style.display='none'})}
  const bs=[...lane.querySelectorAll('.bimg')].map(b=>{const l=off(b);return[l,l+b.offsetWidth,/b-mk|b-krt/.test(b.querySelector('img').src)]}).sort((a,b)=>a[0]-b[0]);
  /* 電線桿不要插在市場攤位中間 */
  const gaps=[];for(let i=0;i<bs.length-1;i++)if(!bs[i][2]&&!bs[i+1][2])gaps.push((bs[i][1]+bs[i+1][0])/2);
  const W=lane.scrollWidth,used=new Set();
  [...box.children].filter(e=>!e.classList.contains('prop')).forEach((im,i)=>{const t=W*(i*2+1)/6;let best=null;
    gaps.forEach((g,k)=>{if(used.has(k))return;if(best==null||Math.abs(g-t)<Math.abs(gaps[best]-t))best=k});
    if(best!=null){used.add(best);im.style.left=gaps[best]+'px'}else im.style.left=t+'px'});
}
addEventListener('resize',()=>requestAnimationFrame(placePoles));addEventListener('load',()=>setTimeout(placePoles,100));
function buildStreet(){
  lane.innerHTML='';let bi=0;addPoles();
  const zones=CITY.zones.slice();if(houses.some(h=>!h.zone))zones.push({id:null,label:'其他',building:(CITY.zones[0]||{}).building});
  zones.forEach(z=>{
    const zoneAll=houses.filter(h=>h.zone===z.id);if(!zoneAll.length)return;
    /* 指定給某一棟的聲音（data/city.js 裡 sound:'垃圾車' 這種），不參加一般的排隊 */
    const pinned=new Set(Object.values(CITY.buildings).map(d=>d&&d.sound).filter(Boolean));
    const all=zoneAll.filter(h=>!pinned.has(h.name));
    /* 新做法：一區用好幾棟不同的房子（data/city.js 的 buildings 清單），聲音從第一棟一樓開始往上住 */
    if(Array.isArray(z.buildings)&&z.buildings.length){
      if(bi>0){const a=document.createElement('div');a.className='alley';a.setAttribute('aria-hidden','true');if(CITY.separator!=='none')a.innerHTML=POLE;lane.appendChild(a)}
      const g=document.createElement('section');g.className='zone';g.setAttribute('aria-label',`${z.label}，${zoneAll.length} 戶`);g.dataset.zone=z.id;
      let k=0,i=0,guard=0;
      /* 只蓋有聲音住的房子：聲音住滿了就不再蓋（想讓清單上每一棟都出現，把 k<all.length 改成 (k<all.length||i<z.buildings.length)） */
      while(k<all.length&&guard++<500){
        const def=CITY.buildings[z.buildings[i%z.buildings.length]];i++;
        if(!def||def.kind!=='image'||!(def.slots||[]).length)continue;
        if(def.sound){const pin=houses.filter(h=>h.name===def.sound);if(pin.length)g.appendChild(imageBuilding(def,pin));continue}
        const list=all.slice(k,k+def.slots.length);k+=def.slots.length;
        g.appendChild(imageBuilding(def,list));
      }
      /* 清單後面還有指定聲音的房子（例如公車站），一樣蓋出來 */
      for(;i<z.buildings.length;i++){const def=CITY.buildings[z.buildings[i]];if(def&&def.kind==='image'&&def.sound){const pin=houses.filter(h=>h.name===def.sound);if(pin.length)g.appendChild(imageBuilding(def,pin))}}
      if(CITY.zoneSigns!==false){const sign=document.createElement('span');sign.className='zone-sign';sign.textContent=z.label;g.appendChild(sign)}
      lane.appendChild(g);bi++;return;
    }
    const def=CITY.buildings[z.building]||Object.values(CITY.buildings)[0];if(!def)return;
    const cap=def.kind==='image'?(def.slots||[]).length||1:(z.perBuilding||all.length);
    /* tiles 平均分配到每一棟（11 戶 → 6＋5，不會剩一戶孤零零） */
    const per=def.kind==='image'?cap:Math.ceil(all.length/Math.ceil(all.length/cap));
    for(let k=0;k<all.length;k+=per){
      const list=all.slice(k,k+per);
      if(bi>0){const a=document.createElement('div');a.className='alley';a.setAttribute('aria-hidden','true');if(CITY.separator!=='none')a.innerHTML=POLE;lane.appendChild(a)}
      const b=document.createElement('section');b.className='bldg';b.setAttribute('aria-label',`${z.label}，${list.length} 戶`);
      b.appendChild(def.kind==='image'?imageBuilding(def,list):tilesBuilding(def,list,z,bi));
      const sign=document.createElement('span');sign.className='zone-sign';sign.textContent=z.label;b.appendChild(sign);
      lane.appendChild(b);bi++;
    }
  });
  /* 裝飾房子（data/city.js 的 extraBuildings）：沒有門鈴，只是街景。after 寫哪一區，就放在那一區後面 */
  (CITY.extraBuildings||[]).forEach(x=>{const def=CITY.buildings[x.id];if(!def)return;
    const a=document.createElement('div');a.className='alley';a.setAttribute('aria-hidden','true');
    const g=document.createElement('section');g.className='zone';g.setAttribute('aria-hidden','true');g.appendChild(imageBuilding(def,[]));
    const ref=x.after&&lane.querySelector(`.zone[data-zone="${x.after}"]`);
    if(ref){ref.after(a,g)}else lane.append(a,g)});
  const n=houses.length,v=houses.filter(hasMedia).length,heard=houses.filter(h=>mine(h.name)).length;
  $('streetSub').textContent=heard?`你聽過 ${heard} 戶，還有 ${v-heard} 戶等你按門鈴`:`${v} 戶的門後有聲音，挑一戶按門鈴`;
}
/* ---------- SKY：藍天上飄的雲（雲的圖在 art/clouds/；COUNT 幾朵、SPEED 飄過一次幾秒，越大越慢） ---------- */
(function sky(){
  const el=$('sky');if(!el)return;
  /* 雲：art/clouds/u1～u10 是你們自己畫的雲。COUNT 天上同時有幾朵，SPEED 飄過整個畫面要幾秒（越大越慢） */
  const COUNT=10,SPEED=[110,220];
  /* w：顯示寬度範圍（px）；high：高空的薄雲（在後面、比較淡）；thin：中間高度的扁雲 */
  const CLOUDS=[
    {src:'art/clouds/u1.webp',w:[260,380]},
    {src:'art/clouds/u2.webp',w:[150,210],high:1},
    {src:'art/clouds/u3.webp',w:[210,300],thin:1},
    {src:'art/clouds/u4.webp',w:[220,320],thin:1},
    {src:'art/clouds/u5.webp',w:[240,340],high:1},
    {src:'art/clouds/u6.webp',w:[170,250]},
    {src:'art/clouds/u7.webp',w:[240,340]},
    {src:'art/clouds/u8.webp',w:[230,330],high:1},
    {src:'art/clouds/u9.webp',w:[300,420]},
    {src:'art/clouds/u10.webp',w:[140,200],thin:1}
  ];
  const r=mulberry32(20261217);
  for(let i=0;i<COUNT;i++){
    const c=CLOUDS[i%CLOUDS.length];
    const d=document.createElement('div');d.className='cloud';
    const w=c.w[0]+r()*(c.w[1]-c.w[0]);
    const top=c.high?2+r()*14:c.thin?25+r()*25:4+r()*36;
    const dur=SPEED[0]+r()*(SPEED[1]-SPEED[0])*(c.high?1.4:1);
    d.style.width=w+'px';d.style.top=top+'%';d.style.opacity=c.high?.8:c.thin?.85:.97;
    d.style.animationDuration=dur+'s';d.style.animationDelay=(-r()*dur)+'s';d.style.setProperty('--still',(r()*90)+'vw');
    /* 遠的雲（高、薄）在後面，近的積雲在前面 */
    d.style.zIndex=c.high?1:c.thin?2:3;
    const img=document.createElement('img');img.src=c.src;img.alt='';img.draggable=false;
    /* 偶爾淡出淡入：每朵雲的週期 40～90 秒，起點錯開 */
    img.style.animationDuration=(40+r()*50)+'s';img.style.animationDelay=(-r()*90)+'s';
    if(r()<.5)img.style.transform='scaleX(-1)';
    d.appendChild(img);el.appendChild(d);
  }
})();
laneWrap.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&laneWrap.scrollWidth>laneWrap.clientWidth){laneWrap.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
/* ---------- 畫面切換 ---------- */
function show(el){el.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.remove('gone')))}
function hide(el){el.classList.add('gone');setTimeout(()=>{if(el.classList.contains('gone'))el.hidden=true},520)}
/* ---------- 門口 ---------- */
const scene=$('scene'),door=$('door'),media=$('media'),vid=$('vid'),bell=$('bell'),letterWrap=$('letterWrap'),ask=$('ask'),mailbox=$('mailbox');
let cur=null,phase='off',timers=[],zoomOrigin=null;
const later=(fn,ms)=>{const t=setTimeout(fn,ms);timers.push(t);return t};
const clearTimers=()=>{timers.forEach(clearTimeout);timers=[]};
const state=t=>{$('state').textContent=t;bellTip(t)};
/* 門鈴上方彈出的提示（跟信箱的「有一封信投進信箱了」同樣式），3.2 秒後收起 */
let tipT;
function bellTip(t){const el=$('bellTip');if(!el)return;clearTimeout(tipT);
  if(!t||scene.hidden){el.classList.remove('on');tipT=setTimeout(()=>{el.hidden=true},300);return}
  el.querySelector('p').textContent=t;el.hidden=false;el.classList.remove('on');
  /* 位置：門的正中間偏下（在「你聽到了什麼」紙條的下面） */
  const d=door,r=d&&d.getBoundingClientRect();if(r&&r.width){el.style.left=(r.left+r.width/2)+'px';el.style.top=(r.top+r.height*.68)+'px'}
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
  tipT=setTimeout(()=>bellTip(''),3200)}
function openHouse(h,el){
  const r=el.getBoundingClientRect(),w=laneWrap.getBoundingClientRect();
  zoomOrigin=`${r.left+r.width/2-w.left+laneWrap.scrollLeft}px ${r.top+r.height*.62-w.top+laneWrap.scrollTop}px`;
  lane.style.transformOrigin=zoomOrigin;lane.classList.add('zoom');
  setTimeout(()=>{setupScene(h);show(scene)},REDUCED?60:520);
}
function setBells(on){bell.setAttribute('aria-disabled',on?'false':'true');bell.classList.toggle('ready',on&&!REDUCED)}
function setMailbox(has){mailbox.disabled=!has;mailbox.classList.toggle('has',has)}
/* 門口頁背景：用這一戶所在房子的牆面（data/walls.js 的顏色＋鐵皮或公寓的紋理） */
function applyWall(h){
  const w=(window.WALLS||{})[h.img];
  if(!w){delete scene.dataset.wall;scene.style.removeProperty('--wall');return}
  const c=w.walls[h.slotIdx]||w.walls[0];
  scene.dataset.wall=w.type;scene.style.setProperty('--wall',c);
}
/* 門的樣式：鐵皮屋配咖啡色鋁門或紅鐵門，公寓配白鋁門、白鐵門等；用門牌號碼輪流挑 */
const DOOR_STYLES={tin:['brown','red'],apt:['white','steel','brown','hex']};
function applyDoor(h){const w=(window.WALLS||{})[h.img];if(w&&w.door){scene.dataset.door=Array.isArray(w.door)?(w.door[h.slotIdx]||w.door[0]):w.door;return}const list=DOOR_STYLES[w?w.type:'apt'];scene.dataset.door=list[h.no%list.length]}
function setupScene(h){
  stopMedia();clearTimers();closeLetter(true);cur=h;
  applyWall(h);applyDoor(h);
  mailbox.className='mailbox '+(h.no%2?'green':'steel');setMailbox(false);
  door.dataset.open='false';ask.classList.add('off');$('yours').hidden=true;$('guess').value=(mine(h.name)&&mine(h.name).t)||'';
  $('bigSign').textContent=`no.${pad2(h.no)}`;$('bigSign').classList.add('hidden-name');$('fplate').textContent=`${h.no}號`;$('plateNo').textContent=h.no;
  media.style.visibility='hidden';media.classList.remove('clear');
  $('doorNote').hidden=hasMedia(h);$('doorway').classList.toggle('home',hasMedia(h));door.style.setProperty('--lvl','0');
  setBells(hasMedia(h));
  state(hasMedia(h)?'':'這一戶的聲音還在錄，先去別戶看看');
  phase='ready';requestAnimationFrame(placeMediaAtDoor);
}
function placeMediaAtDoor(){const r=$('doorway').getBoundingClientRect();Object.assign(media.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'})}
async function ring(){
  if(phase!=='ready'||!cur||!hasMedia(cur))return;
  phase='listen';bell.classList.remove('ready');state('門裡有聲音……仔細聽');
  placeMediaAtDoor();media.style.visibility='visible';
  const ok=await playVideo();
  if(!ok){phase='ready';state('影片播不出來：檢查 videos 資料夾裡有沒有這支影片');setBells(true);media.style.visibility='hidden';return}
  later(showAsk,LISTEN_DELAY*1000);
}
function showAsk(){if(phase!=='listen')return;ask.classList.remove('off');state('寫下你聽到的，門就會打開');try{$('guess').focus({preventScroll:true})}catch(e){}}
async function playVideo(){
  vid.muted=false;vid.dataset.base=cur.vol||1;vid.volume=vidVol(cur.vol||1);vid.src=cur.url;vid.currentTime=0;vid.loop=true;vid.onended=onEnded;
  try{await vid.play();return true}catch(e){return false}
}
ask.addEventListener('submit',e=>{
  e.preventDefault();if(phase!=='listen')return;
  const text=$('guess').value.trim().slice(0,30);
  if(!text){state('先寫一點什麼，或按「我聽不出來」');$('guess').focus();return}
  recordAnswer(cur.name,text);openDoor(text);
});
$('skipBtn').addEventListener('click',()=>{if(phase!=='listen')return;if(!mine(cur.name))recordAnswer(cur.name,'');openDoor(null)});
function openDoor(text){
  if(phase!=='listen')return;
  phase='watch';ask.classList.add('off');door.dataset.open='true';media.classList.add('clear');
  $('bigSign').textContent=cur.name;$('bigSign').classList.remove('hidden-name');
  /* 有寫字才顯示「你寫的：」；按「我聽不出來」直接開門就不跳任何框 */
  const y=$('yours');y.textContent='';y.hidden=!text;
  if(text){y.append('你寫的：');const b=document.createElement('b');b.textContent=`「${text}」`;y.append(b);later(()=>{y.hidden=true},4500)}
  vid.loop=false;
  state(`門開了，原來是「${cur.name}」`);
  later(()=>{if(phase==='watch'||phase==='done'){setMailbox(true);state('');showToast('有一封信投進信箱了',Infinity)}},1300);
}
function onEnded(){if(phase==='watch'){phase='done';state('播完了，可以讀信，或再按一次門鈴重聽')}}

/* ---------- 信：SOUND STORY ---------- */
const STORY_EMPTY='這個聲音的故事還在寫。';
function renderOthers(){
  const list=$('othersList');list.innerHTML='';const items=answersFor(cur.name).slice(0,12);
  items.forEach(a=>{const li=document.createElement('li');li.className='tag';li.textContent=a.t;list.appendChild(li)});
  $('othersEmpty').hidden=items.length>0;
}
function openLetter(){
  if(!cur||mailbox.disabled)return;const h=cur;
  $('letterNo').textContent=noLabel(h);$('letterName').textContent=h.name;$('letterDate').textContent=h.date||'';
  const st=$('letterStory');st.textContent=h.story||STORY_EMPTY;st.classList.toggle('empty',!h.story);
  {const st=stickerFor(h.name),el=$('letterSticker');el.src=st.src;el.dataset.pos=st.pos;el.style.setProperty('--rot',st.rot+'deg');el.style.setProperty('--flip',st.flip?-1:1)}
  renderStack(h);
  renderOthers();syncKeep();
  /* 每一戶第一次讀信：先出現信封，點了才打開；之後再讀就直接看信 */
  const sealed=!REDUCED&&!openedLetters.has(h.name);
  letterWrap.classList.remove('opening','opened');letterWrap.classList.toggle('sealed',sealed);
  letterWrap.hidden=false;(sealed?$('envOpen'):$('keepBtn')).focus();
}
const openedLetters=new Set();
/* ---------- 信旁邊的照片／影片明信片：躲在信後面露出一角，點一下跟信換位置 ---------- */
function renderStack(h){
  const st=$('lstack');st.innerHTML='';setFront(-1);
  (h.photos||[]).forEach((src,i)=>{
    const b=document.createElement('button');b.type='button';b.className='lcard';b.style.setProperty('--side',i%2?-1:1);b.style.setProperty('--n',Math.floor(i/2));
    b.setAttribute('aria-label',`${h.name} 的${/\.(mp4|webm|mov|m4v)$/i.test(src)?'影片':'照片'}明信片，按一下拿到前面`);
    if(/\.(mp4|webm|mov|m4v)$/i.test(src)){const v=document.createElement('video');v.src=src;v.muted=true;v.dataset.base=h.vol||1;v.volume=vidVol(h.vol||1);v.loop=true;v.playsInline=true;v.autoplay=true;v.preload='auto';b.appendChild(v);v.play().catch(()=>{})}
    else{const im=document.createElement('img');im.src=src;im.alt='';im.loading='eager';b.appendChild(im)}
    b.addEventListener('click',e=>{e.stopPropagation();setFront(+letterWrap.dataset.front===i?-1:i)});
    st.appendChild(b);
  });
}
function setFront(i){
  const st=$('lstack');if(!st)return;
  if(i<0){delete letterWrap.dataset.front;letterWrap.classList.remove('card-front')}else{letterWrap.dataset.front=i;letterWrap.classList.add('card-front')}
  [...st.children].forEach((c,k)=>{const on=k===i;c.classList.toggle('front',on);const v=c.querySelector('video');if(v)v.muted=!on;
    c.setAttribute('aria-label',c.getAttribute('aria-label').replace(/按一下.*$/,on?'按一下放回後面':'按一下拿到前面'))});
}
/* 照片在前面時，點信就把信換回前面 */
document.querySelector('#letterWrap .letter').addEventListener('click',e=>{if(letterWrap.classList.contains('card-front')){e.preventDefault();e.stopPropagation();setFront(-1)}},true);
$('envOpen').addEventListener('click',()=>{
  if(!letterWrap.classList.contains('sealed')||letterWrap.classList.contains('opening'))return;
  if(cur)openedLetters.add(cur.name);
  letterWrap.classList.add('opening');                       /* 封口翻開 */
  setTimeout(()=>letterWrap.classList.add('opened'),520);    /* 信紙滑出來 */
  setTimeout(()=>{letterWrap.classList.remove('sealed','opening','opened');$('keepBtn').focus()},1350);
});
function closeLetter(silent){if(letterWrap.hidden)return;setFront(-1);$('lstack').querySelectorAll('video').forEach(v=>{try{v.pause()}catch(e){}});letterWrap.hidden=true;try{mini.reset()}catch(e){}if(!silent&&cur)mailbox.focus()}
mailbox.addEventListener('click',openLetter);
$('letterClose').addEventListener('click',()=>{closeLetter();
  const heard=Object.keys(heardNow).length;
  if(env.length>=ENV_MAX)state('信封滿了，到「我的信封」做聲音明信片');
  else if(heard>=3&&!env.length)state(`你已經聽了 ${heard} 戶，把最有記憶的放進信封吧`);
});
letterWrap.addEventListener('click',e=>{if(e.target===letterWrap&&!letterWrap.classList.contains('sealed'))closeLetter()});
function stopMedia(){try{vid.pause();vid.loop=false}catch(e){}}
function backToStreet(){
  hideToast();
  clearTimers();stopMedia();closeLetter(true);phase='off';media.style.visibility='hidden';
  hide(scene);buildStreet();
  lane.style.transformOrigin=zoomOrigin||'50% 50%';lane.classList.add('zoom');void lane.offsetWidth;
  requestAnimationFrame(()=>lane.classList.remove('zoom'));
}
function goNext(){if(!cur)return;const i=houses.indexOf(cur);let j=i;for(let k=1;k<=houses.length;k++){j=(i+k)%houses.length;if(hasMedia(houses[j]))break}setupScene(houses[j])}
function replay(){if(!cur)return;setupScene(cur);if(hasMedia(cur))later(ring,350)}
/* 門鈴：第一次按＝開始聽；之後再按＝重聽一次 */
/* 按門鈴的回饋：彈一下＋一圈波紋 */
bell.addEventListener('pointerdown',()=>{bell.classList.remove('hit')});
bell.addEventListener('click',()=>{bell.classList.remove('hit');void bell.offsetWidth;bell.classList.add('hit');setTimeout(()=>bell.classList.remove('hit'),750)});
bell.addEventListener('click',()=>{if(phase==='ready')ring();else if(cur&&hasMedia(cur)&&phase!=='off'&&phase!=='chime')replay()});
/* 全螢幕提示，2 秒後自動消失（改 ms=2000 的數字，1000 = 1 秒） */
let toastT=null;
/* 彈窗從出現到完全消失總共 2 秒（含淡入淡出），改 ms 就好 */
function showToast(t,ms=2000){if(ms!==Infinity)ms=Math.max(300,ms-350);const el=$('toast');el.querySelector('p').textContent=t;el.hidden=false;
  /* 從信箱上方彈出來 */const mb=$('mailbox'),r=mb&&mb.getBoundingClientRect();if(r&&r.width){el.classList.add('at-box');el.style.left=(r.left+r.width/2)+'px';el.style.top=r.top+'px'}else el.classList.remove('at-box');
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
  clearTimeout(toastT);if(ms!==Infinity)toastT=setTimeout(hideToast,ms)}
function hideToast(){const el=$('toast');clearTimeout(toastT);el.classList.remove('on');setTimeout(()=>{if(!el.classList.contains('on'))el.hidden=true},400)}
$('backBtn').addEventListener('click',()=>backToStreet());
addEventListener('resize',()=>{if(!scene.hidden)placeMediaAtDoor()});

/* ---------- 一樓公佈欄 ---------- */
function renderBoard(){
  const body=$('boardBody');body.innerHTML='';let total=0;
  houses.forEach(h=>{
    const items=answersFor(h.name);if(!items.length)return;total+=items.length;
    const n=document.createElement('article');n.className='notice';
    const t=document.createElement('h5');t.textContent=h.name;const s=document.createElement('span');s.textContent=`no.${pad2(h.no)}・${items.length}`;t.appendChild(s);
    const ul=document.createElement('ul');items.slice(0,12).forEach(a=>{const li=document.createElement('li');li.textContent=a.t;if(a.me)li.className='me';ul.appendChild(li)});
    n.append(t,ul);body.appendChild(n);
  });
  if(!total){const e=document.createElement('p');e.className='board-empty';e.textContent='公佈欄還是空的。去按一戶門鈴，寫下你聽到的，就會貼在這裡。';body.appendChild(e)}
  $('boardStat').textContent=`共 ${total} 則`;
}
function openBoard(){renderBoard();$('boardWrap').hidden=false;$('boardClose').focus()}
$('boardBtn').addEventListener('click',openBoard);
$('boardClose').addEventListener('click',()=>{$('boardWrap').hidden=true});
$('boardWrap').addEventListener('click',e=>{if(e.target===$('boardWrap'))$('boardWrap').hidden=true});

/* ---------- 聽的時候，門後的燈慢慢亮 ---------- */
function loop(t){
  if(phase==='listen'&&!REDUCED)door.style.setProperty('--lvl',(.35+.25*Math.sin(t/700)).toFixed(3));
  else if(door.style.getPropertyValue('--lvl')!=='0')door.style.setProperty('--lvl','0');
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- 我的信封 ---------- */
const ENV_KEY='lingling50-envelope',ENV_MAX=3,LINE_MAX=100;
let env=[];try{env=JSON.parse(localStorage.getItem(ENV_KEY)||'[]')}catch(e){env=[]}
if(!Array.isArray(env))env=[];
env=[];/* 一台電腦給很多人用：每次打開網頁都從空信封開始 */
function saveEnv(){try{localStorage.setItem(ENV_KEY,JSON.stringify(env))}catch(e){try{localStorage.setItem(ENV_KEY,JSON.stringify(env.map(x=>({name:x.name,line:x.line}))))}catch(_){}}}
const inEnv=name=>env.some(x=>x.name===name);
function updateEnvCount(){$('envCount').textContent=env.length;$('envBtn').classList.toggle('has-env',env.length>0)}
function grabFrame(){
  try{if(!vid.videoWidth)return null;const sw=vid.videoWidth,sh=vid.videoHeight,W=540,H=960;
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    const s=Math.max(W/sw,H/sh);x.drawImage(vid,(W-sw*s)/2,(H-sh*s)/2,sw*s,sh*s);return c.toDataURL('image/jpeg',.74);
  }catch(e){return null}
}
const keepBtn=$('keepBtn'),keepNote=$('keepNote');let newMail=false;/* 有新的信放進信封 → 回到街道時右上角提示「有新的信件」 */
function syncKeep(){if(!cur)return;const k=inEnv(cur.name);keepBtn.firstChild.textContent=k?'在信封裡了':'放進信封';keepBtn.classList.toggle('on',k);keepBtn.setAttribute('aria-pressed',k?'true':'false');keepNote.textContent=k?'再按一次可以拿出來':''}
keepBtn.addEventListener('click',()=>{
  if(!cur)return;const h=cur;
  if(inEnv(h.name)){env=env.filter(x=>x.name!==h.name);saveEnv();syncKeep();updateEnvCount();keepNote.textContent=`已經拿出來了　聲音信封（${env.length}/${ENV_MAX}）`;mini.refresh();return}
  if(env.length>=ENV_MAX){keepNote.textContent='';mini.show('',{name:h.name,line:'',frame:grabFrame()});return}
  env.push({name:h.name,line:'',frame:grabFrame()});newMail=true;
  saveEnv();syncKeep();updateEnvCount();
  keepNote.textContent=`聲音信封（${env.length}/${ENV_MAX}）`;mini.show(h.name);
});
/* 按「放進信封」後：左下角滑進一個真的信封 → 封口打開、明信片（靜止畫面）冒出來，看得到現在裡面有哪些；
   滑鼠移到明信片上按 ✕ 可以拿出來；滿了再放，就點一張明信片換掉 */
const mini=(()=>{const w=document.createElement('div');w.className='mini-env';w.hidden=true;
  w.innerHTML='<div class="me-env" role="button" tabindex="0" aria-label="我的信封"><span class="me-back"></span><div class="me-cards"></div><span class="me-front"></span><span class="me-flap"></span></div><p class="me-note"></p>';
  letterWrap.appendChild(w);
  const box=w.querySelector('.me-env'),cards=w.querySelector('.me-cards'),note=w.querySelector('.me-note');let t=0,t2=0,pending=null,fresh='';
  const thumb=item=>{const h=houseBy(item.name);return item.frame||(h&&h.img)||''};
  const render=()=>{cards.innerHTML='';cards.style.setProperty('--n',env.length);
    env.forEach((item,k)=>{const c=document.createElement('div');c.className='me-card'+(item.name===fresh?' fresh':'');c.style.setProperty('--k',k);c.title=item.name;
      const im=document.createElement('img');im.alt=item.name;const src=thumb(item);if(src)im.src=src;c.appendChild(im);
      if(pending){c.classList.add('swap');const b=document.createElement('button');b.type='button';b.className='me-swap';b.textContent='換掉';b.setAttribute('aria-label',`把「${item.name}」換成「${pending.name}」`);
        b.addEventListener('click',e=>{e.stopPropagation();const i=env.indexOf(item);if(i<0)return;env.splice(i,1,pending);fresh=pending.name;pending=null;newMail=true;commit()});c.appendChild(b)}
      else{const b=document.createElement('button');b.type='button';b.className='me-rm';b.textContent='✕';b.setAttribute('aria-label',`把「${item.name}」拿出來`);
        b.addEventListener('click',e=>{e.stopPropagation();env=env.filter(x=>x!==item);commit()});c.appendChild(b)}
      cards.appendChild(c)});
    note.textContent=pending?`信封滿了，點一張換成「${pending.name}」`:'';note.hidden=!pending};
  const shut=()=>{clearTimeout(t);w.classList.remove('open');pending=null;fresh='';setTimeout(()=>{if(!w.classList.contains('open'))render()},400)};
  const hold=()=>{clearTimeout(t);if(!pending)t=setTimeout(()=>{if(w.matches(':hover'))hold();else shut()},3500)};
  const commit=()=>{saveEnv();updateEnvCount();syncKeep();makeReady();render();keepNote.textContent=`聲音信封（${env.length}/${ENV_MAX}）`;hold()};
  const pop=()=>{w.classList.remove('open');render();void cards.offsetWidth;w.classList.add('open');hold()};/* 先畫好收在信封裡的明信片，再掀開，明信片才會在封口打開後冒出來 */
  const toggle=()=>{if(w.classList.contains('open'))shut();else pop()};
  box.addEventListener('click',toggle);box.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
  return{show(f,p){fresh=f||'';pending=p||null;clearTimeout(t2);
      if(w.classList.contains('in')){pop();return}
      render();w.hidden=false;void w.offsetWidth;w.classList.add('in');t2=setTimeout(pop,650)},
    refresh(){if(!w.hidden)render()},
    reset(){clearTimeout(t);clearTimeout(t2);w.classList.remove('in','open');w.hidden=true;pending=null;fresh=''}}})();
/* 每個聲音都寫好記憶後，「做成明信片」變成橘底白字 */
function makeReady(){$('makeCard').classList.toggle('ready',!!env.length&&env.every(x=>(x.line||'').trim()))}
function renderEnv(){
  const body=$('envBody');body.innerHTML='';
  if(!env.length){const p=document.createElement('p');p.className='env-empty';p.textContent='信封還是空的';body.appendChild(p)}
  env.forEach(item=>{
    const h=houseBy(item.name),art=document.createElement('article');art.className='pick';
    const img=document.createElement('img');img.alt='';if(item.frame)img.src=item.frame;else if(h&&h.img)img.src=h.img;
    const pk=document.createElement('div');pk.className='pk';
    const t=document.createElement('h4');t.textContent=item.name;const s=document.createElement('span');s.textContent=h?`no.${pad2(h.no)}`:'';t.appendChild(s);
    const st=document.createElement('p');st.className='story';st.textContent=(h&&h.story)||STORY_EMPTY;
    const id='pk-'+(h?h.id:Math.random().toString(36).slice(2));
    const lb=document.createElement('label');lb.htmlFor=id;lb.textContent='屬於我的記憶';
    const ta=document.createElement('textarea');ta.id=id;ta.maxLength=LINE_MAX;ta.rows=3;ta.value=item.line||'';ta.placeholder='這個聲音讓我想起……';
    const row=document.createElement('div');row.className='row';
    const cnt=document.createElement('small');const upd=()=>{cnt.textContent=`${ta.value.length}/${LINE_MAX}`};upd();
    ta.addEventListener('input',()=>{item.line=ta.value.slice(0,LINE_MAX);saveEnv();upd();makeReady()});
    const rm=document.createElement('button');rm.type='button';rm.className='linkbtn';rm.textContent='拿出來';
    rm.addEventListener('click',()=>{env=env.filter(x=>x!==item);saveEnv();updateEnvCount();renderEnv()});
    /* 還沒寫的先顯示橘色「編輯明信片」按鈕，按下去才出現打字的地方 */
    const ed=document.createElement('button');ed.type='button';ed.className='btn-edit';ed.textContent='按此編輯明信片';
    ed.addEventListener('click',()=>{art.classList.add('editing');try{ta.focus()}catch(e){}});
    if(item.line)art.classList.add('editing');
    row.append(ed,cnt); /* 「拿出來」按鈕拿掉了 */pk.append(t,st,lb,ta,row);art.append(img,pk);body.appendChild(art);
  });
  $('makeCard').disabled=!env.length;
  makeReady();
  $('envFoot').textContent=env.length?`（${env.length}/${ENV_MAX}）`:'';
}
function openEnv(){renderEnv();const w=$('envWrap');w.hidden=false;
  /* 從右上角的小信封飛出來 */
  const sec=w.querySelector('.env'),b=$('envBtn').getBoundingClientRect(),r=sec.getBoundingClientRect();
  sec.style.setProperty('--fx',(b.left+b.width/2-(r.left+r.width/2)).toFixed(0)+'px');sec.style.setProperty('--fy',(b.top+b.height/2-(r.top+r.height/2)).toFixed(0)+'px');
  sec.classList.remove('fly');w.classList.remove('fly');void sec.offsetWidth;sec.classList.add('fly');w.classList.add('fly');
  $('envClose').focus({preventScroll:true})}
$('envBtn').addEventListener('click',openEnv);
/* 關掉時飛回右上角的小信封 */
function closeEnv(){const w=$('envWrap');if(w.hidden||w.classList.contains('back'))return;const sec=w.querySelector('.env');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){w.hidden=true;return}
  const b=$('envBtn').getBoundingClientRect(),r=sec.getBoundingClientRect();
  sec.style.setProperty('--fx',(b.left+b.width/2-(r.left+r.width/2)).toFixed(0)+'px');sec.style.setProperty('--fy',(b.top+b.height/2-(r.top+r.height/2)).toFixed(0)+'px');
  sec.classList.remove('fly');w.classList.remove('fly');void sec.offsetWidth;w.classList.add('back');
  setTimeout(()=>{w.hidden=true;w.classList.remove('back')},480)}
$('envClose').addEventListener('click',closeEnv);
$('envWrap').addEventListener('click',e=>{if(e.target===$('envWrap'))closeEnv()});
$('makeCard').addEventListener('click',()=>{if(!env.length)return;recordMemories(env);$('envWrap').hidden=true;showCard(env.map(x=>({name:x.name,line:x.line||'',frame:x.frame||null})),false)});

/* ---------- 連結 + QR（挑的聲音和寫的話都放在連結裡，不經過伺服器） ---------- */
function b64u(s){const b=new TextEncoder().encode(s);let bin='';b.forEach(v=>{bin+=String.fromCharCode(v)});return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function unb64u(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const bin=atob(s);return new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0)))}
function cardLink(items){
  const data=b64u(JSON.stringify(items.map(i=>[i.name,(i.line||'').slice(0,LINE_MAX)])));
  /* QR code 連到單獨的明信片頁 postcard.html。在自己電腦（Live Server）跑時，手機連不到 127.0.0.1，所以改用 GitHub Pages 的網址 */
  const PUBLIC='https://ringring50.github.io/ringring50/';
  const base=(/github\.io$/.test(location.hostname)?location.origin+location.pathname.replace(/[^/]*$/,''):PUBLIC)+'postcard.html';
  return base+'#card='+data;
}
function qrCanvas(text,px){
  const q=new QRLib.QRCode(-1,QRLib.ECL.L);q.addData(text);q.make();
  const n=q.getModuleCount(),m=3,cell=Math.max(2,Math.floor(px/(n+m*2))),c=document.createElement('canvas');
  c.width=c.height=cell*(n+m*2);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#2F4A78';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))x.fillRect((k+m)*cell,(r+m)*cell,cell,cell);
  return c;
}

/* ---------- 聲音明信片（1200×1800，正面影像／背面故事） ---------- */
const C_BLUE='#43649A',C_ORANGE='#BA5A3F',C_GREY='#EFEFEF';
const SANS='"Noto Sans TC","Source Han Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',HAND='"ChenYuluoyan","Noto Sans TC",cursive';
const loadImg=src=>new Promise(res=>{if(!src)return res(null);const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
/* ---------- 貼紙：每個聲音依它住的區，貼一張小貼紙（位置、角度依聲音名稱固定，每張都不太一樣） ---------- */
const STICKERS={nature:'art/clouds/u1.webp',traffic:'art/prop-cone.webp',folk:'art/buildings/b-temple.webp',people:'art/buildings/b-truck.webp'};
const hashOf=t=>{let h=7;for(const c of String(t))h=(h*31+c.charCodeAt(0))>>>0;return h};
function stickerFor(name){const h=houseBy(name)||{};const src=STICKERS[h.zone]||STICKERS.people;const n=hashOf(name);
  return {src,rot:((n%25)-12),pos:(n>>5)%3,flip:(n>>8)%2===1}}
async function drawSticker(x,name,cx,cy,size){
  const st=stickerFor(name),img=await loadImg(st.src);if(!img)return;
  const r=Math.min(size/img.width,size/img.height),w=img.width*r,h=img.height*r;
  /* 先畫一圈白邊（貼紙的白邊），再畫圖本身 */
  const tmp=document.createElement('canvas');tmp.width=Math.ceil(w)+40;tmp.height=Math.ceil(h)+40;const t=tmp.getContext('2d');
  t.drawImage(img,20,20,w,h);t.globalCompositeOperation='source-in';t.fillStyle='#fff';t.fillRect(0,0,tmp.width,tmp.height);
  x.save();x.translate(cx,cy);x.rotate(st.rot*Math.PI/180);if(st.flip)x.scale(-1,1);
  x.shadowColor='rgba(20,30,50,.28)';x.shadowBlur=10;x.shadowOffsetY=4;
  for(let a=0;a<16;a++){const k=a/16*Math.PI*2;x.drawImage(tmp,-tmp.width/2+Math.cos(k)*7,-tmp.height/2+Math.sin(k)*7)}
  x.shadowColor='transparent';x.drawImage(img,-w/2,-h/2,w,h);x.restore();
}
const today=()=>{const d=new Date();return `${d.getFullYear()}.${pad2(d.getMonth()+1)}.${pad2(d.getDate())}`};
async function fontsReady(){try{await Promise.all([document.fonts.load(`40px ${HAND}`,'SOUND 台灣'),document.fonts.load(`900 40px ${SANS}`,'聲音'),document.fonts.load(`500 40px ${SANS}`,'聲音')]);await document.fonts.ready}catch(e){}}
/* 一個字一個字畫，才能做出設計稿的字距 */
function spaced(x,text,X,Y,gap,align){
  const chars=[...String(text)],w=chars.reduce((a,c)=>a+x.measureText(c).width,0)+gap*(chars.length-1);
  let cx=align==='right'?X-w:align==='center'?X-w/2:X;const ta=x.textAlign;x.textAlign='left';
  chars.forEach(c=>{x.fillText(c,cx,Y);cx+=x.measureText(c).width+gap});x.textAlign=ta;return w;
}
function wrapSpaced(x,text,maxW,gap,maxLines){
  const out=[];let line='',w=0;
  for(const ch of String(text)){const cw=x.measureText(ch).width+gap;if(w+cw-gap>maxW&&line&&!/[，。、；：！？」』）,.!?;:]/.test(ch)){out.push(line);line='';w=0;if(out.length===maxLines)break}line+=ch;w+=cw}
  if(out.length<maxLines&&line)out.push(line);
  if(out.length===maxLines&&out.join('').length<[...String(text)].length)out[maxLines-1]=out[maxLines-1].slice(0,-1)+'…';
  return out;
}
function cover(x,img,dx,dy,dw,dh){const s=Math.max(dw/img.width,dh/img.height),sw=dw/s,sh=dh/s;x.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,dx,dy,dw,dh)}
function waveLine(x,x0,x1,y,amp,len,color,lw){x.save();x.strokeStyle=color;x.lineWidth=lw;x.beginPath();for(let px=x0;px<=x1;px+=2){const yy=y+Math.sin(px/len*Math.PI*2)*amp+Math.sin(px/(len*5.3))*amp*.6;px===x0?x.moveTo(px,yy):x.lineTo(px,yy)}x.stroke();x.restore()}
function emblem(x,cx,cy,w){const h=w*40/52,s=w/52;x.save();x.translate(cx-w/2,cy-h/2);x.scale(s,s);x.fillStyle=C_BLUE;x.beginPath();x.ellipse(26,20,25,19,0,0,Math.PI*2);x.fill();
  x.strokeStyle='#fff';x.lineWidth=2.4;x.lineJoin='round';[new Path2D('M9 9 Q31 12 43 31 Q21 28 9 9Z'),new Path2D('M43 9 Q21 12 9 31 Q31 28 43 9Z')].forEach(p=>x.stroke(p));x.restore()}
/* 明信片上的分隔線：用 art/divider.png（你們畫的那條）；圖讀不到才用程式畫的版本 */
let DIV_IMG=null;
function drawDivider(x,x0,x1,y){
  if(DIV_IMG){const w=x1-x0,h=DIV_IMG.height*w/DIV_IMG.width;x.drawImage(DIV_IMG,x0,y-h/2,w,h);return}
  x.save();x.fillStyle=C_ORANGE;x.font=`22px ${HAND}`;x.textBaseline='middle';
  const t1='RING-RING 50',t2='台灣日常聲音收藏',g1=10,g2=12,ew=60,pad=26;
  const tw=(t,g)=>[...t].reduce((a,c)=>a+x.measureText(c).width,0)+g*([...t].length-1);
  const mid=tw(t1,g1)+pad+ew+pad+tw(t2,g2),side=(x1-x0-mid-pad*2)/2;
  let cx=x0;waveLine(x,cx,cx+side*1.15,y,3,14,C_ORANGE,1.6);cx+=side*1.15+pad;
  spaced(x,t1,cx,y,g1);cx+=tw(t1,g1)+pad;emblem(x,cx+ew/2,y,ew);cx+=ew+pad;spaced(x,t2,cx,y,g2);cx+=tw(t2,g2)+pad;
  x.strokeStyle=C_ORANGE;x.lineWidth=1.6;x.beginPath();x.moveTo(cx,y);x.lineTo(x1,y);x.stroke();x.restore();
}
function frameFromVideo(url){
  return new Promise(res=>{if(!url)return res(null);const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.crossOrigin='anonymous';
    const done=r=>{clearTimeout(t);res(r);v.removeAttribute('src');v.load()};const t=setTimeout(()=>done(null),6000);
    v.onloadedmetadata=()=>{try{v.currentTime=Math.min(1.5,(v.duration||2)/3)}catch(e){done(null)}};
    v.onseeked=()=>{try{const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);c.toDataURL();done(c)}catch(e){done(null)}};
    v.onerror=()=>done(null);v.src=url});
}
async function drawFront(it){
  await fontsReady();
  const W=1200,H=1800,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle=C_GREY;x.fillRect(0,0,W,H);
  x.fillStyle=C_BLUE;x.font=`40px ${HAND}`;x.textBaseline='alphabetic';spaced(x,'SOUND POSTCARD',204,96,24);
  const fx=0,fy=149,fw=944,fh=1398,h=houseBy(it.name);
  let img=await loadImg(it.frame);if(!img&&h)img=await frameFromVideo(h.url);
  if(img){try{cover(x,img,fx,fy,fw,fh)}catch(e){img=null}}
  if(!img){x.fillStyle=C_BLUE;x.fillRect(fx,fy,fw,fh);x.fillStyle='#fff';x.font=`900 84px ${SANS}`;x.textAlign='center';spaced(x,it.name,fx+fw/2,fy+fh/2,10,'center');x.textAlign='left'}
  if(!DIV_IMG)DIV_IMG=await loadImg('art/divider.png');drawDivider(x,62,905,1660);
  {const st=stickerFor(it.name);await drawSticker(x,it.name,1072,[430,820,1210][st.pos],190)}
  const logo=await loadImg('art/logo.png');if(logo){const lw=150,lh=logo.height*lw/logo.width;x.drawImage(logo,995,1650-lh/2,lw,lh)}
  return c;
}
async function drawBack(it){
  await fontsReady();
  const W=1200,H=1800,L=186,R=1022,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');const h=houseBy(it.name)||{};
  x.fillStyle=C_GREY;x.fillRect(0,0,W,H);
  x.fillStyle=C_BLUE;x.font=`44px ${HAND}`;spaced(x,'SOUND POSTCARD',L,232,32);
  x.fillStyle=C_ORANGE;x.font=`900 46px ${SANS}`;const title=wrapSpaced(x,it.name,560,7,1)[0]||'';spaced(x,title,L,450,7);
  x.fillStyle=C_BLUE;x.font=`36px ${HAND}`;spaced(x,h.date||today(),R,446,12,'right');
  x.fillStyle=C_ORANGE;x.font=`500 34px ${SANS}`;const story=h.story||STORY_EMPTY;
  wrapSpaced(x,story,R-L,5,5).forEach((l,i)=>spaced(x,l,L,560+i*86,5));
  if(!DIV_IMG)DIV_IMG=await loadImg('art/divider.png');drawDivider(x,L,R,1068);
  x.fillStyle=C_ORANGE;x.font=`900 40px ${SANS}`;spaced(x,'屬於我的記憶',L,1232,7);
  const lines=6,top=1318,step=64;
  for(let i=0;i<lines;i++)waveLine(x,L,R,top+i*step,1.6,90,C_ORANGE,2);
  x.fillStyle=C_BLUE;x.font=`44px ${HAND}`;
  wrapSpaced(x,it.line||'',R-L-10,4,lines).forEach((l,i)=>spaced(x,l,L+6,top+i*step-12,4));
  const stamp=await loadImg('art/stamp.png');if(stamp){x.save();x.globalAlpha=.8;x.translate(965,1630);x.rotate(-.06);x.drawImage(stamp,-140,-112,280,224);x.restore()}
  return c;
}
const jpg=c=>{try{return c.toDataURL('image/jpeg',.9)}catch(e){return null}};
const TILT=10; /* 明信片跟著滑鼠傾斜的角度（度），越大越明顯 */
async function showCard(items,fromLink){
  $('cardWrap').hidden=false;$('cardClose').focus();[0,120,500].forEach(ms=>setTimeout(fitCard,ms));
  $('cardTitle').textContent=fromLink?'有人寄給你聲音明信片':'你的聲音明信片';
  $('cardStatus').textContent='明信片製作中……';$('qrBox').innerHTML='';
  const grid=$('cardGrid');grid.innerHTML='';
  $('cardAgain').hidden=fromLink;$('cardDone').hidden=true; /* 「完成，換下一位」先拿掉 */$('cardEnter').hidden=!fromLink;
  const url=cardLink(items);let qr=null;try{qr=qrCanvas(url,300)}catch(e){}
  for(const it of items){
    const fc=await drawFront(it),bc=await drawBack(it),fd=jpg(fc),bd=jpg(bc);
    const box=document.createElement('div');box.className='pc-item';
    const fl=document.createElement('button');fl.type='button';fl.className='flip';fl.setAttribute('aria-pressed','false');fl.setAttribute('aria-label',`${it.name} 的聲音明信片，按一下翻面`);
    fl.innerHTML='<span class="flip-in"><span class="face front"><img alt=""></span><span class="face back"><img alt=""></span></span>';
    /* 直接雙擊 index.html 打開時，瀏覽器不准把畫布轉成圖檔，就直接顯示畫布 */
    if(fd)fl.querySelector('.front img').src=fd;else fl.querySelector('.front img').replaceWith(fc);
    if(bd)fl.querySelector('.back img').src=bd;else fl.querySelector('.back img').replaceWith(bc);
    const fi=fl.querySelector('.front img'),bi=fl.querySelector('.back img');if(fi)fi.alt=`${it.name} 明信片正面`;if(bi)bi.alt=`${it.name} 明信片背面：故事與屬於我的記憶`;
    fl.addEventListener('click',()=>{const on=!fl.classList.contains('on');fl.classList.toggle('on',on);fl.setAttribute('aria-pressed',on?'true':'false')});
    /* 下載正面／背面的連結先拿掉 */
    /* 正面中間的照片換成這個聲音的影片（靜音、自動循環播放） */
    {const hv=houseBy(it.name);if(hv&&hv.url){const v=document.createElement('video');v.className='pc-video';v.src=hv.url;v.muted=true;v.dataset.base=hv.vol||1;v.volume=vidVol(hv.vol||1);v.loop=true;v.autoplay=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
      v.addEventListener('error',()=>v.remove());fl.querySelector('.face.front').appendChild(v);v.play().catch(()=>{})}}
    box.append(fl);grid.appendChild(box);
    /* 滑鼠移上去：這張放大往前、跟著滑鼠微微傾斜，影片出聲（其他張靜音） */
    box.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;box.classList.add('hot');
      grid.querySelectorAll('.pc-video').forEach(v=>{v.muted=true});const v=box.querySelector('.pc-video');if(v){v.muted=false;v.play().catch(()=>{v.muted=true})}});
    box.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=box.getBoundingClientRect();
      const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
      box.style.setProperty('--ry',(px*TILT)+'deg');box.style.setProperty('--rx',(-py*TILT)+'deg');box.style.setProperty('--mx',(px*6)+'px');box.style.setProperty('--my',(py*6)+'px')});
    box.addEventListener('pointerleave',()=>{box.classList.remove('hot');['--rx','--ry','--mx','--my'].forEach(k=>box.style.removeProperty(k));const v=box.querySelector('.pc-video');if(v)v.muted=true});
  }
  /* 「點明信片翻面」只出現一次，放在所有明信片下面 */
  {const old=$('pcTip');if(old)old.remove();const tip=document.createElement('p');tip.id='pcTip';tip.className='pc-tip';tip.textContent='點明信片翻面';grid.after(tip)}
  if(qr)$('qrBox').appendChild(qr);
  $('cardLink').href=url;
  $('cardStatus').textContent=fromLink?'這些明信片裡的聲音，都在下面':`掃 QR code，用手機帶走這 ${items.length} 張明信片`;
  $('cardHint').textContent=IN_PREVIEW?'在明信片上按右鍵或長按就能存成圖片，翻面後可以存背面。':'';
  const list=$('cardList');list.innerHTML='';list.hidden=!fromLink;
  if(fromLink)items.forEach(it=>{
    const h=houseBy(it.name),a=document.createElement('article'),t=document.createElement('h4');t.textContent=it.name;a.appendChild(t);
    if(h&&h.url){const v=document.createElement('video');v.src=h.url;v.dataset.base=h.vol||1;v.volume=vidVol(h.vol||1);v.controls=true;v.playsInline=true;v.preload='metadata';a.appendChild(v)}
    else{const p=document.createElement('p');p.textContent='這個聲音的影片還沒上線，走進造音城市聽聽看別的聲音。';a.appendChild(p)}
    list.appendChild(a);
  });
}
/* 最後的明信片頁整個放大（最多 CARD_ZOOM 倍），但不超出螢幕 */
const CARD_ZOOM=1.3;
function fitCard(){const w=$('cardWrap'),b=w&&w.querySelector('.cardbox');if(!b||w.hidden)return;
  if(innerWidth<761){b.style.zoom='';return}b.style.zoom='1';b.style.maxHeight='none';
  const z=Math.max(1,Math.min(CARD_ZOOM,(innerHeight-24)/b.offsetHeight,(innerWidth-40)/b.offsetWidth));b.style.maxHeight='';b.style.zoom=z.toFixed(3)}
addEventListener('resize',()=>fitCard());
/* 明信片、QR 是慢慢載進來的，內容大小變了就重新算 */
if(window.ResizeObserver){let rq=0;const ro=new ResizeObserver(()=>{cancelAnimationFrame(rq);rq=requestAnimationFrame(fitCard)});ro.observe($('cardGrid'));const cr=document.querySelector('#cardWrap .card-row');if(cr)ro.observe(cr)}
function closeCard(){$('cardWrap').hidden=true;$('cardWrap').querySelectorAll('video').forEach(v=>{try{v.pause()}catch(e){}})}
$('cardClose').addEventListener('click',closeCard);
$('cardEnter').addEventListener('click',closeCard);
$('cardAgain').addEventListener('click',()=>{closeCard();openEnv()});
$('cardWrap').addEventListener('click',e=>{if(e.target===$('cardWrap'))closeCard()});
function checkHash(){
  const m=/#card=([\w-]+)/.exec(location.hash);if(!m)return;
  try{const arr=JSON.parse(unb64u(m[1]));if(!Array.isArray(arr))return;
    const items=arr.filter(a=>Array.isArray(a)&&a[0]).slice(0,ENV_MAX).map(a=>({name:String(a[0]).slice(0,40),line:String(a[1]||'').slice(0,LINE_MAX)}));
    if(items.length)showCard(items,true);
  }catch(e){}
}

/* ---------- 明信片上「屬於我的記憶」也留一份在這台電腦 ---------- */
const MEM_KEY='lingling50-memories';
let memories=[];try{memories=JSON.parse(localStorage.getItem(MEM_KEY)||'[]')||[]}catch(e){memories=[]}
if(!Array.isArray(memories))memories=[];
function saveMem(){try{localStorage.setItem(MEM_KEY,JSON.stringify(memories))}catch(e){}}
function recordMemories(items){
  items.forEach(it=>{const line=(it.line||'').trim();
    memories=memories.filter(m=>!(m.s===SID&&m.name===it.name));          /* 同一位觀眾重做明信片，只留最後一次 */
    memories.push({name:it.name,line,at:Date.now(),s:SID})});
  saveMem();
}
/* 請瀏覽器不要自動清掉這個網站的資料 */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

/* ---------- 管理：網址後面加 ?admin 才會出現 ----------
   可以下載 Excel 能開的 CSV、下載／匯入完整備份、清空資料。 */
if(PARAMS.has('admin'))(function admin(){
  const fmt=t=>{const d=new Date(t);return isNaN(d)?'':`${d.getFullYear()}/${pad2(d.getMonth()+1)}/${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`};
  const csvCell=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const csv=rows=>'﻿'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
  const stamp=()=>{const d=new Date();return `${d.getFullYear()}${pad2(d.getMonth()+1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}`};
  function download(name,text,type){const b=new Blob([text],{type});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
  const box=document.createElement('div');
  box.style.cssText='position:fixed;right:12px;bottom:12px;z-index:60;background:#fff;border:1.5px solid var(--blue);padding:12px 14px;display:grid;gap:8px;font-size:13px;color:var(--blue);max-width:280px;box-shadow:0 6px 18px rgba(0,0,0,.18)';
  box.innerHTML='<b style="color:var(--orange);letter-spacing:.1em">資料管理</b><span id="admStat"></span>'+
    '<button class="btn" id="admAns" type="button">下載觀眾答案（CSV）</button>'+
    '<button class="btn" id="admMem" type="button">下載明信片記憶（CSV）</button>'+
    '<button class="btn" id="admBak" type="button">下載完整備份</button>'+
    '<label class="btn" style="text-align:center">匯入備份<input id="admImp" type="file" accept=".json,application/json" hidden></label>'+
    '<button class="btn" id="admClr" type="button" style="border-color:var(--orange);color:var(--orange)">清空所有資料</button>'+
    '<span id="admMsg" role="status"></span>';
  document.body.appendChild(box);
  const msg=t=>{box.querySelector('#admMsg').textContent=t};
  function stat(){const n=Object.values(pool).reduce((a,l)=>a+(l||[]).filter(x=>x&&x.t).length,0);box.querySelector('#admStat').textContent=`答案 ${n} 則・明信片記憶 ${memories.filter(m=>m.line).length} 則`}
  stat();
  box.querySelector('#admAns').addEventListener('click',()=>{
    const rows=[['戶號','聲音','類別','觀眾寫的','時間','觀眾場次']];
    houses.forEach(h=>(pool[h.name]||[]).filter(a=>a&&a.t).sort((a,b)=>a.at-b.at).forEach(a=>rows.push([h.no,h.name,h.category,a.t,fmt(a.at),a.s])));
    Object.keys(pool).filter(n=>!houseBy(n)).forEach(n=>(pool[n]||[]).filter(a=>a&&a.t).forEach(a=>rows.push(['',n,'',a.t,fmt(a.at),a.s])));
    download(`聆鈴五0_觀眾答案_${stamp()}.csv`,csv(rows),'text/csv;charset=utf-8');msg(`已下載 ${rows.length-1} 則答案`);
  });
  box.querySelector('#admMem').addEventListener('click',()=>{
    const rows=[['聲音','屬於我的記憶','時間','觀眾場次']];
    memories.slice().sort((a,b)=>a.at-b.at).forEach(m=>rows.push([m.name,m.line,fmt(m.at),m.s]));
    download(`聆鈴五0_明信片記憶_${stamp()}.csv`,csv(rows),'text/csv;charset=utf-8');msg(`已下載 ${rows.length-1} 則記憶`);
  });
  box.querySelector('#admBak').addEventListener('click',()=>{
    download(`聆鈴五0_備份_${stamp()}.json`,JSON.stringify({app:'lingling50',v:1,at:Date.now(),pool,memories},null,1),'application/json');msg('已下載完整備份');
  });
  box.querySelector('#admImp').addEventListener('change',async e=>{
    const f=e.target.files&&e.target.files[0];if(!f)return;
    try{const d=JSON.parse(await f.text());if(!d||d.app!=='lingling50')throw 0;
      let add=0;
      Object.entries(d.pool||{}).forEach(([n,l])=>{const cur=pool[n]=pool[n]||[];(l||[]).forEach(a=>{if(a&&a.t&&!cur.some(x=>x.t===a.t&&x.at===a.at)){cur.push(a);add++}})});
      (d.memories||[]).forEach(m=>{if(m&&m.name&&!memories.some(x=>x.s===m.s&&x.name===m.name&&x.at===m.at)){memories.push(m);add++}});
      savePool();saveMem();stat();buildStreet();msg(`匯入完成，新增 ${add} 筆（重複的會自動略過）`);
    }catch(err){msg('這個檔案不是聆鈴五0的備份檔')}
    e.target.value='';
  });
  let armed=0;
  box.querySelector('#admClr').addEventListener('click',ev=>{
    if(Date.now()-armed>4000){armed=Date.now();msg('確定要清空？4 秒內再按一次。建議先下載完整備份。');return}
    pool={};memories=[];savePool();saveMem();stat();buildStreet();msg('已清空');armed=0;
  });
})();

/* ---------- 鍵盤 ---------- */
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!$('cardWrap').hidden){closeCard();return}
    if(!$('envWrap').hidden){closeEnv();return}
    if(!$('boardWrap').hidden){$('boardWrap').hidden=true;return}
    if(!letterWrap.hidden){closeLetter();return}
    if(!scene.hidden){backToStreet();return}
    return;
  }
  if(scene.hidden)return;
  const tag=(e.target.tagName||'').toLowerCase();if(['input','textarea','select'].includes(tag)||!letterWrap.hidden)return;
  if((e.code==='Space'||e.key==='Enter')&&tag!=='button'&&phase==='ready'){e.preventDefault();ring()}
});

/* ---------- 展覽用：換下一位觀眾 ---------- */
/* 有人在用的時候絕對不刷新；IDLE 秒（預設 300 = 5 分鐘）完全沒人操作，才重新整理回到「戴上耳機」那頁 */
const IDLE=Math.max(30,parseFloat(PARAMS.get('idle')||'300'))*1000;
function resetVisitor(){
  clearTimers();stopMedia();phase='off';media.style.visibility='hidden';
  ['letterWrap','boardWrap','envWrap','cardWrap'].forEach(id=>{$(id).hidden=true});
  env=[];saveEnv();updateEnvCount();Object.keys(heardNow).forEach(k=>delete heardNow[k]);SID=Date.now().toString(36);
  if(!scene.hidden){scene.classList.add('gone');scene.hidden=true}
  buildStreet();show($('street'));
  lane.classList.remove('zoom');laneWrap.scrollLeft=0;
}
$('cardDone').addEventListener('click',resetVisitor);
let idleT=null,lastPoke=0;
function idleReload(){
  if(/#card=/.test(location.hash))return poke();
  /* 已經停在最開頭的「戴上耳機」頁、沒人動過 → 不用刷新 */
  const it=document.getElementById('intro'),st=document.getElementById('introStage');
  if(it&&!it.hidden&&st&&st.dataset.step==='0'&&!it.scrollTop)return poke();
  try{env=[];saveEnv()}catch(e){}  /* 信封清空，下一位從頭開始 */
  location.reload();
}
function poke(){lastPoke=Date.now();clearTimeout(idleT);idleT=setTimeout(idleReload,IDLE)}
/* 任何操作（移動滑鼠、點、滾輪、打字、觸控）都算「有人在用」 */
['pointerdown','keydown','input','wheel','touchstart','touchmove'].forEach(ev=>addEventListener(ev,poke,{passive:true,capture:true}));
addEventListener('pointermove',()=>{if(Date.now()-lastPoke>1000)poke()},{passive:true,capture:true});poke();

updateEnvCount();buildStreet();checkHash();
/* ---------- 小地圖（像楓之谷、空洞騎士那種）：房子縮成方塊，白框是目前畫面 ---------- */
const mm=$('minimap'),mmTrack=$('mmTrack'),mmView=$('mmView');
function drawMinimap(){
  if(!mm||!mm.clientWidth)return;const W=mm.clientWidth-8,H=mm.clientHeight-10,total=lane.scrollWidth||1,s=W/total;
  const ox=el=>{let x=0;while(el&&el!==lane){x+=el.offsetLeft;el=el.offsetParent}return x};  /* 不受縮放動畫影響 */
  const maxH=Math.max(...[...lane.querySelectorAll('.bimg')].map(b=>b.offsetHeight),1);
  if(maxH<=1||!lane.scrollWidth)return;  /* 房子的圖還沒載好（高度 0）就先不要畫，保留舊的小地圖 */
  /* 每棟房子用它自己的圖當剪影（同比例縮小） */
  const k=Math.min(s,(H-4)/maxH);
  mmTrack.innerHTML=[...lane.querySelectorAll('.bimg')].map(b=>{const x=ox(b)*s,w=b.offsetWidth*k,h=b.offsetHeight*k,img=b.querySelector('img');
    const src=img?new URL(img.getAttribute('src'),location.href).href:'';const hot=b.querySelector('.slot')?'':' deco';
    return `<b class="mm-b${hot}" style="left:${(x+(b.offsetWidth*s-w)/2).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;--m:url('${src}')"></b>`}).join('');
  updateMinimap();
}
function updateMinimap(){if(!mm||!mm.clientWidth)return;const s=(mm.clientWidth-8)/(lane.scrollWidth||1);
  mmView.style.left=(4+laneWrap.scrollLeft*s)+'px';mmView.style.width=Math.max(10,laneWrap.clientWidth*s)+'px'}
function jumpMinimap(e){const r=mm.getBoundingClientRect(),s=(mm.clientWidth-8)/(lane.scrollWidth||1);
  laneWrap.scrollLeft=(e.clientX-r.left-4)/s-laneWrap.clientWidth/2}
if(mm){
  laneWrap.addEventListener('scroll',()=>requestAnimationFrame(updateMinimap),{passive:true});
  addEventListener('resize',()=>requestAnimationFrame(drawMinimap));addEventListener('load',()=>setTimeout(drawMinimap,350));
  let drag=false;mm.addEventListener('pointerdown',e=>{drag=true;mm.setPointerCapture(e.pointerId);laneWrap.style.scrollBehavior='auto';jumpMinimap(e)});
  mm.addEventListener('pointermove',e=>{if(drag)jumpMinimap(e)});mm.addEventListener('pointerup',()=>{drag=false});
  mm.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){laneWrap.scrollLeft+=(e.key==='ArrowRight'?1:-1)*laneWrap.clientWidth*.5;e.preventDefault()}});
  /* 回到街上會重建房子：圖還沒載好時量不到高度，小地圖會變空的 → 等圖載完再畫一次 */
  const redrawMM=()=>{requestAnimationFrame(drawMinimap);[250,800,2000].forEach(ms=>setTimeout(drawMinimap,ms));
    lane.querySelectorAll('.bimg img').forEach(im=>{if(!im.complete)im.addEventListener('load',()=>requestAnimationFrame(drawMinimap),{once:true})})};
  const _bs=buildStreet;buildStreet=function(){_bs.apply(this,arguments);redrawMM()};
  requestAnimationFrame(drawMinimap);
}
/* 一進來先停在整條街的正中間（房子的圖載完寬度會變，所以載完再對一次；觀眾自己滑過就不再動） */
{let moved=false;const center=()=>{if(!moved)laneWrap.scrollLeft=Math.max(0,(laneWrap.scrollWidth-laneWrap.clientWidth)/2)};
  ['wheel','pointerdown','keydown','touchstart'].forEach(ev=>laneWrap.addEventListener(ev,()=>{moved=true},{passive:true,once:true}));
  requestAnimationFrame(center);addEventListener('load',()=>{center();setTimeout(center,300)})}
/* 測試用：window.__ll50 讓開發時可以直接叫出明信片 */
window.__ll50={houses,showCard,drawFront,drawBack};

/* ---------- 按鈕按下去：整張撕掉的動畫（樣式在 css/style.css 搜尋「撕」） ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('.btn');if(!b||REDUCED)return;
  b.classList.remove('torn');void b.offsetWidth;b.classList.add('torn');setTimeout(()=>b.classList.remove('torn'),650)},true);

/* ---------- LED 跑馬燈：列出目前收錄的聲音 ---------- */
(function led(){
  const track=$('ledTrack');if(!track)return;
  const SPEED=40; /* 每秒移動幾 px，越大越快 */
  const names=houses.map(h=>h.name);
  const STEPS=['1. 隨喜點擊一間房','2. 按下門鈴，聆聽聲音','3. 寫下你聽到了什麼聲音','4. 選擇一~三個喜歡的聲音，加上自己的回憶，完成聲音明信片'];
  const seq=()=>{const s=document.createElement('span');s.className='led-seq';
    /* 只列聲音名稱，每個名稱前面一個小圈圈 */
    /* 每一輪最前面放標題（想改字就改這裡） */
    /* 「台灣日常聲音收藏」移到上方橫幅 logo 右邊 */
    const t2=document.createElement('b');t2.className='led-title';t2.textContent='使用滑鼠滾輪上下探索城市';s.append(document.createElement('i'),t2);
    /* 聲音清單拿掉，改成操作步驟（想改字就改 STEPS） */
    STEPS.forEach(n=>{const d=document.createElement('i');s.append(d,n)});
    return s};
  track.append(seq(),seq());
  const fit=()=>{const w=track.firstChild.getBoundingClientRect().width;if(!w)return;
    track.style.setProperty('--led-w',w+'px');track.style.animationDuration=(w/SPEED)+'s'};
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(fit);addEventListener('resize',fit);
/* ---------- 背景房子：複製前面的房子，變成藍色調放在後面，捲動時移動得比較慢（視差）
   BACK.speed：跟前面房子比的移動速度（0～1，越小越慢、感覺越遠）
   BACK.scale：大小（前面房子的幾倍） ---------- */
const BACK={speed:.25,scale:.72,dark:[132,172,222],light:[222,235,248]}; /* dark、light：後排房子最深和最淺的顏色（RGB），越接近 255 越淡 */
const backTint={};
function tintBack(src,cb){
  if(backTint[src])return cb(backTint[src]);
  const img=new Image();img.onload=()=>{try{
    const H=Math.min(img.naturalHeight,700),W=Math.round(img.naturalWidth*H/img.naturalHeight);
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(img,0,0,W,H);
    const d=x.getImageData(0,0,W,H),p=d.data,[r0,g0,b0]=BACK.dark,[r1,g1,b1]=BACK.light;
    for(let i=0;i<p.length;i+=4){const t=Math.min(1,(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/235);p[i]=r0+(r1-r0)*t;p[i+1]=g0+(g1-g0)*t;p[i+2]=b0+(b1-b0)*t}
    x.putImageData(d,0,0);backTint[src]=c.toDataURL('image/webp',.85);
  }catch(e){backTint[src]=src}cb(backTint[src])};img.onerror=()=>cb(src);img.src=src;
}
function buildBack(){
  let row=$('backrow');
  if(!row){row=document.createElement('div');row.id='backrow';row.className='backrow';row.setAttribute('aria-hidden','true');laneWrap.parentNode.insertBefore(row,laneWrap)}
  const src=[...lane.querySelectorAll('.bimg>img')].filter(im=>im.offsetHeight&&!/truck|stall|sale|temple|b-mrt|b-bus|b-mk|b-krt/.test(im.src)).map(im=>({src:im.src,r:im.offsetWidth/im.offsetHeight,h:im.offsetHeight}));
  if(!src.length)return;
  const need=Math.max(0,lane.scrollWidth-laneWrap.clientWidth)*BACK.speed+laneWrap.clientWidth+300;
  row.innerHTML='';let w=0,k=0;const order=src.slice().sort(()=>Math.random()-.5);
  while(w<need&&k<300){const s=order[k%order.length];const hh=s.h*BACK.scale*(.85+Math.random()*.4);
    const im=document.createElement('img');im.alt='';im.draggable=false;im.style.height=hh.toFixed(1)+'px';im.style.width=(s.r*hh).toFixed(1)+'px';tintBack(s.src,u=>{im.src=u});row.appendChild(im);w+=s.r*hh;k++}
  moveBack();
}
function moveBack(){const row=$('backrow');if(row)row.style.transform=`translate3d(${(-laneWrap.scrollLeft*BACK.speed).toFixed(1)}px,0,0)`}
laneWrap.addEventListener('scroll',moveBack,{passive:true});
{const _bs2=buildStreet;buildStreet=function(){_bs2.apply(this,arguments);setTimeout(buildBack,120)}}
window.addEventListener('load',()=>setTimeout(buildBack,200));
{let t;window.addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(buildBack,300)})}

/* ---------- 街道背景音（media/street-ambience.m4a，頭尾已經接好，可以無縫循環）
   AMB.vol 音量（0～1）；AMB.fade 淡入淡出幾秒。進房子時淡出，回到街上再淡入。
   瀏覽器規定要先點一下畫面才會有聲音（展覽時可在 Chrome 網址列左邊的設定把「音訊」改成允許，就能一打開就播） ---------- */
const AMB={src:'media/street-ambience.m4a',vol:.6,fade:1.5};
const amb=(()=>{let ctx,gain,src,want=true,ready=false;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return{on(){},off(){}};
  ctx=new AC();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
  fetch(AMB.src).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(buf=>{
    src=ctx.createBufferSource();src.buffer=buf;src.loop=true;src.connect(gain);src.start();ready=true;if(want)ramp(AMB.vol*MASTER*USER)}).catch(()=>{});
  function ramp(v){const t=ctx.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(gain.gain.value,t);gain.gain.linearRampToValueAtTime(v,t+AMB.fade)}
  const wake=()=>{if(ctx.state==='suspended')ctx.resume().then(()=>{if(ready&&want)ramp(AMB.vol*MASTER*USER)})};
  ['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,wake,{passive:true}));
  return{on(){want=true;wake();if(ready)ramp(AMB.vol*MASTER*USER)},off(){want=false;if(ready)ramp(0)},
    set(){if(ready&&want){const t=ctx.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(AMB.vol*MASTER*USER,t,.05)}}};
})();
/* 信隨滑鼠位置稍微晃動（SWAY.move 移動幾 px、SWAY.tilt 轉幾度） */
const SWAY={move:8,tilt:1.6};
{const L=letterWrap.querySelector('.letter');
 if(L&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  letterWrap.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const nx=e.clientX/innerWidth*2-1,ny=e.clientY/innerHeight*2-1;
    L.style.setProperty('--sx',(nx*SWAY.move).toFixed(1)+'px');L.style.setProperty('--sy',(ny*SWAY.move*.6).toFixed(1)+'px');L.style.setProperty('--sr',(nx*SWAY.tilt).toFixed(2)+'deg')});
  letterWrap.addEventListener('pointerleave',()=>{['--sx','--sy','--sr'].forEach(k=>L.style.removeProperty(k))});
 }}
/* 「有一封信投進信箱了」一直留著，直到按下信箱 */
$('mailbox').addEventListener('click',()=>{if(!$('toast').hidden)hideToast()});
/* 門鈴可以按的時候，門鈴上方一直顯示「點擊門鈴」（取代原本的發光） */
{const hint=$('bellHint');let enterAt=0,wasHidden=true;
 /* 進入門口頁面 2 秒後才跳出（HINT_DELAY 毫秒） */
 const HINT_DELAY=2000;
 const sync=()=>{if(!hint)return;if(wasHidden&&!scene.hidden)enterAt=Date.now();wasHidden=scene.hidden;
   const on=bell.classList.contains('ready')&&!scene.hidden&&letterWrap.hidden&&Date.now()-enterAt>=HINT_DELAY;
   if(on){const r=bell.getBoundingClientRect();if(!r.width)return;hint.style.left=(r.left+r.width/2)+'px';hint.style.top=r.top+'px';
     if(hint.hidden){hint.hidden=false;requestAnimationFrame(()=>requestAnimationFrame(()=>hint.classList.add('on')))}}
   else{hint.classList.remove('on');hint.hidden=true}};
 const mo=new MutationObserver(()=>setTimeout(sync,60));
 mo.observe(bell,{attributes:true,attributeFilter:['class']});mo.observe(scene,{attributes:true,attributeFilter:['hidden','class']});mo.observe(letterWrap,{attributes:true,attributeFilter:['hidden']});
 addEventListener('resize',sync);setInterval(sync,250);}
/* ---------- 機車：偶爾從路中間騎過去（由右往左）
   SCOOTER.every 隔幾秒出現一次（最短～最長）、SCOOTER.ride 騎過畫面要幾秒、SCOOTER.h 高度（樓層單位） ---------- */
const SCOOTER={imgs:['art/scooter1.webp','art/scooter2.webp','art/scooter3.webp'],every:[18,35],ride:[5,8],h:.72};
{const area=laneWrap.parentNode;let t;
 const go=()=>{clearTimeout(t);t=setTimeout(go,(SCOOTER.every[0]+Math.random()*(SCOOTER.every[1]-SCOOTER.every[0]))*1000);
   if(document.hidden||!scene.hidden||!letterWrap.hidden||lane.classList.contains('zoom'))return;
   const im=document.createElement('img');im.className='scooter';im.alt='';im.setAttribute('aria-hidden','true');im.draggable=false;
   im.src=SCOOTER.imgs[Math.floor(Math.random()*SCOOTER.imgs.length)];im.style.height=`calc(var(--uh) * ${SCOOTER.h})`;
   const d=SCOOTER.ride[0]+Math.random()*(SCOOTER.ride[1]-SCOOTER.ride[0]);im.style.animationDuration=d.toFixed(1)+'s, .55s';
   im.addEventListener('animationend',e=>{if(e.animationName==='scooterRide')im.remove()});area.appendChild(im)};
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)t=setTimeout(go,8000)}
/* 左邊音量桿：調整整個網站的音量（影片＋街道背景音），每次打開都在中間 */
{const box=$('volctl'),r=$('volRange'),ic=$('volIcon');
 if(box&&r){
  const paint=()=>{r.value=Math.round(USER*50);r.style.setProperty('--p',r.value+'%');box.classList.toggle('mute',USER===0);r.setAttribute('aria-valuetext',r.value+'%')};
  const apply=()=>{document.querySelectorAll('video[data-base]').forEach(v=>{v.volume=vidVol(+v.dataset.base||1)});amb.set();paint()};
  let last=USER||1;
  r.addEventListener('input',()=>{USER=r.value/50;if(USER>0)last=USER;apply()});
  if(ic)ic.addEventListener('click',()=>{USER=USER>0?0:last;apply()});
  paint();
 }}
{const _oh=openHouse;openHouse=function(){amb.off();return _oh.apply(this,arguments)};
 const _bt=backToStreet;backToStreet=function(){const r=_bt.apply(this,arguments);amb.on();bellTip('');return r}}
/* 回到街道時，如果剛剛有新的信放進信封：右上「我的信封」下面彈出「有新的信件」（三個滿了改成「編輯屬於你的回憶」），2 秒後收回去 */
{const tip=document.createElement('div');tip.className='env-tip';tip.setAttribute('role','status');tip.hidden=true;tip.innerHTML='<p>有新的信件</p>';document.body.appendChild(tip);
 const eb=$('envBtn');let tipT=0;const place=()=>{const r=eb.getBoundingClientRect();tip.style.right=Math.max(8,innerWidth-r.right-6)+'px';tip.style.top=(r.bottom+26)+'px';
   tip.style.setProperty('--ax',Math.max(18,r.width/2+6)+'px')};
 const _b2=backToStreet;backToStreet=function(){const r=_b2.apply(this,arguments);
   if(newMail&&env.length){newMail=false;clearTimeout(tipT);tipT=setTimeout(()=>{tip.querySelector('p').textContent=env.length>=ENV_MAX?'編輯屬於你的回憶':'有新的信件';place();tip.hidden=false;tip.classList.remove('on','off');void tip.offsetWidth;tip.classList.add('on');
     tipT=setTimeout(()=>{tip.classList.add('off');tipT=setTimeout(()=>{tip.hidden=true;tip.classList.remove('on','off')},350)},2000)},450)}else newMail=false;return r};
 eb.addEventListener('click',()=>{clearTimeout(tipT);tip.hidden=true;tip.classList.remove('on','off')});addEventListener('resize',()=>{if(!tip.hidden)place()})}
})();

/* ---------- 一天的循環：白天 → 黃昏 → 夜晚，每 10 分鐘換一次 ----------
   測試用：網址後面加 ?time=night（固定夜晚，也可以 day、dusk），或 ?cycle=20（每 20 秒換一次） */
(function timeOfDay(){
  /* 清晨 → 白天 → 黃昏 → 夜晚，每一段 10 分鐘（SEC）。只想要白天就改成 ['day'] */
  const P=['day']; /* 目前只用白天。想恢復四段循環，改成 ['dawn','day','dusk','night'] */
  {const sky=$('sky');if(sky&&!sky.querySelector('.sky-dawn')){const d=document.createElement('div');d.className='sky-dawn';sky.prepend(d)}}
  const q=new URLSearchParams(location.search);
  const force=q.get('time');
  const SEC=Math.max(5,+q.get('cycle')||600); /* 每一段幾秒：600 = 10 分鐘 */
  document.body.style.setProperty('--tod-fade',Math.min(40,SEC*.4)+'s');
  const set=()=>{document.body.dataset.time=P.includes(force)?force:P[Math.floor(Date.now()/1000/SEC)%P.length]};
  set();requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.add('tod-ready')));
  if(!P.includes(force))setInterval(set,3000);
})();
})();

/* ---------- 游標：logo 的〇，按住會像壓下去一樣慢慢變小，放開彈回來 ---------- */
(function cursor(){
  if(!matchMedia('(pointer:fine)').matches)return;   /* 手機、平板不用 */
  const MIN=.55;   /* 按到底縮到多小（1 = 原本大小） */
  const c=document.createElement('div');c.className='cur';c.setAttribute('aria-hidden','true');c.innerHTML='<b><i></i><i></i></b>';const spin=c.firstChild;let lastHot=null;
  document.body.appendChild(c);document.documentElement.classList.add('own-cursor');
  const HOT='a,button:not([disabled]),[role="button"]:not([aria-disabled="true"]),label,select,summary,.slot,.flip,.unit,[onclick]';
  const TXT='input[type="text"],input:not([type]),textarea,[contenteditable]';
  let x=-100,y=-100,raf=0;
  const draw=()=>{raf=0;c.style.transform=`translate(${x}px,${y}px)`};
  addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    x=e.clientX;y=e.clientY;c.classList.add('on');if(!raf)raf=requestAnimationFrame(draw);
    const t=e.target instanceof Element?e.target:null;
    const h=t&&t.closest(HOT);c.classList.toggle('hot',!!h);
    /* 移到一個新的可以按的東西上：快速順時針轉一圈 */
    if(h&&h!==lastHot){spin.classList.remove('spin');void spin.offsetWidth;spin.classList.add('spin')}
    lastHot=h;c.classList.toggle('text',!!(t&&t.closest(TXT)));
  },{passive:true});
  document.addEventListener('mouseleave',()=>c.classList.remove('on'));
  addEventListener('blur',()=>c.classList.remove('on'));
  addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;c.classList.remove('up');c.classList.add('down');c.style.setProperty('--s',MIN)});
  const release=()=>{c.classList.remove('down');c.classList.add('up');c.style.setProperty('--s',1)};
  addEventListener('pointerup',release);addEventListener('pointercancel',release);
})();

/* 按上方橫幅的 logo：重新整理頁面 */
/* 展覽中不讓點 logo 就刷新（觀眾誤按會清掉進度）：在房子裡就回到街上，在街上就不動 */
(function(){const a=document.getElementById('brandLink');if(a){a.title='聆鈴五〇';a.setAttribute('aria-label','聆鈴五〇');a.addEventListener('click',e=>{e.preventDefault();if(!scene.hidden)backToStreet()})}})();


/* ---------- INTRO：使用說明。讀取完先出現，滾輪往下一頁一頁看（ㄅ→ㄆ→ㄇ→ㄈ→ㄉ），看完自動進到街道 ---------- */
(function(){const intro=document.getElementById('intro'),st=document.getElementById('introStage');if(!intro||!st)return;
  let open=true;const bs=[...st.querySelectorAll('.i-b')];
  /* ㄆ：跟主頁一樣，一間一間房子分開變橘（用 data/city.js 每棟的 slots 切開） */
  bs.forEach(b=>{const im=b.querySelector('img');if(!im)return;const src=im.getAttribute('src');b.querySelectorAll('.hot').forEach(x=>x.remove());
    const id=(src.match(/([^/]+)\.webp$/)||[])[1],def=window.CITY&&CITY.buildings&&CITY.buildings[id],abs=new URL(src,location.href).href;
    (def&&def.slots||[{x:0,y:0,w:1,h:1}]).forEach(s=>{const h=document.createElement('span');h.className='hot';
      Object.assign(h.style,{left:s.x*100+'%',top:s.y*100+'%',width:s.w*100+'%',height:s.h*100+'%'});h.style.setProperty('--m',`url("${abs}")`);
      h.style.setProperty('--mw',(100/s.w)+'%');h.style.setProperty('--mh',(100/s.h)+'%');
      h.style.setProperty('--mx',(s.w<1?s.x/(1-s.w)*100:0)+'%');h.style.setProperty('--my',(s.h<1?s.y/(1-s.h)*100:0)+'%');b.appendChild(h)})});
  const hs=[...st.querySelectorAll('.i-b .hot')];
  /* ㄇ：門鈴用網站上真正的門鈴（複製一份），中間的鈕會配合同心圓間歇按下去 */
  {const src=document.getElementById('bell'),slot=st.querySelector('.i-bell img');
   if(src&&slot){const c=src.cloneNode(true);c.removeAttribute('id');c.classList.remove('ready','hit');c.tabIndex=-1;c.setAttribute('aria-hidden','true');c.disabled=true;slot.replaceWith(c)}}
  /* ㄆ：每 0.7 秒隨機挑一間房子變橘色再回復 */
  const flashT=setInterval(()=>{if(st.dataset.step!=='2')return;const n=1+Math.floor(Math.random()*3);
    for(let k=0;k<n;k++){const b=hs[Math.floor(Math.random()*hs.length)];b.classList.add('on');setTimeout(()=>b.classList.remove('on'),600+Math.random()*400)}},900);
  /* ㄈ、ㄉ 的頁面跟著滑鼠稍微移動 */
  intro.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const nx=e.clientX/innerWidth*2-1,ny=e.clientY/innerHeight*2-1;
    st.style.setProperty('--px',(nx*10).toFixed(1)+'px');st.style.setProperty('--py',(ny*7).toFixed(1)+'px');st.style.setProperty('--pr',(nx*1.2).toFixed(2)+'deg')});
  const close=()=>{if(!open)return;open=false;intro.classList.add('done');clearInterval(flashT);
    setTimeout(()=>{intro.hidden=true},900)};
  const upd=()=>{const t=intro.scrollTop/(intro.clientHeight||1);
    st.style.setProperty('--g',Math.max(0,Math.min(1,t-1)).toFixed(3));st.dataset.step=String(Math.min(5,Math.floor(t+.5)));
    if(t>=5.3)close()};
  /* ㄉ：自動示範「按此編輯明信片」→ 開始打字（INTRO_TEXT 是示範的文字） */
  const INTRO_TEXT='文化，是這個地方的人共同持有的風俗、價值、規範、知識和符號，換句話說，我們生活的一切都是我們的文化，隨著時間積累建構成屬於我們的符號。';
  const pick=document.getElementById('introPick'),ta=document.getElementById('introType'),cnt=document.getElementById('introCount');let demoT=[],demoOn=false;
  const stopDemo=()=>{demoT.forEach(clearTimeout);demoT=[];demoOn=false;if(pick){pick.classList.remove('editing');pick.querySelector('.btn-edit').classList.remove('press')}if(ta)ta.value='';if(cnt)cnt.textContent='0/100';cur.className='i-cur'};
  const cur=document.createElement('span');cur.className='i-cur';cur.setAttribute('aria-hidden','true');if(pick)pick.appendChild(cur);
  const startDemo=()=>{if(demoOn||!pick||!ta)return;demoOn=true;const ed=pick.querySelector('.btn-edit');
    const pr=pick.getBoundingClientRect(),br=ed.getBoundingClientRect();
    cur.style.transition='none';cur.style.left=(pr.width*.92)+'px';cur.style.top=(pr.height+60)+'px';cur.className='i-cur';
    demoT.push(setTimeout(()=>{cur.style.transition='';cur.classList.add('show');cur.style.left=(br.left-pr.left+br.width*.5)+'px';cur.style.top=(br.top-pr.top+br.height*.5)+'px'},450));
    demoT.push(setTimeout(()=>{cur.classList.add('down');ed.classList.add('press')},1250));
    demoT.push(setTimeout(()=>{cur.classList.remove('down');ed.classList.remove('press')},1500));
    demoT.push(setTimeout(()=>{cur.classList.remove('show');const h0=pick.offsetHeight;pick.classList.add('editing');const env=pick.closest('.i-env');if(env)env.style.setProperty('--grow',Math.max(0,pick.offsetHeight-h0)+'px')},1650));
    [...INTRO_TEXT].forEach((ch,i)=>demoT.push(setTimeout(()=>{ta.value=INTRO_TEXT.slice(0,i+1);cnt.textContent=(i+1)+'/100';ta.scrollTop=ta.scrollHeight},2500+i*55)))};
  const _upd=upd;
  intro.addEventListener('scroll',()=>{_upd();if(st.dataset.step==='5')startDemo();else if(demoOn)stopDemo()},{passive:true});upd();
  /* 滑鼠滾輪：往「上」滾 = 下一頁（INTRO_REVERSE 改成 false 就變回往下滾 = 下一頁）。一次滾動只翻一頁 */
  const INTRO_REVERSE=true;let lock=0;
  /* ㄅ：滾輪先讓房子像主頁一樣左右滑（每格 HX_STEP vw，滑到 HX_MAX 再往下一頁） */
  const HX_STEP=8,HX_MAX=24;let hx=0;
  intro.addEventListener('wheel',e=>{if(!open)return;e.preventDefault();const now=Date.now();if(now<lock||Math.abs(e.deltaY)<4)return;
    const dir=(e.deltaY<0?1:-1)*(INTRO_REVERSE?1:-1);const cur=Math.round(intro.scrollTop/intro.clientHeight);
    if(cur===1&&(dir>0?hx<HX_MAX:hx>0)){hx=Math.max(0,Math.min(HX_MAX,hx+dir*HX_STEP));st.style.setProperty('--hx',hx);lock=now+260;return}
    if(cur>=5&&dir>0){close();return}
    intro.scrollTo({top:Math.max(0,cur+dir)*intro.clientHeight,behavior:'smooth'});lock=now+750},{passive:false});
  const skip=document.getElementById('introSkip');if(skip)skip.addEventListener('click',close);
  /* 鍵盤也能翻頁（方向鍵、空白鍵、Page Down），Esc 直接略過 */
  addEventListener('keydown',e=>{if(!open)return;const k=e.key;
    if(['ArrowDown','PageDown',' ','ArrowRight','Enter'].includes(k)){if(st.dataset.step==='5'){close();e.preventDefault();e.stopImmediatePropagation();return}intro.scrollBy({top:innerHeight,behavior:'smooth'});e.preventDefault();e.stopImmediatePropagation()}
    else if(['ArrowUp','PageUp','ArrowLeft'].includes(k)){intro.scrollBy({top:-innerHeight,behavior:'smooth'});e.preventDefault();e.stopImmediatePropagation()}
    else if(k==='Escape'){close();e.stopImmediatePropagation()}},true);
  setTimeout(()=>{try{intro.focus({preventScroll:true})}catch(e){}},400);
})();

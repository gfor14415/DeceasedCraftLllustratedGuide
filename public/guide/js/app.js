
/* ============ 亡者世界 · 生存图鉴 ============ */
(function () {
  "use strict";

  const DATA = window.WZ_DATA;
  const SEED = window.WZ_SEED || { monsters: [], machines: [] };
  let handbook = window.WorkshopBook;
  function mergeHandbookRows() {
    if(!handbook || !Array.isArray(handbook.rows)) return;
    for(const row of handbook.rows){
      const old=SEED.machines.find(m=>m.id===row.id);
      if(!old)SEED.machines.push(row);
      else if(row.id==='mc_refined_storage'){
        old.name=row.name;old.mod=row.mod;old.purpose=row.purpose;old.tips=row.tips;
        old.blockIds=[...new Set(row.blockIds.concat(old.blockIds||[]))];
      }
    }
  }
  mergeHandbookRows();
  // Detail pages share their parent colour even on a direct file:// link.
  const sceneCaps={"green": "#0e1812", "teal": "#0b191e", "orange": "#211916", "sky": "#0f1b29", "blue": "#111a2d", "amber": "#201c14", "red": "#211518", "violet": "#1c1728"};
  function setScene(name){
    const root=document.documentElement;
    if(root.dataset.scene!==name)root.dataset.scene=name;
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=sceneCaps[name]||sceneCaps.green;
  }
  const vehicleScene=group=>group==='船只'?'teal':group?.endsWith('飞机')?'sky':'orange';
  function sceneFor(p){
    const [root,sub,id,group]=p;
    switch(root){
      case 'loot':
        if(sub==='tier')return ({T1:'green',T2:'sky',T3:'violet',T4:'red'})[id]||'green';
        if(sub==='region'||sub==='building'){
          const r=window.WZ_DATA.regions.find(r=>r.id===id);
          if(r)return ({'climate-cold':'sky','climate-hot':'orange','climate-rad':'red','climate-mixed':'teal'})[climateClass(r)]||'green';
        }
        return 'green';
      case 'creatures':case 'monster':case 'monsters':case 'npc':return 'teal';
      case 'gear':
        if(['armor','armors'].includes(sub))return 'sky';
        if(['ammo','ammunition'].includes(sub))return 'amber';
        if(sub==='melee')return 'red';
        if(sub==='trinket'||sub==='trinkets')return 'violet';
        return 'orange';
      case 'gun':return 'orange';
      case 'melee':return 'red';
      case 'armor':return 'sky';
      case 'trinket':return 'violet';
      case 'machine':
        if(sub?.startsWith('tech_'))return 'red';
        if(sub?.startsWith('ie_'))return 'orange';
        return 'blue';
      case 'machines':return 'amber';
      case 'world':
        if(sub==='garage')return vehicleScene(models.get(id)?.group);
        if(sub==='vehicle'||sub==='vehicles')return vehicleScene(id==='group'?group:GUIDE.vehicles.find(x=>x.id===id)?.group);
        if(sub==='vehicle-audit')return 'orange';
        if(sub==='build')return ({rs:'blue',security:'red',ie:'orange'})[id]||'amber';
        if(sub==='tech')return 'blue';
        if(['security','defense','difficulty'].includes(sub))return 'red';
        if(['story','machines'].includes(sub))return 'amber';
        return 'sky';
      case 'item':return 'amber';
      case 'settings':case 'community':case 'me':
        return ['materials','recipes'].includes(sub)?'amber':'violet';
      default:return 'green';
    }
  }

  document.addEventListener("labscene",e=>{if(e.target.matches("wz-lab"))setScene(e.detail)});
  const workshopOpts={recipe:function(id){go(craftHref(id))},section:function(key,line,item){
    const parsed=parseHash(),p=parsed.parts;
    if(p[0]!=='world'||!['tech','security','defense','build'].includes(p[1]))return;
    const meta={
      machines:['机器搭建手册','60 篇教程 · 20 台多方块',''],
      routes:['RS 存储与科技','15 条分步演示','rs'],
      security:['安防与防御工事','19 段动画 · 96 步','security'],
      industry:['沉浸工程','9 条产线 · 接线与管道','ie']
    }[key];
    setScene(({machines:'amber',routes:'blue',security:'red',industry:'orange'})[key]);
    const fromWorld=p[1]!=='build'||parsed.query.has('world');
    renderTopbar({back:fromWorld?'#/world':'#/world/machines',title:key==='security'&&innerWidth<360?'安防工事':meta[0],sub:meta[1]});
    document.title=meta[0]+' · 亡者世界';
    if(!this.mounted){this.mounted=true;return}
    const next=key==='security'&&item?'#/world/'+(fromWorld?'security/':'build/security/')+encodeURIComponent(line)+'/'+encodeURIComponent(item):'#/world/build'+(meta[2]?'/'+meta[2]+'/'+encodeURIComponent(line):'')+(fromWorld?'?world=1':'');
    if(next!==currentHash())try{history.replaceState(history.state,'',next);activeRoute=next}catch(_){}
  }};

  const GUIDE = window.WZ_GUIDES || {
    meta: {}, buildings: {}, story: [], armor: [], guns: [], melee: [],
    trinkets: [], defense: [], vehicles: [], npcs: [], monsters: []
  };
  const oldSpades={melee_apocalypsenow_wooden_shovel:'61BC924DF168AD61',melee_apocalypsenow_stone_shovel:'2356D199A8A054D9'};
  GUIDE.melee=GUIDE.melee.filter(i=>!Object.prototype.hasOwnProperty.call(oldSpades,i.id));
  const TEX = window.WZ_TEXTURES || null;
  const MDIFF = window.WZ_MONSTER_DIFF || { entities: {} };
  const MSPAWN = window.WZ_MONSTER_SPAWN || { entities: {} };
  const HORDE_DATA = window.WZ_HORDE_BUILDINGS || { buildings: [] };
  const MDIFF_INDEX = {}, MSPAWN_INDEX = {}, MDIFF_NAME = {};
  function mdKey(id) {
    let x = String(id || "").toLowerCase();
    if (x.indexOf("ent_") === 0) x = x.slice(4);
    return x;
  }
  function buildDataIndexes() {
    Object.keys(MDIFF.entities || {}).forEach(function (k) {
      const v = MDIFF.entities[k];
      MDIFF_INDEX[k] = v;
      MDIFF_INDEX[k.replace(/[:]/g, "_")] = v;
      if (v && v.name) MDIFF_NAME[String(v.name).replace(/\s/g, "")] = v;
    });
    Object.keys(MSPAWN.entities || {}).forEach(function (k) {
      const v = MSPAWN.entities[k];
      MSPAWN_INDEX[k] = v;
      MSPAWN_INDEX[k.replace(/[:]/g, "_")] = v;
    });
  }
  buildDataIndexes();
  function diffForMonster(m) {
    if (!m) return null;
    return MDIFF_INDEX[mdKey(m.entityId || m.id)] || MDIFF_NAME[String(m.name || "").replace(/\s/g, "")] || null;
  }
  function spawnForMonster(m) {
    if (!m) return null;
    return MSPAWN_INDEX[mdKey(m.entityId || m.id)] || null;
  }
  function hordeForBuilding(bid) {
    const key = String(bid || "");
    return (HORDE_DATA.buildings || []).filter(function (x) { return x.key === key; })[0] || null;
  }
  const STORE_KEY = "wz_guide_v1";
  const THEME_KEY = "wz_theme";

  function getTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (e) {}
    return window.innerWidth < 900 ? "light" : "dark";
  }
  function applyTheme(theme) {
    const t = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    const meta = document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=sceneCaps[document.documentElement.dataset.scene]||sceneCaps.green;
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    return t;
  }
  function getViewMode() {
    try {
      const saved = localStorage.getItem("wz_viewmode");
      if (saved === "pc" || saved === "mobile") return saved;
    } catch (e) {}
    return window.innerWidth >= 900 ? "pc" : "mobile";
  }
  function viewMode() { return document.body.classList.contains("view-pc") ? "pc" : "mobile"; }
  function applyViewMode(m) {
    document.body.classList.toggle("view-pc", m === "pc");
    try { localStorage.setItem("wz_viewmode", m); } catch (e) {}
  }

  if (!DATA) {
    document.getElementById("view").innerHTML =
      '<div class="empty"><div class="em-title">数据未加载</div><div class="em-sub">请确认 data/loot.js 与 index.html 在同一目录结构中。</div></div>';
    return;
  }

  /* ---------------- 图标 ---------------- */

  // Keep the v1 storage key and the original three collections.
  const shelves = [
    ["regions","区域","map","#/loot"], ["buildings","建筑","box","#/world/buildings"],
    ["guns","枪械","crosshair","#/gear/guns"], ["equipment","装备","shield","#/gear"],
    ["monsters","怪物","skull","#/creatures/monsters"], ["items","材料","recipe","#/me/materials"],
    ["ammo","弹药","box","#/gear/ammo"], ["vehicles","载具","car","#/world/vehicles"],
    ["npcs","NPC","users","#/creatures/npcs"], ["defense","安防","shield","#/world/security"],
    ["story","剧情","book","#/world/story"], ["machines","机器","gear","#/machines"]
  ];
  const shelfOf = k => ["armor","melee","trinkets","pieces","attachments"].includes(k) ? "equipment" :
    ["materials","trades","variants"].includes(k) ? "items" : k === "stats" ? "monsters" : k;
  const favKeys = shelves.map(x=>x[0]).filter(k=>k!=="equipment").concat(["armor","melee","trinkets","pieces","attachments","materials","stats","trades","variants"]);
  function cleanFavs(raw) {
    const out={};
    favKeys.forEach(k=>{
      const arr=raw && Array.isArray(raw[k]) ? raw[k] : [];
      out[k]=Array.from(new Set(arr.filter(v=>typeof v==="string" && v.length && v.length<1000)
        .map(v=>k==="armor" && /^ghillie_(grass|sand|snow)$/.test(v)?"ghillie":v)));
    });
    return out;
  }
  function favStar(type,id,name,extra) {
    const on=isFav(type,id);
    return '<button type="button" class="save-star '+(on?'on ':'')+(extra||'')+'" data-action="save-entry" data-fav-type="'+esc(type)+'" data-fav-id="'+esc(id)+'" data-name="'+esc(name||id)+'" aria-label="'+(on?'取消收藏':'收藏')+' '+esc(name||id)+'" aria-pressed="'+on+'" title="'+(on?'取消收藏':'加入基地收藏')+'">'+(on?iconStarFill:icon("star",19))+'</button>';
  }
  let BOOK=window.WZ_CRAFT || { recipes:{}, names:{}, samples:{} };
  const recipeBook=new Map(),armorParts=new Map();
  function materialID(m){return m.tag ? "#"+m.tag : m.id||m.iconItem||m.name}
  function catalogRecipes(){
    const book=window.WZ_CRAFT;
    if(!book)return;
    BOOK=book; recipeBook.clear(); armorParts.clear();
    const registered=new Set();
    const add=(m,key,use)=>{
      const id=materialID(m);
      if(!id)return;
      if(!recipeBook.has(id))recipeBook.set(id,{id,name:m.name||id,iconItem:m.iconItem||m.id,iconImage:m.iconImage,uses:[],keys:new Set()});
      const record=recipeBook.get(id);
      if(!record.keys.has(key)){record.keys.add(key);record.uses.push(use)}
    };
    Object.keys(GUIDE_TYPES).forEach(type=>GUIDE_TYPES[type].data.forEach(item=>{
      (item.pieces||[]).forEach(p=>armorParts.set(p.id,{p,item}));
      if(type==="armor"){
        item.recipes.forEach(piece=>{
          const href=guideDetailHref(type,item.id)+"?piece="+encodeURIComponent(piece.id);
          registered.add(piece.id);
          piece.recipe.materials.forEach(m=>add(m,type+item.id+piece.variant,{type,item,href,sub:piece.variant}));
        });
        return;
      }
      const id=item.iconItem||item.id;
      if(!item.recipe)return;
      registered.add(id);
      const recipes=BOOK.recipes[id]||[item.recipe];
      recipes.forEach(rec=>unpackRecipe(rec).materials.forEach(m=>add(m,type+item.id,{type,item})));
    }));
    for(const [output,recipes] of Object.entries(BOOK.recipes)){
      if(registered.has(output))continue;
      const use={href:craftHref(output),item:{name:getCraftName(output)},sub:recipes[0].station};
      recipes.forEach(r=>r.m.forEach(([m])=>add(materialFromId(m),output,use)));
    }
    for(const [tag,actual] of Object.entries(BOOK.samples)){
      if(!tag.startsWith("#")||!recipeBook.has(tag)||!actual||actual.startsWith("#"))continue;
      const parent=recipeBook.get(tag);
      for(const use of parent.uses)add(materialFromId(actual),use.href||use.type+use.item.id,use);
    }
  }

  function matStar(m){
    const id=m.uses?m.id:materialID(m);
    return id ? favStar(itemIndex.has(id)?"items":"materials",id,m.name) : "";
  }
  function lootRef(id,nbt){
    const rec=itemIndex.get(id);
    if(!nbt||!rec?.nbts.has(nbt))return ["items",id,rec?.name||id];
    const link=GUIDE.lootRefs?.[id]?.[nbt];
    if(link)return [link[0],link[1],nbtLabel(nbt)];
    return ["variants",id+"|"+nbt,nbtLabel(nbt)];
  }
  function statStar(x){
    const m=GUIDE.monsters.find(m=>m.id===x.monsterRef || m.handbookId===x.id);
    return m?favStar("monsters",m.id,m.name):favStar("stats",x.id,x.name);
  }
  const PATHS = {
    grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1"/>',
    radio:'<circle cx="12" cy="9" r="2"/><path d="M8 5a5.7 5.7 0 0 0 0 8M16 5a5.7 5.7 0 0 1 0 8M5 2a10 10 0 0 0 0 14M19 2a10 10 0 0 1 0 14M12 11 8 22m4-11 4 11M10 18h4"/>',
    base:'<path d="M3 10 12 3l9 7v11H3zM9 21v-7h6v7M7 9h10"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9a2.8 2.8 0 1 1 4.4 2.3Q12 12.2 12 14M12 17h.01"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    chevron: '<path d="M9 18l6-6-6-6"/>',
  user: '<path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    star: '<path d="M12 2.6l2.95 5.98 6.6.96-4.78 4.66 1.13 6.57L12 17.66l-5.9 3.1 1.13-6.57L2.45 9.54l6.6-.96L12 2.6z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4 12.5-12.5z"/>',
    trash: '<path d="M3 6h18M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2"/>',
    close: '<path d="M18 6L6 18M6 6l12 12"/>',
    download: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
    skull: '<path d="M12 2a7 7 0 00-7 7v4a3 3 0 003 3h1v4h6v-4h1a3 3 0 003-3V9a7 7 0 00-7-7z"/><circle cx="9" cy="10" r="1.2"/><circle cx="15" cy="10" r="1.2"/><path d="M10 16v3M14 16v3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.34 1.87l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.7 1.7 0 00-1.87-.34 1.7 1.7 0 00-1 1.55V21a2 2 0 11-4 0v-.09a1.7 1.7 0 00-1.11-1.55 1.7 1.7 0 00-1.87.34l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.7 1.7 0 004.6 15a1.7 1.7 0 00-1.55-1H3a2 2 0 110-4h.09A1.7 1.7 0 004.6 9a1.7 1.7 0 00-.34-1.87l-.06-.06a2 2 0 112.83-2.83l.06.06A1.7 1.7 0 009 4.6a1.7 1.7 0 001-1.55V3a2 2 0 114 0v.09a1.7 1.7 0 001 1.55 1.7 1.7 0 001.87-.34l.06-.06a2 2 0 112.83 2.83l-.06.06A1.7 1.7 0 0019.4 9a1.7 1.7 0 001.55 1H21a2 2 0 110 4h-.09a1.7 1.7 0 00-1.51 1z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 016-6h4a6 6 0 016 6v1"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    install: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/>',
    bolt: '<path d="M13 2L3 14h8l-1 8 11-13h-8l1-7z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    alert: '<path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    filter: '<path d="M4 5h16M7 12h10M10 19h4"/>',
    sword: '<path d="M14.5 3.5L21 10l-7 7-2-2 5-5-5-5 2.5-2.5z"/><path d="M3 21l6-6M2 22l3-3"/>',
    gun: '<path d="M3 8h13v4h-3l-2 5H8l1-5H3V8z"/><path d="M16 10h5"/>',
    car: '<path d="M3 16v-3l2-5h14l2 5v3"/><path d="M3 16h18v3H3z"/><circle cx="7" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
    book: '<path d="M4 4h11a3 3 0 013 3v13H7a3 3 0 00-3 3V4z"/><path d="M4 20a3 3 0 013-3h11"/>',
    gem: '<path d="M6 3h12l3 6-9 12L3 9l3-6z"/><path d="M3 9h18M9 3l-3 6 6 12 6-12-3-6"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M2 21v-1a5 5 0 015-5h4a5 5 0 015 5v1"/><path d="M17 11a3 3 0 100-6"/><path d="M22 21v-1a5 5 0 00-3-4.6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    crosshair: '<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    map: '<path d="M9 3l6 2 6-2v16l-6 2-6-2-6 2V5l6-2z"/><path d="M9 3v16M15 5v16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A8.5 8.5 0 1111.2 3 7 7 0 0021 12.8z"/>',
    recipe: '<path d="M4 5h16v14H4z"/><path d="M8 5v14M16 5v14M4 12h16"/>',
    plane: '<path d="M2 16l20-6-20-6 5 6-5 6z"/><path d="M7 10h7"/>',
    ship: '<path d="M3 15h18l-3 5H6l-3-5z"/><path d="M6 15V9h12v6M12 9V3"/>'
  };
  function icon(name, size) {
    const s = size || 20;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (PATHS[name] || "") + "</svg>";
  }
  const iconStarFill = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true">' + PATHS.star + "</svg>";

  /* ---------------- 工具 ---------------- */
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function q(id) { return document.getElementById(id); }
  function fmtPct(v) {
    if (v == null || v === "") return "—";
    const n = Number(v);
    if (!isFinite(n)) return esc(v);
    if (n >= 100) return "100%";
    if (n < 1) return n.toFixed(2) + "%";
    return (Math.round(n * 10) / 10) + "%";
  }
  function fmtNum(v) {
    if (v == null || v === "") return "—";
    return String(v);
  }
  function initial(name) {
    const s = String(name || "?").trim();
    if (!s) return "?";
    return s[0].toUpperCase();
  }

  /* ---------------- 贴图 ---------------- */
  function texIndexOf(id, nbt) {
    if (!TEX) return -1;
    if (nbt && TEX.nbt && TEX.nbt[nbt] !== undefined) return TEX.nbt[nbt];
    if (id && TEX.items && TEX.items[id] !== undefined) return TEX.items[id];
    if (id && TEX.blocks && TEX.blocks[id] !== undefined) return TEX.blocks[id];
    return -1;
  }
  function texStyle(index, size) {
    if (!TEX || index < 0) return "";
    const scale = size / TEX.size;
    const x = (index % TEX.cols) * TEX.size * scale;
    const y = Math.floor(index / TEX.cols) * TEX.size * scale;
    return "background-size:" +
      (TEX.cols * TEX.size * scale) + "px " + (TEX.rows * TEX.size * scale) +
      "px;background-position:-" + x + "px -" + y + "px;image-rendering:pixelated;";
  }
  function texIcon(id, name, nbt, cls, size) {
    const ref=nbt&&GUIDE.lootRefs?.[id]?.[nbt];
    const fromLoot=ref&&(ref[0]==="ammo"?ammoTexture(ref[1]):window.WZ_GUNSMITH?.[ref[0]]?.[ref[1]]?.image);
    const old=GUIDE.legacyImages?.[id], direct=fromLoot||GUIDE.betaIcons?.[id]||old;
    if(typeof direct==="string" && direct.startsWith("./images/")){
      return '<div class="'+cls+' beta-icon'+(old?' legacy-sprite':'')+'" style="width:'+size+'px;height:'+size+'px;background-image:url(\''+esc(direct)+'\')" role="img" aria-label="'+esc(name)+'" title="'+esc(old?"贴图沿用 CB 5.11.19":name)+'"></div>';
    }
    const index = texIndexOf(id, nbt);
    if (index >= 0) {
      return '<div class="' + cls + ' tex" style="width:' + size + "px;height:" + size + "px;" +
        texStyle(index, size) + '" role="img" aria-label="' + esc(name) + '"></div>';
    }
    return '<div class="' + cls + '" aria-hidden="true">' + esc(initial(name)) + "</div>";
  }
  function itemIcon(id, name, nbt, size) {
    return texIcon(id, name, nbt, "item-ico", size || 32);
  }
  function machineIcon(m, size) {
    const pic=handbook?.thumb(m.id);
    if(pic)return '<img width="'+size+'" height="'+size+'" style="object-fit:contain;image-rendering:pixelated" src="'+pic+'" alt="">';
    const bid = (m.blockIds || [])[0];
    const index = bid ? texIndexOf(bid, null) : -1;
    if (index >= 0) {
      return '<div class="avatar tex" style="width:' + size + "px;height:" + size + "px;" +
        texStyle(index, size) + '" role="img" aria-label="' + esc(m.name) + '"></div>';
    }
    return '<div class="avatar" style="color:var(--amber)">' + icon("gear", size >= 50 ? 26 : 20) + "</div>";
  }
  function firstNbt(rec) {
    if (!rec || !rec.nbts || !rec.nbts.size) return null;
    return Array.from(rec.nbts)[0];
  }
  function nbtLabel(nbt) {
    return String(nbt || "").split("\n").map(function (line) {
      return line.replace(/^附魔:\s*/, "").replace(/^[\s·-]+/, "").trim();
    }).filter(Boolean).join(" · ");
  }
  function mobThumb(m,size,kind) {
    return '<img class="'+kind+' mob-render" loading="lazy" decoding="async" src="'+esc(m.thumb||m.image)+'" alt="'+esc(m.name)+'" width="'+size+'" height="'+size+'">';
  }
  function mobModel(key){
    return '<wz-entity data-entity="'+esc(key)+'"></wz-entity>';
  }
  function monsterAvatar(m, size) {
    if(m.faunaKey)return mobThumb(m,size,"avatar monster-avatar");
    const img = m.thumb || m.image;
    if (img) {
      return '<div class="avatar monster-avatar" style="width:' + size + "px;height:" + size +
        "px;background-image:url('" + esc(img) + "')\" role=\"img\" aria-label=\"" + esc(m.name) + '"></div>';
    }
    return '<div class="avatar" style="color:var(--red)">' + icon("skull", size >= 50 ? 26 : 20) + "</div>";
  }
  function monsterHeroHTML(m) {
    if(m.faunaKey)return mobModel(m.faunaKey);
    if (!m.image) return "";
    const iconClass = /图鉴生物图标|实体贴图/.test(m.imageNote || "") ? " pixel" : "";
    return '<div class="monster-hero"><img class="' + iconClass + '" src="' + esc(m.image) + '" alt="' + esc(m.name) +
      '" loading="lazy" onerror="this.closest(\'.monster-hero\').style.display=\'none\'">' +
      (m.imageNote ? '<div class="monster-hero-note">' + esc(m.imageNote) + "</div>" : "") +
      "</div>";
  }
  function debounce(fn, ms) {
    let t;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(null, args); }, ms || 140);
    };
  }
  function clampPct(p) {
    const n = Number(p);
    if (!isFinite(n)) return 0;
    return Math.max(0, Math.min(100, n));
  }
  function tone(id) {
    return {
      suburb: "#7fc79a", office: "#7ea8c9", hotel: "#b09acb",
      residential: "#66b7a8", retail: "#d98fa6", wasteland: "#e07a5f",
      wild: "#b4d25a", street: "#9aa59c"
    }[id] || "#e0a94a";
  }

  /* ---------------- 状态 ---------------- */
  const DEFAULT_STATE = {
    favorites: cleanFavs(),
    customMonsters: [],
    customMachines: [],
    overrides: { monsters: {}, machines: {} },
    settings: {}
  };
  let state = loadState();
  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const s = JSON.parse(raw);
      return {
        favorites: cleanFavs(s.favorites),
        customMonsters: Array.isArray(s.customMonsters) ? s.customMonsters : [],
        customMachines: Array.isArray(s.customMachines) ? s.customMachines : [],
        overrides: {
          monsters: (s.overrides && s.overrides.monsters) || {},
          machines: (s.overrides && s.overrides.machines) || {}
        },
        settings: s.settings && typeof s.settings==="object" && !Array.isArray(s.settings) ? s.settings : {}
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); return true; }
    catch (e) { toast("无法写入本地存储，请检查可用空间和浏览器权限"); return false; }
  }
  function isFav(type, id) { return state.favorites[type].indexOf(id) >= 0; }
  function toggleFav(type, id, restore) {
    const arr = state.favorites[type];
    const i = arr.indexOf(id);
    let on;
    if (i >= 0) { arr.splice(i, 1); on = false; }
    else { arr.push(id); on = true; }
    const token=type+"|"+id, previous=state.settings.starOrder;
    state.settings.starOrder=(Array.isArray(previous)?previous:[]).filter(k=>k!==token);
    const order=Array.isArray(previous)?previous.indexOf(token):-1;
    if(on && restore) {
      arr.pop();
      arr.splice(restore.index,0,id);
      if(restore.order>=0)state.settings.starOrder.splice(restore.order,0,token);
    } else if(on)state.settings.starOrder.push(token);
    if(!saveState()){
      if(on)arr.splice(arr.indexOf(id),1);else arr.splice(i,0,id);
      state.settings.starOrder=previous;return !on;
    }
    document.querySelectorAll("[data-fav-id]").forEach(function (btn) {
      if (btn.dataset.favId === id && btn.dataset.favType === type) {
        btn.classList.toggle("on", on);
        if (btn.classList.contains("icon-btn")) btn.classList.toggle("accent", on);
        btn.innerHTML = on ? iconStarFill : icon("star");
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.setAttribute("aria-label",(on?"取消收藏":"收藏")+" "+(btn.dataset.name||id));
        btn.title=on?"取消收藏":"加入基地收藏";
        if(on && motion()==="smooth")btn.querySelector("svg")?.animate(
          [{transform:"scale(.72)"},{transform:"scale(1.26) rotate(-9deg)"},{transform:"scale(1)"}],
          {duration:245,easing:"ease-out"}
        );
      }
    });
    toast(on ? (restore?"已恢复收藏":"已加入基地收藏") : "已取消收藏",on?null:()=>{
      if(!isFav(type,id)) toggleFav(type,id,{index:i,order});
    });
    if (location.hash.indexOf("#/me/favorites") === 0) renderFavorites();
    else if(location.hash==="#/me")renderMe();
    return on;
  }

  const ui = {
    lootQuery: "",
    regionQuery: {},
    buildingPart: {},
    monsterQuery: "",
    monsterCat: "全部",
    monsterZone: "全部",
    machineQuery: "",
    machineCat: "全部",
    guideQuery: {},
    guideGroup: {},
    npcTradeOpen: {},
    savedQuery: "",
    itemBack: "#/loot",
    showAllSources: false,
    installPrompt: null,
    lang: (()=>{try{return localStorage.getItem("wz_lang")||"zh"}catch{return "zh"}})()
  };

  /* ---------------- 数据索引 ---------------- */
  // 荒野与街道是战利品表中的分散/子区域，补齐气候与阶级，便于统一配色
  const REGION_FALLBACK = {
    wild: { tier: "T1-T3", climate: "炎热 / 寒冷", note: "T1-T3 均有 · 荒野分散区域（无辐射）" },
    street: { tier: "T1-T3", climate: "炎热 / 寒冷", note: "T1-T3 均有 · 街道正面区域" }
  };
  DATA.regions.forEach(function (r) {
    const f = REGION_FALLBACK[r.id];
    if (!f) return;
    if (!r.tier) r.tier = f.tier;
    if (!r.climate) r.climate = f.climate;
    if (!r.note) r.note = f.note;
  });
  // 出自 FTB 区域介绍章节中被标记为“尸潮建筑”的条目（horde_buildings 分区）
  const HORDE_BUILDINGS = new Set([
    "multi_flatapartment", "multi_flatmedium", "multi_policeapartment", "multi_hospitaldamaged",
    "multi_verticalschool", "multi_taigaresidence", "multi_oasiscondo",
    "multi_gallery", "multi_casino", "multi_sunkenclub", "multi_thering",
    "multi_courtyardofficetower", "multi_filmworkstower", "multi_timbertower",
    "multi_officethefirst", "multi_workshop", "building_policeoffice1", "multi_airforcebase", "multi_nuclearpowerplant",
    "multi_terraceplaza", "multi_gunstore", "multi_hospital", "multi_convenientstore",
    "multi_polyclinic", "multi_communitycenter", "multi_policestation",
    "multi_laboratory", "multi_militarybase", "multi_militaryradiocamp", "multi_pumpjack",
    "multi_workerquarters", "multi_alienresearch", "multi_nuclearpowerplant"
  ]);
  const streetTemplates={
    fountain:"喷泉",fountain_highrise_residential:"住宅区喷泉",fountain_wasteland:"荒地喷泉",
    street_highrise_residential_primary_straight:"住宅区主路",street_highrise_office_secondary_all:"办公区支路",street_highrise_office_all:"办公区街道"
  };
  for (const b of DATA.regions.find(r=>r.id==="street")?.buildings||[]) {
    b.template=b.parts[0]?.id||b.id;
    b.streetLabel=streetTemplates[b.template]||"";
    if (["fountain_highrise_residential","street_highrise_residential_primary_straight"].includes(b.template) && b.parts[0]?.floors[0]?.id==="校车") {
      b.id=b.template+"~bus";
    }
  }
  const gunLootIds = new Set((GUIDE.guns || []).map(function (g) { return g.id; }));
  DATA.regions.forEach(function (r) {
    let entries = 0, containers = 0, floors = 0;
    r.buildings.forEach(function (b) {
      let be = 0, bc = 0, bf = 0;
      let bparts = 0;
      let gunChance = 0;
      b.parts.forEach(function (p) {
        bparts++;
        p.floors.forEach(function (f) {
          bf++;
          f.containers.forEach(function (c) {
            bc++;
            be += c.items.length;
            c.items.forEach(function (it) {
              const id = it[0] || "";
              if (id === "tacz:modern_kinetic_gun" || gunLootIds.has(id)) {
                gunChance = Math.max(gunChance, Number(it[4] || 0));
              }
            });
          });
        });
      });
      b._entries = be; b._containers = bc; b._floors = bf; b._partCount = bparts;
      b._region = r;
      b._horde = HORDE_BUILDINGS.has(b.id) || !!b.horde;
      b._hordeLevel = b.hordeLevel;
      b._gunChance = gunChance;
      b._sizeKind = b.sizeKind || (bparts < 2 ? "small" : (bparts <= 4 ? "medium" : (bparts >= 12 ? "super" : "large")));
      if (b._horde && hordeSkullCount(b) >= 5) b._sizeKind = "super";
      entries += be; containers += bc; floors += bf;
    });
    r._entries = entries; r._containers = containers; r._floors = floors;
  });

  function climateClass(region) {
    if (!region) return "climate-warm";
    if (region.climate === "辐射" || region.id === "wasteland") return "climate-rad";
    if (String(region.climate || "").indexOf("/") >= 0) return "climate-mixed";
    if (region.climate === "炎热") return "climate-hot";
    if (region.climate === "寒冷") return "climate-cold";
    return "climate-warm";
  }
  function climateIcon(region) {
    return climateClass(region) === "climate-rad" ? "☢️" : "";
  }
  function radiationBanner(region) {
    if (!region || climateClass(region) !== "climate-rad") return "";
    return '<div class="rad-banner"><span class="rad-banner-tag">辐射</span> 高辐射区域 · 请穿戴防护服并携带抗辐射药剂</div>';
  }
  function buildingSizeBadges(b) {
    if (b._sizeKind === "super") return '<span class="b-size super" title="超大型建筑（' + b._partCount + ' 区块）">超大型</span>';
    const kinds = { small: ["szdot gray", 1], medium: ["szdot blue", 2], large: ["szdot gold", 3] };
    const kind = kinds[b._sizeKind] || kinds.small;
    let h = '<span class="b-size" title="建筑体型：' + (b._sizeKind === "small" ? "小型" : b._sizeKind === "medium" ? "中型" : "大型") + '（' + b._partCount + " 区块）\">";
    for (let i = 0; i < kind[1]; i++) h += '<i class="' + kind[0] + '"></i>';
    return h + "</span>";
  }
  function hordeSkullCount(b) {
    if (b && b._hordeLevel != null) return Math.max(1, Math.min(5, Number(b._hordeLevel) || 5));
    const parts = Number(b._partCount || 1);
    let n = 2;
    if (parts >= 3) n = 3;
    if (parts >= 6) n = 4;
    if (parts >= 10) n = 5;
    if (b._region && b._region.tier === "T4") n = Math.min(5, n + 1);
    if (b._region && b._region.tier === "T2" && /警|police|派出所/i.test(String(b.name || ""))) n = 3;
    return Math.max(2, Math.min(5, n));
  }
  function buildingHordeBadge(b) {
    if (!b._horde) return "";
    const n = hordeSkullCount(b);
    let h = '<span class="b-horde" title="尸潮建筑：规模 ' + n + '/5，进入后需先清理尸潮才能搜刮">';
    for (let i = 0; i < n; i++) h += itemIcon("minecraft:zombie_head", "僵尸头颅", null, 13);
    return h + "</span>";
  }
  function buildingLootTag(b) {
    if (b._gunChance >= 12) return '<span class="b-loot high">高概率产出枪械</span>';
    if (b._gunChance >= 5) return '<span class="b-loot mid">可能产出枪械</span>';
    if (b._gunChance > 0) return '<span class="b-loot low">少量枪械</span>';
    return "";
  }
  function buildingTitleHTML(b) {
    return '<span class="b-title">' + esc(b.name) + "</span>" + buildingHordeBadge(b) + buildingSizeBadges(b);
  }

  const itemIndex = new Map();
  const buildingList = [];
  const partMap = new Map();
  DATA.regions.forEach(function (r) {
    r.buildings.forEach(function (b) {
      buildingList.push({ region: r, building: b });
      b.parts.forEach(function (p) {
        partMap.set(b.template && b.id!==b.template ? b.id : p.id, { region: r, building: b });
        p.floors.forEach(function (f) {
          f.containers.forEach(function (c) {
            c.items.forEach(function (it) {
              const key = it[0] || "(unknown)";
              let rec = itemIndex.get(key);
              if (!rec) {
                rec = { id: key, name: it[1] || key, names: new Set(), nbts: new Set(), sources: [], bestDrop: 0 };
                itemIndex.set(key, rec);
              }
              if (it[1]) rec.names.add(it[1]);
              if (it[7]) rec.nbts.add(it[7]);
              if (Number(it[4]) > rec.bestDrop) rec.bestDrop = Number(it[4]);
              rec.sources.push({ r: r, b: b, p: p, f: f, c: c, it: it });
            });
          });
        });
      });
    });
  });
  const itemList = Array.from(itemIndex.values());
  itemList.forEach(function (rec) {
    rec.sources.sort(function (a, b) {
      return Number(b.it[4]) - Number(a.it[4]) || (Number(b.it[3]) || 0) - (Number(a.it[3]) || 0);
    });
    rec.search = (rec.name + " " + rec.id + " " + Array.from(rec.nbts).join(" ")).toLowerCase();
  });

  const blockMap = new Map();
  DATA.blocks.forEach(function (b) {
    if (!blockMap.has(b.id)) blockMap.set(b.id, []);
    blockMap.get(b.id).push(b);
  });

  // 机器/怪物合并视图
  function allMonsters() {
    // 只使用整合包实体清单；旧版联网种子中的预览/非刷新怪物不再混入
    const out = [];
    (GUIDE.monsters || []).forEach(function (m) {
      function baseName(v) { return String(v || "").split(" / ")[0].trim(); }
      const idx = out.findIndex(function (x) { return x.id === m.id || baseName(x.name) === baseName(m.name); });
      const ov = state.overrides.monsters[m.id];
      const obj = ov ? Object.assign({}, m, ov, { _override: true }) : Object.assign({}, m, { _guide: true });
      if(ov && (ov.image || ov.thumb)){
        obj.image=ov.image||ov.thumb;
        obj.thumb=ov.thumb||ov.image;
        obj.imageNote=ov.imageNote||"";
        delete obj.faunaKey;
      }
      // 图鉴数据优先于内置种子，避免同名旧条目覆盖新贴图与新分级
      if (idx >= 0) out[idx] = obj; else out.push(obj);
    });
    (state.customMonsters||[]).forEach(m=>{if(!out.some(x=>x.id===m.id))out.push({...m,_custom:true})});
    return out;
  }
  function allMachines() {
    const out = SEED.machines.map(function (m) {
      const ov = state.overrides.machines[m.id];
      return ov ? Object.assign({}, m, ov, { _override: true }) : Object.assign({}, m, { _seed: true });
    });
    state.customMachines.forEach(function (m) {
      out.push(Object.assign({}, m, { _custom: true }));
    });
    return out;
  }
  function findMonster(id) {
    return allMonsters().filter(function (m) { return m.id === id; })[0] || null;
  }
  function findMachine(id) {
    return allMachines().filter(function (m) { return m.id === id; })[0] || null;
  }

  /* ---------------- 图鉴数据类型 ---------------- */
  const GUIDE_TYPES = {
    armor: { title: "护甲套装", list: "#/gear/armor", back: "#/gear", data: GUIDE.armor || [], groupKey: "tier", icon: "shield", subtitle: "护甲套装、部件与套装效果", accent: "#e0a94a" },
    guns: { title: "枪械库", list: "#/gear/guns", back: "#/gear", data: GUIDE.guns || [], groupKey: "type", icon: "crosshair", subtitle: "TACZ 枪械数据：伤害、射速、弹容与弹药", accent: "#7ea8c9" },
    ammo: { title: "弹药库", list: "#/gear/ammo", back: "#/gear", data: GUIDE.ammo || [], groupKey: "type", icon: "box", subtitle: "TACZ 全弹药：合成材料、适用枪械与区域来源", accent: "#e0a94a" },
    melee: { title: "近战兵器库", list: "#/gear/melee", back: "#/gear", data: GUIDE.melee || [], groupKey: "weaponType", icon: "sword", subtitle: "按任务书武器类型分类：斧 / 刀 / 砍刀 / 剑 / 武士刀 / 锤 / 盾牌等", accent: "#e07a5f" },
    trinkets: { title: "饰品收藏", list: "#/gear/trinkets", back: "#/gear", data: GUIDE.trinkets || [], groupKey: "group", icon: "gem", subtitle: "饰品、徽章与收藏品", accent: "#b09acb" },
    defense: { title: "安防与防御工事", list: "#/world/security", back: "#/world", data: GUIDE.defense || [], groupKey: "group", icon: "shield", subtitle: "营地工事、自动警戒、火炮装备与门禁监控", accent: "#7fc79a" },
    vehicles: { title: "载具", list: "#/world/vehicles", back: "#/world", data: GUIDE.vehicles || [], groupKey: "group", icon: "car", subtitle: "民用 / 军用 / 船只 / 飞机", accent: "#7fc79a" },
    story: { title: "剧情故事", list: "#/world/story", back: "#/world", data: GUIDE.story || [], groupKey: "region", icon: "book", subtitle: "新闻首篇已核对 5.11.22 原文，其余沿用 5.11.19 版", accent: "#e0a94a" },
    npcs: { title: "NPC", list: "#/creatures/npcs", back: "#/creatures", data: GUIDE.npcs || [], groupKey: "faction", icon: "users", subtitle: "友军、敌对与雇佣兵", accent: "#7fc79a" }
  };

  const GUIDE_DETAIL_PATHS = {
    armor: "armor", guns: "gun", ammo: "ammo", melee: "melee", trinkets: "trinket",
    vehicles: "vehicles", defense: "defense", story: "story", npcs: "npc"
  };
  function guideDetailHref(type, id) {
    const seg = GUIDE_DETAIL_PATHS[type] || type;
    const base = (type === "vehicles" || type === "story" || type === "defense") ? "#/world/" : type === "npcs" ? "#/creatures/" : "#/gear/";
    return base + seg + "/" + encodeURIComponent(id);
  }

  // Share the home page's scene, key figures and illustrated navigation cards.
  function fieldLabel(section) {
    return '<div class="field-label"><i></i> DECEASEDCRAFT &nbsp; / &nbsp; ' + esc(section) + '</div>';
  }
  function fieldHeader(image, label, title, body, extra) {
    return '<header class="field-home guide-cover">' +
      '<img class="field-bg" alt="" fetchpriority="high" src="' + esc(image) + '">' +
      '<div class="field-front">' + fieldLabel(label) + '<h1>' + esc(title) + '</h1>' + body + '</div>' +
      (extra || "") + '</header>';
  }
  function hubCard(opts) {
    const img = opts.image;
    return '<article class="zone" style="--signal:' + opts.accent + '">' +
      '<button class="zone-open" data-go="' + opts.href + '">' +
      '<img src="' + esc(img) + '" alt="" decoding="async">' +
      '<span class="zone-badge">' + icon(opts.icon, 18) + '</span><strong>' + esc(opts.title) + '</strong>' +
      '<span class="zone-desc">' + esc(opts.sub) + '</span>' +
      '<span class="zone-foot">' + Number(opts.count || 0).toLocaleString() + ' ' + esc(opts.unit || '条') + icon("chevron",18) + '</span></button>' +
      '<button class="expand-zone" data-action="view-poster" aria-label="放大' + esc(opts.title) + '原图" data-img="' + esc(img) + '">⤢</button></article>';
  }
  function hubIntro(image, title, intro, stats, heading) {
    const numbers = stats.map(([n, label]) => '<div><b>' + n.toLocaleString() + '</b><span>' + label + '</span></div>').join("");
    return fieldHeader(image, GUIDE.meta.version, title, '<p>' + intro + '</p>', '<div class="field-stats">' + numbers + '</div>') +
      '<div class="field-tools"><h2>' + heading + '</h2></div>';
  }

  function renderCreaturesHub() {
    renderTopbar({});
    document.title = "生物图鉴 · 亡者世界";
    const monsterCount = allMonsters().length;
    const npcCount = (GUIDE.npcs || []).length;
    q("view").innerHTML =
      hubIntro("./images/covers/wasteland.webp", "生物图鉴", "查看怪物威胁与出没区域，查找幸存者和交易清单。",
        [[monsterCount,"怪物"],[npcCount,"NPC"]], "生物分类") +
      '<div class="hub-block"><div class="zone-grid hub-zones">' +
        hubCard({ href: "#/creatures/monsters", image: bannerFor("monsters"), icon: "skull", title: "怪物", sub: "攻击方式 / 属性 / 刷新区域", count: monsterCount, unit: "种", accent: "#e07a5f" }) +
        hubCard({ href: "#/creatures/npcs", image: (GUIDE.meta.banners||{}).npcs, icon: "users", title: "NPC", sub: "友军 / 敌对 / 雇佣兵", count: npcCount, unit: "个", accent: "#7fc79a" }) +
      "</div></div>" +
      '<div class="section"><div class="guide-note">' + icon("info", 18) + "<div>怪物按自然刷新、尸潮/结构刷新收录；血量、伤害、护甲取自 KubeJS 属性脚本，缺失时保留实测值或「待补充」。</div></div></div>";
  }

  function renderGearHub() {
    renderTopbar({});
    document.title = "装备图鉴 · 亡者世界";
    q("view").innerHTML =
      hubIntro("./images/covers/residential.webp", "装备图鉴", "选护甲与武器，查弹药和配件搭配。",
        [[GUIDE.armor.length,"护甲套装"],[GUIDE.guns.length,"枪械"],[GUIDE.ammo.length,"弹药"],[GUIDE.melee.length,"近战武器"]], "装备分类") +
      '<div class="hub-block"><div class="zone-grid hub-zones">' +
        hubCard({ href: "#/me/recipes", image: "./images/workshop/formula.webp", icon: "recipe", title: "合成配方库", sub: "按成品或工作站查配方", count: Object.keys(BOOK.recipes).length, unit: "种", accent: "#e0a94a" }) +
        hubCard({ href: "#/gear/armor", image: bannerFor("armor"), icon: "shield", title: "护甲套装", sub: "护甲部件与套装效果", count: GUIDE_TYPES.armor.data.length, unit: "套", accent: "#e0a94a" }) +
        hubCard({ href: "#/gear/guns", image: bannerFor("guns"), icon: "crosshair", title: "枪械库", sub: "试射 / 人偶换装 / 武器数据", count: GUIDE_TYPES.guns.data.length, unit: "把", accent: "#7ea8c9" }) +
        hubCard({ href: "#/gear/ammo", image: "./images/guides/bg_ammo.webp", icon: "box", title: "弹药库", sub: "合成材料 / 适用枪械 / 区域来源", count: (GUIDE.ammo || []).length, unit: "种", accent: "#e0a94a" }) +
        hubCard({ href: "#/gear/gunsmith", image: "./images/workshop/bench.jpg", icon: "gear", title: "改枪台", sub: "配件兼容 / 数值对比 / 推荐方案", count: ((window.WZ_GUNSMITH || {}).counts || {}).attachments || 0, unit: "件配件", accent: "#7fc79a" }) +
        hubCard({ href: "#/gear/melee", image: bannerFor("melee"), icon: "sword", title: "近战兵器库", sub: "棒球棒 / 斧 / 刀 / 特殊武器", count: GUIDE_TYPES.melee.data.length, unit: "件", accent: "#e07a5f" }) +
        hubCard({ href: "#/gear/trinkets", image: "./images/covers/hotel.webp", icon: "gem", title: "饰品收藏", sub: "饰品、徽章与收藏", count: GUIDE_TYPES.trinkets.data.length, unit: "件", accent: "#b09acb" }) +
      "</div></div>" +
      '<div class="section"><div class="guide-note">' + icon("info", 18) + "<div>套装效果解析自 <span class=\"mono\">config/armorsets</span>；枪械数据解析自 TACZ 的 index / data 文件；近战按任务书和武器脚本整理，饰品沿用旧图鉴。</div></div></div>";
  }

  function renderChangelog() {
    const logs = window.WZ_CHANGELOG || [];
    renderTopbar({ back: "#/world", title: "更新日志", sub: logs.length + " 个版本" });
    document.title = "更新日志 · 亡者世界";
    q("view").innerHTML =
      '<div class="detail-hero' + heroClass("world") + '"' + heroStyle("world") + '><h1>更新日志</h1><div class="meta"><span class="badge">网站 v0.2.5beta</span><span class="badge">游戏 v5.11.22</span><span class="badge custom">更新日志</span></div><div class="hero-desc" style="margin-top:10px">按版本查看新增内容、平衡调整与修复。最新版本排在最前。</div></div>' +
      '<div class="section log-list">' + logs.map(function (log, i) {
        const cleanTitle = log.title.replace(/^v?[\d.]+\s*(更新日志|更新列表|Patch Notes[^:：]*)?[:：]?/i, "").trim();
        return '<details class="log-item"' + (i < 2 ? " open" : "") + '><summary><span class="log-version">v' + esc(log.version) + '</span><span class="log-title">' + esc(cleanTitle || "版本改动") + '</span><span class="log-count">' + log.items.length + ' 条</span></summary><ul>' + log.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></details>';
      }).join("") + '</div>' +
      '<div class="section"><div class="guide-note">' + icon("info", 18) + '<div>上方为网站更新日志，下方为游戏 v5.11.22 更新日志；旧版记录保留原站署名与说明。</div></div></div>';
  }
  function renderWorldHub() {
    renderTopbar({});
    document.title = "世界图鉴 · 亡者世界";
    q("view").innerHTML =
      hubIntro(bannerFor("world"), "世界图鉴", "查阅世界难度和剧情，规划载具、生产线与基地防御。",
        [[fleet.items.length,"载具模型"],[GUIDE.story.length,"剧情"],[allMachines().length,"机器"],[19,"安防动画"]], "探索世界") +
      '<div class="hub-block"><div class="zone-grid hub-zones">' +
        hubCard({ href: "#/world/vehicles", image: "./images/garage-cover.webp", icon: "car", title: "载具", sub: "3D 模型 / 涂装 / 组装配件", count: fleet.items.length, unit: "个配置", accent: "#7ea8c9" }) +
        hubCard({ href: "#/world/story", image: (GUIDE.meta.banners||{}).story, icon: "book", title: "剧情故事", sub: "新闻 / 各区域笔记与录音", count: GUIDE_TYPES.story.data.length, unit: "篇", accent: "#e0a94a" }) +
        hubCard({ href: "#/world/difficulty", image: (GUIDE.meta.banners||{}).world, icon: "skull", title: "世界难度", sub: "和平 / 简单 / 普通 / 困难 / 末日", count: 5, unit: "级", accent: "#e07a5f" }) +
        hubCard({ href: "#/world/machines", image: "./images/workshop/industrial.webp", icon: "gear", title: "实用机器", sub: "60 篇教程 · 20 台多方块逐层看", count: allMachines().length, unit: "台", accent: "#83b58d" }) +
        hubCard({ href: "#/world/tech", image: "./images/workshop/storage.webp", icon: "gear", title: "科技板块", sub: "RS 存储 / 抽屉 / 管道 / 发电", count: 15, unit: "条", accent: "#e8c15a" }) +
        hubCard({ href: "#/world/security", image: "./images/workshop/perimeter.webp", icon: "shield", title: "安防与防御工事", sub: "自由塔防 / 尸潮联防 / 门禁", count: 19, unit: "段动画", accent: "#ffac73" }) +
        hubCard({ href: "#/world/changelog", image: (GUIDE.meta.banners||{}).home, icon: "book", title: "更新日志", sub: "5.11.0 → 5.11.22 版本改动", count: (window.WZ_CHANGELOG || []).length, unit: "版", accent: "#b09acb" }) +
      "</div></div>" +
      '<div class="section"><div class="guide-note">' + icon("info", 18) + "<div>载具配方来自 MTS / Immersive Aircraft 定义；新闻首篇按 5.11.22 核对，其余剧情书沿用 5.11.19；改枪台方案可用 WZG2- 分享码传递。</div></div></div>";
  }

  /* ---------------- 通用图鉴列表 / 详情 ---------------- */
  function guideGroups(type) {
    if (type === "vehicles") {
      const order = ["民用车辆", "军用车辆", "船只", "民用飞机", "军用飞机", "火车", "其他载具"];
      const present = new Set((GUIDE_TYPES.vehicles.data || []).map(function (x) { return x.group; }));
      return ["全部"].concat(order.filter(function (g) { return present.has(g); }));
    }
    if (type === "melee") {
      const order = ["斧", "刀", "砍刀", "剑", "武士刀", "锤", "棒球棒", "铁锹", "锄", "棍棒", "撬棍", "拳套", "电棍", "盾牌", "镰刀", "其他"];
      const present = new Set((GUIDE_TYPES.melee.data || []).map(function (x) { return x.weaponType; }));
      return ["全部"].concat(order.filter(function (g) { return present.has(g); }));
    }
    const cfg = GUIDE_TYPES[type];
    const set = new Set();
    (cfg.data || []).forEach(function (x) {
      let v = x[cfg.groupKey];
      if (type === "armor" && !v) v = "未分类";
      if (v) set.add(String(v));
    });
    return ["全部"].concat(Array.from(set));
  }
  function guideGroupOf(type, item) {
    let v = item[GUIDE_TYPES[type].groupKey];
    if (type === "armor" && !v) v = "未分类";
    return v ? String(v) : "其他";
  }
  function starsHTML(n,label) {
    const v=Math.max(1,Math.min(5,Number(n)||1));
    return '<span class="star-rating" title="' + esc(label||"") + ' ' + v + '/5">' + "★★★★★".slice(0,v) + "☆☆☆☆☆".slice(0,5-v) + "</span>";
  }
  function renderGunTable() {
    renderTopbar({back:"#/gear/guns", title:"枪械数据表", sub:"按基础伤害排序"});
    document.title="枪械数据表 · 亡者世界";
    const rows=(GUIDE.guns||[]).map(function(g){
      const gs=((window.WZ_GUNSMITH||{}).guns||{})[g.id]||{};
      return {id:g.id,name:g.name,type:g.type,damage:gs.damage!=null?gs.damage:g.damage,rpm:gs.rpm!=null?gs.rpm:g.rpm,mag:gs.mag!=null?gs.mag:g.mag,ammo:gs.ammoName||gs.ammo||g.ammo||"",armor:gs.armorIgnore!=null?gs.armorIgnore:g.armorIgnore,head:gs.headshot||g.headshot,range:gs.range||0,weight:gs.weight||0};
    }).sort(function(a,b){return (b.damage||0)-(a.damage||0)||(b.rpm||0)-(a.rpm||0);});
    q("view").innerHTML=
      '<div class="detail-hero' + heroClass("guns") + '"' + heroStyle("guns") + '><h1>枪械数据表</h1><div class="meta"><span class="badge">'+rows.length+' 把</span><span class="badge custom">TACZ data 同步</span></div><div class="hero-desc" style="margin-top:10px">按基础伤害从高到低排列。左右滑动查看更多参数，点枪名打开详情。</div></div>'+
      '<div class="section"><div class="table-wrap gun-table" tabindex="0" role="region" aria-label="枪械数据，可左右滚动"><table class="data-table"><thead><tr><th>枪械</th><th>类型</th><th>伤害</th><th>RPM</th><th>弹容</th><th>弹药</th><th>穿甲</th><th>爆头</th><th>射程</th><th>重量</th></tr></thead><tbody>'+
      rows.map(function(r){return '<tr data-go="'+guideDetailHref("guns",r.id)+'"><td><div class="gun-name-cell">'+favStar('guns',r.id,r.name)+'<button data-go="'+guideDetailHref("guns",r.id)+'">'+esc(r.name||r.id)+'</button></div></td><td>'+esc(r.type||"")+'</td><td><b>'+fmtNum(r.damage)+'</b></td><td>'+fmtNum(r.rpm)+'</td><td>'+fmtNum(r.mag)+'</td><td>'+esc(r.ammo)+'</td><td>'+Math.round((r.armor||0)*100)+'%</td><td>'+fmtNum(r.head)+'×</td><td>'+fmtNum(r.range)+'</td><td>'+fmtNum(r.weight)+'</td></tr>';}).join("")+
      '</tbody></table></div></div>'+
      '<div class="section"><div class="guide-note">'+icon("info",18)+'<div>枪械表同时导出为「枪械数据表.csv / .html」，可在压缩包根目录查看。</div></div></div>';
  }
  function renderVehicleAudit() {
    renderTopbar({back:"#/world/vehicles", title:"载具补全清单", sub:"按整合包 jsondefs/vehicles 核对"});
    document.title="载具补全清单 · 亡者世界";
    const a=GUIDE.vehicleAudit||{items:[]};
    q("view").innerHTML=
      '<div class="detail-hero has-bg"' + heroStyle("world") + '><h1>载具补全清单</h1><p class="hero-desc">Beta 5.11.22 与 CB 5.11.19 的定义和配方比对。配方索引与载具定义分开统计。</p></div>'+
      '<div class="section"><div class="stat-grid"><div class="stat-box"><b>12</b><span>新增定义</span></div><div class="stat-box"><b>5</b><span>新增配方索引</span></div><div class="stat-box"><b>64</b><span>旧版车型</span></div></div></div>'+
      '<div class="section"><div class="table-wrap"><table class="data-table"><thead><tr><th>载具 ID</th><th>名称</th><th>处理</th><th>并入基础车型</th></tr></thead><tbody>'+
      (a.items||[]).map(function(x){return '<tr><td class="mono">'+esc(x.id)+'</td><td>'+esc(x.name||"")+'</td><td>'+esc(x.status)+'</td><td class="mono">'+esc(x.base||"—")+'</td></tr>';}).join("")+
      '</tbody></table></div></div>'+
      '<div class="section"><div class="guide-note">'+icon("info",18)+'<div>完整清单同时导出为「载具补全清单.csv」，可在压缩包根目录查看。</div></div></div>';
  }
  function renderWorldDifficulty() {
    renderTopbar({back:"#/world", title:"世界难度", sub:(GUIDE.worldDifficulty||{}).basis||""});
    document.title="世界难度 · 亡者世界";
    const wd=GUIDE.worldDifficulty||{levels:[]};
    const DIFF_OVERRIDE = {
      easy: {
        summary: "降低敌人生成与强度，同时提高容器战利品量。",
        penalties: ["全局敌人生成减少 50%", "敌人生命值和伤害减少 50%"],
        rewards: ["所有容器的战利品量增加 25%", "适合前期熟悉地图、枪械与建造"]
      },
      normal: {
        summary: "属于本整合包的标准难度。",
        penalties: ["无额外属性修正"],
        rewards: ["标准敌人强度与掉落", "标准尸潮、感染、辐射与温度机制", "完整体验整合包内容"]
      },
      hard: {
        summary: "重新平衡的高压难度：敌人更强，资源更少，死亡惩罚更重。",
        penalties: [
          "经过重新平衡，所有区域的敌人都更难对付",
          "所有容器的战利品量减少 50%",
          "死亡将扣除通过进食获取的额外生命值上限，需重新进食以恢复",
          "尸潮会更持久、更频繁且更强大"
        ],
        rewards: ["高风险区域与尸潮的挑战体验", "更紧张的资源管理与成长节奏"]
      }
    };
    const levels = (wd.levels || []).map(function (l) { return Object.assign({}, l, DIFF_OVERRIDE[l.id] || {}); });
    q("view").innerHTML=
      '<div class="detail-hero' + heroClass("world") + '"' + heroStyle("world") + '><h1>世界难度</h1><div class="meta"><span class="badge">生存压力</span><span class="badge custom">尸潮 / 感染 / 辐射</span></div><div class="hero-desc" style="margin-top:10px">'+esc(wd.basis||"")+'。数值来自整合包游戏内难度选择界面；末日难度为需指令开启的额外叠加机制。</div></div>'+
      '<div class="section"><div class="difficulty-grid">'+ levels.map(function(l){
        return '<div class="difficulty-card '+esc(l.color||"")+'"><div class="difficulty-name">'+esc(l.name)+(l.requiresCommand?' <span class="badge custom">需指令</span>':'')+'</div><div class="difficulty-sum">'+esc(l.summary)+'</div>'+
          (l.requiresCommand?'<div class="difficulty-command">开启指令：'+esc(l.command||"待补全")+'</div>':'')+
          '<div class="difficulty-block"><b>惩罚 / 限制</b><ul>'+l.penalties.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul></div>'+
          '<div class="difficulty-block"><b>奖励 / 收益</b><ul>'+l.rewards.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul></div>'+
          (l.warning?'<div class="difficulty-warning">'+esc(l.warning)+'</div>':'')+'</div>';
      }).join("")+'</div></div>';
  }
  const libraries = {
    guns: { heading: "枪械目录", unit: "把", hint: "搜索枪名、弹药或 ID", image: bannerFor("guns"),
      actions: [['database','枪械数据表','data-go="#/gear/guntable"'], ['gear','改枪台','data-go="#/gear/gunsmith"']] },
    armor: { heading: "套装目录", unit: "套", hint: "搜索套装、部件或效果", image: bannerFor("armor"),
      actions: [['shield','套装评分与推荐','data-action="armor-analysis"']] },
    ammo: { heading: "弹药目录", unit: "种", hint: "搜索口径、适用枪械或 ID", image: "./images/guides/bg_ammo.webp",
      actions: [['crosshair','枪械库','data-go="#/gear/guns"'], ['recipe','合成材料','data-go="#/me/materials"']] }
  };
  const libraryPageSize = 24;
  const gunIndex = new Map(GUIDE_TYPES.guns.data.map(g => [g.id, g]));
  const ammoIndex = new Map(GUIDE_TYPES.ammo.data.map(a => [a.id, a]));
  function libraryState(type) {
    if (!ui.library) ui.library = {};
    if (!ui.library[type]) ui.library[type] = { group: "全部", query: "", page: 1, compact: false };
    return ui.library[type];
  }
  function ammoFor(g) { return ammoIndex.get(g.ammoId || g.ammo); }
  function libraryResults(type) {
    const st = libraryState(type);
    const norm = v => v.trim().toLowerCase().replace(/[-_.\s×]/g, c => c === '×' ? 'x' : '');
    const key = norm(st.query);
    return GUIDE_TYPES[type].data.filter(g => {
      if (st.group !== "全部" && guideGroupOf(type,g) !== st.group) return false;
      if (!key) return true;
      const words = [g.name, g.id, g.type, g.tier, g.description, g.source, g.effect, g.weaponRequirement, g.ammo, ammoFor(g)?.name];
      g.guns?.forEach(id => words.push(id, gunIndex.get(id)?.name));
      g.pieces?.forEach(p => words.push(p.name,p.id));
      g.bonuses?.forEach(b => words.push(b.description));
      return norm(words.join(" ")).includes(key);
    });
  }
  function libraryArt(type, item, large) {
    const src = type === "ammo" ? ammoTexture(item.id) : item.image;
    if (src) return '<img src="' + esc(src) + '" alt="" decoding="async" ' + (large ? '' : 'loading="lazy"') + '>';
    if (type === "armor" && !GUIDE.betaIcons?.[item.iconItem] && !GUIDE.legacyImages?.[item.iconItem] &&
        texIndexOf(item.iconItem,null) < 0) return icon("shield",large ? 56 : 36);
    return guideThumb(item, large ? 104 : 64, type);
  }
  function librarySummary(type,g) {
    if (type === "guns") return ammoFor(g)?.name || g.ammo || g.description;
    if (type === "armor") return g.description || g.bonuses?.[0]?.description || g.weaponRequirement || "";
    return g.recipe ? (g.recipe.station || "工作台") + " · 产出 ×" + (g.recipe.resultCount || 1) : "暂无合成配方";
  }
  function libraryCard(type,g) {
    let fields;
    if (type === "guns") fields = [["伤害",g.damage],["RPM",g.rpm],["弹容",g.magLabel || g.mag]];
    if (type === "armor") fields = [["护甲",g.armorStats?.armor],["部件",g.pieces.length],["耐久",g.armorStats?.durability]];
    if (type === "ammo") fields = [["堆叠",g.stack],["枪械",g.guns.length],["来源",g.sources.length]];
    const facts = fields.map(([label,n])=>'<span><b>' + esc(fmtNum(n)) + '</b>' + label + '</span>').join("");
    return '<article class="kit-card"><button class="kit-open" data-go="' + guideDetailHref(type,g.id) + '">' +
      '<span class="kit-art">' + libraryArt(type,g,false) + '</span>' +
      '<span class="kit-tag">' + esc(guideRowTag(type,g)) + '</span>' +
      '<span class="kit-text"><strong>' + esc(g.name) + '</strong><span>' + esc(librarySummary(type,g)) + '</span></span>' +
      '<span class="kit-facts">' + facts + '</span></button>' + favStar(type,g.id,g.name) + '</article>';
  }
  function libraryPager(page, pages) {
    if (pages < 2) return "";
    const options = Array.from({length:pages}, (_,i)=>'<option value="' + (i+1) + '"' + (page===i+1 ? ' selected' : '') + '>' + (i+1) + ' / ' + pages + '</option>');
    return '<nav class="kit-pager" aria-label="目录翻页"><button data-step="-1"' + (page===1?' disabled':'') + '>' + icon("back",16) +
      '上一页</button><select aria-label="跳到第几页">' + options.join("") + '</select><button data-step="1"' + (page===pages?' disabled':'') +
      '>下一页' + icon("chevron",16) + '</button></nav>';
  }
  function renderLibrary(type) {
    const cfg = GUIDE_TYPES[type], spec = libraries[type], st = libraryState(type);
    const groups = guideGroups(type);
    if (type === "guns") {
      const order = ["全部","手枪","冲锋枪","步枪","霰弹枪","狙击枪","机枪","重型武器","精确射手步枪"];
      groups.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
    }
    const counts = groups.map(t => t === "全部" ? cfg.data.length : cfg.data.filter(g => guideGroupOf(type,g) === t).length);
    const chips = groups.map((t,i) => '<button data-group="' + esc(t) + '">' + esc(t) + '<small>' + counts[i] + '</small></button>').join("");
    const actions = spec.actions.map(([symbol,label,attr])=>'<button ' + attr + '>' + icon(symbol,17) + label + '</button>').join("");
    const total = cfg.data.length + " " + spec.unit;
    renderTopbar({back:cfg.back, title:cfg.title, sub:total});
    document.title = cfg.title + " · 亡者世界图鉴";
    const view = q("view");
    view.classList.add("library", "library-" + type);
    view.innerHTML = fieldHeader(spec.image, "装备图鉴", cfg.title, '<div class="field-actions">' + actions + '</div>') +
      '<section class="kit-catalog"><div class="field-tools"><h2>' + spec.heading + '<small id="kit-total" role="status"></small></h2>' +
      '<label class="field-query">' + icon("search",18) + '<input id="gear-show-search" type="search" value="' + esc(st.query) +
      '" placeholder="' + spec.hint + '" aria-label="' + spec.hint + '" autocomplete="off" spellcheck="false"></label>' +
      '<div class="kit-mode" role="group" aria-label="显示方式"><button aria-label="卡片视图" title="卡片视图">' + icon("grid",18) +
      '</button><button aria-label="列表视图" title="列表视图">' + icon("list",18) + '</button></div></div>' +
      '<div class="kit-filters"><div class="kit-tabs" id="kit-tabs" role="group" aria-label="按分类筛选">' + chips + '</div>' +
      '<button class="kit-expand" aria-label="展开全部分类" aria-controls="kit-tabs" aria-expanded="false">' + icon("chevron",18) + '</button></div>' +
      '<div id="kit-results"></div></section>';
    const search = q("gear-show-search"), results = q("kit-results");
    const tabs = view.querySelector(".kit-tabs"), modes = view.querySelector(".kit-mode");
    const expand = view.querySelector(".kit-expand");
    function revealFilter() {
      const active = tabs.querySelector('[aria-pressed=true]');
      if (active) tabs.scrollLeft = active.offsetLeft - (tabs.clientWidth - active.offsetWidth)/2;
    }
    function expandFilters(open) {
      tabs.classList.toggle("expanded", open);
      expand.setAttribute("aria-expanded", String(open));
      expand.setAttribute("aria-label", open ? "收起分类" : "展开全部分类");
      if (!open) revealFilter();
    }
    expand.onclick = () => expandFilters(!tabs.classList.contains("expanded"));
    function setMode(compact) {
      st.compact = compact;
      results.classList.toggle("compact",compact);
      Array.from(modes.children).forEach((b,i)=>b.setAttribute("aria-pressed",String(!!i===compact)));
    }
    function paint() {
      const items = libraryResults(type), pages = Math.max(1, Math.ceil(items.length / libraryPageSize));
      st.page = Math.max(1,Math.min(st.page,pages));
      q("kit-total").textContent = items.length + " " + spec.unit;
      const from = (st.page-1)*libraryPageSize;
      results.innerHTML = items.length ?
        '<div class="kit-grid">' + items.slice(from, from+libraryPageSize).map(g=>libraryCard(type,g)).join("") + '</div>' + libraryPager(st.page,pages) :
        '<div class="base-empty">' + icon("search",28) + '<h2>没有匹配的条目</h2><button data-reset>清除搜索和筛选</button></div>';
      for (const b of tabs.children) b.setAttribute("aria-pressed",String(b.dataset.group===st.group));
      revealFilter();
    }
    function turn(page) {
      st.page = page;
      paint();
      view.querySelector(".kit-catalog").scrollIntoView({block:"start",behavior:"instant"});
      results.querySelector(".kit-open")?.focus({preventScroll:true});
    }
    function filter() {
      if (!search.isConnected || search.value === st.query) return;
      st.query = search.value;
      st.page = 1;
      paint();
    }
    search.oncompositionend = filter;
    search.oninput = e => { if (!e.isComposing) filter(); };
    search.onkeydown = e => {
      if (e.key==="Enter" && !e.isComposing && e.keyCode!==229) {
        e.preventDefault(); filter(); search.blur(); results.querySelector(".kit-open")?.click();
      }
    };
    tabs.onclick = e => {
      const btn = e.target.closest("button");
      if (!btn) return;
      expandFilters(false);
      st.group = btn.dataset.group;
      st.page = 1;
      paint();
    };
    modes.onclick = e => {
      const btn = e.target.closest("button");
      if (btn) setMode(btn===modes.lastElementChild);
    };
    results.onclick = e => {
      const btn = e.target.closest("button");
      if (btn?.dataset.step) turn(st.page + Number(btn.dataset.step));
      if (btn?.hasAttribute("data-reset")) {
        st.group = "全部"; st.page = 1; st.query = search.value = ""; paint();
      }
    };
    results.onchange = e => { if (e.target.matches("select")) turn(Number(e.target.value)); };
    setMode(st.compact);
    paint();
  }

  function vehicleGroups() {
    const order = ["民用车辆", "军用车辆", "船只", "民用飞机", "军用飞机", "其他载具", "旧版载具"];
    const present = new Set((GUIDE.vehicles || []).map(function (v) { return v.group; }));
    return order.filter(function (g) { return present.has(g); });
  }
  const VEHICLE_CAT_IMAGES = {
    "民用车辆": "./images/vehicles/categories/civil_cars.webp",
    "民用飞机": "./images/vehicles/categories/civil_aircraft.webp",
    "船只": "./images/vehicles/categories/boats.webp"
  };

  const fleet=window.WZGarage,models=new Map(fleet.items.map(m=>[m.id,m]));
  const paints=fleet.items.reduce((a,x)=>a+x.skins.length,0);
  const modelList="#/world/vehicles";
  const garageState={group:"",q:"",page:1,kind:"all"};
  const archiveLink=id=>guideDetailHref("vehicles",id);
  const modelThumb=(m,s)=>m.id==="oamp:luxorama"&&s===17?"./images/garage-taxi.webp":m.thumb;
  function garageLink(id,skin=0,from=""){
    return "#/world/garage/"+encodeURIComponent(id)+(skin||from?"?skin="+skin+(from?"&from="+encodeURIComponent(from):""):"");
  }
  function vehicleImage(v) {
    const link=fleet.match[v.id];
    return link?modelThumb(models.get(link[0]),link[1]):v.image||"";
  }
  function garageEntry(v){
    const ref=fleet.match[v.id];
    if(!ref)return '<div class="garage-none">当前模型库没有与此档案匹配的车型。</div>';
    const [id,skin]=ref,m=models.get(id);
    return '<button class="garage-entry" data-go="'+esc(garageLink(id,skin,v.id))+'">'+
     '<img alt="" src="'+esc(modelThumb(m,skin))+'"><span><strong>查看 3D 模型</strong><small>'+
     (v.id==='oamp:luxorama_taxi'?'已选出租车涂装':m.skins.length+' 套外观')+(m.kit?' · 可组装':' · 独立飞行器')+
     '</small></span>'+icon('chevron',20)+'</button>';
  }
  function renderVehiclesHub(){
    const tab=parseHash().query.get('tab')==='guides';
    const rows=GUIDE.vehicles,groups=vehicleGroups(),state=garageState;
    renderTopbar({back:"#/world",title:"载具",sub:fleet.items.length+" 个模型配置 · "+rows.length+" 份档案"});
    document.title="载具模型库 · 亡者世界";
    const chosen=models.get('belroftmotors:keeper_fire_chief')||fleet.items[0];
    const shelf=q("view");
    shelf.innerHTML='<section class="garage-main">'+
      '<div class="garage-banner"><img src="./images/garage-cover.webp" alt=""><div><h1>载具模型库</h1>'+
      '<p>'+fleet.items.length+' 个配置 · '+paints.toLocaleString('en-US')+' 套外观</p>'+
      '<button class="garage-open" data-go="'+garageLink(chosen.id)+'">'+icon('box',17)+' 进入 3D 车库</button></div></div>'+
      '<nav class="garage-switch"><button aria-pressed="'+!tab+'" data-go="'+modelList+'">模型库 <span>'+fleet.items.length+'</span></button>'+
      '<button aria-pressed="'+tab+'" data-go="'+modelList+'?tab=guides">档案与配方 <span>'+rows.length+'</span></button></nav>'+
      (tab?'<div class="vehicle-cat-grid">'+groups.map(g=>{
        const list=rows.filter(x=>x.group===g),img=VEHICLE_CAT_IMAGES[g]||list.map(x=>x.image).find(Boolean)||bannerFor("vehicles");
        return '<button class="vehicle-cat" data-go="#/world/vehicles/group/'+encodeURIComponent(g)+'"><img class="vehicle-cat-bg" src="'+esc(img)+'" alt="" loading="lazy"><div class="vehicle-cat-body"><div class="vehicle-cat-name">'+esc(g)+'</div><div class="vehicle-cat-count">'+list.length+' 条档案</div></div></button>'
      }).join('')+'</div><button class="btn ghost block" data-go="#/world/vehicle-audit">查看载具补全清单</button>':
      '<div class="garage-query"><label>'+icon("search",19)+'<input id="fleet-q" value="'+esc(state.q)+'" type="search" placeholder="搜车型、涂装或模组 ID" aria-label="搜索载具模型"></label>'+
      '<select aria-label="筛选模型" id="fleet-kind"><option value="all">全部配置</option><option value="kit">可组装</option><option value="book">有档案</option><option value="archived">旧版</option></select></div>'+
      '<div class="fleet-groups">'+["","民用车辆","军用车辆","民用飞机","军用飞机","船只","拖车"].map(g=>'<button data-group3d="'+g+'" aria-pressed="'+(state.group===g)+'">'+(g||"全部")+'</button>').join("")+'</div>'+
      '<div id="fleet-count"></div><div id="fleet-grid"></div><div id="fleet-pages"></div>')+'</section>';
    if(tab)return;
    const clean=s=>s.toLowerCase().replace(/[\s\-_.·:：/]/g,"");
    const guides=new Set(Object.values(fleet.match).map(x=>x[0]));
    const preferred=['belroftmotors:keeper','qmp_n:leopard2a6','mtsofficialpack:bell206','belroftmotors:corallum_police','belroftmotors:adventure_ambulance','immersive_aircraft:biplane','belroftmotors:trailer_tanker','oamp:luxorama'];
    const catalog=[...preferred.map(id=>models.get(id)).filter(Boolean),...fleet.items.filter(m=>!preferred.includes(m.id))];
    const renderGrid=()=>{
      setScene(vehicleScene(state.group));
      const term=clean(state.q);
      const found=catalog.filter(m=>(!state.group||state.group===m.group)&&
        (state.kind==="all"||state.kind==="kit"&&m.kit||state.kind==="book"&&guides.has(m.id)||state.kind==="archived"&&m.legacy)&&
        (!term||[m.title,m.id,...m.skins].some(s=>clean(s).includes(term))));
      const limit=18,pages=Math.max(1,Math.ceil(found.length/limit));
      state.page=Math.min(pages,Math.max(1,state.page));
      q('fleet-count').textContent=found.length+' 个配置'+(found.some(m=>m.legacy)?'　·　旧版模型仅供查看':'');
      q('fleet-grid').innerHTML=found.slice((state.page-1)*limit,state.page*limit).map(m=>{
        const skin=term?Math.max(0,m.skins.findIndex(s=>clean(s).includes(term))):0;
        return '<button class="fleet-card" data-go="'+garageLink(m.id,skin)+'">'+
         '<span class="fleet-picture"><img loading="lazy" alt="" src="'+esc(modelThumb(m,skin))+'">'+(m.legacy?'<em>旧版</em>':'')+'</span>'+
         '<b>'+esc(m.title)+'</b><small>'+m.skins.length+' 套外观'+(m.kit?' · 可组装':' · 飞行器')+'</small></button>'
      }).join('')||'<button class="fleet-empty" data-clear3d>没有匹配的车型，点此清除筛选</button>';
      q('fleet-pages').innerHTML=pages<=1?'':'<button data-page3d="-1" '+(state.page===1?'disabled':'')+'>上一页</button><span>'+state.page+' / '+pages+'</span><button data-page3d="1" '+(state.page===pages?'disabled':'')+'>下一页</button>';
      for(const b of shelf.querySelectorAll('[data-group3d]'))b.setAttribute('aria-pressed',String(state.group===b.dataset.group3d));
    };
    q('fleet-kind').value=state.kind;
    q('fleet-q').oninput=e=>{state.q=e.target.value;state.page=1;renderGrid()};
    q('fleet-kind').onchange=e=>{state.kind=e.target.value;state.page=1;renderGrid()};
    shelf.querySelector('.garage-main').onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-group3d')){state.group=b.dataset.group3d;state.page=1}
      else if(b.hasAttribute('data-page3d')){state.page+=Number(b.dataset.page3d);shelf.querySelector('.garage-switch').scrollIntoView({block:'start'})}
      else if(b.hasAttribute('data-clear3d')){Object.assign(state,{q:'',kind:'all',page:1,group:''});q('fleet-q').value='';q('fleet-kind').value='all'}
      else return;
      renderGrid()
    };
    renderGrid()
  }
  function renderGarage(id,params){
    const model=models.get(id)||fleet.items[0];
    const from=params.get('from');
    const dest=fleet.match[from]?archiveLink(from):modelList;
    const back=fleet.match[from]?'返回档案':'返回模型库';
    const skin=+params.get('skin');
    renderTopbar({back:dest,title:"载具车库",actions:['<button type="button" class="icon-btn" id="garage-book" data-go="'+modelList+'">选车</button>']});
    const leave=q("topbar").querySelector(".back-btn");leave.id="garage-back";leave.title=back;
    q("view").innerHTML='<section id="garage-frame"><div class="garage-loading">正在载入模型…</div></section>';
    document.title=model.title+' · 载具车库';
    const frame=document.createElement('iframe');
    frame.title='载具查看与组装';
    frame.name=JSON.stringify({id:model.id,skin:model.skins[skin]?skin:0});
    if(window.wzResolve&&!q('wz-pack-end')&&document.readyState==='loading'){
      const area=q('garage-frame');
      document.addEventListener('DOMContentLoaded',()=>{if(area.isConnected)renderGarage(id,params)},{once:true});
      return;
    }
    const packed=q('wz-studio');
    if(packed)frame.srcdoc=JSON.parse(packed.textContent);
    else frame.src='./载具模型库.html';
    q('garage-frame').append(frame);
  }
  window.addEventListener('message',event=>{
    const iframe=document.querySelector('#garage-frame iframe');
    if(!iframe||iframe.contentWindow!==event.source)return;
    const data=event.data||{};
    if(data.kind==='wz-exit'){q('garage-back').click();return}
    const m=models.get(data.id);
    if(data.kind!=='wz-vehicle'||!m||!Number.isInteger(data.skin)||!m.skins[data.skin])return;
    setScene(vehicleScene(m.group));
    document.title=m.title+' · 载具车库';
    const links=Object.entries(fleet.match).filter(([,v])=>v[0]===m.id);
    const pair=links.find(([,v])=>v[1]===data.skin)||links[0];
    const btn=q('garage-book');
    const from=parseHash().query.get('from');
    const showBook=pair&&pair[0]!==from;
    btn.title=showBook?'查看档案':from?'全部车型':'档案与配方';
    btn.setAttribute('aria-label',btn.title);
    btn.textContent=showBook?'档案':from?'车型':'档案';
    btn.dataset.go=showBook?archiveLink(pair[0])+'?paint='+data.skin:from?modelList:modelList+'?tab=guides';
    const path=garageLink(m.id,data.skin,from&&fleet.match[from]?from:'');
    if(location.hash!==path){
      try{history.replaceState(history.state,'',path);activeRoute=path}catch(_){}
    }
  });


  function renderVehicleGroup(group) {
    const all = (GUIDE.vehicles || []).filter(function (v) { return v.group === group; });
    if (!ui.vehiclePage) ui.vehiclePage = {};
    const per = 12;
    const pages = Math.max(1, Math.ceil(all.length / per));
    let page = ui.vehiclePage[group] || 1;
    if (page > pages) page = pages;
    ui.vehiclePage[group] = page;
    const list = all.slice((page - 1) * per, page * per);
    renderTopbar({ back: "#/world/vehicles?tab=guides", title: group, sub: all.length + " 种载具" });
    document.title = group + " · 载具";
    q("view").innerHTML =
      '<div class="detail-hero' + heroClass("world") + '"' + heroStyle("world") + '><h1>' + esc(group) + '</h1><div class="meta"><span class="badge">' + all.length + ' 种</span></div></div>' +
      '<div class="section"><div class="page-bar"><button class="page-btn" data-action="vehicle-page" data-group="' + esc(group) + '" data-delta="-1"' + (page <= 1 ? " disabled" : "") + '>上一页</button><span>' + page + " / " + pages + '</span><button class="page-btn" data-action="vehicle-page" data-group="' + esc(group) + '" data-delta="1"' + (page >= pages ? " disabled" : "") + '>下一页</button></div>' +
      '<div class="vehicle-grid">' + list.map(function (v) {
        return '<button class="vehicle-card" data-go="#/world/vehicles/' + encodeURIComponent(v.id) + '">' +
          '<div class="vehicle-img">' + (vehicleImage(v) ? '<img src="' + esc(vehicleImage(v)) + '" alt="' + esc(v.name) + '" loading="lazy">' : icon("car", 40)) + '</div>' +
          '<div class="vehicle-info"><div class="vehicle-name">' + esc(v.name) + '</div><div class="vehicle-sub">' + esc(v.group || "") + (v.variants > 1 ? " · " + v.variants + " 个涂装" : "") + '</div></div></button>';
      }).join("") + '</div></div>';
  }
  const MELEE_CATS = [
    { key: "FISTS", label: "拳套", types: ["拳套"] },
    { key: "MACE", label: "钉锤", types: ["棍棒"] },
    { key: "HAMMER", label: "锤", types: ["锤"] },
    { key: "SCYTHE", label: "镰刀 / 锄", types: ["镰刀", "锄"] },
    { key: "BAT", label: "棒球棒", types: ["棒球棒"] },
    { key: "SWORD", label: "剑", types: ["剑"] },
    { key: "MACHETE", label: "砍刀", types: ["砍刀"] },
    { key: "SHOVEL", label: "铁锹", types: ["铁锹"] },
    { key: "AXE", label: "斧", types: ["斧"] },
    { key: "KNIFE", label: "刀 / 匕首", types: ["刀", "武士刀"] },
    { key: "OTHER", label: "其他", types: ["其他", "撬棍", "电棍"] },
    { key: "SHIELDS", label: "盾牌", types: ["盾牌"] }
  ];
  function meleeCatOf(item) {
    const wt = item.weaponType || "";
    for (let i = 0; i < MELEE_CATS.length; i++) if (MELEE_CATS[i].types.indexOf(wt) >= 0) return MELEE_CATS[i];
    return MELEE_CATS[MELEE_CATS.length - 1];
  }
  function renderMeleePage() {
    const data = GUIDE.melee || [];
    renderTopbar({ back: "#/gear", title: "近战兵器库", sub: data.length + " 件 · 按类型与等级" });
    document.title = "近战兵器库 · 亡者世界";
    q("view").innerHTML =
      '<div class="detail-hero' + heroClass("melee") + '"' + heroStyle("melee") + '><h1>近战兵器库</h1><div class="meta"><span class="badge">' + data.length + ' 件</span><span class="badge custom">按图鉴等级排列</span></div><div class="hero-desc" style="margin-top:10px">按武器类型分区，按 T1–T5 排列。孢子武器暂归 T5。</div></div>' +
      '<div class="section"><div class="searchbar">' + icon("search") + '<input id="melee-search" type="search" placeholder="搜索近战武器" value="' + esc(ui.guideQuery.melee || "") + '" autocomplete="off"></div></div>' +
      '<div class="section"><button class="btn ghost block monster-handbook-btn weapon-compare-btn" data-go="#/gear/melee/compare">单手 / 双手对比 · 双持推荐</button></div>' +
      '<div class="section"><div class="section-head"><div class="section-title">快速跳转</div><div class="section-note">按武器类型</div></div><div class="melee-jump">' +
        MELEE_CATS.map(function (cat) {
          const n = (GUIDE.melee || []).filter(function (x) { return meleeCatOf(x).key === cat.key; }).length;
          return '<button class="melee-jump-card" data-go="#/gear/melee/cat/' + cat.key + '"><b>' + esc(cat.label) + '</b><span>' + n + ' 件</span></button>';
        }).join("") + '</div></div>' +
      '<div id="melee-sections"></div>';
    const input = q("melee-search");
    if (input) input.addEventListener("input", debounce(function (e) { ui.guideQuery.melee = e.target.value; renderMeleeSections(); }, 100));
    renderMeleeSections();
  }
  function meleeRowsHTML(items) {
    return ["T1", "T2", "T3", "T4", "T5"].map(function (t) {
      const list = items.filter(function (x) { return x.tier === t; });
      if (!list.length) return "";
      return '<div class="melee-tier-row"><div class="melee-tier-label ' + t.toLowerCase() + '">' + t + '</div><div class="melee-grid">' +
        list.map(function (x) {
          return '<button class="melee-item" data-go="' + guideDetailHref("melee", x.id) + '">' + guideThumb(x, 54, "melee") +
            '<span class="melee-name">' + esc(x.name) + '</span></button>';
        }).join("") + '</div></div>';
    }).join("");
  }
  function renderMeleeCategory(key) {
    const cat = MELEE_CATS.filter(function (c) { return c.key === key; })[0];
    if (!cat) { go("#/gear/melee"); return; }
    const items = (GUIDE.melee || []).filter(function (x) { return meleeCatOf(x).key === cat.key; });
    renderTopbar({ back: "#/gear/melee", title: cat.label, sub: items.length + " 件 · T1–T5" });
    document.title = cat.label + " · 近战兵器库";
    q("view").innerHTML =
      '<div class="detail-hero' + heroClass("melee") + '"' + heroStyle("melee") + '><h1>' + esc(cat.label) + '</h1><div class="meta"><span class="badge">' + items.length + ' 件</span></div><div class="hero-desc" style="margin-top:10px">按 T1–T5 等级排列，点击武器查看详情。</div></div>' +
      '<div class="section melee-cat">' + meleeRowsHTML(items) + '</div>' +
      '<div class="section"><button class="btn ghost block" data-go="#/gear/melee">返回近战兵器库</button></div>';
  }
  function meleeDps(x) { return (Number(x.damageValue) || 0) * (Number(x.speedValue) || 0); }
  const DUAL_WIELD = { attackSpeed: 1.2, mainDamage: 1.0, offDamage: 1.0 };
  function dualWieldDps(a, b) {
    const mainDamage = (Number(a.damageValue) || 0) * DUAL_WIELD.mainDamage;
    const offDamage = (Number(b.damageValue) || 0) * DUAL_WIELD.offDamage;
    const avgSpeed = ((Number(a.speedValue) || 0) + (Number(b.speedValue) || 0)) / 2;
    return ((mainDamage + offDamage) / 2) * avgSpeed * DUAL_WIELD.attackSpeed;
  }
  function meleeCompareData() {
    const items = GUIDE.melee || [];
    const out = [];
    ["T1", "T2", "T3", "T4", "T5"].forEach(function (tier) {
      const W = items.filter(function (x) { return x.tier === tier; });
      if (!W.length) return;
      const one = W.filter(function (x) { return x.handed === "单手"; });
      const two = W.filter(function (x) { return x.handed === "双手"; });
      const pairs = [];
      for (let i = 0; i < one.length; i++) {
        for (let j = 0; j < one.length; j++) {
          if (i === j || one[i].id === one[j].id) continue;
          const a = one[i], b = one[j];
          const dualDps = dualWieldDps(a, b);
          const singleDps = Math.max(meleeDps(a), meleeDps(b));
          const delta = singleDps > 0 ? (dualDps / singleDps - 1) * 100 : 0;
          pairs.push({ main: a, off: b, score: dualDps, dualDps: dualDps, singleDps: singleDps, delta: delta });
        }
      }
      pairs.sort(function (a, b) { return b.score - a.score; });
      const total = pairs.reduce(function (a, p) { return a + p.score; }, 0) || 1;
      pairs.forEach(function (p) { p.share = p.score / total * 100; });
      out.push({ tier: tier, one: one, two: two, pairs: pairs.slice(0, 5) });
    });
    return out;
  }
  function meleeCompareRow(x) {
    return '<button class="compare-row weapon-like-row" data-go="' + guideDetailHref("melee", x.id) + '">' +
      '<b>' + esc(x.name) + '</b>' +
      '<span class="stat-chips weapon-stat-chips">' +
        '<span class="stat-chip" title="伤害"><img class="stat-ico" src="./images/ui/stat-attack.webp" alt="">' + fmtNum(x.damageValue) + '</span>' +
        '<span class="stat-chip" title="攻速"><img class="stat-ico" src="./images/ui/stat-heart-half.webp" alt="">' + Number(x.speedValue).toFixed(2) + '</span>' +
        '<span class="stat-chip" title="DPS"><img class="stat-ico" src="./images/ui/stat-armor-half.webp" alt="">' + meleeDps(x).toFixed(1) + '</span>' +
      '</span>' +
      '<em>' + (x.stars ? x.stars.recommend : "-") + '★</em></button>';
  }
  function renderMeleeCompare() {
    const data = meleeCompareData();
    renderTopbar({ back: "#/gear/melee", title: "单手 / 双手对比", sub: "双持推荐" });
    document.title = "单手 / 双手对比 · 亡者世界";
    const all = GUIDE.melee || [];
    const one = all.filter(function (x) { return x.handed === "单手"; });
    const two = all.filter(function (x) { return x.handed === "双手"; });
    const avg = function (arr) { return arr.length ? arr.reduce(function (a, x) { return a + meleeDps(x); }, 0) / arr.length : 0; };
    const rows = data.map(function (d) {
      return '<div class="section"><div class="section-head"><div class="section-title">' + d.tier + ' 对比</div><div class="section-note">单手 ' + d.one.length + ' · 双手 ' + d.two.length + '</div></div>' +
        '<div class="compare-cols"><div><div class="compare-head">单手武器（可双持）</div><div class="compare-list">' + (d.one.slice().sort(function (a, b) { return meleeDps(b) - meleeDps(a); }).slice(0, 5).map(meleeCompareRow).join("") || '<div class="guide-note">无</div>') + '</div></div>' +
        '<div><div class="compare-head">双手武器（不可双持）</div><div class="compare-list">' + (d.two.slice().sort(function (a, b) { return meleeDps(b) - meleeDps(a); }).slice(0, 5).map(meleeCompareRow).join("") || '<div class="guide-note">无</div>') + '</div></div></div></div>' +
        '<div class="section"><div class="section-head"><div class="section-title">' + d.tier + ' 双持推荐</div><div class="section-note">按 Better Combat 参数 · 攻速 ×1.2 · 主副手伤害 ×1.0</div></div><div class="pair-list">' +
        (d.pairs.map(function (p) {
          return '<div class="pair-row"><span class="pair-main">主 ' + esc(p.main.name) + '</span><span class="pair-plus">+</span><span class="pair-off">副 ' + esc(p.off.name) + '</span><span class="pair-share">' + p.dualDps.toFixed(1) + ' DPS · ' + (p.delta >= 0 ? "+" : "") + p.delta.toFixed(0) + '%</span></div>';
        }).join("") || '<div class="guide-note">该阶级没有可双持的单手武器</div>') + '</div></div>';
    }).join("");
    q("view").innerHTML =
      '<div class="detail-hero' + heroClass("melee") + '"' + heroStyle("melee") + '><h1>单手 / 双手对比</h1><div class="meta"><span class="badge">单手 ' + one.length + '</span><span class="badge custom">双手 ' + two.length + '</span></div><div class="hero-desc" style="margin-top:10px">双手武器不参与双持；双持按 Better Combat 配置计算：攻速 ×1.2，主手与副手伤害 ×1.0。</div></div>' +
      '<div class="section"><div class="stat-grid"><div class="stat-box"><b>' + one.length + '</b><span>单手武器</span></div><div class="stat-box"><b>' + two.length + '</b><span>双手武器</span></div><div class="stat-box"><b>' + avg(one).toFixed(1) + '</b><span>单手平均 DPS</span></div><div class="stat-box"><b>' + avg(two).toFixed(1) + '</b><span>双手平均 DPS</span></div></div></div>' +
      rows;
  }
  function renderMeleeSections() {
    const box = q("melee-sections");
    if (!box) return;
    const qq = String(ui.guideQuery.melee || "").trim().toLowerCase();
    const html = MELEE_CATS.map(function (cat) {
      let items = (GUIDE.melee || []).filter(function (x) { return meleeCatOf(x).key === cat.key; });
      if (qq) items = items.filter(function (x) {
        return [x.name, x.weaponType, x.tier, x.damageBand, x.effect, x.description].join(" ").toLowerCase().indexOf(qq) >= 0;
      });
      if (!items.length) return "";
      const rows = meleeRowsHTML(items);
      return '<section class="section melee-cat"><div class="section-head"><div class="section-title">' + esc(cat.label) + '</div><div class="section-note">' + items.length + ' 件</div></div>' + rows + '</section>';
    }).join("");
    box.innerHTML = html || '<div class="empty">' + icon("search", 28) + '<div class="em-title">没有匹配的武器</div></div>';
  }
  const regionBriefs={
    '新闻':'从洞穴发现到传送门封闭，追踪红石研究公司和连续体公司的报道。后半段记录收容突破、疫情扩散和撤离令。',
    '郊区':'住宅里的日记和留言记录了居民的遭遇。对照派出所的两次广播，再读综合诊所的接诊笔录。',
    '摩天办公区':'先听五段警方无线电，跟着警情调度追踪事件。再读首座的录音、日志和短信，换一个角度看同一片街区。',
    '摩天住宅区':'四份废弃医院笔录和一则医院广播，分别留下医护人员的对话和面向病人的通知。',
    '摩天酒店区':'一份求救记录和一张沾满血污的笔记。两份记录各自独立，不能仅凭地点认定出自同一人。',
    '零售商业区':'医院聊天记录和会议纪要讲述医护人员的发现，地平线计划的两份记录转向下界植物和材料实验。',
    '荒地':'从废弃机库的红石部通信，读到 C-07 实验室的报告与个人日志。军事基地的播送和核电站的维护频段各有独立记录。'
  };
  function localStory(item){
    const all=GUIDE.story.filter(x=>x.region===item.region),i=all.indexOf(item);
    const nav=(j,title)=>all[j]?'<button class="btn ghost" data-go="'+guideDetailHref('story',all[j].id)+'">'+(j<i?icon('back',16):'')+title+(j>i?icon('chevron',16):'')+'</button>':'<span></span>';
    return '<div class="story-nav">'+nav(i-1,'上一份')+'<b>'+esc(item.region)+'　'+(i+1)+' / '+all.length+'</b>'+nav(i+1,'下一份')+'</div>';
  }
  function renderGuideList(type) {
    if (libraries[type]) { renderLibrary(type); return; }
    if (type === "melee") { renderMeleePage(); return; }
    const cfg = GUIDE_TYPES[type];
    renderTopbar({ back: cfg.back, title: cfg.title, sub: cfg.data.length + " 条资料" });
    document.title = cfg.title + " · 亡者世界图鉴";
    q("view").innerHTML =
      '<div class="detail-hero' + heroClass(type) + '"' + heroStyle(type) + '><h1>' + esc(cfg.title) + "</h1><div class=\"meta\"><span class=\"badge\">" + cfg.data.length + " 条</span><span class=\"badge custom\">离线可用</span></div>" +
        '<div class="hero-desc" style="margin-top:10px">' + esc(cfg.subtitle) + "</div></div>" +
      (type === "npcs" ? '<div class="section"><button class="btn ghost block" data-action="npc-trade-list">' + icon("users",18) + '查看 NPC 交易清单</button></div>' : "") +
      '<div class="section"><div class="searchbar">' + icon("search") + '<input id="guide-search-' + type + '" type="search" placeholder="搜索' + esc(cfg.title) + '名称或关键词" value="' + esc(ui.guideQuery[type] || "") + '" autocomplete="off"></div></div>' +
      (type === "vehicles" ? '<div class="section"><button class="btn ghost block" data-go="#/world/vehicle-audit">查看载具补全清单（51 条核对记录）</button></div>' : "") +
      '<div class="section"><div class="chip-row" id="guide-groups-' + type + '"></div></div>' +
      '<div class="section"><div class="list" id="guide-list-' + type + '"></div></div>';
    const input = q("guide-search-" + type);
    if (input) input.addEventListener("input", debounce(function (e) {
      ui.guideQuery[type] = e.target.value;
      renderGuideRows(type);
    }, 100));
    renderGuideGroups(type);
    renderGuideRows(type);
  }
  function renderGuideGroups(type) {
    const box = q("guide-groups-" + type);
    if (!box) return;
    const groups = guideGroups(type);
    box.innerHTML = groups.map(function (g) {
      const active = (ui.guideGroup[type] || "全部") === g;
      return '<button class="chip ' + (active ? "active" : "") + '" data-action="guide-group" data-type="' + type + '" data-group="' + esc(g) + '">' + esc(g) + "</button>";
    }).join("");
  }
  function guideRowSub(type, item) {
    if (type === "armor") return (item.tier || "未分类") + " · " + (item.pieces || []).length + " 件 · " + (item.description || "").slice(0, 28) + (item.stars ? " · 推荐 " + starsHTML(item.stars.recommend,"推荐") : "");
    if (type === "guns") {
      const gs = ((window.WZ_GUNSMITH || {}).guns || {})[item.id];
      let modes = gs && gs.fireModeLabels && gs.fireModeLabels.length ? gs.fireModeLabels.join("/") : "";
      if (gs && gs.bolt === "manual_action") modes += (modes ? "/" : "") + "手动上膛";
      return (item.type || "枪械") + (modes ? " · " + modes : "") + " · 伤害 " + fmtNum(gs ? gs.damage : item.damage) + " · RPM " + fmtNum(gs ? gs.rpm : item.rpm) + " · 弹容 " + fmtNum(gs ? gs.mag : item.mag) + " · 穿甲 " + Math.round((gs ? gs.armorIgnore : item.armorIgnore) * 100) + "%";
    }
    if (type === "ammo") return (item.type || "弹药") + " · 堆叠 " + fmtNum(item.stack) + " · " + ((item.guns || []).length) + " 把枪使用 · " + ((item.sources || []).length) + " 处来源";
    if (type === "melee") {
      const dmg = item.damageValue != null ? fmtNum(item.damageValue) : (item.damageBand || "—");
      const spd = item.speedValue != null ? Number(item.speedValue).toFixed(2) + "/秒" : (item.speedBand || "—");
      return (item.tier || "—") + " · " + (item.weaponType || "近战") + " · 伤害 " + dmg + " · 攻速 " + spd + " · " + (item.handed || "—");
    }
    if (type === "trinkets") return (item.group || "") + " · " + (item.effect || item.description || "").slice(0, 42);
    if (type === "vehicles") return (item.group || "载具") + " · " + (item.description || "").slice(0, 32) + (item.variants > 1 ? " · " + item.variants + " 个变体" : "");
    if (type === "story") return (item.location || "").replace(/\n/g, " / ").slice(0, 40);
    if (type === "npcs") return (item.faction || "") + " · HP " + fmtNum(item.hp) + " · 伤害 " + fmtNum(item.damage);
    return (item.description || "").slice(0, 40);
  }
  function guideRowTag(type, item) {
    if (type === "armor") return item.tier || "套装";
    if (type === "guns") return item.type || "枪械";
    if (type === "ammo") return item.type || "弹药";
    if (type === "melee") return (item.tier ? item.tier + " · " : "") + (item.weaponType || item.group || "近战");
    if (type === "vehicles") return item.group || "载具";
    if (type === "story") return item.id==="新闻_0"?"动画":item.region || "剧情";
    if (type === "npcs") return item.faction || "NPC";
    return item.group || "条目";
  }
  function ammoTexture(id) { return GUIDE.betaIcons?.[id] || ""; }
  function guideThumb(item, size, type) {
    if(type==='story'&&size<=60){
      const glyph=item.id==='新闻_0'?'lantern':/广播|通讯|频段|无线电|录音/.test(item.name)?'echo_shard':/日记|笔记|日志/.test(item.name)?'writable_book':item.region==='新闻'?'paper':'written_book';
      return '<span class="guide-thumb guide-document" style="width:'+size+'px;height:'+size+'px"><img class="guide-game-icon" alt="" loading="lazy" decoding="async" width="32" height="32" src="./images/ui/story-'+glyph+'.png"></span>';
    }
    if(item.faunaKey)return mobThumb(item,size,"guide-thumb");
    if (type === "ammo") {
      const tex = ammoTexture(item.id);
      if (tex) return '<div class="guide-thumb ammo-thumb" style="width:' + size + 'px;height:' + size + 'px;background-image:url(\'' + tex + '\')"></div>';
    }
    if (item.iconImage) {
      return "<div class=\"guide-thumb\" style=\"width:" + size + "px;height:" + size + "px;background-image:url('" + esc(item.iconImage) + "')\"></div>";
    }
    if ((type === "armor" || type === "melee" || type === "trinkets") && item.iconItem) {
      return itemIcon(item.iconItem, item.name, null, size);
    }
    if (item.image) {
      return "<div class=\"guide-thumb\" style=\"width:" + size + "px;height:" + size + "px;background-image:url('" + esc(item.image) + "')\"></div>";
    }
    if (item.iconItem) return itemIcon(item.iconItem, item.name, null, size);
    const cfg = GUIDE_TYPES[type] || { icon: "info" };
    let ico = cfg.icon;
    if (type === "vehicles") {
      ico = (item.group || "").indexOf("飞机") >= 0 ? "plane" : item.group === "船只" ? "ship" : "car";
    }
    return "<div class=\"guide-thumb\" style=\"width:" + size + "px;height:" + size + "px;display:grid;place-items:center;color:var(--dim)\">" + icon(ico, Math.round(size * 0.45)) + "</div>";
  }
  function renderGuideRows(type) {
    const box = q("guide-list-" + type);
    if (!box) return;
    const cfg = GUIDE_TYPES[type];
    const query = (ui.guideQuery[type] || "").trim().toLowerCase();
    const group = ui.guideGroup[type] || "全部";
    const list = (cfg.data || []).filter(function (item) {
      if (group !== "全部" && guideGroupOf(type, item) !== group) return false;
      if (!query) return true;
      return searchHit(query, [item.name, item.effect, item.description, item.text, item.location, item.group, item.type, item.faction, item.region, item.source, item.weaponType, item.damageBand, item.speedBand].join(" "));
    });

    let lastRegion="";
    box.innerHTML = list.length ? list.map(function (item) {
      let lead="";
      if(type==="story"&&lastRegion!==item.region){
        lastRegion=item.region;
        const n=list.filter(x=>x.region===lastRegion).length;
        lead='<div class="story-brief"><b>'+esc(lastRegion)+'　·　'+n+' 份</b><div>'+esc(regionBriefs[lastRegion]||'')+'</div></div>';
      }
      return lead+'<button class="row-card" data-go="' + guideDetailHref(type, item.id) + '">' +
        guideThumb(item, 52, type) +
        '<div class="row-main"><div class="row-title">' + esc(item.name || "未命名") + "</div>" +
          '<div class="row-sub">' + esc(guideRowSub(type, item)) + "</div></div>" +
        '<div class="row-right"><span class="badge">' + esc(guideRowTag(type, item)) + "</span></div>" +
        "</button>";
    }).join("") : '<div class="empty">' + icon("search", 28) + '<div class="em-title">没有匹配的条目</div><div class="em-sub">换个关键词或分类试试</div></div>';
  }
  function lootSourcesFor(ids) {
    const map = new Map();
    (ids || []).forEach(function (id) {
      let rec = itemIndex.get(id);
      let byVariant=false;
      if(!rec && gunLootIds.has(id)){rec=itemIndex.get("tacz:modern_kinetic_gun");byVariant=true;}
      if (!rec) return;
      rec.sources.forEach(function (s) {
        if(byVariant && GUIDE.lootRefs?.[rec.id]?.[s.it[7]]?.[1]!==id)return;
        const key = s.r.id + "/" + s.b.id;
        let row = map.get(key);
        if (!row) {
          row = { region: s.r, building: s.b, best: 0, count: 0, target:rec.id, nbt:byVariant?s.it[7]:"" };
          map.set(key, row);
        }
        row.best = Math.max(row.best, Number(s.it[4]) || 0);
        row.count += 1;
      });
    });
    return Array.from(map.values()).sort(function (a, b) { return b.best - a.best; });
  }
  function lootSourcesSection(ids, limit) {
    const list = lootSourcesFor(ids);
    if (!list.length) {
      return '<div class="section"><div class="section-head"><div class="section-title">可搜刮建筑 · 5.11.19</div></div>' +
        '<div class="guide-note">' + icon("info", 18) + "<div>战利品表中没有找到这件装备的直接掉落记录，可能通过合成、交易或任务获取。</div></div></div>";
    }
    const max = limit || 8;
    const rows = list.slice(0, max).map(function (x) {
      return '<button class="row-card" data-go="#/loot/building/' + encodeURIComponent(x.region.id) + "/" + encodeURIComponent(x.building.id) + "?item="+encodeURIComponent(x.target)+(x.nbt?"&amp;nbt="+encodeURIComponent(x.nbt):"")+'">' +
        buildingThumb(x.building, 46) +
        '<div class="row-main"><div class="row-title">' + esc(x.building.name) + '</div><div class="row-sub">' + esc(x.region.name) + " · " + x.count + " 处掉落记录</div></div>" +
        '<div class="row-right"><div class="big">' + fmtPct(x.best) + '</div><div class="cap">最高掉率</div></div></button>';
    }).join("");
    return '<div class="section"><div class="section-head"><div class="section-title">可搜刮建筑 · 5.11.19</div><div class="section-note">按最高掉率排序</div></div>' +
      '<div class="list">' + rows + "</div>" +
      (list.length > max ? '<div class="tiny dim" style="margin-top:8px">还有 ' + (list.length - max) + " 座建筑可搜到，进入对应建筑页查看完整掉落。</div>" : "") +
      '<div class="tiny dim" style="margin-top:8px">建筑掉落记录沿用 5.11.19，具体以当前存档为准。</div></div>';
  }
  function materialFromId(id,n=1){
    return {name:BOOK.names[id] || id,id:id.startsWith("#")?"":id,tag:id.startsWith("#")?id.slice(1):"",iconItem:BOOK.samples[id]||id,count:n};
  }
  function unpackRecipe(rec) {
    return rec.materials ? rec : {...rec,materials:rec.m.map(([id,n])=>{
      const mat=materialFromId(id,n);
      if(id==="create:potion"&&rec.potion){mat.name=rec.potion[1]+" · mB";mat.recipeSprite=rec.potion[0]}
      return mat
    })};
  }
  function craftHref(id){return "#/me/recipes/"+encodeURIComponent(id)}
  function getCraftName(id){return BOOK.names[id]||id}
  function craftIcon(id,name,size){
    if(VehicleBuild.unavailable[id])return '<span class="craft-empty" aria-hidden="true"></span>';
    if(VehicleBuild.icons[id])return '<img class="craft-img" alt="" width="'+size+'" height="'+size+'" src="'+VehicleBuild.icons[id]+'">';
    const att=window.WZ_GUNSMITH?.attachments?.[id]||GUIDE.guns.find(g=>g.id===id)||GUIDE.ammo.find(a=>a.id===id);
    if(att?.image?.startsWith("./images/"))return '<img src="'+esc(att.image)+'" alt="" width="'+size+'" height="'+size+'" loading="lazy" class="craft-img">';
    return itemIcon(id,name,null,size);
  }
  function craftPath(m){
    const key=materialID(m);
    if(BOOK.recipes[key])return craftHref(key);
    if(m.tag&&BOOK.recipes[m.iconItem])return craftHref(m.iconItem);
    if(itemIndex.has(key))return "#/item/"+encodeURIComponent(key);
    return "";
  }
  function recipeMaterialsHTML(rec) {
    if (!rec?.materials?.length) return "";
    return '<div class="recipe-mats">' + rec.materials.map(function (m,index) {
      const id=materialID(m), link=craftPath(m), kept=rec.keep?.includes(id);
      const ico = m.iconImage ? '<img class="mat-ico" src="' + esc(m.iconImage) + '" alt="" loading="lazy">' : craftIcon(m.recipeSprite||(VehicleBuild.icons[id]||VehicleBuild.unavailable[id]?id:(m.iconItem || "")),m.name,30);
      const hint=m.tag && link && BOOK.recipes[m.iconItem] ? "示例配方" : link.startsWith("#/item")?"掉落":"配方";
      const main='<div class="mat-name">'+esc(m.name||id)+(VehicleBuild.unavailable[id]?'<small class="craft-keep">'+esc(VehicleBuild.unavailable[id])+'</small>':'')+(kept?'<small class="craft-keep">保留</small>':'')+(link?'<span class="craft-link">'+hint+icon("chevron",12)+'</span>':'')+'</div><div class="mat-id mono">'+esc(id)+'</div>';
      return '<div class="mat-row" data-ingredient="'+(index+1)+'">'+ico+(link?'<button class="mat-main" data-go="'+esc(link)+'">'+main+'</button>':'<div class="mat-main">'+main+'</div>')+
        '<div class="mat-count">×'+esc(m.count||1)+'</div>'+matStar(m)+'</div>';
    }).join("") + "</div>";
  }
  function recipeGrid(rec){
    if(!rec.grid)return "";
    const rows=rec.grid.map(r=>r.slice()), bench=rec.station==="工作台";
    const cols=bench?3:rows[0].length;
    if(bench)rows.forEach(r=>{if(r.length===1)r.unshift(0)});
    if(bench)while(rows.length<3)rows.push([]);
    let cells="";
    rows.forEach((row,y)=>{
      for(let x=0;x<cols;x++){
        const n=row[x],m=rec.materials[n-1];
        cells+=m?'<button type="button" data-slot="'+n+'" aria-label="'+esc("第"+(y+1)+"行第"+(x+1)+"列，"+m.name)+'" title="'+esc(m.name)+'">'+craftIcon(VehicleBuild.icons[materialID(m)]||VehicleBuild.unavailable[materialID(m)]?materialID(m):m.iconItem,m.name,28)+'<span class="slot-name">'+esc(m.name)+'</span></button>':'<i aria-hidden="true"></i>';
      }
    });
    const hint=rec.station.includes("嫁接")?"从上到下放入":cols+" × "+rows.length+" · 点格子查看材料";
    return '<div class="craft-layout"><div class="craft-board" style="--columns:'+cols+'">'+cells+'</div><output aria-live="polite">'+hint+'</output></div>';
  }
  function recipeHTML(raw,title,output="") {
    if(!raw)return "";
    const rec=unpackRecipe(raw);
    if(!rec.materials?.length)return "";
    const station=esc(rec.station||"工作台");
    return '<article class="recipe-card craft-card"'+(output?' data-result="'+esc(output)+'"':'')+'>'+
      '<div class="recipe-head"><div class="recipe-title">'+esc(title||"合成配方")+(rec.count>1?'<b> ×'+esc(rec.count)+'</b>':"")+'</div>'+
      '<span class="badge recipe-station">'+station+'</span>'+'</div>'+
      (output?'<div class="craft-output mono">'+esc(output)+'</div>':'')+
      recipeGrid(rec)+(rec.steps?.length?'<ol class="process-steps">'+rec.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'')+
      (rec.note?'<div class="recipe-note">'+esc(rec.note)+'</div>':'')+recipeMaterialsHTML(rec)+
      (rec.source?'<details class="craft-source"><summary>配方来源</summary><div class="mono">'+esc(rec.source)+(rec.recipeId?'<br>'+esc(rec.recipeId):'')+'</div></details>':'')+'</article>';
  }
  function recipeSection(rec,title) {
    const h=recipeHTML(rec,title);
    return h ? '<div class="section"><div class="section-head"><div class="section-title">合成材料</div></div>'+h+'</div>' : "";
  }
  function missingRecipe(id){
    let note="暂未查到这个物品的合成配方。可再查阅游戏内 JEI、战利品或交易记录。";
    if(BOOK.removed.includes(id)||BOOK.disabled.includes(id.split(":")[0])||id==="suffuse:boomstickshot")note="5.11.22 移除了原配方，未找到替代配方。";
    if(id==="apocalypsenow:meat_hammer")note="整合包脚本里肉锤配方的 X 格缺少材料定义，暂不展示未确认的摆法。";
    return '<div class="section"><div class="guide-note">'+icon("info",18)+'<div>'+note+'</div></div></div>';
  }
  function craftSection(id,title="制作配方",hideMissing=false) {
    const rr=BOOK.recipes[id];
    if(!rr)return hideMissing?"":missingRecipe(id);
    const cards=rr.map((r,i)=>recipeHTML(r,getCraftName(id))).join("");
    return '<section class="section craft-section"><div class="section-head"><div class="section-title">'+esc(title)+'</div><div class="section-note">'+rr.length+' 种做法</div></div><div class="piece-recipes">'+cards+'</div></section>';
  }
  function armorRecipes(a){
    const variants=[...new Set(a.recipes.map(p=>p.variant))],query=parseHash().query;
    const active=a.recipes.find(p=>p.id===query.get("piece"))?.variant??(ui.armorVariant?.[a.id]||variants[0]);
    const switcher=variants.length>1?'<div class="craft-tabs" aria-label="切换套装款式">'+variants.map(v=>'<button data-design="'+esc(v)+'" aria-pressed="'+(v===active)+'">'+esc(v)+'</button>').join("")+'</div>':"";
    return '<section class="section armor-craft" id="armor-craft"><div class="section-head"><div class="section-title">部件配方</div><div class="section-note">5.11.22</div></div>'+switcher+
      '<p class="craft-explain">按图摆放，空格留空。带 # 的材料可用同标签物品替换。</p><div class="piece-recipes">'+armorCards(a,active)+'</div></section>';
  }
  function armorCards(a,v){return a.recipes.filter(x=>x.variant===v).map(p=>recipeHTML(p.recipe,p.name,p.id)).join("")}
  function mountArmor(a){
    const section=q("armor-craft");
    if(!section)return;
    section.querySelectorAll("[data-design]").forEach(button=>button.onclick=()=>{
      const v=button.dataset.design;
      if(!ui.armorVariant)ui.armorVariant={};
      ui.armorVariant[a.id]=v;
      q("view").querySelector("wz-arms")?.selectDesign(v);
      section.querySelectorAll("[data-design]").forEach(b=>b.setAttribute("aria-pressed",b===button));
      section.querySelector(".piece-recipes").innerHTML=armorCards(a,v);
    });
    const first=q("view").querySelector("[data-show-craft]");
    if(first)first.onclick=()=>section.scrollIntoView({behavior:motion(),block:"start"});
    const piece=parseHash().query.get("piece");
    const target=piece&&Array.from(section.querySelectorAll("[data-result]")).find(card=>card.dataset.result===piece);
    if(target)requestAnimationFrame(()=>target.scrollIntoView({behavior:"instant",block:"start"}));
  }
  document.addEventListener("click",ev=>{
    const slot=ev.target.closest("[data-slot]");
    if(!slot||!slot.closest(".craft-board"))return;
    const card=slot.closest(".craft-card"),n=slot.dataset.slot;
    card.querySelectorAll("[data-slot],[data-ingredient]").forEach(x=>x.classList.toggle("craft-match",(x.dataset.slot||x.dataset.ingredient)===n));
    const row=card.querySelector('[data-ingredient="'+n+'"]');
    card.querySelector("output").textContent=row.querySelector(".mat-name").firstChild.textContent+" · 共 "+row.querySelector(".mat-count").textContent.slice(1)+" 份";
  });
  function renderRecipeBook(id){
    const single=!!BOOK.recipes[id],title=single?getCraftName(id):"合成配方库",view=q("view");
    renderTopbar({title,back:ui.craftParents?.[currentHash()]||(single?"#/me/recipes":"#/gear")});
    document.title=title+" · 亡者世界图鉴";
    view.classList.add("record","recipe-library");
    if(single){
      const vehicle=VehicleBuild.links[id];
      const machine=Object.keys(lessons).find(k=>lessons[k].part===id);
      view.innerHTML='<div class="craft-heading">'+craftIcon(id,title,52)+'<div><h1>'+esc(title)+'</h1><small class="mono">'+esc(id)+'</small></div></div>'+
       '<div class="craft-tabs"><button data-go="#/me/recipes">配方库</button>'+(vehicle&&models.has(vehicle[0])?'<button data-go="'+garageLink(vehicle[0],vehicle[1])+'">3D 车库与制作方法</button>':'')+(machine?'<button data-go="#/machine/'+machine+'">机器教程</button>':'')+(recipeBook.has(id)?'<button data-go="#/me/materials/'+encodeURIComponent(id)+'">查看用途</button>':'')+(itemIndex.has(id)?'<button data-go="#/item/'+encodeURIComponent(id)+'">掉落来源</button>':'')+'</div>'+craftSection(id);
      return;
    }
    if(!ui.crafts)ui.crafts={query:"",station:"",page:0};
    const state=ui.crafts;
    const stations=[...new Set(Object.values(BOOK.recipes).flatMap(rs=>rs.map(r=>r.station)))].sort((a,b)=>a.localeCompare(b,"zh"));
    view.innerHTML='<div class="work-hero book-hero"><div>'+fieldLabel("CRAFTING")+'<h1>合成配方库</h1><p>查成品、材料和加工顺序</p></div></div>'+
      '<div class="craft-filter"><label class="searchbar">'+icon("search",18)+'<input type="search" id="craft-query" placeholder="输入成品名或物品 ID" aria-label="查找成品" value="'+esc(state.query)+'"></label>'+
      '<select aria-label="筛选工作站" id="craft-station"><option value="">全部工作站</option>'+stations.map(s=>'<option '+(s===state.station?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></div>'+
      '<div class="craft-tabs"><button data-go="#/me/materials">按材料反查</button><button data-go="#/world/machines">机器教程</button></div>'+
      '<p class="craft-explain">按整合包文件整理，实际加载结果以 JEI 为准。带 # 的材料表示物品标签，贴图仅展示其中一种。</p><div id="craft-results"></div>';
    function paint(){
      const query=state.query.trim().toLowerCase(),per=36;
      const ids=Object.keys(BOOK.recipes).filter(k=>(!state.station||BOOK.recipes[k].some(r=>r.station===state.station))&&(!query||(getCraftName(k)+" "+k).toLowerCase().includes(query)));
      if(query)ids.sort((a,b)=>Number(getCraftName(b)===query||b===query)-Number(getCraftName(a)===query||a===query));
      const pages=Math.max(1,Math.ceil(ids.length/per));
      state.page=Math.min(state.page,pages-1);
      q("craft-results").innerHTML='<div class="section-head"><div class="section-title">'+ids.length.toLocaleString()+' 种成品</div><span class="section-note">'+(state.page+1)+' / '+pages+'</span></div>'+
       '<div class="craft-index">'+ids.slice(state.page*per,(state.page+1)*per).map(k=>'<button data-go="'+craftHref(k)+'">'+craftIcon(k,getCraftName(k),34)+'<span><b>'+esc(getCraftName(k))+'</b><small>'+esc(state.station||BOOK.recipes[k][0].station)+' · '+BOOK.recipes[k].length+' 种做法</small></span>'+icon("chevron",16)+'</button>').join('')+'</div>'+
       (ids.length?'':'<div class="base-tip">没找到对应配方，请更换关键词或工作站。</div>')+
       (pages>1?'<div class="craft-tabs paged"><button id="craft-prev" '+(!state.page?'disabled':'')+'>上一页</button><span>'+(state.page+1)+' / '+pages+'</span><button id="craft-next" '+(state.page===pages-1?'disabled':'')+'>下一页</button></div>':'');
      if(pages>1)for(const [dir,d] of [["prev",-1],["next",1]])q("craft-"+dir).onclick=()=>{state.page+=d;paint();q("craft-results").scrollIntoView({block:"start",behavior:"instant"})};
    }
    q("craft-query").oninput=()=>{state.query=q("craft-query").value;state.page=0;paint()};
    q("craft-station").onchange=()=>{state.station=q("craft-station").value;state.page=0;paint()};
    paint();
  }


  function noRecipeNote(label) {
    return '<div class="section"><div class="guide-note">' + icon("info", 18) + "<div>没有找到" + esc(label) + "的合成配方数据，可能通过战利品、交易、任务或创造模式获取。</div></div></div>";
  }
  function effectSection(text, title, note) {
    if (!text) return "";
    return '<div class="section"><div class="section-head"><div class="section-title">' + esc(title || "作用") + "</div></div>" +
      '<div class="text-block">' + esc(text) + "</div>" +
      (note ? '<div class="tiny dim" style="margin-top:8px">' + esc(note) + "</div>" : "") +
      "</div>";
  }
  const AMMO_NAME_TEX = [
    ["12 号口径霰弹", "12g"], ["9mm 手枪弹", "9mm"], [".45 ACP 手枪弹", "45acp"], [".357 马格南", "357mag"],
    [".308 温彻斯特", "308"], [".30-06 春田", "30_06"], [".338 拉普马格南", "338"], ["40mm 榴弹", "40mm"],
    [".500 马格南", "500mag"], [".50 AE", "50ae"], [".50 BMG", "50bmg"], ["5.56x45", "556x45"],
    ["5.7x28", "57x28"], ["5.8x42", "58x42"], ["7.62x39", "762x39"], ["7.62x54", "762x54"], ["RPG-7 火箭弹", "rpg_rocket"]
  ];
  function ammoTextureByName(name) {
    const n = String(name || "");
    for (let i = 0; i < AMMO_NAME_TEX.length; i++) if (n.indexOf(AMMO_NAME_TEX[i][0]) >= 0) return ammoTexture("tacz:"+AMMO_NAME_TEX[i][1]);
    return "";
  }
  function tradeIconHTML(it, size) {
    if (it && !it.iconImage && it.id==="tacz:ammo" && ammoTextureByName(it.name)) {
      return '<div class="quote-ico-wrap"><img class="quote-ico-img ammo-trade-ico" src="' + ammoTextureByName(it.name) + '" alt="' + esc(it.name) + '" loading="lazy"></div>';
    }
    if (it && it.iconImage) {
      return '<div class="quote-ico-wrap"><img class="quote-ico-img" src="' + esc(it.iconImage) + '" alt="' + esc(it.name || "") + '" loading="lazy"></div>';
    }
    return '<div class="quote-ico-wrap">' + itemIcon((it && it.id) || "", (it && it.name) || "?", null, size || 40) + "</div>";
  }
  function npcTradeRow(t, it) {
    const isMoney = (it.currencyKind || t.currencyKind) === "money";
    const payName = it.currencyName || t.currencyName || "货币";
    const payItem = { id: it.currencyItem || t.currencyItem, name: payName, iconImage: it.currencyImage };
    return '<div class="quote-row ' + (isMoney ? "money" : "barter") + '">' +
      '<div class="quote-side pay">' +
        '<div class="quote-ico-box' + (isMoney ? " money" : "") + '">' + tradeIconHTML(payItem, 40) + (isMoney ? '<span class="coin-spark" aria-hidden="true">✦</span>' : "") + "</div>" +
        '<div class="quote-label">' + esc(payName) + "</div>" +
        '<div class="quote-price">×' + esc(fmtNum(it.price)) + "</div>" +
      "</div>" +
      '<div class="quote-arrow ' + (isMoney ? "money" : "barter") + '" aria-hidden="true">' + (isMoney ? "➜" : "⇄") + "</div>" +
      '<div class="quote-side get">' +
        '<div class="quote-ico-box">' + tradeIconHTML(it, 40) + "</div>" +
        '<div class="quote-label">' + esc(it.name) + "</div>" +
        '<div class="quote-qty">×' + esc(fmtNum(it.count)) + "</div>" +
      "</div>" +
    "</div>";
  }
  function npcTradeCard(n) {
    const t = n.trade;
    const timing = n.timing || [];
    const climate = n.climate || "";
    const regionLabel = n.region || n.location || "未知区域";
    const avatar = n.image
      ? '<img class="quote-avatar-img" src="' + esc(n.image) + '" alt="' + esc(n.name) + '" loading="lazy">'
      : '<span class="quote-avatar-fallback">' + esc(initial(n.name)) + "</span>";
    let head = '<div class="npc-quote-head">' +
      '<div class="quote-avatar">' + avatar + "</div>" +
      '<div class="npc-quote-id">' +
        '<div class="npc-quote-name">' + esc(n.name) +
          (climate ? '<span class="quote-region ' + climateClass({ climate: climate, id: "" }) + '">' + esc(regionLabel) + "</span>" : '<span class="quote-region">' + esc(regionLabel) + "</span>") +
        "</div>" +
        (timing[0] ? '<div class="npc-timing">⏱ ' + esc(timing[0]) + "</div>" : "") +
        (timing[1] ? '<div class="npc-timing-sub">' + esc(timing[1]) + "</div>" : "") +
      "</div></div>";
    if (!t) {
      return head + '<div class="npc-quote-empty">' + icon("info", 17) + "<span>该 NPC 没有固定商店数据；雇佣兵单位通常需要佣金与弹药。</span></div>";
    }
    const items = t.items || [];
    const isMoney = t.currencyKind === "money";
    const limit = 6;
    const open = !!ui.npcTradeOpen[n.id] || !!parseHash().query.get("trade");
    const rows = items.map(function (it, idx) {
      const extra = idx >= limit;
      return '<div class="quote-row-wrap"' + (extra ? ' data-npc-extra="' + esc(n.id) + '"' + (open ? "" : " hidden") : "") + ">" + npcTradeRow(t,it) + '<div class="trade-footer"><span>库存 '+(Number(it.stock)<0?'不限':esc(it.stock))+'</span>'+favStar("trades",it.tradeKey,it.name)+'</div></div>';
    }).join("");
    return head +
      '<div class="npc-quote-bar">' +
        '<div class="npc-shop-title">' + icon(isMoney ? "gem" : "box", 15) + "<span>" + esc(t.title || "交易") + "</span></div>" +
        '<div class="npc-currency-chip ' + (isMoney ? "money" : "barter") + '">' + (isMoney ? "💰" : "⇄") + " " + esc(t.currencyName || "以物易物") + "</div>" +
        (items.length > limit ? '<button class="quote-toggle" data-action="npc-trade-toggle" data-id="' + esc(n.id) + '" data-total="' + items.length + '">' + (open ? "收起" : "展开全部 " + items.length + " 条") + "</button>" : "") +
      "</div>" +
      '<div class="quote-list">' + rows + "</div>" +
      '<div class="quote-foot">' + (isMoney ? "➜ 使用货币购买；右侧为获得数量。" : "左侧是支付物品和数量，右侧是可获得的商品与数量。") + "</div>";
  }
  function guideCover(type, item) {
    const cfg = GUIDE_TYPES[type], spec = libraries[type];
    const art = spec ? libraryArt(type,item,true) : guideThumb(item,100,type);
    const photo = (type === "story" || type === "npcs") && item.image;
    const image = spec?.image || bannerFor(type);
    const meta = [guideRowTag(type,item)];
    if (type === "vehicles" && item.source) meta.push(item.source.includes("/") ? "Beta 5.11.22" : item.source);
    if (type === "armor") meta.push(item.pieces.length + " 件套");
    if (type === "story") meta.push(item.id === "新闻_0" ? "原文 · 5.11.22" : "剧情书 · 5.11.19");
    if (type === "guns") {
      const gs = window.WZ_GUNSMITH?.guns?.[item.id];
      if (gs?.fireModeLabels?.length) meta.push(...gs.fireModeLabels);
      if (gs?.boltLabel) meta.push(gs.boltLabel);
    }
    const note = type === "story" && item.id === "新闻_0" ? "书本位置 · " + item.location : item.description || (type === "ammo" ? librarySummary(type,item) : "");
    const body = '<div class="record-tags">' + meta.map(m=>'<span>' + esc(m) + '</span>').join("") + '</div>' +
      (note ? '<p>' + esc(note) + '</p>' : "");
    const visual = item.faunaKey ? "" : photo ? '<button class="record-photo" data-action="view-poster" data-img="' + esc(item.image) +
      '" aria-label="放大原图"><img src="' + esc(item.image) + '" alt="' + esc(item.name) + '"></button>' :
      '<div class="record-art">' + art + '</div>';
    return fieldHeader(image, cfg.title, item.name || "未命名", body, visual);
  }

  // Follow the current filter when stepping between records. Deep links also work on their own.
  function recordNav(type,item) {
    const cfg = GUIDE_TYPES[type];
    let items = type==="melee"?cfg.data:libraryResults(type);
    if (!items.includes(item)) items = cfg.data;
    const i = items.indexOf(item);
    const link = (other,label,arrow) => '<button data-sibling ' + (other ? 'data-go="' + guideDetailHref(type,other.id) + '" title="' + esc(other.name) + '"' : "disabled") +
      '>' + (arrow === "back" ? icon(arrow,16) + label : label + icon(arrow,16)) + '</button>';
    return '<nav class="record-nav" aria-label="切换条目">' + link(items[i-1],"上一条","back") +
      '<button data-go="' + cfg.list + '">' + icon("list",17) + '目录 <span>' + (i+1) + ' / ' + items.length + '</span></button>' +
      link(items[i+1],"下一条","chevron") + '</nav>';
  }
  function recordStats(rows) {
    return '<div class="stat-grid">' + rows.map(([label,v]) =>
      '<div class="stat-box"><b>' + esc(fmtNum(v)) + '</b><span>' + esc(label) + '</span></div>').join("") + '</div>';
  }
  function armorStats(item) {
    const a = item.armorStats;
    if (!a) return "";
    const fields = [["护甲值",a.armor],["韧性",a.toughness],["击退抗性",Math.round((a.knockback||0)*100)+"%"],["附魔能力",a.enchantability]];
    if (a.coldResist) fields.push(["御寒","+" + a.coldResist]);
    if (a.durability) fields.push(["总耐久",a.durability]);
    return recordStats(fields);
  }


  function guideDetailExtra(type, item) {
    if (type === "armor") {
      let h = armorStats(item) +
        (item.stars ? '<div class="section"><div class="star-line">同阶护甲 ' + starsHTML(item.stars.armor,"同阶护甲") + ' · 同阶推荐 ' + starsHTML(item.stars.recommend,"同阶推荐") + ' <span class="star-note">仅同 T 阶级内比较</span></div></div>' : "") +
        (item.tierNote ? '<div class="tier-note">' + icon("info", 17) + "<span>" + esc(item.tierNote) + "</span></div>" : "") +
        (item.weaponRequirement ? '<div class="guide-note" style="margin-top:10px">' + icon("gun", 18) + "<div>套装要求：" + esc(item.weaponRequirement) + "</div></div>" : "");
      h += '<div class="section"><div class="section-head"><div class="section-title">套装部件</div><button class="show-craft" data-show-craft>查看配方 '+icon("chevron",14)+'</button></div><div class="list">' +
        (item.pieces || []).map(function (p) {
          return '<div class="piece-row">' + itemIcon(p.id, p.name, null, 34) +
            '<div class="piece-main"><div class="piece-name">' + esc(p.name || p.id) + '</div><div class="piece-id mono">' + esc(p.id) + '</div>' +
              (p.armor != null ? '<div class="piece-stats armor-piece-chips">' +
              '<span class="stat-chip"><img class="stat-ico" src="./images/ui/stat-armor-half.webp" alt="">+' + fmtNum(p.armor) + '</span>' +
              '<span class="stat-chip"><img class="stat-ico" src="./images/ui/stat-heart-half.webp" alt="">+' + fmtNum(p.toughness || 0) + '</span>' +
              (p.durability ? '<span class="stat-chip"><img class="stat-ico" src="./images/ui/stat-durability.webp" alt="">' + fmtNum(p.durability) + '</span>' : "") +
              (p.coldResist ? '<span class="stat-chip"><img class="stat-ico" src="./images/ui/stat-heart-full.webp" alt="">+' + fmtNum(p.coldResist) + '</span>' : "") +
            '</div>' : '') + '</div>' +
            '<span class="badge">' + esc(({head:"头部",chest:"胸部",legs:"腿部",boots:"脚部"})[p.slot] || p.slot) + "</span>" + favStar("pieces",p.id,p.name) + "</div>";
        }).join("") + "</div></div>";
      if ((item.bonuses || []).length) {
        h += '<div class="section"><div class="section-head"><div class="section-title">套装效果</div></div>' +
          item.bonuses.map(function (b) {
            return '<div class="bonus-row"><span class="bonus-tag">' + esc(b.type) + "</span>" + esc(b.description || b.name || "") + "</div>";
          }).join("") + "</div>";
      }
      if (item.collectionNote) h += '<div class="section"><div class="guide-note">' + icon("info", 18) + "<div>" + esc(item.collectionNote) + "</div></div></div>";
      h += lootSourcesSection((item.pieces || []).map(function (p) { return p.id; }), 8);
      return h + armorRecipes(item);
    }
    if (type === "ammo") {
      let h = recordStats([["堆叠上限",item.stack],["适用枪械",item.guns.length],["旧版来源",item.sources.length]]);
      h += craftSection(item.id, "合成 / 装填材料");
      if ((item.guns || []).length) {
        h += '<div class="section"><div class="section-head"><div class="section-title">适用枪械</div><div class="section-note">' + item.guns.length + ' 把</div></div><div class="chip-row">' +
          item.guns.map(function (id) { return '<button class="chip ammo-gun-chip" data-go="' + guideDetailHref("guns", id) + '">' + esc(gunIndex.get(id)?.name || id) + "</button>"; }).join("") + "</div></div>";
      }
      if ((item.sources || []).length) {
        const rows = item.sources.slice().sort((a,b)=>(b.chance||0)-(a.chance||0)).map(function (x) {
            return '<button class="row-card" data-go="#/loot/building/' + encodeURIComponent(x.regionId) + "/" + encodeURIComponent(x.buildingId) + '">' +
              buildingThumb({ id: x.buildingId, name: x.building }, 46) +
              '<div class="row-main"><div class="row-title">' + esc(x.building) + '</div><div class="row-sub">' + esc(x.region) + " · " + esc(x.floor) + " · " + esc(x.container) + "</div></div>" +
              '<div class="row-right"><span class="badge">' + (Number(x.chance || 0)).toFixed(1) + "%</span></div></button>";
        });
        const more = rows.length - 6;
        h += '<div class="section"><div class="section-head"><div class="section-title">区域建筑来源 · 5.11.19</div><div class="section-note">按掉率排序</div></div>' +
          '<div class="list">' + rows.slice(0,6).join("") + '</div>' +
          (more > 0 ? '<details class="more-sources"' + (ui.openSources?.has(item.id) ? ' open' : '') + '><summary>其余 ' + more + ' 条来源</summary><div class="list">' +
              rows.slice(6).join("") + "</div></details>" : "") + "</div>";
      } else {
        h += '<div class="section"><div class="guide-note">' + icon("info", 18) + "<div>战利品表中未发现该弹药的区域建筑来源，可能通过合成、交易或任务获取。</div></div></div>";
      }
      return h;
    }
    if (type === "guns") {
      const gs = ((window.WZ_GUNSMITH || {}).guns || {})[item.id];
      const ammoId = item.ammoId || item.ammo || "";
      const ammoItem = ammoFor(item);
      const ammoLink = ammoItem ? '<button class="row-card" data-go="#/gear/ammo/' + encodeURIComponent(ammoItem.id) + '">' + guideThumb(ammoItem,40,"ammo") + '<div class="row-main"><div class="row-title">使用弹药：' + esc(ammoItem.name) + '</div><div class="row-sub mono">' + esc(ammoItem.id) + '</div></div><div class="row-right"><span class="badge">查看弹药</span></div></button>' : "";
      return recordStats([["基础伤害",item.damage],["射速 RPM",item.rpm],["弹容",item.magLabel || item.mag],
        ["护甲穿透",item.armorIgnore != null ? Math.round(item.armorIgnore*100)+"%" : "—"],
        ["爆头倍率",item.headshot != null ? "×" + item.headshot : "—"],["弹药",ammoItem?.name || ammoId || "—"]]) +
        '<div class="section gun-links">' +
        ammoLink +
        '<button class="gs-open-btn" data-go="#/gear/gunsmith/' + encodeURIComponent(item.id) + '">' + icon("gear", 17) + '<span>在改枪台查看配件与完整数值</span>' + icon("chevron", 16) + "</button></div>" +
        craftSection(item.id)+
        (gs && gs.damageAdjust && gs.damageAdjust.length?'<div class="section"><div class="section-title">分段伤害</div><div class="base-tip">'+gs.damageAdjust.map(r=>(r.distance==="infinite"?"更远":esc(r.distance)+" m 内")+" · "+esc(r.damage)).join("　/　")+'</div></div>':"")+
        (ammoItem?"":'<div class="base-tip">'+(ammoTexture(ammoId)?itemIcon(ammoId,ammoId,null,32):"")+esc(ammoId)+" · 包内未提供该弹药的独立索引。</div>")+        effectSection(item.effect, "定位 / 作用") +
        lootSourcesSection([item.id], 6);
    }
    if (type === "npcs") {
      let h = '<div class="section"><div class="stat-grid">' +
        '<div class="stat-box"><b>' + fmtNum(item.hp) + '</b><span>生命</span></div>' +
        '<div class="stat-box"><b>' + fmtNum(item.damage) + '</b><span>伤害</span></div>' +
        '<div class="stat-box"><b>' + esc(item.weapon || "—") + '</b><span>武器</span></div>' +
        '<div class="stat-box"><b>' + esc((item.armor || []).length || "—") + '</b><span>护甲件数</span></div>' +
        "</div>" + (item.location ? '<div class="section-head" style="margin-top:14px"><div class="section-title">位置</div></div><div class="text-block">' + esc(item.location) + "</div>" : "") + "</div>";
      h += '<div class="section npc-trade-section"><div class="section-head"><div class="section-title">交易清单</div><div class="section-note">' +
        (item.trade ? (item.trade.items ? item.trade.items.length + " 条 · " : "") + (item.trade.source || "商店配置") : "无商店") + "</div></div>" +
        npcTradeCard(item) + "</div>";
      if (item.tradeBrief) h += '<div class="section"><div class="guide-note">' + icon("info", 18) + '<div>' + esc(item.tradeBrief) + "</div></div></div>";
      return h;
    }
    if(type==="vehicles")return '<section id="vc-detail"></section>';
    if (type === "melee") {
      const dmg = item.damageValue != null ? fmtNum(item.damageValue) : (item.damageBand || "—");
      const spd = item.speedValue != null ? Number(item.speedValue).toFixed(2) + " 次/秒" : (item.speedBand || "—");
      const stat = '<div class="section"><div class="stat-grid">' +
        '<div class="stat-box"><b>' + esc(item.weaponType || "近战") + '</b><span>武器类型</span></div>' +
        '<div class="stat-box"><b>' + esc(item.tier || "—") + '</b><span>阶级</span></div>' +
        '<div class="stat-box"><b>' + esc(dmg) + '</b><span>攻击伤害</span></div>' +
        '<div class="stat-box"><b>' + esc(spd) + '</b><span>攻击速度</span></div>' +
        '<div class="stat-box"><b>' + esc(item.handed || "—") + '</b><span>持握方式</span></div>' +
        "</div></div>";
      const st = item.stars || {};
      const starLine = '<div class="section"><div class="star-line">同阶伤害 ' + starsHTML(st.damage,"同阶伤害") + ' · 同阶攻速 ' + starsHTML(st.speed,"同阶攻速") + ' · 同阶推荐 ' + starsHTML(st.recommend,"同阶推荐") + ' <span class="star-note">仅同 T 阶级内比较</span></div>' +
        (item.handed === "单手" ? '<div class="star-line star-share">双持参考：攻速 ×1.2 · 主手伤害 ×1.0 · 副手伤害 ×1.0 <span class="star-note">Better Combat 配置</span></div>' : '<div class="star-line star-share">双手武器：不参与双持 <span class="star-note">Better Combat 配置</span></div>') + '</div>';
      const note = item.statNote ? "数值来源：" + item.statNote + "；攻击伤害按玩家基础攻击力 1 计算。" : item.bandNote;
      return stat + (item.stars?starLine:"") + effectSection(item.effect || "暂无可靠的公开效果说明，具体以游戏内为准。", "作用", note) +
        craftSection(item.iconItem) + lootSourcesSection([item.iconItem], 6);
    }
    if (type === "trinkets") {
      return effectSection(item.effect || "暂无可靠的公开效果说明，具体以游戏内为准。", "作用") + craftSection(item.iconItem) + lootSourcesSection([item.iconItem], 6);
    }
    if (type === "story") {
      return localStory(item) + '<div class="section"><div class="section-head"><div class="section-title"><img src="./images/ui/story-written_book.png" width="22" height="22" class="guide-game-icon" alt=""> 原文</div></div><div class="story-text">' + esc(item.text || "") + "</div></div>";
    }
    return "";
  }

  function commentsHTML(type, id) {
    if(!window.WZ_ONLINE)return "";
    return '<div class="section" id="page-comments"><div class="section-head"><div class="section-title">玩家评论</div><div class="section-note" id="comment-count"></div></div>' +
      '<div id="comment-list" class="comment-list"><div class="tiny dim">正在加载评论…</div></div>' +
      '<form id="comment-form" class="comment-form" hidden><input id="comment-input" maxlength="500" placeholder="说点什么…" autocomplete="off"><button class="btn primary" type="submit">发表</button></form></div>';
  }
  function mountPageComments(type, id) {
    const list = q("comment-list"); if (!list) return;
    let signedIn = false;
    function load() {
      Promise.all([
        fetch("/api/comments?type=" + encodeURIComponent(type) + "&id=" + encodeURIComponent(id)).then(function (r) { return r.json(); }),
        fetch("/api/me").then(function (r) { return r.json(); }).catch(function () { return {}; })
      ]).then(function (arr) {
        const comments = (arr[0] || {}).comments || [];
        const admin = (arr[1] || {}).admin || null;
        signedIn = !!(arr[1] || {}).user;
        const commentForm = q("comment-form");
        if (commentForm) commentForm.hidden = !signedIn;
        if (!signedIn) {
          const oldNote = q("comment-login-note");
          if (!oldNote && commentForm && commentForm.parentNode) {
            const note = document.createElement("div");
            note.id = "comment-login-note";
            note.className = "guide-note";
            note.innerHTML = '登录后才能发表评论。当前普通用户登录暂未开放。';
            commentForm.parentNode.insertBefore(note, commentForm);
          }
        }
        q("comment-count").textContent = comments.length + " 条";
        list.innerHTML = comments.length ? comments.slice().reverse().map(function (c) {
          return '<div class="comment-row"><div class="comment-head"><b>' + esc(c.user) + '</b><span>' + new Date(c.ts).toLocaleString() + '</span>' +
            '<button class="comment-like' + (c.liked ? ' liked' : '') + '" data-like-id="' + esc(c.id) + '">♥ ' + (c.likes || 0) + '</button>' +
            (admin ? '<button class="comment-del" data-comment-id="' + esc(c.id) + '">删除</button>' : '') + '</div><div class="comment-text">' + esc(c.text) + '</div></div>';
        }).join("") : '<div class="tiny dim">还没有评论，登录后发第一条。</div>';
        list.querySelectorAll('.comment-like').forEach(function (btn) {
          btn.addEventListener('click', function () {
            fetch('/api/comments/' + encodeURIComponent(btn.dataset.likeId) + '/like', { method: 'POST' })
              .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
              .then(function (x) { if (!x.ok) throw new Error(x.d.error || '操作失败'); load(); })
              .catch(function (err) { toast(err.message || '操作失败'); });
          });
        });
        list.querySelectorAll('.comment-del').forEach(function (btn) {
          btn.addEventListener('click', function () {
            fetch('/api/admin/comments/' + encodeURIComponent(btn.dataset.commentId), { method: 'DELETE' }).then(function () { load(); });
          });
        });
      }).catch(function () { list.innerHTML = '<div class="tiny dim">评论加载失败。</div>'; });
    }
    load();
    const form = q("comment-form");
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!signedIn) { toast("请先登录后再评论"); return; }
      const input = q("comment-input"); const text = input.value.trim(); if (!text) return;
      fetch('/api/comments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ targetType: type, targetId: id, text: text }) })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (x) { if (!x.ok) throw new Error(x.d.error || '发送失败'); input.value = ''; load(); })
        .catch(function (err) { toast(err.message || '发送失败'); });
    });
  }




  function installPageSearch() {
    const view = q("view");
    if (!view || view.querySelector(".page-search")) return;
    if (location.hash.indexOf("#/me/radio") === 0 || location.hash.indexOf("#/community") === 0 || location.hash.indexOf("#/monster/") === 0 || location.hash.indexOf("#/item/") === 0) return;
    const bar = document.createElement("div");
    bar.className = "page-search";
    bar.innerHTML = '<input id="page-search-input" placeholder="全站搜索：怪物 / 建筑 / 枪械 / 物品 / 附魔"><span>搜索</span>';
    view.insertBefore(bar, view.firstChild);
    const input = bar.querySelector("#page-search-input");
    input.addEventListener("focus", function () { input.blur(); openGlobalSearch(); });
    bar.addEventListener("click", function (e) { if (e.target !== input) openGlobalSearch(); });
  }
  new MutationObserver(function () { setTimeout(applyLang, 0); }).observe(document.getElementById("view"), { childList: true });


  function armorAnalyze(set) {
    const pieces = set.pieces || [];
    let armor = 0, tough = 0, dura = 0;
    pieces.forEach(function (x) { armor += Number(x.armor || 0); tough += Number(x.toughness || 0); dura += Number(x.durability || 0); });
    const incoming = 10;
    const raw = Math.min(20, Math.max(armor / 5, armor - incoming / (2 + tough / 4)));
    const vanillaDR = Math.max(0, raw / 25);
    let resistance = 0, dmg = 0, speed = 0, ranged = 0, shred = 0, move = 0, health = 0, luck = 0, negative = 0;
    const effects = [];
    (set.bonuses || []).forEach(function (b) {
      const v = Number(b.value || 0);
      const name = String(b.name || "").toLowerCase();
      const desc = String(b.description || "");
      const factor = b.type && b.type.indexOf("部分") >= 0 ? 0.6 : 1;
      if (name.indexOf("resistance") >= 0 || desc.indexOf("伤害减免") >= 0) resistance += Math.min(0.8, Math.abs(v) * 0.2);
      else if (name.indexOf("attack_damage") >= 0) dmg += v * factor;
      else if (name.indexOf("attack_speed") >= 0) speed += v * factor;
      else if (name.indexOf("ranged_damage") >= 0) ranged += v * factor;
      else if (name.indexOf("armor_shred") >= 0) shred += v * factor;
      else if (name.indexOf("movement_speed") >= 0) move += v * factor;
      else if (name.indexOf("max_health") >= 0 || name.indexOf("health") >= 0) health += v * factor;
      else if (name.indexOf("luck") >= 0) luck += v * factor;
      if (v < 0) negative += Math.abs(v) * factor;
      if (/slowness|weakness|poison|wither|blindness|nausea|hunger|mining_fatigue|levitation|unluck/.test(name)) negative += Math.abs(v) * 1.5;
      if (b.description) effects.push(b.description);
    });
    const dr = 1 - (1 - vanillaDR) * (1 - resistance);
    let defense = Math.round(dr * 150 + tough * 3 + Math.min(30, dura / 40));
    let melee = Math.round(dmg * 120 + speed * 80 + shred * 50 + defense * 0.25);
    let rangedScore = Math.round(ranged * 120 + defense * 0.3 + move * 20);
    let utility = Math.round(move * 100 + health * 20 + luck * 40);
    const negPenalty = Math.min(30, Math.round(negative * 100));
    function clamp(x) { return Math.max(0, Math.min(100, x)); }
    defense = clamp(defense); melee = clamp(melee); rangedScore = clamp(rangedScore); utility = clamp(utility);
    const total = clamp(Math.round(defense * 0.45 + Math.max(melee, rangedScore) * 0.35 + utility * 0.20 - negPenalty));
    const role = melee - rangedScore >= 8 ? "近战" : rangedScore - melee >= 8 ? "远程" : "均衡";
    return { set: set, armor: armor, tough: tough, dura: dura, vanillaDR: vanillaDR, resistance: resistance, dr: dr, defense: defense, melee: melee, ranged: rangedScore, utility: utility, negative: negPenalty, total: total, role: role, effects: effects };
  }
  function armorWeaponPicks() {
    const melee = (GUIDE.melee || []).filter(function (x) { return Number(x.damageValue) > 0; }).map(function (x) {
      return { item: x, score: Number(x.damageValue || 0) * (Number(x.speedValue) || 1) + (String(x.tier || "").indexOf("T4") >= 0 ? 8 : 0) };
    }).sort(function (a, b) { return b.score - a.score; }).slice(0, 2);
    const gsmap = (window.WZ_GUNSMITH || {}).guns || {};
    const guns = (GUIDE.guns || []).map(function (g) {
      const gs = gsmap[g.id] || {};
      const damage = Number(gs.damage != null ? gs.damage : g.damage) || 0;
      const rpm = Number(gs.rpm != null ? gs.rpm : g.rpm) || 0;
      return { item: g, dps: damage * rpm / 60 };
    }).filter(function (x) { return x.dps > 0; }).sort(function (a, b) { return b.dps - a.dps; }).slice(0, 2);
    return { melee: melee, guns: guns };
  }
  function armorReportHTML() {
    const list = (GUIDE.armor || []).map(armorAnalyze);
    const best = list.slice().sort(function (a, b) { return b.total - a.total; });
    const meleeBest = list.slice().sort(function (a, b) { return b.melee - a.melee; })[0];
    const rangedBest = list.slice().sort(function (a, b) { return b.ranged - a.ranged; })[0];
    const defenseBest = list.slice().sort(function (a, b) { return b.defense - a.defense; })[0];
    const picks = armorWeaponPicks();
    const chosen = [];
    [best[0], meleeBest, rangedBest, defenseBest].forEach(function (x) {
      if (x && !chosen.some(function (y) { return y.set.id === x.set.id; })) chosen.push(x);
    });
    function weaponButtons(which) {
      const rows = which === "melee" ? picks.melee.map(function (x) { return '<button class="armor-weapon" data-go="#/gear/melee/' + encodeURIComponent(x.item.id) + '"><b>' + esc(x.item.name) + '</b><span>' + esc(x.item.weaponType || "近战") + ' · ' + esc(x.item.tier || "") + '</span></button>'; }) : picks.guns.map(function (x) { return '<button class="armor-weapon" data-go="#/gear/gun/' + encodeURIComponent(x.item.id) + '"><b>' + esc(x.item.name) + '</b><span>' + esc(x.item.type || "枪械") + ' · DPS ' + Math.round(x.dps) + '</span></button>'; });
      return rows.join("");
    }
    let html = '<div class="text-block armor-formula"><div class="section-head"><div class="section-title">评分公式</div><div class="section-note">原版护甲模型</div></div>' +
      '<div class="armor-formula-line">原版减伤 = min(20, max(护甲/5, 护甲 − 10/(2+韧性/4))) / 25</div>' +
      '<div class="armor-formula-line">有效减伤 = 1 − (1 − 原版减伤) × (1 − 抗性)</div>' +
      '<div class="armor-formula-line">综合 = 防御×45% + max(近战,远程)×35% + 功能×20% − 负面权重</div>' +
      '<div class="tiny dim">按受到 10 点伤害计算。部分套装效果按 60% 计入，负面词条单独扣分。</div></div>';
    html += '<div class="armor-report-grid">' + chosen.map(function (x) {
      return '<div class="armor-report-card"><div class="armor-report-head"><div><b>' + esc(x.set.name) + '</b><span>' + esc(x.set.tier || "") + ' · ' + x.role + '</span></div><div class="armor-total">' + x.total + '</div></div>' +
        '<div class="armor-metrics"><div><b>' + Math.round(x.dr * 100) + '%</b><span>有效减伤</span></div><div><b>' + x.defense + '</b><span>防御</span></div><div><b>' + x.melee + '</b><span>近战</span></div><div><b>' + x.ranged + '</b><span>远程</span></div><div><b>' + (x.negative ? '−' + x.negative : '0') + '</b><span>负面</span></div></div>' +
        '<div class="armor-effects">' + (x.effects.length ? x.effects.map(function (e) { return '<span>' + esc(e) + '</span>'; }).join("") : '<span>无套装词条</span>') + '</div>' +
        '<div class="armor-weapons"><div class="armor-weapons-title">推荐近战</div>' + weaponButtons("melee") + '<div class="armor-weapons-title">推荐远程</div>' + weaponButtons("guns") + '</div></div>';
    }).join("") + "</div>";
    return html;
  }

  function npcTradeListHTML() {
    const shops = (GUIDE.npcs || []).filter(function (n) { return n.trade && (n.trade.items || []).length; });
    let total = 0; shops.forEach(function (n) { total += n.trade.items.length; });
    let html = '<div class="text-block"><div class="section-head"><div class="section-title">NPC 交易清单</div><div class="section-note">' + shops.length + ' 家 · ' + total + ' 条</div></div><div class="tiny dim">按 NPC 展开查看完整买卖清单、价格与库存。</div></div>';
    html += shops.map(function (n, idx) {
      const t = n.trade;
      return '<details class="trade-shop"' + (idx < 2 ? " open" : "") + '><summary><b>' + esc(n.name) + '</b><span>' + esc(t.title || "商店") + ' · ' + t.items.length + ' 项</span><em>' + esc(t.currencyName || "货币") + '</em></summary><div class="trade-list">' +
        t.items.map(function (it) {
          return '<div class="trade-list-row">' + tradeIconHTML(it, 26) +
            '<div class="trade-list-main">' +favStar("trades",it.tradeKey,it.name)+'<b>' + esc(it.name || it.id) + '</b><span>' + esc(it.id) + '</span></div>' +
            '<div class="trade-list-num">×' + esc(fmtNum(it.count)) + '</div>' +
            '<div class="trade-list-price">' + esc(fmtNum(it.price)) + ' <span>' + esc(it.currencyName || t.currencyName || "货币") + '</span></div>' +
            '<div class="trade-list-stock">' + (Number(it.stock) < 0 ? "无限" : "库存 " + esc(fmtNum(it.stock))) + '</div></div>';
        }).join("") + "</div></details>";
    }).join("");
    return html;
  }
  function openNpcTradeList() {
    openSheet({ title: "NPC 交易清单", body: npcTradeListHTML(), foot: '<button class="btn ghost block" data-action="close-sheet">关闭</button>' });
  }
  function openArmorAnalysis() {
    openSheet({ title: "护甲评分与套装推荐", body: armorReportHTML(), foot: '<button class="btn ghost block" data-action="close-sheet">关闭</button>' });
  }

  function openGlobalSearch() {
    openSheet({
      title: "全站搜索",
      body: '<div class="finder"><label class="find-field">'+icon("search",20)+'<input id="global-search" type="search" aria-label="搜索图鉴" placeholder="搜索名称、物品 ID 或关键词" autocomplete="off" enterkeyhint="go"></label><div id="global-hot" class="hot-chips global-hot">'+searchHotChips("data-global-hot",true)+'</div><div id="find-info" role="status"></div><div id="global-results" class="global-results"></div></div>',
      foot: '<div class="find-help"><span>↑ ↓ 选择　Enter 打开　Esc 关闭</span><button class="btn ghost" data-action="close-sheet">关闭</button></div>'
    });
    const input=q("global-search"),box=q("global-results"),hot=q("global-hot"),info=q("find-info");
    let cursor=-1,last=null,timer;
    function row(label, sub, href) {
      return {label:String(label||""),sub,href};
    }
    function select(index){
      const rows=box.querySelectorAll(".global-result");
      if(!rows.length)return;
      rows[cursor]?.classList.remove("picked");
      cursor=(index+rows.length)%rows.length;
      const el=rows[cursor];
      el.classList.add("picked");
      input.setAttribute("aria-activedescendant",el.id);
      el.scrollIntoView({block:"nearest",behavior:"instant"});
    }
    function run(){
        clearTimeout(timer);
        if(!input.isConnected)return;
        const query=input.value.trim();
        if(query===last)return;
        last=query;cursor=-1;
        input.removeAttribute("aria-activedescendant");
        hot.hidden=!!query;
        if(!query){box.replaceChildren();info.textContent="热门搜索与最近查找";return}
        const out = [];
        if(searchHit(query,"自由塔防 幸存者营地 营地信标 北门 炮塔布防 哨戒动力臂 换枪"))out.push(row("自由塔防","安防 · 幸存者营地","#/world/security/fortress"));
        if(searchHit(query,"安防与防御工事 安防科技 基地防御"))out.push(row("安防与防御工事","世界 · 19 段动画","#/world/security"));
        for(const [title,group,key,steps] of [["基地入口联动","门禁监控","gate",7],["摄像头与监视器","门禁监控","watch",5],["密码门与通行权限","门禁监控","door",5],["激光与入侵警报","门禁监控","trip",6],["监控端手动报警","门禁监控","dispatch",5],["火炮 · 据点防线","火炮装备","cannon",5],["机炮 · 连射与供弹","自动警戒","autocannon",5],["雷达 · 自动锁敌","自动警戒","radar",7],["AA 炮台 · 炮手与弹箱","自动警戒","aa",6],["刺网与带电防线","营地工事","wire",4],["黑曜石与加固墙","营地工事","wall",4],["壕沟与三种液体","营地工事","moat",4],["地雷的触发差异","营地工事","mines",4],["两种特斯拉线圈","营地工事","coils",4],["哨戒动力臂与火控台","自动警戒","sentry",5],["移动车架与炮轮","火炮装备","carriage",4],["炮弹与引信","火炮装备","shells",4],["高压电线防御","营地工事","hvline",4],["尸潮来袭 · 基地联防","自动警戒","siege",8]]){
          if(searchHit(query,title+" "+group))out.push(row(title,group+" · 动画 "+steps+" 步","#/world/security/"+key))
        }
        if (searchHit(query, "无线电 社区 聊天 照片墙 Radio Community")) out.push(row("无线电", "基地 · 社区", "#/me/radio"));
        allMonsters().forEach(function (m) { if (searchHit(query, m.name + " " + (m.en || ""))) out.push(row(m.name, "怪物 · " + (m.category || ""), "#/monster/" + encodeURIComponent(m.id))); });
        (DATA.regions || []).forEach(function (r) { (r.buildings || []).forEach(function (b) { if (searchHit(query, b.name + " " + b.id)) out.push(row(b.name, "建筑 · " + r.name, "#/loot/building/" + encodeURIComponent(r.id) + "/" + encodeURIComponent(b.id))); }); });
        DATA.regions.forEach(r=>{if(searchHit(query,r.name+" "+r.id))out.push(row(r.name,"区域","#/loot/region/"+encodeURIComponent(r.id)))});
        FAQ.forEach(x=>{if(searchHit(query,x[1]))out.push(row(x[1],"常见问题","#/me/faq?q="+encodeURIComponent(x[1])))});
        Object.keys(GUIDE_TYPES).forEach(function (type) {
          const cfg = GUIDE_TYPES[type]; if (!cfg) return;
          (cfg.data || []).forEach(function (x) { if (searchHit(query, x.name + " " + x.id)) {
            const href = guideDetailHref(type,x.id);
            out.push(row(x.name, cfg.title, href));
          } });
        });
        if(searchHit(query,"载具模型库 车库 3D 组装配件"))out.push(row("载具模型库","世界 · 载具",modelList));
        for(const model of fleet.items){
          if(searchHit(query,model.title+" "+model.id))out.push(row(model.title,(model.legacy?"旧版 · ":"")+"3D 模型 · "+model.group,garageLink(model.id)));
        }
        GUIDE.npcs.forEach(n=>(n.trade?.items||[]).forEach(it=>{
          if(searchHit(query,it.name+" "+(it.variantId||it.id)))out.push(row(it.name,"交易 · "+n.name,guideDetailHref("npcs",n.id)+"?trade="+encodeURIComponent(it.tradeKey)));
        }));
        for(const id of Object.keys(BOOK.recipes))if(searchHit(query,getCraftName(id)+" "+id))out.push(row(getCraftName(id),"配方 · "+BOOK.recipes[id][0].station,craftHref(id)));
        recipeBook.forEach(m=>{if(!itemIndex.has(m.id)&&searchHit(query,m.name+" "+m.id))out.push(row(m.name,"合成材料","#/me/materials/"+encodeURIComponent(m.id)))});
        itemIndex.forEach(function (rec) { if (searchHit(query, rec.name + " " + rec.id + " " + Array.from(rec.nbts || []).join(" "))) out.push(row(rec.name, "物品 · " + rec.id, "#/item/" + encodeURIComponent(rec.id))); });
        const unique=[...new Map(out.map(item=>[item.href,item])).values()];
        const term=searchNorm(query);
        for(const item of unique){
          const name=searchNorm(item.label);
          item.rank=name===term?4:name.startsWith(term)?3:name.includes(term)?2:1;
        }
        unique.sort((a,b)=>b.rank-a.rank);
        info.textContent=unique.length?("找到 "+unique.length+" 条"+(unique.length>60?"，显示前 60 条":"")):"没有匹配的资料，请换个关键词";
        box.innerHTML=unique.slice(0,60).map(({label,sub,href},i)=>
          '<button id="find-'+i+'" class="global-result" data-global-go="'+esc(href)+'"><b>'+esc(label)+'</b><span>'+esc(sub)+'</span></button>'
        ).join("");
        box.scrollTop=0;
        if(unique.length)select(0);
    }
    function schedule(e){
      clearTimeout(timer);
      if(e.isComposing)return;
      if(!input.value)run();else timer=setTimeout(run,70);
    }
    input.addEventListener("compositionstart",()=>clearTimeout(timer));
    input.addEventListener("compositionend",()=>schedule({}));
    input.addEventListener("input",schedule);
    input.setAttribute("aria-controls","global-results");
    hot.onclick=e=>{
      const b=e.target.closest("[data-global-hot]");if(!b)return;
      input.value=b.dataset.globalHot;run();input.focus();
    };
    input.onkeydown=e=>{
      if(e.isComposing || e.keyCode===229 || !["ArrowUp","ArrowDown","Enter"].includes(e.key))return;
      e.preventDefault();run();
      if(e.key==="Enter")box.querySelector(".picked")?.click();
      else select(cursor+(e.key==="ArrowDown"?1:-1));
    };
    box.onclick=e=>{
      const b=e.target.closest("[data-global-go]");if(!b)return;
      addSearchHistory(input.value);closeSheet();go(b.dataset.globalGo);
    };
    run();
  }

  function renderGuideDetail(type, id) {
    if(type==='melee'&&Object.prototype.hasOwnProperty.call(oldSpades,id))id=oldSpades[id];
    const cfg = GUIDE_TYPES[type];
    const item = (cfg.data || []).filter(function (x) { return x.id === id; })[0];
    if (!item) { go(cfg.list); return; }
    renderTopbar({ back: type==="vehicles"?modelList+"/group/"+encodeURIComponent(item.group):cfg.list, actions:[favStar(type,id,item.name)], title: item.name, sub: guideRowTag(type, item) });
    document.title = item.name + " · " + cfg.title;
    q("view").classList.add("record", "record-" + type);
    q("view").innerHTML =
      guideCover(type, item) +
      (['guns','armor','melee'].includes(type)?'<wz-arms data-type="'+type+'" data-key="'+esc(item.id)+'"></wz-arms>':'') +
      (item.faunaKey?mobModel(item.faunaKey):"") +
      (type==="vehicles"?garageEntry(item):"") +
      (libraries[type] || type==="melee" ? recordNav(type,item) : "") +
      (item.imageSource?'<p class="beta-source">'+esc(item.imageSource)+"</p>":"") +
      guideDetailExtra(type, item) +
      (item.source ? '<div class="section"><div class="section-head"><div class="section-title">资料来源</div></div><div class="tiny dim">' + esc(item.source) + "</div></div>" : "") +
      '<div class="section"><button class="btn ghost block" data-go="' + cfg.list + '">' + icon("back", 17) + "返回" + esc(cfg.title) + "</button></div>";
    if(type==="armor")mountArmor(item);
    if(type==="vehicles"){
      const [model,originalSkin]=VehicleBuild.refs[item.id];
      const wanted=Number(parseHash().query.get("paint"));
      const skin=parseHash().query.has("paint")&&models.get(model)?.skins[wanted]?wanted:originalSkin;
      const jump=q("view").querySelector('.garage-entry');
      if(jump&&skin!==originalSkin){
        jump.dataset.go=garageLink(model,skin,item.id);
        jump.querySelector('img').src=modelThumb(models.get(model),skin);
        jump.querySelector('small').textContent='第 '+(skin+1)+' 套外观 · '+models.get(model).skins.length+' 套可选'
      }
      VehicleBuild.mount(q("vc-detail"),model,skin,{
        link:id=>BOOK.recipes[id]?craftHref(id):"",
        paint:i=>{
          if(!jump)return;
          const car=models.get(model);
          jump.dataset.go=garageLink(model,i,item.id);
          jump.querySelector('img').src=modelThumb(car,i);
          jump.querySelector('small').textContent='第 '+(i+1)+' 套外观 · '+car.skins.length+' 套可选'
        }
      })
    }
    const more = q("view").querySelector(".more-sources");
    if (more) more.ontoggle = () => {
      if(!ui.openSources)ui.openSources=new Set();
      if (more.open) ui.openSources.add(id);
      else ui.openSources.delete(id);
    };
    if(type==="npcs" && parseHash().query.has("trade")){
      const trade=parseHash().query.get("trade");
      const star=Array.from(q("view").querySelectorAll(".trade-footer .save-star")).find(x=>x.dataset.favId===trade);
      if(star)requestAnimationFrame(()=>{const row=star.closest(".quote-row-wrap");row.classList.add("trade-focus");row.scrollIntoView({block:"center",behavior:"instant"})});
    }
    if (type === "guns") { q("view").insertAdjacentHTML("beforeend", commentsHTML("gun", id)); mountPageComments("gun", id); }
  }

  /* ---------------- 建筑列表 ---------------- */
  function buildingGuide(id) { return GUIDE.buildings[id] || null; }
  function buildingThumb(b, size) {
    const g = buildingGuide(b.id);
    if (g && g.image) {
      return "<div class=\"guide-thumb\" style=\"width:" + size + "px;height:" + size + "px;background-image:url('" + esc(g.image) + "')\"></div>";
    }
    return '<div class="avatar">' + esc(initial(b.name)) + "</div>";
  }
  function renderBuildingsList() {
    renderTopbar({ back: "#/world", title: "建筑图鉴", sub: DATA.meta.buildings + " 座建筑" });
    document.title = "建筑图鉴 · 亡者世界";
    q("view").innerHTML =
      '<div class="detail-hero' + heroClass("buildings") + '"' + heroStyle("buildings") + '><h1>建筑图鉴</h1><div class="meta"><span class="badge">任务书拍立得</span><span class="badge custom">区域战利品</span></div>' +
        '<div class="hero-desc" style="margin-top:10px">按区域浏览建筑外观图，点进建筑可查看楼层、容器与完整掉落表。</div></div>' +
      '<div class="section"><div class="searchbar">' + icon("search") + '<input id="building-search" type="search" placeholder="搜索建筑名称或 ID" autocomplete="off"></div></div>' +
      '<div class="section"><div class="chip-row" id="building-regions"></div></div>' +
      '<div class="section"><div class="list" id="building-list"></div></div>';
    ui.buildingRegion = ui.buildingRegion || "全部";
    ui.buildingQuery = ui.buildingQuery || "";
    const input = q("building-search");
    input.addEventListener("input", debounce(function (e) { ui.buildingQuery = e.target.value; renderBuildingRows(); }, 100));
    renderBuildingRegions();
    renderBuildingRows();
  }
  function renderBuildingRegions() {
    const box = q("building-regions");
    if (!box) return;
    const regions = ["全部"].concat(DATA.regions.map(function (r) { return r.name; }));
    box.innerHTML = regions.map(function (r) {
      return '<button class="chip ' + (ui.buildingRegion === r ? "active" : "") + '" data-action="building-region" data-region="' + esc(r) + '">' + esc(r) + "</button>";
    }).join("");
  }
  function renderBuildingRows() {
    const box = q("building-list");
    if (!box) return;
    const query = (ui.buildingQuery || "").trim().toLowerCase();
    const region = ui.buildingRegion || "全部";
    const rows = buildingList.filter(function (x) {
      if (region !== "全部" && x.region.name !== region) return false;
      if (!query) return true;
      return searchHit(query, x.building.name + " " + x.building.id);
    });
    box.innerHTML = rows.length ? rows.map(function (x) {
      const b = x.building, g = buildingGuide(b.id);
      return '<button class="row-card building-row ' + climateClass(x.region) + '" data-go="#/loot/building/' + encodeURIComponent(x.region.id) + "/" + encodeURIComponent(b.id) + '">' +
        buildingThumb(b, 56) +
        '<div class="row-main"><div class="row-title b-title-wrap">' + buildingTitleHTML(b) + "</div>" +
          '<div class="row-sub">' + esc(x.region.name) + " · " + b._floors + " 层 · " + b._entries.toLocaleString() + " 条掉落</div></div>" +
        '<div class="row-right"><span class="badge">' + esc(x.region.tier || "—") + "</span>" + (g && g.image ? '<div class="cap" style="margin-top:4px">有图</div>' : "") + "</div>" +
        "</button>";
    }).join("") : '<div class="empty">' + icon("search", 28) + '<div class="em-title">没有匹配的建筑</div><div class="em-sub">换个区域或关键词试试</div></div>';
  }

  /* ---------------- 怪物等级（普通 / 特殊 / 小头目 / 头领 / 灾厄 / 真菌） ---------------- */
  const MONSTER_LEVELS = ["全部", "普通", "特殊", "小头目", "头领", "灾厄", "真菌"];
  function monsterLevelKey(m) {
    const lv = m && m.level;
    if (lv === "普通" || lv === "特殊" || lv === "小头目" || lv === "头领" || lv === "灾厄" || lv === "真菌" || lv === "友好") return lv;
    if (typeof lv === "string") {
      if (/^灾厄/.test(lv)) return "灾厄";
      if (/^头目/.test(lv)) return "头领";
      if (/^真菌/.test(lv)) return "真菌";
      if (/^普通/.test(lv)) return "普通";
      if (/^特殊/.test(lv)) return "特殊";
    }
    // 兼容旧数据 / 自制条目
    if (m && m.calamityLevel) return "灾厄";
    if (m && (m.bossTier === 3 || m.bossTier === 4)) return "头领";
    if (m && (m.category === "Boss" || MONSTER_LEADERS.has(m.name))) return "小头目";
    if (m && m.category === "普通感染体") return "普通";
    if (m && m.category === "友好生物") return "友好";
    if (m && String(m.source || "").indexOf("Spore") >= 0) return "真菌";
    return "特殊";
  }
  function monsterVitalsHTML(m) {
    const hp = m.hp, atk = m.attack, armor = m.armor;
    const hearts = Number(hp) / 2;
    const heartTitle = hp != null && hp !== "" ? ' title="生命 ' + hp + (isFinite(hearts) ? '（' + (Number.isInteger(hearts) ? hearts : hearts.toFixed(1)) + ' 颗心）' : '') + '"' : "";
    return '<div class="monster-vitals">' +
      '<div class="monster-vital"><div class="mv-top"><span class="mv-icon"' + heartTitle + '><img class="stat-ico" src="./images/ui/stat-heart-half.webp" alt=""></span><b>' + esc(fmtNum(hp)) + '</b></div><span class="mv-label">基础生命</span></div>' +
      '<div class="monster-vital"><div class="mv-top"><span class="mv-icon"><img class="stat-ico" src="./images/ui/stat-armor-half.webp" alt=""></span><b>' + esc(fmtNum(armor)) + '</b></div><span class="mv-label">基础护甲</span></div>' +
      '<div class="monster-vital"><div class="mv-top"><span class="mv-icon"><img class="stat-ico" src="./images/ui/stat-attack.webp" alt=""></span><b>' + esc(fmtNum(atk)) + '</b></div><span class="mv-label">基础攻击</span></div>' +
    '</div>';
  }
  function monsterHpHTML(hp) {
    const n = Number(hp);
    if (hp == null || hp === "" || !isFinite(n) || n <= 0) return esc(hp == null ? "—" : hp);
    const hearts = n / 2;
    const full = Math.floor(hearts);
    const half = hearts - full >= 0.5;
    if (full + (half ? 1 : 0) <= 10) {
      let h = '<span class="mc-hearts" title="生命 ' + n + '（' + hearts + ' 颗心）">';
      for (let i = 0; i < full; i++) h += '<span class="mc-heart full">♥</span>';
      if (half) h += '<span class="mc-heart half">♥</span>';
      return h + '</span>';
    }
    return '<span class="mc-hearts many" title="生命 ' + n + '（' + hearts + ' 颗心）"><span class="mc-heart full">♥</span><small>× ' + (Number.isInteger(hearts) ? hearts : hearts.toFixed(1)) + '</small></span>';
  }
  function monsterZoneLabel(m) {
    const lv = monsterLevelKey(m);
    if (lv === "小头目") {
      const t = Math.max(1, Math.min(3, Number(m.minorTier || 1)));
      return "小头目 " + ["I", "II", "III"][t - 1];
    }
    return lv;
  }
  function monsterZoneMatch(m, level) {
    if (level === "全部") return true;
    return monsterLevelKey(m) === level;
  }

  /* ---------------- 路由 ---------------- */
  function parseHash() {
    const raw = (location.hash || "").replace(/^#\/?/, "");
    const qIndex = raw.indexOf("?");
    const path = qIndex >= 0 ? raw.slice(0, qIndex) : raw;
    const query = new URLSearchParams(qIndex >= 0 ? raw.slice(qIndex + 1) : "");
    return {
      parts: path.split("/").filter(Boolean).map(function (x) {
        try { return decodeURIComponent(x); } catch (e) { return x; }
      }),
      query: query
    };
  }
  function go(hash) {
    if (location.hash === hash) route();
    else location.hash = hash;
  }
  function currentHash() { return location.hash || "#/loot"; }

  // 返回列表/上一页时恢复滚动位置，而不是每次重置到顶部
  const SCROLL_KEY = "wz_scroll_positions";
  let activeRoute = null;
  let scrollPositions = {};
  try {
    scrollPositions = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || "{}") || {};
  } catch (e) { scrollPositions = {}; }
  try {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  } catch (e) {}
  function rememberScroll() {
    if (!activeRoute) return;
    scrollPositions[activeRoute] = window.scrollY || 0;
    try { sessionStorage.setItem(SCROLL_KEY, JSON.stringify(scrollPositions)); } catch (e) {}
  }
  function restoreScroll(hash) {
    const y = scrollPositions[hash] || 0;
    if(hash.includes("?trade=")||hash.includes("?piece="))return;
    if (!y) {window.scrollTo({top:0,left:0,behavior:"instant"}); return;}
    requestAnimationFrame(function () {
      if(activeRoute!==hash)return;
      window.scrollTo({ top: y, left: 0, behavior: "instant" });
      setTimeout(function () {
        if (activeRoute === hash && Math.abs(window.scrollY - y) > 2 && document.documentElement.scrollHeight - window.innerHeight >= y) {
          window.scrollTo({ top: y, left: 0, behavior: "instant" });
        }
      }, 80);
    });
  }

  function motion() { return matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"; }

  const LANG_DICT = {
    "区域战利品": "Loot", "生物": "Creatures", "装备": "Gear", "世界": "World", "社区": "Community", "无线电": "Radio",
    "返回": "Back", "基地收藏":"Favorites", "基地":"Base", "整合包常见问题":"Modpack FAQ", "搜索": "Search", "关闭": "Close", "取消": "Cancel", "保存": "Save",
    "上一页": "Prev", "下一页": "Next", "当前": "Total", "容器": "Containers", "掉落": "Drops", "掉率": "Drop rate",
    "按楼层查看": "View by floor", "套装部件": "Set pieces", "套装效果": "Set bonuses", "适用枪械": "Compatible guns",
    "区域建筑来源": "Building sources", "使用弹药": "Ammo", "查看弹药": "View ammo", "查看枪械": "View gun",
    "全站搜索": "Global search", "搜索结果": "Results", "附魔词条": "Enchantments", "点此查看": "Open",
    "最佳来源": "Best sources", "变体 / NBT": "Variants / NBT", "按 T 级浏览": "Browse by tier", "快速查找": "Quick search",
    "套装评分与推荐": "Armor rating", "计算套装评分与配套武器": "Compute armor score & weapon picks",
    "打开完整交易清单": "Open full trade list", "交易清单": "Trade list", "打开": "Open", "装备图鉴": "Gear guide",
    "护甲套装": "Armor sets", "枪械库": "Guns", "弹药库": "Ammo", "近战兵器库": "Melee", "饰品收藏": "Trinkets",
    "改枪台": "Gunsmith", "搜索物品名或 ID": "Search item name or ID", "输入关键词开始搜索": "Type to search",
    "没有找到": "No results for", "使用弹药：": "Ammo: ", "护甲评分与套装推荐": "Armor rating & recommendations",
    "评分公式": "Formula", "有效减伤": "Effective DR", "防御": "Defense", "近战": "Melee", "远程": "Ranged",
    "负面": "Negative", "推荐近战": "Melee pick", "推荐远程": "Ranged pick", "综合最佳": "Best overall",
    "近战最佳": "Best melee", "远程最佳": "Best ranged", "防御最佳": "Best defense", "库存": "Stock", "无限": "Unlimited"
  };

  let TR_CACHE = {};
  try { TR_CACHE = JSON.parse(localStorage.getItem("wz_tr_en") || "{}"); } catch (e) { TR_CACHE = {}; }
  let trBusy = false;
  async function autoTranslate() {
    if (ui.lang !== "en" || trBusy || !window.WZ_ONLINE) return;
    trBusy = true;
    try {
      function collect() {
        const nodes = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        while (walker.nextNode()) {
          const n = walker.currentNode;
          if (n.parentElement && /^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentElement.tagName)) continue;
          if (/[\u4e00-\u9fff]/.test(n.nodeValue || "")) nodes.push(n);
        }
        return nodes;
      }
      let nodes = collect();
      const uniq = [];
      nodes.forEach(function (n) { const k = (n.nodeValue || "").trim(); if (k && !TR_CACHE[k] && uniq.indexOf(k) < 0) uniq.push(k); });
      for (let i = 0; i < uniq.length; i += 25) {
        const batch = uniq.slice(i, i + 25);
        try {
          const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=en&dt=t&q=" + encodeURIComponent(batch.join("\n"));
          const res = await fetch(url);
          const data = await res.json();
          let out = (data[0] || []).map(function (x) { return x[0]; }).join("");
          let lines = out.split("\n");
          if (lines.length === batch.length) {
            batch.forEach(function (k, j) { TR_CACHE[k] = lines[j].trim(); });
          } else {
            for (let j = 0; j < batch.length; j++) {
              try {
                const r2 = await fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=en&dt=t&q=" + encodeURIComponent(batch[j]));
                const d2 = await r2.json(); TR_CACHE[batch[j]] = (d2[0] || []).map(function (x) { return x[0]; }).join("").trim();
              } catch (e) {}
            }
          }
        } catch (e) {}
      }
      try { localStorage.setItem("wz_tr_en", JSON.stringify(TR_CACHE)); } catch (e) {}
      nodes = collect();
      nodes.forEach(function (n) {
        const raw = n.nodeValue || ""; const key = raw.trim();
        if (TR_CACHE[key]) n.nodeValue = raw.replace(key, TR_CACHE[key]);
      });
    } catch (e) {} finally { trBusy = false; }
  }

  function applyLang() {
    if (ui.lang !== "en") { document.documentElement.lang = "zh-CN"; return; }
    document.documentElement.lang = "en";
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      const raw = node.nodeValue || ""; const key = raw.trim();
      if (LANG_DICT[key]) node.nodeValue = raw.replace(key, LANG_DICT[key]);
      else {
        for (const k in LANG_DICT) {
          if (key.indexOf(k) === 0 && key.length > k.length) { node.nodeValue = raw.replace(k, LANG_DICT[k]); break; }
        }
      }
    });
    document.querySelectorAll("[placeholder],[title],[aria-label]").forEach(function (el) {
      ["placeholder", "title", "aria-label"].forEach(function (attr) {
        const v = el.getAttribute(attr); if (!v) return;
        for (const k in LANG_DICT) if (v.indexOf(k) >= 0) { el.setAttribute(attr, v.split(k).join(LANG_DICT[k])); break; }
      });
    });
    autoTranslate();
  }

  function needsLabGroup(p) {
    const root=p[0]||"loot", sub=p[1]||"", id=p[2];
    if(root==="monster" || root==="monsters" || root==="creatures") return true;
    if(root==="world" && ["build","security","defense","machines"].includes(sub)) return true;
    if(root==="machines" || (root==="machine" && sub)) return true;
    if(root==="gear" && ["guns","gun","armor","armors","melee"].includes(sub) && id) return true;
    if(["gun","armor","melee"].includes(root) && sub) return true;
    return false;
  }
  function loadLabGroupThenRoute() {
    if(ui.labLoading || !window.WZ_ENSURE_LAB) return false;
    ui.labLoading = true;
    const view=q("view");
    if(view){
      view.className="view";
      view.innerHTML='<div class="boot-inline"><div><div class="boot-title">亡者世界 · 生存图鉴</div><div class="boot-sub">正在载入 3D 模型与图鉴…</div><div class="boot-bar"></div></div></div>';
    }
    window.WZ_ENSURE_LAB().then(function(){
      ui.labLoading=false; handbook=window.WorkshopBook; mergeHandbookRows(); route();
    }).catch(function(){
      ui.labLoading=false; toast("3D 数据载入失败，请刷新重试");
    });
    return true;
  }
  function needsCraftData(p) {
    const root=p[0]||"loot", sub=p[1]||"";
    return !(root==="loot" && !sub);
  }
  function showDataLoader(text) {
    const view=q("view"); if(!view) return;
    view.className="view";
    view.innerHTML='<div class="boot-inline"><div><div class="boot-title">亡者世界 · 生存图鉴</div><div class="boot-sub">'+text+'</div><div class="boot-bar"></div></div></div>';
  }
  function loadDataThenRoute(p) {
    if(ui.dataLoading) return true;
    const needCraft=needsCraftData(p) && (!window.WZ_CRAFT || !window.VehicleBuild);
    const needLab=needsLabGroup(p) && !window.WorkshopBook;
    if(!needCraft && !needLab) return false;
    ui.dataLoading=true;
    showDataLoader(needLab && !needCraft ? "正在载入 3D 模型与图鉴…" : "正在载入配方与图鉴…");
    Promise.all([
      needCraft ? window.WZ_ENSURE_CRAFT() : Promise.resolve(),
      needLab ? window.WZ_ENSURE_LAB() : Promise.resolve()
    ]).then(function(){
      ui.dataLoading=false;
      if(window.WZ_CRAFT) catalogRecipes();
      handbook=window.WorkshopBook; mergeHandbookRows(); route();
    }).catch(function(){
      ui.dataLoading=false; toast("数据载入失败，请刷新重试");
    });
    return true;
  }
  function route() {
    const nextHash = currentHash();
    const bootParsed = parseHash();
    if(loadDataThenRoute(bootParsed.parts)) return;
    if (nextHash!==activeRoute && q("view").getAnimations) {
      const panel=q("view");
      panel.getAnimations().forEach(a=>a.cancel());
      if(motion()==="smooth")panel.animate([{opacity:.72},{opacity:1}],{duration:145,easing:"ease-out"});
    }
    rememberScroll();
    if(activeRoute && activeRoute!==nextHash){
      if(nextHash.startsWith("#/me/recipes")||nextHash.startsWith("#/me/materials/")){
        if(!ui.craftParents)ui.craftParents={};
        const parents=ui.craftParents;
        if(parents[activeRoute]!==nextHash){
          let prev=activeRoute, seen=new Set();
          while(prev&&!seen.has(prev)&&prev!==nextHash){seen.add(prev);prev=parents[prev]}
          if(!prev)parents[nextHash]=activeRoute;
        }
      }
      if(nextHash.startsWith("#/me/faq")&&!activeRoute.startsWith("#/me/faq"))ui.faqBack=activeRoute;
      const toList=nextHash.startsWith("#/me/favorites"), fromList=activeRoute.startsWith("#/me/favorites");
      const returning=toList&&ui.fromShelf?.origin===nextHash&&ui.fromShelf?.target===activeRoute;
      if(toList&&!fromList&&!returning) ui.savedQuery="";
      if(fromList&&!toList&&ui.openedFavorite===nextHash) ui.fromShelf={origin:activeRoute,target:nextHash};
      else if(ui.fromShelf?.target!==nextHash) ui.fromShelf=null;
      ui.openedFavorite=null;
    }
    closeSheet(true);
    closeMeDrawer();
    if (q("view")) q("view").className = "view";
    const parsed = parseHash();
    const p = parsed.parts;
    document.body.classList.toggle("garage-active",p[0]==="world"&&p[1]==="garage");
    const root = p[0] || "loot";
    if (root !== "loot" || (p[1] && p[1] !== "search")) q("view").classList.add("guide-view");
    let tab = "loot";
    if (root === "creatures" || root === "monsters" || root === "monster" || root === "npc") tab = "creatures";
    else if (root === "gear" || root === "armor" || root === "gun" || root === "melee" || root === "trinket") tab = "gear";
    else if (root === "world" || root === "machines" || root === "machine") tab = "world";
    else if (root === "me" || root === "community" || root === "settings") tab = "me";
    document.body.className = document.body.className.replace(/\bpage-[a-z-]+\b/g, "").replace(/\s+/g, " ").trim();
    if (root) document.body.classList.add("page-" + (root === "community" ? "me" : root));
    document.body.classList.toggle("page-monsters", root === "creatures" && p[1] === "monsters");
    setScene(sceneFor(p));
    renderTabbar(tab);

    if(root==="me" && !p[1])ui.savedQuery="";
    if (root === "loot") {
      if (p[1] === "tier" && p[2]) renderLootTier(p[2]);
      else if (p[1] === "region" && p[2]) renderRegion(p[2]);
      else if (p[1] === "building" && p[2] && p[3]) renderBuilding(p[2], p[3]);
      else if (p[1] === "search") renderLootHome(parsed.query.get("q") || "");
      else renderLootHome("");
    } else if (root === "item" && p[1]) {
      renderItem(p[1]);
    } else if (root === "creatures") {
      if(p[1]==="lab")renderLabRoom(p[2]);
      else if (p[1] === "monsters" && p[2] === "stats") renderMonsterStats();
      else if (p[1] === "monsters") renderMonsters();
      else if (p[1] === "npcs") renderGuideList("npcs");
      else if (p[1] === "npc" && p[2]) renderGuideDetail("npcs", p[2]);
      else renderCreaturesHub();
    } else if (root === "gear") {
      if (p[1] === "gunsmith") {
        if (window.WZ_GUNSMITH_UI) {
          if (p[2]) window.WZ_GUNSMITH_UI.renderWorkspace(p[2]);
          else window.WZ_GUNSMITH_UI.renderHub();
        }
      } else {
        if (p[1] === "guntable") { renderGunTable(); activeRoute=nextHash;restoreScroll(nextHash);return; }
    const gearAlias = { armor: "armor", gun: "guns", ammo: "ammo", melee: "melee", trinket: "trinkets" };
        const gearType = gearAlias[p[1]] || p[1];
        if (p[1] === "melee" && p[2] === "compare") { renderMeleeCompare();activeRoute=nextHash;restoreScroll(nextHash);return; }
        if (p[1] === "melee" && p[2] === "cat" && p[3]) { renderMeleeCategory(p[3]);activeRoute=nextHash;restoreScroll(nextHash);return; }
        if (p[1] && GUIDE_TYPES[gearType]) {
          if (p[2]) renderGuideDetail(gearType, p[2]);
          else renderGuideList(gearType);
        } else renderGearHub();
      }
    } else if (root === "world") {
      if (p[1] === "changelog") renderChangelog();
      else if (p[1] === "garage") renderGarage(p[2],parsed.query);
      else if (p[1] === "vehicle-audit") renderVehicleAudit();
      else if (p[1] === "difficulty") renderWorldDifficulty();
      else if (p[1] === "buildings") renderBuildingsList();
      else if (p[1] === "vehicles" || p[1] === "vehicle") {
        if (p[2] === "group" && p[3]) renderVehicleGroup(decodeURIComponent(p[3]));
        else if (p[2]) renderGuideDetail("vehicles", p[2]);
        else renderVehiclesHub();
      } else if (p[1] === "story") {
        if (p[2]) renderGuideDetail("story", p[2]);
        else renderGuideList("story");
      } else if (p[1] === "machines") { renderMachines(); } else if (p[1] === "build" && handbook) {
        renderTopbar({back:"#/world/machines",title:"机器搭建手册",sub:"60 篇实操 · 20 台多方块"});
        document.title="机器搭建手册 · 亡者世界";
        q("view").innerHTML='<div id="machine-book"></div>';
        handbook.mount(q("machine-book"),null,{...workshopOpts,view:p[2]==="security"?"security":p[2]==="rs"?"routes":p[2]==="ie"?"industry":"machines",techLine:p[3],focus:p[2]==="security"?handbook.fort(p[4]):null,ieLine:p[3],ieStep:Number(p[4])});
      } else if ((p[1] === "security" || p[1] === "defense") && handbook) {
        renderTopbar({back:"#/world",title:"安防与防御工事",sub:"19 段动画 · 96 步"});
        document.title="安防与防御工事 · 亡者世界";
        q("view").innerHTML='<div id="machine-book"></div>';
        const focus=handbook.fort(p[3]||p[2]);
        handbook.mount(q("machine-book"),null,{...workshopOpts,view:"security",focus,techLine:focus?.key||p[2]||(p[1]==="defense"?"wire":"siege")});
      } else if (p[1] === "tech") {
        renderTechPage();
      } else renderWorldHub();
    } else if (root === "machine" && p[1]) {
      renderMachine(p[1]);
    } else if (root === "machines") {
      renderMachines();
    } else if (root === "community") {
      renderCommunity();
    } else if (root === "settings") {
      renderSettings();
    } else if (root === "monsters") {
      renderMonsters();
    } else if (root === "monster" && p[1]) {
      renderMonster(p[1]);
    } else if (root === "me") {
      if (p[1] === "favorites") renderFavorites();
      else if(p[1]==="radio")renderCommunity();
      else if(p[1]==="textures")renderArt();
      else if(p[1]==="faq")renderFAQ();
      else if(p[1]==="recipes")renderRecipeBook(p[2]);
      else if(p[1]==="materials")renderMaterials(p[2]);
      else if(p[1]==="attachment")renderAttachment(p[2]);
      else renderMe();

    } else {
      renderLootHome("");
    }
    activeRoute = nextHash;
    restoreScroll(nextHash);
  }

  /* ---------------- 框架 ---------------- */
  function renderTopbar(opts) {
    opts = opts || {};
    if(ui.fromShelf?.target===currentHash())opts.back=ui.fromShelf.origin;
    document.body.classList.toggle("has-back", !!opts.back);
    document.body.classList.remove("community-page");
    const brand = '<div class="brand"><div class="brand-mark"><img src="./images/brand/deceasedcraft_icon.webp" alt="DeceasedCraft"></div><div class="brand-text"><div class="brand-title">亡者图鉴</div><div class="brand-sub">DECEASEDCRAFT ' + esc((GUIDE.meta || {}).version || DATA.meta.version) + '</div><div class="brand-note">非官方攻略 · 仅供参考</div></div></div>';
    let left;
    if (opts.logo) {
      left = brand;
    } else if (opts.back) {
      left = '<button class="back-btn" aria-label="返回" data-go="' + esc(opts.back) + '">' + icon("back", 18) + "<span>返回</span></button>";
    } else {
    left = "";
    }
    let center = "";
    if (opts.title) {
      if (!opts.logo) left+='<a href="#/loot" class="route-brand" aria-label="亡者图鉴首页"><img src="./images/brand/deceasedcraft_icon.webp" alt="DeceasedCraft"></a>';
      center = '<div style="flex:1;min-width:0;text-align:center"><div class="page-title" style="font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(opts.title) + "</div>" + (opts.sub ? '<div class="page-sub">' + esc(opts.sub) + "</div>" : "") + "</div>";
    } else {
      center = '<div class="brand-center">' + brand + "</div>";
    }
    const theme = document.documentElement.dataset.theme || getTheme();
    const themeBtn = '<button class="icon-btn theme-btn" data-action="toggle-theme" aria-label="切换' +
      (theme === "light" ? "深色" : "浅色") + '背景">' + icon(theme === "light" ? "moon" : "sun") + "</button>";
    const viewBtn = '<button class="icon-btn" data-action="toggle-view" aria-label="切换电脑/手机版">' + icon(viewMode() === "pc" ? "mobile" : "monitor") + "</button>";
    const searchBtn = '<button class="icon-btn" data-action="global-search" aria-label="全站搜索" aria-keyshortcuts="Control+k Meta+k /" title="全站搜索 (Ctrl+K)">' + icon("search", 19) + '</button>';
    const langBtn = '<button class="icon-btn lang-btn" data-action="toggle-lang" aria-label="Switch language">' + (ui.lang === 'en' ? '中' : 'EN') + '</button>';
    const helpBtn='<button class="icon-btn faq-icon" data-go="#/me/faq" aria-label="整合包常见问题" title="整合包常见问题">'+icon("help",21)+'</button>';
    const music=q("musicFab");
    const localActions=(opts.actions||[]).join("");
    const actions=(localActions?'<div class="route-tools">'+localActions+'</div>':'')+
      '<div class="global-tools">'+searchBtn+helpBtn+langBtn+viewBtn+themeBtn+'</div>';
    q("topbar").innerHTML = '<div class="topbar-inner">' + left + '<div class="topbar-center">' + center + '</div>' + '<div class="top-actions">' + actions + "</div></div>";
    if(music){
      music.classList.add("icon-btn");
      q("topbar").querySelector(".theme-btn").before(music);
    }
    const heading=q("topbar").querySelector(".page-title,.brand");
    if(heading){
      heading.title="回到顶部";
      heading.onclick=()=>window.scrollTo({top:0,behavior:motion()});
    }
  }

  function renderTabbar(active) {
    const tabs = [
      { id: "loot", label: "区域", icon: "box", href: "#/loot" },
      { id: "creatures", label: "生物", icon: "skull", href: "#/creatures" },
      { id: "gear", label: "装备", icon: "shield", href: "#/gear" },
      { id: "world", label: "世界", icon: "globe", href: "#/world" },
      {id:"me",label:"基地",icon:"base",href:"#/me"}
    ];
    q("tabbar").innerHTML = '<div class="tabbar-inner">' + tabs.map(function (t) {
      return '<button class="tab ' + (t.id === active ? "active" : "") + '" data-go="' + t.href + '" aria-label="' + t.label + '"' + (t.id === active ? ' aria-current="page"' : "") + ">" + icon(t.icon, 21) + "<span>" + t.label + "</span></button>";
    }).join("") + "</div>";
  }

  function pageHead(back, title, sub) {
    return '<div class="page-head"><button class="back-btn" aria-label="返回" data-go="' + esc(back) + '">' + icon("back", 18) + "<span>返回</span></button><div style=\"flex:1;min-width:0\"><div class=\"page-title\">" + esc(title) + "</div>" + (sub ? '<div class="page-sub">' + esc(sub) + "</div>" : "") + "</div></div>";
  }

  function bannerFor(key) {
    const scenes = { monsters: "./images/workshop/specimen.jpg", guns: "./images/workshop/range.jpg", armor: "./images/workshop/locker.jpg", vehicles: "./images/covers/street.webp", melee: "./images/workshop/duel.jpg", trinkets: "./images/covers/hotel.webp", defense: "./images/workshop/perimeter.webp" };
    return scenes[key] || GUIDE.meta?.banners?.[key] || "";
  }
  function heroClass(key) {
    return bannerFor(key) ? " has-bg" : "";
  }
  function heroStyle(key, image) {
    const b = image || bannerFor(key);
    if (!b) return "";
    return ' style="--banner:url(&quot;' + esc(window.wzResolve?window.wzResolve(b):new URL(b,document.baseURI).href) + '&quot;)"';
  }

  function badgeTier(tier) {
    if (!tier) return "";
    const txt = String(tier);
    const activeSet = {};
    txt.replace(/T([1-4])\s*[-–~]\s*T([1-4])/g, function (_, a, b) { const x = Number(a), y = Number(b); for (let i = Math.min(x, y); i <= Math.max(x, y); i++) activeSet["T" + i] = true; return _; });
    (txt.match(/T[1-4]/g) || []).forEach(function (t) { activeSet[t] = true; });
    const active = Object.keys(activeSet);
    return '<span class="tier-dots tier-dots-lg" role="img" aria-label="' + esc(txt) + '">' + ["T1", "T2", "T3", "T4"].map(function (t) { return '<i class="tier-dot' + (active.indexOf(t) >= 0 ? " on" : "") + '" data-tier="' + t + '">' + t + '</i>'; }).join("") + '</span>';
  }
  function badgeClimate(c) {
    if (!c) return "";
    const txt = String(c);
    if (txt.indexOf("/") >= 0) return txt.split("/").map(function (x) { return badgeClimate(x.trim()); }).join("");
    const cls = txt === "炎热" ? "hot" : txt === "寒冷" ? "cold" : txt === "辐射" ? "rad" : txt === "极热" ? "scorch" : "warm";
    return '<span class="badge ' + cls + '">' + esc(txt) + "</span>";
  }
  function threatDots(n) {
    let h = '<span class="threat" title="威胁等级 ' + Number(n || 0) + '/5">';
    for (let i = 1; i <= 5; i++) h += "<i class=\"" + (i <= Number(n || 0) ? "on" : "") + "\"></i>";
    return h + "</span>";
  }
  const MONSTER_LEADERS = new Set([
    "零号病人", "被感染的重装兵", "链锯", "黑色行动刺客",
    "恐魔", "不死人", "死灵", "狂疫者", "惩戒者", "嗜欲者",
    "已感染的唤魔者", "已感染的幻术师"
  ]);
  function ratingLevel(text) {
    const t = String(text || "");
    const map = { "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10 };
    const m = /([一二三四五六七八九十])\s*级/.exec(t);
    if (m) return map[m[1]] || 0;
    if (/头目|boss/i.test(t)) return 5;
    return 0;
  }
  function monsterThreatInfo(m) {
    const src = String(m.source || "") + " " + String(m.mod || "");
    const isSpore = src.indexOf("Spore") >= 0;
    if (m._custom && m.threat) {
      return { key: "custom", label: "自定义威胁", dots: Number(m.threat) || 0 };
    }
    const rating = String(m.rating || "");
    if (/小头目/.test(rating) || /[一二三四五六七八九十]\s*级/.test(rating)) {
      const total = /小头目/.test(rating) ? 3 : 4;
      const rl = ratingLevel(rating);
      const rawLv = String(m.level || "");
      const key = /小头目/.test(rating) ? "minor" : (rawLv.indexOf("灾厄") === 0 ? "calamity" : (rawLv === "头目" ? "boss" : "special"));
      return { key: key, label: rating, dots: Math.max(0, Math.min(total, rl)), dotsTotal: total };
    }
    const raw = String(m.level || "").trim();
    if (raw === "灾厄 I" || raw === "灾厄 II") return { key: "calamity", label: m.rating || raw, icon: "☢☢", fungus: isSpore };
    if (raw === "头目") return { key: "boss", label: m.rating || "头目", icon: "☢" };
    if (raw === "真菌") return { key: "fungus", label: m.rating || "真菌", icon: "🍄" };
    if (raw === "普通") return { key: "normal", label: m.rating || "普通", dots: 0, dotsTotal: 4 };
    if (raw === "特殊") {
      const rl = ratingLevel(m.rating);
      const total = /小头目/.test(String(m.rating || "")) ? 3 : 4;
      return { key: "special", label: m.rating || "特殊", dots: 0, dotsTotal: total };
    }
    const lv = monsterLevelKey(m);
    if (lv === "灾厄") return { key: "calamity", label: isSpore ? "真菌灾厄" : "灾厄", icon: "☢☢", fungus: isSpore };
    if (lv === "头领") return { key: "leader", label: "头领", icon: "☢" };
    if (lv === "小头目") {
      const t = Math.max(1, Math.min(3, Number(m.minorTier || 1)));
      return { key: "minor", label: "小头目 " + ["I", "II", "III"][t - 1], dots: t, minorTier: t };
    }
    if (lv === "真菌") return { key: "fungus", label: "真菌感染体", icon: "🍄" };
    if (lv === "普通") return { key: "normal", label: "普通感染体", dots: 1 };
    if (lv === "友好") return { key: "friendly", label: "友好生物", dots: 0 };
    let label = m.category || "特殊感染体";
    if (label === "变异体") label = "特殊感染体";
    if (label === "尸潮") label = "尸潮单位";
    return { key: "special", label: label, dots: 4 };
  }
  function threatDotsHTML(n, total) {
    if (total == null) total = 5;
    let h = '<span class="threat-dots">';
    for (let i = 1; i <= total; i++) h += '<i class="' + (i <= n ? "on" : "") + '"></i>';
    return h + "</span>";
  }
  function monsterThreatBadge(m) {
    if (!String(m && m.rating || "").trim()) return "";
    const info = monsterThreatInfo(m);
    let symbol = "";
    if (info.dots != null) symbol = threatDotsHTML(info.dots, info.dotsTotal || 5);
    else symbol = '<span class="threat-rad">' + info.icon + "</span>";
    let cls = "threat-tag " + info.key;
    if (info.level) cls += " level" + info.level;
    let badge = '<span class="' + cls + '">' + symbol + "<em>" + esc(info.label) + "</em>" +
      (info.fungus ? '<span class="fungus-mini">🍄</span>' : "") + "</span>";
    return badge;
  }
  function monsterThreatDesc(m) {
    const info = monsterThreatInfo(m);
    if (info.key === "calamity") {
      const base = "灾厄：当前最高威胁等级。建议组队、准备重火力与逃生路线，不要在没有掩体的情况下正面硬抗。";
      return info.fungus ? base + " 属于真菌灾厄生物，分布在 T5 区域（推测）。" : base;
    }
    if (info.key === "leader") return "头领：由原一级灾厄与高阶 Boss 下沉后的阶级，拥有独特机制或阶段变化。先清理召唤物，再集中火力处理本体。";
    if (info.key === "minor") return "小头目 " + ["I", "II", "III"][Math.max(0, Math.min(2, Number(info.minorTier || 1) - 1))] + "：T2 起地标建筑尸潮才会刷新的高血量单位，血量高于普通僵尸。红色圆点 1–3 表示级别。优先清理周围小怪，再集中火力处理。";
    if (info.key === "fungus") return "真菌感染体，分布在 T5 区域（推测）。攻击常附带孢子、感染或范围效果。保持距离，避免被孢子云包围。";
    if (info.key === "normal") return "普通感染体，单体威胁较低，但成群时仍可能拖垮弹药与体力。";
    if (info.key === "friendly") return "友好生物，不会主动攻击。可交易或提供任务。";
    if (info.key === "custom") return "本地录入的自定义威胁等级。";
    return "特殊感染体 / 高危单位，拥有突进、爆炸、远程或控制能力。优先攻击弱点，避免被围。";
  }

  /* ---------------- 战利品首页 ---------------- */
  const LOOT_TIERS = [
    { tier: "T1", code: "T1/T2/T3", title: "低层郊区", desc: "住宅、街道与荒野", ids: ["suburb", "wild", "street"], sections: [{ title: "寒冷 / 温和", ids: ["suburb"] }, { title: "炎热", ids: ["wild", "street"] }] },
    { tier: "T2", code: "T2", title: "摩天城区", desc: "办公区与住宅区", ids: ["office", "residential"], sections: [{ title: "寒冷", ids: ["residential"] }, { title: "炎热", ids: ["office"] }] },
    { tier: "T3", code: "T3", title: "商业酒店", desc: "酒店与零售商业", ids: ["hotel", "retail"], sections: [{ title: "寒冷", ids: ["retail"] }, { title: "炎热", ids: ["hotel"] }] },
    { tier: "T4", code: "T4", title: "荒地", desc: "高辐射区域", ids: ["wasteland"], sections: [{ title: "炎热 / 辐射 / 极热", ids: ["wasteland"] }] }
  ];
  function lootRegionById(id) { return (DATA.regions || []).filter(function (r) { return r.id === id; })[0]; }
  const REGION_COVER_OVERRIDES = { hotel: "./images/guides/region_hotel.webp?v=20261030a" };
  function lootRegionImage(r) {
    if (r && REGION_COVER_OVERRIDES[r.id]) return REGION_COVER_OVERRIDES[r.id];
    if (r.cover) return r.cover;
    const all = GUIDE.buildings || {};
    for (const k in all) { const g = all[k]; if (g && g.region === r.name && g.image) return g.image; }
    return "";
  }
  function lootTierImage(t) {
    for (let i = 0; i < t.ids.length; i++) { const r = lootRegionById(t.ids[i]); if (r && r.cover) return r.cover; }
    for (let i = 0; i < t.ids.length; i++) { const r = lootRegionById(t.ids[i]); const img = r && lootRegionImage(r); if (img) return img; }
    return "";
  }
  function lootRegionCard(r, displayName) {
    if (!r) return "";
    const img = lootRegionImage(r), cc = climateClass(r);
    return '<button class="region-card ' + cc + (img ? " has-img" : "") + '" style="--accent:' + tone(r.id) + '" data-go="#/loot/region/' + encodeURIComponent(r.id) + '">' +
      (img ? '<img class="rc-bg" decoding="async" src="' + esc(img) + '" alt="" loading="lazy"><span class="poster-view" data-action="view-poster" data-img="' + esc(img) + '" role="button" tabindex="0" title="查看大图">⤢</span>' : "") +
      '<div class="rc-top"><div><div class="rc-name">' + esc(displayName || r.name) + (cc === "climate-rad" ? '<span class="rc-rad-tag">辐射</span>' : "") + '</div><div class="rc-meta">' + badgeTier(r.tier) + badgeClimate(r.climate) + "</div></div>" + icon("chevron", 18) + "</div>" +
      '<div class="rc-nums"><div class="rc-num"><b>' + r.buildings.length + '</b><span>建筑</span></div><div class="rc-num"><b>' + r._entries.toLocaleString() + '</b><span>掉落条目</span></div></div>' +
      (cc === "climate-rad" ? '<div class="rc-rad-warn">高辐射 · 需防护服</div>' : "") + "</button>";
  }
  function renderLootTier(tierId) {
    const t = LOOT_TIERS.filter(function (x) { return x.tier === tierId; })[0];
    if (!t) { go("#/loot"); return; }
    const regions = t.ids.map(lootRegionById).filter(Boolean);
    const buildingCount = regions.reduce(function (a, r) { return a + r.buildings.length; }, 0);
    renderTopbar({ back: "#/loot", title: t.tier + " 区域", sub: buildingCount + " 座建筑" });
    document.title = t.tier + " 区域 · 亡者世界";
    q("view").innerHTML =
      '<div class="detail-hero' + heroClass("home") + '"' + heroStyle("home") + '><div class="hero-kicker">TIER ' + t.tier.slice(1) + '</div><h1>' + esc(t.title) + '</h1><div class="meta"><span class="badge">' + regions.length + ' 个区域</span><span class="badge">' + buildingCount + ' 座建筑</span></div><div class="hero-desc" style="margin-top:10px">' + esc(t.desc) + ' · 按气候分区浏览</div></div>' +
      '<div class="tier-climate-grid' + (t.sections.length === 1 ? " single" : "") + '">' +
      t.sections.map(function (sec) {
        const items = sec.ids.map(function (id) {
          const r = lootRegionById(id);
          const label = id === "wild" ? "郊区 · 荒野" : id === "street" ? "郊区 · 街道" : (r && r.name);
          return lootRegionCard(r, label);
        }).filter(Boolean).join("");
        return '<section class="section"><div class="section-head"><div class="section-title">' + esc(sec.title) + '</div><div class="section-note">' + sec.ids.length + ' 个区域</div></div><div class="region-grid">' + (items || '<div class="guide-note">暂无该气候区域</div>') + "</div></section>";
      }).join("") + '</div>' +
      '<section class="section"><button class="btn ghost block" data-go="#/loot">返回 T1–T4 总览</button></section>';
  }
  const SITE_CHANGELOG={
    version:"v0.2.5beta",date:"2026-12-25",title:"亡者世界图鉴 · 幸存者营地版",
    items:["优化首页、分类和搜索，可用 Ctrl+K 搜索、方向键选择。取消收藏后可撤销。","社区已移至「基地 → 无线电」，旧社区链接仍可使用。","新增贴图浏览器，按 Beta 显示配置同步枪械、配件和弹药图标。","主导航新增基地，支持 12 类收藏、搜索和 JSON 备份。","列表、详情和配方材料都可点星标。顶部问号可查整合包常见问题。","按 Beta 5.11.22 更新枪械、怪物、套装、近战与载具资料。建筑掉落和剧情沿用 5.11.19。","保留旧版改枪码编号，修复离线资源缓存。详细差异请看世界里的更新日志。"]
  };



















  function openSiteChangelog() {
    const c = SITE_CHANGELOG;
    openSheet({
      title: "网站更新日志",
      body: '<div class="text-block"><b>' + esc(c.title) + '</b>\n版本：' + esc(c.version) + ' · ' + esc(c.date) + '\n\n' +
        '<ul class="site-log-list">' + c.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>' +
        '<div class="dim" style="margin-top:10px">本版本为 v0.2.5beta，后续内容会继续补充与校正。</div></div>',
      foot: '<button class="btn primary block" data-action="close-sheet">知道了</button>'
    });
  }
  function renderLootHome(initialQuery) {
    if (window.WZMusic && window.WZMusic.stopRegion) window.WZMusic.stopRegion();
    renderTopbar({
      actions: [
        '<button class="icon-btn" data-action="install" aria-label="安装到手机">' + icon("install") + "</button>"
      ]
    });
    document.title = "区域战利品 · 亡者世界";
    q("view").classList.add("field-view");
    const m = DATA.meta;
    function regionImage(name) {
      const all = GUIDE.buildings || {};
      for (const k in all) {
        const g = all[k];
        if (g && g.region === name && g.image) return g.image;
      }
      return null;
    }
    const TIER_ACCENTS = { T1: "#7ecb96", T2: "#7fb8e8", T3: "#c6a0e8", T4: "#e0886f" };
    const TIER_RANKS = { T1: "低危", T2: "中危", T3: "高危", T4: "极危" };
    const tierCards = LOOT_TIERS.map(function (t, ti) {
      const regions = t.ids.map(lootRegionById).filter(Boolean);
      const count = regions.reduce(function (a, r) { return a + r.buildings.length; }, 0);
      const img = lootTierImage(t);
      const accent = TIER_ACCENTS[t.tier] || "#e0a94a";
      return '<article class="zone" style="--signal:'+accent+'">'+
        '<button class="zone-open" data-go="#/loot/tier/'+t.tier+'">'+
        (img?'<img decoding="async" src="'+esc(img)+'" alt="">':'')+
        '<span class="zone-badge"><b>'+t.tier+'</b> '+TIER_RANKS[t.tier]+'</span>'+
        '<strong>'+esc(t.title)+'</strong><span class="zone-desc">'+esc(t.desc)+'</span>'+
        '<span class="zone-foot">'+regions.length+' 区域 · '+count+' 建筑 '+icon("chevron",17)+'</span></button>'+
        (img?'<button class="expand-zone" data-action="view-poster" aria-label="放大'+esc(t.title)+'原图" data-img="'+esc(img)+'">⤢</button>':'')+'</article>';
    }).join("");

    const hotChips = searchHotChips("data-hot", true);
    const stat=(number,label)=>'<div><b>'+Number(number).toLocaleString()+'</b><span>'+label+'</span></div>';
    q("view").innerHTML =
      '<section class="field-home">'+
        '<img class="field-bg" src="'+esc(bannerFor("home"))+'" fetchpriority="high" alt="">'+
        '<div class="field-front"><div class="field-label"><i></i> DECEASEDCRAFT &nbsp; / &nbsp; '+esc(GUIDE.meta.version||m.version)+'</div>'+
        '<h1>亡者世界<span>生存图鉴</span></h1>'+
        '<p>查建筑掉落，选生存装备，规划搜刮路线。</p>'+
        '<div class="field-actions"><button id="mc-start">探索区域 '+icon("chevron",18)+'</button>'+
        '<button data-action="global-search">'+icon("search",18)+'全站搜索 <kbd>Ctrl K</kbd></button></div></div>'+
        '<div class="field-stats">'+stat(m.regions,"区域")+stat(m.buildings,"建筑")+stat(m.entries,"掉落条目")+stat(m.items,"物品")+'</div>'+
        '<button class="field-log" data-action="open-site-changelog">'+icon("book",15)+' 更新日志</button>'+
      '</section>'+
      '<section class="section download-notice"><div class="guide-note">' + icon("info", 18) + '<div>本站不提供整合包下载，请前往 <a href="https://www.curseforge.com/minecraft/modpacks/deceasedcraft/files/10565770" target="_blank" rel="noopener">官网下载</a>（CurseForge）。</div></div></section>' +
      '<div class="field-tools"><h2>区域战利品</h2><div class="field-query">' + icon("search",18) +
        '<input id="loot-search" type="search" aria-label="搜索战利品" placeholder="搜索掉落物、建筑或物品 ID" value="' + esc(initialQuery || ui.lootQuery) + '" autocomplete="off" autocapitalize="off" spellcheck="false">' +
        '<button class="search-clear" data-action="clear-loot-search" aria-label="清空" hidden>' + icon("close", 15) + "</button>" +
      "</div></div>" +
      '<div id="loot-results" hidden></div>' +
      '<div id="loot-home">' +
        '<section id="loot-tiers" aria-label="按危险等级选择区域"><div class="zone-grid">' + tierCards + "</div></section>" +
        '<section class="section"><div class="section-head"><div class="section-title">快速查找</div></div><div class="hot-chips">' + hotChips + "</div></section>" +
        '<section class="section"><div class="guide-note">' + icon("info", 18) + "<div>战利品数据来自 <b>" + esc(m.version) + " 建筑物战利品表</b>，共 " + m.entries.toLocaleString() + " 条。物品行显示的是表内「实际掉落概率」，数量为该次生成的数量范围。多体建筑按区块拆分，可切换区块查看。</div></div></section>" +
      "</div>";

    const input = q("loot-search");
    const clearBtn = document.querySelector('[data-action="clear-loot-search"]');
    function syncClear() { if (clearBtn) clearBtn.hidden = !input.value; }
    syncClear();
    input.addEventListener("input", debounce(function () {
      if(!input.isConnected)return;
      ui.lootQuery = input.value;
      syncClear();
      applyLootSearch(input.value);
    }, 120));
    input.addEventListener("search", function () {
      ui.lootQuery = input.value;
      addSearchHistory(input.value);
      syncClear();
      applyLootSearch(input.value);
    });
    document.querySelectorAll("[data-hot]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        input.value = btn.dataset.hot;
        ui.lootQuery = btn.dataset.hot;
        addSearchHistory(btn.dataset.hot);
        syncClear();
        applyLootSearch(btn.dataset.hot);
        input.focus();
      });
    });
    applyLootSearch(initialQuery || ui.lootQuery);
    const startBtn = q("mc-start");
    if (startBtn) startBtn.addEventListener("click", function () {
      if(input.value){input.value=ui.lootQuery="";applyLootSearch("");syncClear()}
      document.querySelector(".field-tools")?.scrollIntoView({behavior:motion(),block:"start"});
    });
  }


  const SEARCH_PINYIN_CACHE = new Map();
  function searchNorm(x) { return String(x || "").replace(/\s+/g, " ").trim().toLowerCase(); }
  function searchPinyin(text) {
    const key = String(text || "");
    if (SEARCH_PINYIN_CACHE.has(key)) return SEARCH_PINYIN_CACHE.get(key);
    let py = "", ini = "";
    try {
      if (window.pinyinPro) {
        py = window.pinyinPro.pinyin(key, { toneType: "none" }).replace(/\s+/g, "").toLowerCase();
        ini = window.pinyinPro.pinyin(key, { pattern: "first", toneType: "none" }).replace(/\s+/g, "").toLowerCase();
      }
    } catch (e) {}
    const meta = { py: py, ini: ini };
    SEARCH_PINYIN_CACHE.set(key, meta);
    return meta;
  }
  function searchLev(a, b) {
    a = String(a || ""); b = String(b || "");
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const prev = [];
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      let last = prev[0]; prev[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const old = prev[j];
        prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, last + (a[i - 1] === b[j - 1] ? 0 : 1));
        last = old;
      }
    }
    return prev[b.length];
  }
  function searchScore(query, text) {
    const q = searchNorm(query); const t = searchNorm(text);
    if (!q || !t) return 0;
    const qc = q.replace(/\s/g, ""); const tc = t.replace(/\s/g, "");
    if (t === q) return 100;
    if (tc === qc) return 98;
    const meta = /^[a-z0-9]+$/.test(qc) ? searchPinyin(text) : {};
    if (/^[a-z0-9]+$/.test(qc) && meta.py) {
      if (meta.ini === qc) return 95;
      if (meta.py === qc) return 94;
    }
    if (t.indexOf(q) === 0) return 90;
    if (t.indexOf(q) >= 0) return 75;
    if (/^[a-z0-9]+$/.test(qc) && meta.py) {
      if (meta.py.indexOf(qc) === 0) return 86;
      if (meta.py.indexOf(qc) >= 0) return 72;
      if (meta.ini.indexOf(qc) === 0) return 66;
    }
    if (qc.length >= 2 && tc.length >= 2 && Math.abs(tc.length-qc.length)<=2) {
      if (Math.abs(tc.length - qc.length) <= 2 && searchLev(tc, qc) === 1) return 45;
      if (qc.length >= 3 && searchLev(tc, qc) <= 2) return 30;
    }
    return 0;
  }
  function searchHit(query, text) { return searchScore(query, text) > 0; }
  function searchBestScore(query, parts) {
    let best = 0;
    (parts || []).forEach(function (part) { best = Math.max(best, searchScore(query, part)); });
    return best;
  }
  const SEARCH_HISTORY_KEY = "wz_search_history";
  function getSearchHistory() {
    try { const a = JSON.parse(localStorage.getItem(SEARCH_HISTORY_KEY) || "[]"); return Array.isArray(a) ? a.filter(function (x) { return typeof x === "string" && x.trim(); }).slice(0, 8) : []; } catch (e) { return []; }
  }
  function addSearchHistory(term) {
    const q = String(term || "").trim(); if (!q) return;
    const list = getSearchHistory().filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); });
    list.unshift(q);
    try { localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(list.slice(0, 8))); } catch (e) {}
  }
  const DEFAULT_HOT_SEARCHES = ["铁锭", "精准采集", "保险箱", "医疗包", "9mm 手枪弹", "军用防暴", "弹药", "食物"];
  function getHotSearches() {
    const out = [];
    getSearchHistory().forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); });
    DEFAULT_HOT_SEARCHES.forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); });
    return out.slice(0, 10);
  }
  function searchHotChips(attr, includeHistory) {
    const history = getSearchHistory();
    const list = getHotSearches();
    return list.map(function (x) {
      const recent = includeHistory && history.indexOf(x) >= 0;
      return '<button class="hot-chip' + (recent ? " recent" : "") + '" ' + attr + '="' + esc(x) + '">' + (recent ? "↺ " : "") + esc(x) + "</button>";
    }).join("");
  }

  function applyLootSearch(query) {
    const results = q("loot-results");
    const home = q("loot-home");
    if (!results || !home) return;
    const text = String(query || "").trim();
    if (!text) {
      results.hidden = true;
      results.innerHTML = "";
      home.hidden = false;
      return;
    }
    home.hidden = true;
    results.hidden = false;
    results.innerHTML = searchResultsHTML(text);
  }

  function searchResultsHTML(query) {
    const ql = query.toLowerCase();
    const terms = String(query || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
    const items = [];
    for (let i = 0; i < itemList.length; i++) {
      const rec = itemList[i];
      const blob = rec.name + " " + rec.id + " " + rec.search;
      if (!terms.length || !terms.every(function (t) { return searchHit(t, blob) || blob.indexOf(t) >= 0; })) continue;
      const nbtTerms = terms.filter(function (t) { return !searchHit(t, rec.name + " " + rec.id) && (rec.name + " " + rec.id).indexOf(t) < 0; });
      let matchedNbts = [];
      if (nbtTerms.length) {
        matchedNbts = Array.from(rec.nbts).filter(function (n) {
          return nbtTerms.every(function (t) { return searchHit(t, n) || n.toLowerCase().indexOf(t) >= 0; });
        });
      }
      items.push({ rec: rec, score: searchBestScore(query, [rec.name, rec.id, rec.search]) || 1, matchedNbt: matchedNbts[0] || "", matchedCount: matchedNbts.length });
    }
    items.sort(function (a, b) {
      return b.score - a.score || b.rec.bestDrop - a.rec.bestDrop || b.rec.sources.length - a.rec.sources.length;
    });
    const bMatches = buildingList.filter(function (x) {
      return terms.every(function (t) { return searchHit(t, x.building.name + " " + x.building.id); });
    }).slice(0, 8);
    const top = items.slice(0, 50);
    const variantRows = [];
    itemList.forEach(function (rec) {
      const nbtTerms = terms.filter(function (t) { return !searchHit(t, rec.name + " " + rec.id) && (rec.name + " " + rec.id).indexOf(t) < 0; });
      if (!nbtTerms.length) return;
      Array.from(rec.nbts).forEach(function (nbt) {
        if (nbtTerms.every(function (t) { return searchHit(t, nbt) || nbt.toLowerCase().indexOf(t) >= 0; })) variantRows.push({ rec: rec, nbt: nbt, term: nbt.split('-').pop().trim(), matchedNbt: nbt });
      });
    });

    const varLocMap = {};
    variantRows.forEach(function (x) {
      (x.rec.sources || []).forEach(function (s) {
        if (!s.it || s.it[7] !== x.nbt) return;
        const key = s.r.id + "|" + s.b.id;
        if (!varLocMap[key]) varLocMap[key] = { s: s, drop: 0, count: 0, variants: {} };
        const v = varLocMap[key];
        v.drop = Math.max(v.drop, Number(s.it[4]) || 0);
        v.count++;
        v.variants[nbtLabel(x.nbt)] = 1;
      });
    });
    const varLocs = Object.keys(varLocMap).map(function (k) { return varLocMap[k]; }).sort(function (a, b) { return b.drop - a.drop; });
    let html = ''; let varLocsHtml = ''; let variantHtml = '';
    if (varLocs.length) {
      varLocsHtml += '<section class="section"><div class="section-head"><div class="section-title">变体出现位置</div><div class="section-note">' + varLocs.length + ' 座建筑 · 按掉率排序</div></div><div class="list">' +
        varLocs.slice(0, 40).map(function (v) {
          const s = v.s;
          const variantText = Object.keys(v.variants).join(" / ");
          return '<button class="row-card variant-loc-row" data-go="#/loot/building/' + encodeURIComponent(s.r.id) + "/" + encodeURIComponent(s.b.id) + '?item=' + encodeURIComponent(s.it[0]) + '&nbt=' + encodeURIComponent(s.it[7] || '') + '">' +
            '<div class="avatar">' + esc(initial(s.b.name)) + '</div>' +
            '<div class="row-main"><div class="row-title">' + esc(s.b.name) + '</div><div class="row-sub">' + esc(s.r.name) + ' · ' + esc(s.f ? s.f.name : '') + ' · ' + esc(s.c ? s.c.name : '') + ' · ' + esc(variantText) + '</div></div>' +
            '<div class="row-right"><div class="big">' + fmtPct(v.drop) + '</div><div class="cap">' + v.count + ' 个掉落点</div></div></button>';
        }).join("") + '</div></section>';
    }
    if (variantRows.length) {
      variantHtml += '<section class="section" style="margin-top:18px"><div class="section-head"><div class="section-title">匹配变体</div><div class="section-note">' + variantRows.length + ' 条 · 点此直接筛选</div></div><div class="list">' +
        variantRows.slice(0, 120).map(function (x) {
          return '<button class="row-card" data-item-id="' + esc(x.rec.id) + '" data-variant="' + esc(x.nbt) + '">' +
            texIcon(x.rec.id, x.nbt, x.nbt, 'chip-ico', 28) +
            '<div class="row-main"><div class="row-title">' + esc(x.rec.name) + '</div><div class="row-sub">' + esc(nbtLabel(x.nbt)) + '</div></div>' +
            '<div class="row-right"><div class="cap">点此查看</div></div></button>';
        }).join("") + "</div></section>";
    }
    html += '<section class="section" style="margin-top:18px"><div class="section-head"><div class="section-title">搜索结果</div><div class="section-note">' + (items.length ? "找到 " + items.length + " 种物品" : "没有匹配物品") + "</div></div>";
    if (top.length) {
      html += '<div class="list">' + top.map(function (x) {
        const rec = x.rec;
        return '<button class="row-card" data-item-id="' + esc(rec.id) + '"' + (x.matchedNbt ? ' data-variant="' + esc(x.matchedNbt) + '"' : '') + '>' +
          itemIcon(rec.id, rec.name, firstNbt(rec), 32) +
          '<div class="row-main"><div class="row-title">' + esc(rec.name) + '</div><div class="row-sub mono">' + esc(rec.id) + (rec.nbts.size ? " · " + rec.nbts.size + " 个变体" : "") + (x.matchedCount ? " · 匹配 " + x.matchedCount + " 个" : "") + "</div></div>" +
          '<div class="row-right"><div class="big">' + fmtPct(rec.bestDrop) + '</div><div class="cap">最高掉率 · ' + rec.sources.length + " 处</div></div>" +
          "</button>";
      }).join("") + "</div>";
    } else {
      html += '<div class="empty">' + icon("search", 28) + '<div class="em-title">没有找到「' + esc(query) + '」</div><div class="em-sub">试试物品中文名、英文 ID，或更短的关键词</div></div>';
    }
    html += "</section>";
    html = html + varLocsHtml + variantHtml;
    if (bMatches.length) {
      html += '<section class="section"><div class="section-head"><div class="section-title">相关建筑</div></div><div class="list">' + bMatches.map(function (x) {
        return '<button class="row-card building-row ' + climateClass(x.region) + '" data-go="#/loot/building/' + encodeURIComponent(x.region.id) + "/" + encodeURIComponent(x.building.id) + '">' +
          '<div class="avatar">' + esc(initial(x.building.name)) + "</div>" +
          '<div class="row-main"><div class="row-title b-title-wrap">' + buildingTitleHTML(x.building) + '</div><div class="row-sub">' + esc(x.region.name) + " · " + x.building._entries.toLocaleString() + " 条掉落</div></div>" +
          '<div class="row-right">' + badgeTier(x.region.tier) + "</div></button>";
      }).join("") + "</div></section>";
    }
    html += '<div class="section tiny dim">提示：搜索会同时匹配物品名、物品 ID 与 NBT 变体（弹药口径、附魔、药水效果等）。</div>';
    return html;
  }

  /* ---------------- 区域 ---------------- */
  function tierColor(t) {
    return { "T1": "#5aa9d6", "T2": "#3f7fbf", "T3": "#7a5aa8", "T4": "#b23a48" }[t] || "#8a93a6";
  }
  function climateColor(region) {
    const cc = climateClass(region);
    return { "climate-rad": "#e0a94a", "climate-hot": "#e07a5f", "climate-cold": "#7ea8c9", "climate-warm": "#7fc79a", "climate-mixed": "#8aa0b8" }[cc] || "#8aa0b8";
  }
  function climateLabel(region) { return region.climate || "温暖"; }
  function guideBuildingImage(id) { return (GUIDE.buildings && GUIDE.buildings[id] && GUIDE.buildings[id].image) || ""; }
  function buildingDropProfile(b) {
    const cats = { "枪械/弹药": 0, "医疗用品": 0, "食物/饮水": 0, "材料/工具": 0, "贵重物品": 0, "日用品": 0 };
    (b.parts || []).forEach(function (part) {
      (part.floors || []).forEach(function (floor) {
        (floor.containers || []).forEach(function (c) {
          (c.items || []).forEach(function (it) {
            const name = String(it[1] || it[0] || "");
            if (/枪|子弹|弹药|弹匣|霰弹|步枪|手枪|狙击|机枪|手雷|炸药|军械/i.test(name)) cats["枪械/弹药"]++;
            else if (/药|绷带|注射|医疗|抗生素|止痛|急救|血清/i.test(name)) cats["医疗用品"]++;
            else if (/罐|食物|肉|面包|水|饮料|酒|巧克力|饼干|水果|口粮/i.test(name)) cats["食物/饮水"]++;
            else if (/铁|铜|钢|锌|铝|木|布|绳|零件|齿轮|工具|锤|扳手|钉子/i.test(name)) cats["材料/工具"]++;
            else if (/金|钻石|银|宝石|钱|现金|手表|首饰|古董/i.test(name)) cats["贵重物品"]++;
            else cats["日用品"]++;
          });
        });
      });
    });
    const order = ["枪械/弹药", "医疗用品", "食物/饮水", "贵重物品", "材料/工具", "日用品"];
    return order.filter(function (k) { return cats[k] > 0; }).sort(function (a, b) { return cats[b] - cats[a]; }).slice(0, 3);
  }
  function posterDescription(b, region) {
    const custom = (window.WZ_BUILDING_CONTENT || {})[b.id];
    if (custom && String(custom).trim()) return String(custom).trim();
    const name = String(b.name || "");
    const horde = hordeSkullCount(b);
    const t2Police = region.tier === "T2" && /警|police|派出所/i.test(name);
    const damaged = /残破|破损|损坏|废弃|破败|荒废|毁坏|倒塌|废墟|旧/i.test(name);
    const drops = buildingDropProfile(b);
    const hash = name.split("").reduce(function (a, c) { return (a * 31 + c.charCodeAt(0)) >>> 0; }, 7);
    const openers = [
      name + "不是那种一眼就能搜完的地方。",
      name + "的入口还在，但里面已经被尸群翻过一遍。",
      name + "在" + region.name + "算得上显眼目标。",
      name + "的门窗和货架都还在，适合按房间逐段清理。",
      name + "的结构比普通民房复杂，进之前最好先找好退路。",
      name + "的物资分布很散，值得多绕两圈。"
    ];
    const parts = [openers[hash % openers.length]];
    if (damaged) parts.push("建筑已经明显破损，部分通道、楼板或外墙塌了，搜刮时要小心断头和塌方。");
    else parts.push("整体结构相对完整，楼梯和主要通道还能正常走通。");
    if (t2Police) parts.push("这栋 T2 警局按 3/5 尸潮规模处理，军械柜和证物室是重点，但别在开阔大厅里被围。");
    else if (!b._horde) parts.push("不是尸潮建筑，普通搜刮即可，但仍要留意角落里的感染体。");
    else if (horde === 5) parts.push("它是 5/5 超大型建筑结构，区块、楼层和容器数量都远超普通建筑，建议分几次搜，别一次把背包塞满。");
    else if (horde === 4) parts.push("属于 4/5 尸潮建筑，体量偏大，清理完尸群再开容器更稳。");
    else if (horde === 3) parts.push("有 3/5 的尸潮规模，进门后先清一层再往下走。");
    else parts.push("尸潮规模约 2/5，压力不算特别大，但低层仍然容易堆怪。");
    parts.push("共 " + b._floors + " 层、" + b._containers + " 个容器，记录约 " + b._entries.toLocaleString() + " 条掉落。");
    if (drops.length) parts.push("从容器记录看，主要可能出现：" + drops.join("、") + "。");
    else parts.push("容器记录较少，以零散日用品为主。");
    if (b._gunChance >= 12) parts.push("枪械概率偏高，军械柜、保险箱和警用容器优先。");
    if (b.boss) parts.push("这里驻守着" + b.boss + "，属于头目级威胁，建议清理尸潮后再进入核心区域。");
    return parts.join(" ");
  }
  function regionPosterHTML(region) {
    const items = region.buildings.map(function (b) { return { b: b, img: guideBuildingImage(b.id) }; }).filter(function (x) { return x.img; });
    if (!items.length) return "";
    const slides = items.map(function (x, i) {
      const horde = x.b._horde ? ('<span class="poster-horde">尸潮 ×' + hordeSkullCount(x.b) + "</span>") : "";
      return '<div class="poster-slide' + (i === 0 ? " active" : "") + '" style="--tier:' + tierColor(region.tier) + ';--climate:' + climateColor(region) + '">' +
        '<img class="poster-img" src="' + esc(x.img) + '" alt="' + esc(x.b.name) + '" loading="lazy">' +
        '<div class="poster-shade"></div>' +
        '<div class="poster-info"><div class="poster-name">' + esc(x.b.name) + "</div>" +
          '<div class="poster-badges">' + badgeTier(region.tier) + '<span class="poster-climate">' + esc(climateLabel(region)) + "</span>" +
          (region.id === "wasteland" ? '<span class="poster-rad">辐射</span>' : "") + horde + "</div>" +
        "</div></div>";
    }).join("");
    return '<section class="section poster-section"><div class="section-head"><div class="section-title">建筑原图</div><div class="section-note">点击圆点 / 箭头手动切换 · 约 12 秒自动轮播</div></div>' +
      '<div class="poster-layout"><div class="poster-main"><div class="poster-carousel" id="region-poster">' + slides + '</div><div class="poster-dots" id="region-poster-dots"></div></div>' +
      '<aside class="poster-side"><div class="poster-side-kicker">建筑档案</div><div class="poster-side-name" id="poster-side-name"></div><div class="poster-side-desc" id="poster-side-desc"></div><div class="poster-side-stats" id="poster-side-stats"></div>' +
      '<div class="poster-thumb-box" id="poster-thumb-box"><img class="poster-thumb-img" id="poster-thumb-img" alt="小地图缩略图"><button type="button" class="poster-thumb-open" id="poster-thumb-open">查看小地图</button></div>' +
      '<div class="poster-nav"><button type="button" class="poster-nav-btn" id="poster-prev">‹</button><span id="poster-index"></span><button type="button" class="poster-nav-btn" id="poster-next">›</button></div></aside></div>' +
      '<div class="thumb-modal" id="thumb-modal" hidden><div class="thumb-modal-inner"><button type="button" class="thumb-modal-close" id="thumb-modal-close">关闭</button><img id="thumb-modal-img" alt="建筑小地图放大"></div></div></section>';
  }
  function initRegionPoster(region) {
    const box = q("region-poster");
    if (!box) return;
    if (ui._posterTimer) { clearInterval(ui._posterTimer); ui._posterTimer = null; }
    const slides = Array.prototype.slice.call(box.querySelectorAll(".poster-slide"));
    const buildings = region.buildings.filter(function (b) { return guideBuildingImage(b.id); });
    const dotsBox = q("region-poster-dots");
    if (dotsBox) dotsBox.innerHTML = slides.map(function (_, i) { return '<i class="poster-dot' + (i === 0 ? " active" : "") + '" data-i="' + i + '"></i>'; }).join("");
    let cur = 0;
    function show(i) {
      if (!slides.length) return;
      i = (i + slides.length) % slides.length;
      slides.forEach(function (sl, k) { sl.classList.toggle("active", k === i); });
      if (dotsBox) Array.prototype.slice.call(dotsBox.children).forEach(function (d, k) { d.classList.toggle("active", k === i); });
      const b = buildings[i];
      if (b) {
        const nameEl = q("poster-side-name"), descEl = q("poster-side-desc"), statsEl = q("poster-side-stats");
        if (nameEl) nameEl.textContent = b.name;
        if (descEl) descEl.textContent = posterDescription(b, region);
        if (statsEl) statsEl.innerHTML = '<span>' + b._floors + ' 层</span><span>' + b._containers + ' 容器</span><span>' + b._entries.toLocaleString() + ' 掉落</span>';
      }
      const idx = q("poster-index");
      if (idx) idx.textContent = (i + 1) + " / " + slides.length;
      const thumb = (window.WZ_BUILDING_THUMBS || {})[b && b.id];
      const thumbBox = q("poster-thumb-box"), thumbImg = q("poster-thumb-img"), thumbOpen = q("poster-thumb-open");
      if (thumbBox) thumbBox.hidden = !thumb;
      if (thumbImg) thumbImg.src = thumb || "";
      if (thumbOpen) thumbOpen.disabled = !thumb;
      cur = i;
    }
    function restart() {
      if (ui._posterTimer) clearInterval(ui._posterTimer);
      if (slides.length > 1) ui._posterTimer = setInterval(function () { show(cur + 1); }, 12000);
    }
    if (dotsBox) Array.prototype.slice.call(dotsBox.children).forEach(function (d) {
      d.addEventListener("click", function () { show(Number(d.getAttribute("data-i"))); restart(); });
    });
    const prev = q("poster-prev"), next = q("poster-next");
    if (prev) prev.addEventListener("click", function () { show(cur - 1); restart(); });
    if (next) next.addEventListener("click", function () { show(cur + 1); restart(); });
    function openThumb() {
      const b = buildings[cur];
      const src = b && (window.WZ_BUILDING_THUMBS || {})[b.id];
      if (!src) return;
      const modal = q("thumb-modal"), img = q("thumb-modal-img");
      if (img) img.src = src;
      if (modal) modal.hidden = false;
    }
    const thumbOpen = q("poster-thumb-open"), thumbImg = q("poster-thumb-img"), thumbClose = q("thumb-modal-close"), thumbModal = q("thumb-modal");
    if (thumbOpen) thumbOpen.addEventListener("click", openThumb);
    if (thumbImg) thumbImg.addEventListener("click", openThumb);
    if (thumbClose) thumbClose.addEventListener("click", function () { if (thumbModal) thumbModal.hidden = true; });
    if (thumbModal) thumbModal.addEventListener("click", function (e) { if (e.target === thumbModal) thumbModal.hidden = true; });
    show(0);
    restart();
  }

  function renderRegion(rid) {
    const region = DATA.regions.filter(function (r) { return r.id === rid; })[0];
    if (!region) { renderLootHome(""); return; }
    const cc = climateClass(region);
    q("view").classList.add("climate-page", cc);
    renderTopbar({ back: "#/loot", actions:[favStar("regions",rid,region.name)], title: region.name, sub: region.tier + (region.climate ? " · " + region.climate + "区域" : "") });
    document.title = region.name + " · 亡者世界图鉴";
    q("view").innerHTML =
      radiationBanner(region) +
      '<div class="detail-hero has-bg climate-hero ' + cc + '"' + heroStyle("buildings",lootRegionImage(region)) + '>' +
        '<div style="display:flex;align-items:flex-start;gap:10px"><div style="flex:1"><h1>' + esc(region.name) + "</h1><div class=\"meta\">" + badgeTier(region.tier) + badgeClimate(region.climate) + ((region.id === "wild" || region.id === "street" || region.id === "wasteland") && region.note ? '<span class="badge">' + esc(region.note) + "</span>" : "") + "</div></div></div>" +
        '<div class="detail-stats"><div><b>' + region.buildings.length + '</b><span>建筑</span></div><div><b>' + region._entries.toLocaleString() + '</b><span>掉落条目</span></div><div><b>' + region._containers + '</b><span>容器类型</span></div></div>' +
      "</div>" +
      regionPosterHTML(region) +
      '<div class="section"><div class="searchbar">' + icon("search") + '<input id="region-search" type="search" placeholder="在本区域中搜建筑" value="' + esc(ui.regionQuery[rid] || "") + '" autocomplete="off"></div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title">建筑列表</div><div class="section-note" id="region-count"></div></div><div class="region-building-grid" id="region-list"></div></div>';

    const input = q("region-search");
    if (input) input.addEventListener("input", debounce(function () {
      ui.regionQuery[rid] = input.value;
      renderRegionList(region);
    }, 100));
    renderRegionList(region);
    initRegionPoster(region);
    /* music manual */
  }

  function renderRegionList(region) {
    const query = (ui.regionQuery[region.id] || "").trim().toLowerCase();
    const list = region.buildings.filter(function (b) {
      return !query || searchHit(query, b.name + " " + b.id);
    });
    const countEl = q("region-count");
    if (countEl) countEl.textContent = list.length + " / " + region.buildings.length + " 座";
    if (!ui.regionPage) ui.regionPage = {};
    const per = 6;
    const pages = Math.max(1, Math.ceil(list.length / per));
    let page = ui.regionPage[region.id] || 1;
    if (page > pages) page = pages;
    if (page < 1) page = 1;
    ui.regionPage[region.id] = page;
    const shown = list.slice((page - 1) * per, page * per);
    q("region-list").innerHTML = shown.length ? shown.map(function (b) {
      const img = guideBuildingImage(b.id);
      return '<button class="region-building-card ' + climateClass(region) + '" data-go="#/loot/building/' + encodeURIComponent(region.id) + "/" + encodeURIComponent(b.id) + '">' +
        (img ? '<img class="rb-bg" src="' + esc(img) + '" alt="" loading="lazy">' : '') +
        '<div class="rb-shade"></div>' +
        '<div class="rb-body"><div class="rb-name">' + buildingTitleHTML(b) + '</div>' +
        '<div class="rb-sub">' + (b.streetLabel?esc(b.streetLabel)+' · ':'') + b._floors + " 层 · " + b._containers + " 个容器</div>" +
        '<div class="rb-meta"><span>' + b._entries.toLocaleString() + ' 条掉落</span><span class="rb-bar"><i style="width:' + Math.min(100, Math.max(6, b._entries / Math.max(1, region._entries) * 100 * 4)) + '%"></i></span></div></div>' +
        "</button>";
    }).join("") : '<div class="empty">' + icon("search", 28) + '<div class="em-title">没有匹配的建筑</div><div class="em-sub">换个关键词试试</div></div>';
    const old = q("region-list").parentElement.querySelector(".page-bar");
    if (old) old.remove();
    if (list.length > per) {
      q("region-list").insertAdjacentHTML("afterend", '<div class="page-bar"><button class="page-btn" data-action="region-page" data-region="' + esc(region.id) + '" data-delta="-1"' + (page<=1?' disabled':'') + '>上一页</button><span>' + page + " / " + pages + '</span><button class="page-btn" data-action="region-page" data-region="' + esc(region.id) + '" data-delta="1"' + (page>=pages?' disabled':'') + '>下一页</button></div>');
    }
  }

  /* ---------------- 建筑 ---------------- */

  function containerIcon(name) {
    const n = String(name || "");
    let file = "drawer_oak.webp";
    if (n.indexOf("冰箱") >= 0) file = n.indexOf("深色") >= 0 ? "fridge_dark.webp" : "fridge_light.webp";
    else if (n.indexOf("保险箱") >= 0) file = "safe_iron.webp";
    else if (n.indexOf("黄色") >= 0 && (n.indexOf("抽屉") >= 0 || n.indexOf("柜") >= 0)) file = "drawer_yellow.webp";
    else if (n.indexOf("深色橡木") >= 0 && (n.indexOf("抽屉") >= 0 || n.indexOf("柜") >= 0)) file = "drawer_dark_oak.webp";
    else if (n.indexOf("淡灰色") >= 0 && (n.indexOf("抽屉") >= 0 || n.indexOf("柜") >= 0)) file = "drawer_light_gray.webp";
    else if (n.indexOf("货架") >= 0) file = "pallet.webp";
    else if (n.indexOf("箱") >= 0) return '<span class="container-ico">' + itemIcon("minecraft:chest", n, null, 24) + "</span>";
    return '<span class="container-ico"><img class="container-img" src="./images/containers/' + file + '" alt="" loading="lazy"></span>';
  }




  function building3DInfo(building) {
    const parts = (building.parts || []).map(function (p, i) {
      return { p: p, i: i, n: p.part == null ? i : Number(p.part) };
    }).sort(function (a, b) { return a.n - b.n; });
    const max = Math.max.apply(null, parts.map(function (x) { return x.n; })) + 1;
    let best = { c: max, r: 1, score: 999 };
    for (let c = 1; c <= max; c++) {
      if (max % c !== 0) continue;
      const r = max / c;
      const score = Math.abs(c - r) + (c > r ? 0.25 : 0);
      if (score < best.score) best = { c: c, r: r, score: score };
    }
    return { parts: parts, cols: best.c, rows: best.r, max: max, swap: false };
  }




  function openBuilding3D() {
    const b = ui.currentBuilding;
    if (!b) { toast("请先打开建筑"); return; }
    const info = building3DInfo(b);
    const colors = info.parts.map(function (x, i) { return "hsl(" + ((x.n * 47 + 18) % 360) + ",68%,56%)"; });
    const legend = info.parts.map(function (x, i) {
      const containers = (x.p.floors || []).reduce(function (a, f) { return a + (f.containers || []).length; }, 0);
      return '<button class="b3d-legend-item" data-b3d-part="' + x.n + '"><span class="b3d-dot" style="background:' + colors[i] + '"></span><b>区块 ' + x.n + '</b><small>' + (x.p.floors || []).length + ' 层 · ' + containers + ' 容器</small></button>';
    }).join("");
    openSheet({
      title: "3D 区块布局 · " + b.name,
      body: '<div class="b3d-wrap"><div class="b3d-toolbar"><button class="btn ghost" data-b3d="reset">复位视角</button><button class="btn ghost" data-b3d="top">顶视图</button><button class="btn ghost" data-b3d="swap">交换行列</button><span class="b3d-hint">拖拽旋转 · 滚轮缩放 · 点击区块</span></div><div class="b3d-view"><canvas id="b3d-canvas"></canvas><canvas id="b3d-map"></canvas></div><div class="b3d-info" id="b3d-info">点击一个区块查看详情</div><div class="b3d-legend">' + legend + '</div></div>',
      foot: '<button class="btn ghost block" data-action="close-sheet">关闭</button>'
    });
    setTimeout(function () { initBuilding3D(info, colors); }, 30);
  }
  function initBuilding3D(info, colors) {
    const canvas = q("b3d-canvas"); if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const boxList = [];
    let yaw = -0.62, zoom = 1, dragging = false, lastX = 0, selected = null;
    function resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(280, Math.floor(r.width * dpr));
      canvas.height = Math.max(300, Math.floor(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function project(x, z, y) {
      const cos = Math.cos(yaw), sin = Math.sin(yaw);
      const rx = (x - info.cols / 2) * cos - (z - info.rows / 2) * sin;
      const rz = (x - info.cols / 2) * sin + (z - info.rows / 2) * cos;
      const scale = Math.min(canvas.clientWidth / Math.max(info.cols, info.rows + 2), 70) * zoom;
      return { x: canvas.clientWidth / 2 + rx * scale, y: canvas.clientHeight / 2 + (rz * 0.52 - y * 0.9) * scale, s: scale };
    }
    function drawMap() {
      const mc = q("b3d-map"); if (!mc) return;
      const dpr = window.devicePixelRatio || 1;
      const size = Math.max(120, Math.min(190, mc.clientWidth || 160));
      mc.width = size * dpr; mc.height = size * dpr;
      const m = mc.getContext("2d"); m.setTransform(dpr, 0, 0, dpr, 0, 0);
      m.clearRect(0, 0, size, size);
      const pad = 10, cw = (size - pad * 2) / info.cols, ch = (size - pad * 2) / info.rows;
      m.fillStyle = "rgba(8,12,10,.9)"; m.fillRect(0, 0, size, size);
      for (let z = 0; z < info.rows; z++) for (let x = 0; x < info.cols; x++) {
        const idx = x * info.rows + z;
        const part = info.parts.filter(function (p) { return p.n === idx; })[0];
        m.fillStyle = part ? colors[info.parts.indexOf(part)] : "rgba(255,255,255,.05)";
        m.globalAlpha = selected === idx ? 1 : 0.7;
        m.fillRect(pad + x * cw + 1, pad + z * ch + 1, cw - 2, ch - 2);
        m.globalAlpha = 1;
        if (selected === idx) { m.strokeStyle = "#fff"; m.lineWidth = 2; m.strokeRect(pad + x * cw + 1, pad + z * ch + 1, cw - 2, ch - 2); }
      }
      m.fillStyle = "rgba(224,169,74,.8)"; m.font = "9px monospace"; m.textAlign = "center";
      m.fillText("TOP // X→ Z↓", size / 2, 8);
    }
    function render() {
      resize();
      const W = canvas.clientWidth, H = canvas.clientHeight;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(8,12,10,.96)"; ctx.fillRect(0, 0, W, H);
      // grid floor
      ctx.strokeStyle = "rgba(224,169,74,.12)"; ctx.lineWidth = 1;
      for (let x = 0; x <= info.cols; x++) { const a = project(x, 0, 0), b = project(x, info.rows, 0); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      for (let z = 0; z <= info.rows; z++) { const a = project(0, z, 0), b = project(info.cols, z, 0); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      boxList.length = 0;
      info.parts.forEach(function (x, i) {
        const col = info.swap ? Math.floor(x.n / info.rows) : Math.floor(x.n / info.rows);
        const row = x.n % info.rows;
        // if swapped, transpose the grid coordinates
        const gx = info.swap ? row : Math.floor(x.n / info.rows);
        const gz = info.swap ? Math.floor(x.n / info.rows) : row;
        if (gx >= info.cols || gz >= info.rows) return;
        const floors = (x.p.floors || []).length || 1;
        const h = 0.7 + Math.min(2.2, floors * 0.45);
        const selectedPart = selected === x.n;
        const base = project(gx + 0.5, gz + 0.5, 0);
        const top = project(gx + 0.5, gz + 0.5, h);
        const c = project(gx + 0.5, gz + 0.5, h * 0.55);
        const s = base.s * 0.42;
        const color = colors[i];
        // body
        ctx.fillStyle = color;
        ctx.globalAlpha = selectedPart ? 0.98 : 0.78;
        ctx.beginPath();
        ctx.moveTo(base.x - s, base.y);
        ctx.lineTo(base.x, base.y + s * 0.5);
        ctx.lineTo(base.x, top.y + s * 0.5);
        ctx.lineTo(base.x - s, top.y);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(base.x, base.y + s * 0.5);
        ctx.lineTo(base.x + s, base.y);
        ctx.lineTo(base.x + s, top.y);
        ctx.lineTo(base.x, top.y + s * 0.5);
        ctx.closePath(); ctx.fill();
        // top
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(top.x, top.y - s * 0.5);
        ctx.lineTo(top.x + s, top.y);
        ctx.lineTo(top.x, top.y + s * 0.5);
        ctx.lineTo(top.x - s, top.y);
        ctx.closePath(); ctx.fillStyle = color; ctx.fill();
        ctx.strokeStyle = selectedPart ? "#fff" : "rgba(0,0,0,.35)"; ctx.lineWidth = selectedPart ? 2 : 1; ctx.stroke();
        ctx.fillStyle = "#101410"; ctx.font = "700 10px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("P" + x.n, top.x, top.y - 5);
        ctx.fillStyle = "rgba(8,12,10,.8)"; ctx.font = "8px monospace";
        ctx.fillText("(" + gx + "," + gz + ")", top.x, top.y + 7);
        boxList.push({ x: x, gx: gx, gz: gz, cx: top.x, cy: top.y, h: h });
      });
      ctx.globalAlpha = 1;
      drawMap();
      ctx.fillStyle = "rgba(224,169,74,.8)"; ctx.font = "11px monospace"; ctx.textAlign = "left";
      ctx.fillText("GRID " + info.cols + " × " + info.rows, 12, 20);
      ctx.fillText("BLOCKS " + info.parts.length + " / " + info.max, 12, 36);
      ctx.fillStyle = "rgba(224,169,74,.72)"; ctx.font = "9px monospace"; ctx.textAlign = "center";
      const nPt = project(info.cols / 2, 0, 0), sPt = project(info.cols / 2, info.rows, 0);
      const wPt = project(0, info.rows / 2, 0), ePt = project(info.cols, info.rows / 2, 0);
      ctx.fillText("北 Z-", nPt.x, nPt.y + 15); ctx.fillText("南 Z+", sPt.x, sPt.y + 15);
      ctx.fillText("西 X-", wPt.x - 28, wPt.y); ctx.fillText("东 X+", ePt.x + 28, ePt.y);
      const infoEl = q("b3d-info");
      if (infoEl && !selected) infoEl.textContent = "拖拽旋转 · 滚轮缩放 · 点击区块查看详情";
    }
    function hit(e) {
      const r = canvas.getBoundingClientRect(); const mx = e.clientX - r.left, my = e.clientY - r.top;
      let best = null, bd = 999;
      boxList.forEach(function (b) { const d = Math.hypot(b.cx - mx, b.cy - my - 12); if (d < bd && d < 34) { bd = d; best = b; } });
      return best;
    }
    canvas.addEventListener("pointerdown", function (e) { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", function (e) {
      if (dragging) { yaw += (e.clientX - lastX) * 0.008; lastX = e.clientX; render(); }
    });
    canvas.addEventListener("pointerup", function (e) {
      dragging = false;
      const b = hit(e);
      if (b) {
        selected = b.x.n;
        const containers = (b.x.p.floors || []).reduce(function (a, f) { return a + (f.containers || []).length; }, 0);
        const infoEl = q("b3d-info");
        const cx = (info.cols + 1) / 2, cz = (info.rows + 1) / 2;
        const dx = b.gx + 0.5 - cx, dz = b.gz + 0.5 - cz;
        const dir = [dx < -0.5 ? "西" : dx > 0.5 ? "东" : "", dz < -0.5 ? "北" : dz > 0.5 ? "南" : ""].filter(Boolean).join("");
        if (infoEl) infoEl.innerHTML = '<b>区块 P' + b.x.n + '</b> · 网格坐标 <span class="mono">x=' + b.gx + ', z=' + b.gz + '</span> · 位于建筑' + (dir ? " · " + dir + "方向" : "中心区域") + ' · ' + (b.x.p.floors || []).length + ' 层 · ' + containers + ' 个容器';
        render();
      }
    });
    canvas.addEventListener("wheel", function (e) { e.preventDefault(); zoom = Math.max(0.55, Math.min(1.8, zoom + (e.deltaY > 0 ? -0.08 : 0.08))); render(); }, { passive: false });
    const wrap = canvas.closest(".b3d-wrap");
    const mapCanvas = q("b3d-map");
    if (mapCanvas) mapCanvas.addEventListener("click", function (e) {
      const r = mapCanvas.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left - 10) / ((r.width - 20) / info.cols));
      const z = Math.floor((e.clientY - r.top - 10) / ((r.height - 20) / info.rows));
      if (x < 0 || z < 0 || x >= info.cols || z >= info.rows) return;
      const idx = x * info.rows + z;
      const part = info.parts.filter(function (p) { return p.n === idx; })[0];
      if (!part) return;
      selected = idx;
      const containers = (part.p.floors || []).reduce(function (a, f) { return a + (f.containers || []).length; }, 0);
      const infoEl = q("b3d-info");
      if (infoEl) infoEl.innerHTML = '<b>区块 P' + idx + '</b> · 网格坐标 <span class="mono">x=' + x + ', z=' + z + '</span> · ' + (part.p.floors || []).length + ' 层 · ' + containers + ' 个容器';
      render();
    });
    if (wrap) wrap.addEventListener("click", function (e) {
      const leg = e.target.closest("[data-b3d-part]"); if (leg) { selected = Number(leg.dataset.b3dPart); render(); return; }
      const btn = e.target.closest("[data-b3d]"); if (!btn) return;
      if (btn.dataset.b3d === "reset") { yaw = -0.62; zoom = 1; selected = null; }
      if (btn.dataset.b3d === "top") { yaw = 0; zoom = 1; selected = null; }
      if (btn.dataset.b3d === "swap") { info.swap = !info.swap; selected = null; }
      render();
    });
    window.addEventListener("resize", render);
    render();
  }

  function renderBuilding(rid, bid) {
    const region = DATA.regions.filter(function (r) { return r.id === rid; })[0];
    const building = region && region.buildings.filter(function (b) { return b.id === bid; })[0];
    if (!building) { renderRegion(rid); return; }
    const key = rid + "/" + bid;
    let partFilter = ui.buildingPart[key];
    if (partFilter === undefined) partFilter = building._partCount > 1 ? 0 : 0;
    const parts = building.parts.map(function (p, i) { return { p: p, i: i }; });
    const hashQuery = new URLSearchParams((location.hash.split('?')[1] || ''));
    const targetItem = hashQuery.get('item') || '';
    const targetNbt = hashQuery.get('nbt') || '';
    let targetPos = null;
    const targetHits = [];
    if (targetItem) {
      building.parts.forEach(function (p, pi) {
        p.floors.forEach(function (f, fi) {
          f.containers.forEach(function (c, ci) {
            if (c.items.some(function (it) { return it[0] === targetItem && (!targetNbt || it[7] === targetNbt); })) {
              targetHits.push({ p: pi, f: fi, c: ci });
              if (!targetPos) targetPos = { p: pi, f: fi, c: ci };
            }
          });
        });
      });
      if (targetPos) partFilter = targetPos.p;
    }
    const shown = building._partCount > 1 ? parts.filter(function (x) { return x.i === Number(partFilter); }) : parts;
    const entriesShown = shown.reduce(function (sum, x) {
      return sum + x.p.floors.reduce(function (s, f) {
        return s + f.containers.reduce(function (a, c) { return a + c.items.length; }, 0);
      }, 0);
    }, 0);

    const cc = climateClass(region);
    q("view").classList.add("climate-page", cc);
    renderTopbar({ back: "#/loot/region/" + encodeURIComponent(rid), actions:[favStar("buildings",key,building.name)],title: building.name, sub: region.name });
    document.title = building.name + " · 亡者世界图鉴";

    let partChips = "";
    if (building._partCount > 1) {
      partChips = '<div class="chip-row" style="margin:14px 0 4px">' + parts.map(function (x) {
        return '<button class="chip ' + (Number(partFilter) === x.i ? "active" : "") + '" data-action="building-part" data-key="' + esc(key) + '" data-part="' + x.i + '">区块 ' + (x.p.part == null ? x.i : x.p.part) + "</button>";
      }).join("") + "</div>";
    }

    const floorsHTML = shown.map(function (x) {
      const floor = x.p.floors;
      return floor.map(function (f, floorIndex) {
        const itemCount = f.containers.reduce(function (a, c) { return a + c.items.length; }, 0);
        const containers = f.containers.map(function (c, ci) {
          const hit = targetHits.filter(function (h) { return h.p === x.i && h.f === floorIndex && h.c === ci; })[0];
          return '<div class="container-block' + (hit ? " target-hit" : "") + '" data-fi="' + floorIndex + '" data-ci="' + ci + '" data-part="' + x.i + '"' +
            (hit ? ' data-target-item="' + esc(targetItem) + '" data-target-nbt="' + esc(targetNbt) + '"' : "") + '>' +
            '<button class="container-head" data-action="toggle-container">' +
              containerIcon(c.name) +
              '<span class="container-name">' + esc(c.name) + '</span><span class="container-count">' + c.items.length + " 项</span>" + icon("chevron", 16) +
            "</button>" +
            '<div class="container-items" data-loaded="0"></div>' +
          "</div>";
        }).join("");
        return '<div class="accordion ' + (floorIndex === 0 || targetHits.some(function (h) { return h.p === x.i && h.f === floorIndex; }) ? "open" : "") + '">' +
          '<button class="acc-head" data-action="toggle-acc">' +
            '<div class="acc-title">' + esc(f.name) + '<div class="acc-sub">' + f.containers.length + " 个容器 · " + itemCount + " 条掉落</div></div>" + icon("chevron", 18) +
          "</button>" +
          '<div class="acc-body">' + containers + "</div>" +
        "</div>";
      }).join("");
    }).join("");

    const bg = buildingGuide(building.template||building.id);
    const buildingHero = bg && bg.image
      ? '<div class="guide-hero"><img src="' + esc(bg.image) + '" alt="' + esc(building.name) + '" loading="lazy"><div class="guide-hero-note">任务书建筑图 · ' + esc(region.name) + "</div></div>"
      : "";
    q("view").innerHTML =
      radiationBanner(region) +
      '<div class="detail-hero has-bg climate-hero ' + cc + '"' + heroStyle("buildings",lootRegionImage(region)) + '>' +
        '<div class="b-title-row"><h1>' + esc(building.name) + "</h1>" + buildingHordeBadge(building) + buildingSizeBadges(building) + "</div>" +
        '<div class="meta">' + badgeTier(region.tier) + badgeClimate(region.climate) + '<span class="badge">' + esc(region.name) + "</span>" + (building.multi ? '<span class="badge custom">多体建筑 · ' + building._partCount + " 区块</span>" : "") + "</div>" +
        '<div class="tiny dim">' + (building.streetLabel?esc(building.streetLabel)+' · ':'') + '建筑战利品表 · 5.11.19</div><div class="detail-stats"><div><b>' + building._floors + '</b><span>楼层</span></div><div><b>' + building._containers + '</b><span>容器</span></div><div><b>' + building._entries.toLocaleString() + '</b><span>掉落条目</span></div></div>' +
      "</div>" +
      buildingHero +
      (building.boss ? '<div class="section"><div class="callout red"><div class="callout-title">驻守头目 · ' + esc(building.boss) + '</div><div class="text-block">该建筑固定出现头目「' + esc(building.boss) + '」，建议先清尸潮、准备高伤枪械与医疗。</div>' + (building.bossId ? '<button class="btn ghost" data-go="#/monster/' + encodeURIComponent(building.bossId) + '">查看头目资料</button>' : "") + '</div></div>' : "") +
      buildingHordeSection(building) +
      partChips +
      '<div class="section" style="margin-top:8px"><button class="btn ghost block" data-action="building-3d">' + icon("box", 17) + ' 3D 区块布局</button></div>' +
      '<div class="section" style="margin-top:8px"><button class="btn ghost block" data-action="building-route">' + icon("list", 17) + ' 搜刮路线与容器优先级</button></div>' +
      '<div class="section" style="margin-top:14px"><div class="section-head"><div class="section-title">按楼层查看</div><div class="section-note">当前 ' + entriesShown.toLocaleString() + " 条</div></div>" + floorsHTML + "</div>" +
      '<div class="section tiny dim">点击容器展开物品；点击物品查看全图所有掉落来源。</div>';

    // 保存当前建筑供容器懒加载
    ui.currentBuilding = building;
    ui.currentTarget = { item: targetItem, nbt: targetNbt };
    ui.currentPartIndex = shown.length === 1 ? shown[0].i : null;
    q("view").insertAdjacentHTML("beforeend", commentsHTML("building", building.id)); mountPageComments("building", building.id);

    if (targetHits.length) {
      setTimeout(function () {
        const h = targetHits[0];
        const block = document.querySelector('.container-block[data-part="' + h.p + '"][data-fi="' + h.f + '"][data-ci="' + h.c + '"]');
        if (block) {
          const head = block.querySelector('.container-head');
          if (head) head.click();
        }
      }, 160);
    }
  }

  function itemRowHTML(it, showStar) {
    const id = it[0], name = it[1] || id, qty = it[2], drop = it[4], nbt = it[7], dmg = it[8];
    const p = clampPct(drop);
    return '<div class="item-row" data-variant="' +esc(nbt||"")+ '" data-item-id="' + esc(id) + '" role="button" tabindex="0">' +
      itemIcon(id, name, nbt, 32) +
      '<div class="item-main"><div class="item-name">' + esc(name) + "</div>" +
        (nbt ? '<div class="item-nbt">' + esc(nbt.replace(/\n/g, " ")) + "</div>" : (dmg ? '<div class="item-nbt">损坏 ' + esc(dmg) + "</div>" : "")) +
      "</div>" +
      '<div class="item-qty">×' + esc(fmtNum(qty)) + "</div>" +
      '<div class="item-prob"><b>' + fmtPct(drop) + '</b><span>掉率</span><div class="prob-bar ' + (p >= 50 ? "high" : "") + '"><i style="width:' + Math.max(3, p) + '%"></i></div></div>' +
      (showStar ? favStar(...lootRef(id,nbt)) : "") +
    "</div>";
  }

  // The route sheet links to the containers already shown in the current building section.
  function openBuildingRoute() {
    const part = ui.currentBuilding?.parts[ui.currentPartIndex ?? 0];
    if (!part) return;
    const floors = part.floors.map((floor,fi) => {
      const rows = floor.containers.map((container,ci)=>({container,ci}))
        .sort((a,b)=>b.container.items.length - a.container.items.length);
      return '<section class="route-floor"><h3>' + esc(floor.name) + '</h3>' + rows.map(({container,ci}) =>
        '<button data-fi="' + fi + '" data-ci="' + ci + '">' + containerIcon(container.name) +
        '<b>' + esc(container.name) + '</b><span>' + container.items.length + ' 项</span>' + icon("chevron",16) + '</button>'
      ).join("") + '</section>';
    }).join("");
    openSheet({title:"搜刮路线与容器优先级", body:'<div class="route-choice"><p>按当前区块的楼层排列，同层按掉落条目数从多到少排序。点选容器查看内容。</p>' + floors + '</div>'});
    q("overlay").querySelector(".route-choice").onclick = e => {
      const choice = e.target.closest("button");
      if (!choice) return;
      const block = q("view").querySelector('.container-block[data-fi="' + choice.dataset.fi + '"][data-ci="' + choice.dataset.ci + '"]');
      if (!block) return;
      closeSheet();
      block.closest(".accordion").classList.add("open");
      block.classList.add("open");
      fillContainer(block);
      const head = block.querySelector(".container-head");
      head.focus({preventScroll:true});
      head.scrollIntoView({block:"start",behavior:motion()});
    };
  }

  function fillContainer(block) {
    if (!block || block.querySelector(".container-items").dataset.loaded === "1") return;
    const fi = Number(block.dataset.fi);
    const ci = Number(block.dataset.ci);
    const partIndex = Number(block.dataset.part);
    const building = ui.currentBuilding;
    if (!building) return;
    const part = building.parts[partIndex];
    if (!part) return;
    const floorList = part.floors.filter(function (f) { return true; });
    // fi 是 shown 数组中的楼层索引；多区块时 shown 只有一个 part
    const f = floorList[fi];
    if (!f) return;
    const c = f.containers[ci];
    if (!c) return;
    const body = block.querySelector(".container-items");
    body.innerHTML = c.items.map(function (it) { return itemRowHTML(it, true); }).join("");
    body.dataset.loaded = "1";
  }

  /* ---------------- 物品详情 ---------------- */
  function openVariantLocations(rec, nbt) {
    if (!rec) return;
    const label = nbtLabel(nbt);
    const map = {};
    (rec.sources || []).forEach(function (s) {
      if (!s.it || !s.it[7] || nbtLabel(s.it[7]) !== label) return;
      const key = s.r.id + "|" + s.b.id;
      if (!map[key]) map[key] = { s: s, drop: 0, count: 0, floor: "", container: "" };
      const v = map[key];
      v.drop = Math.max(v.drop, Number(s.it[4]) || 0);
      v.count++;
      if (!v.floor) v.floor = s.f ? s.f.name : "";
      if (!v.container) v.container = s.c ? s.c.name : "";
    });
    const list = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.drop - a.drop; });
    const body = '<div class="vloc-head"><span class="vloc-tag">' + esc(label) + '</span><span class="vloc-count">' + list.length + ' 座建筑 · ' + list.reduce(function (a, x) { return a + x.count; }, 0) + ' 个掉落点</span></div>' +
      (list.length ? '<div class="vloc-list">' + list.map(function (v) {
        const s = v.s;
        const href = "#/loot/building/" + encodeURIComponent(s.r.id) + "/" + encodeURIComponent(s.b.id) + "?item=" + encodeURIComponent(s.it[0]) + "&nbt=" + encodeURIComponent(s.it[7] || '');
        return '<button class="vloc-row" data-vloc="' + esc(href) + '"><div class="vloc-main"><div class="vloc-building">' + esc(s.b.name) + '</div><div class="vloc-meta">' + esc(s.r.name) + ' · ' + esc(v.floor) + ' · ' + esc(v.container) + '</div></div><div class="vloc-right"><b>' + fmtPct(v.drop) + '</b><span>' + v.count + ' 处</span></div><span class="vloc-arrow">' + icon("chevron", 15) + '</span></button>';
      }).join('') + '</div>' : '<div class="empty"><div class="em-title">没有找到该变体的具体位置</div></div>');
    openSheet({ title: label + ' · 出现位置', body: body, foot: '<button class="btn primary block" data-action="close-sheet">关闭</button>' });
    setTimeout(function () {
      document.querySelectorAll('[data-vloc]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const href = btn.dataset.vloc;
          closeSheet();
          if (href) go(href);
        });
      });
    }, 0);
  }

  function renderItem(id) {
    const rec = itemIndex.get(id);
    ui.currentItemRec = rec || null;
    if (!rec) {
      renderTopbar({ back: ui.itemBack, title: "物品" });
      q("view").innerHTML = '<div class="empty">' + icon("alert", 30) + '<div class="em-title">没有这个物品</div><div class="em-sub">' + esc(id) + "</div></div>";
      return;
    }
    const back = ui.itemBack || "#/loot";
    const initialNbt = new URLSearchParams((location.hash.split('?')[1] || '')).get('nbt') || '';
    const initialNbtLabel = initialNbt ? nbtLabel(initialNbt) : '';
    renderTopbar({
      back: back,
      title: rec.name + (initialNbtLabel ? " · " + initialNbtLabel : ""),
      sub: rec.sources.length + " 处掉落来源",
      actions:[favStar(...lootRef(id,initialNbt))]
    });
    document.title = rec.name + " · 亡者世界图鉴";

    const sources = rec.sources;
    const best = sources.slice(0, 5);
    const showAll = ui.showAllSources;
    const rest = showAll ? sources.slice(5) : sources.slice(5, 35);

    function sourceCard(s) {
      const p = clampPct(s.it[4]);
      const region = s.r, b = s.b, f = s.f, c = s.c, it = s.it;
      const partLabel = s.p && s.p.part != null ? " · 区块 " + s.p.part : "";
      const bg = buildingGuide(b.id);
      return '<button class="source-card" style="width:100%;text-align:left" data-nbt="' + esc(it[7] || '') + '" data-go="#/loot/building/' + encodeURIComponent(region.id) + "/" + encodeURIComponent(b.id) + '?item=' + encodeURIComponent(it[0]) + '&nbt=' + encodeURIComponent(it[7] || '') + '">' +
        '<div class="source-top">' + (bg && bg.image ? '<img class="source-thumb" src="' + esc(bg.image) + '" alt="" loading="lazy">' : '<span class="source-thumb source-thumb-empty">' + esc(initial(b.name)) + '</span>') +
        '<div class="source-name">' + esc(b.name) + '<div class="tiny dim" style="font-weight:400;margin-top:2px">' + esc(region.name) + partLabel + "</div></div>" +
          '<div class="source-prob"><b>' + fmtPct(it[4]) + '</b><span>实际掉率</span><div class="prob-bar ' + (p >= 50 ? "high" : "") + '" style="width:64px;margin-left:auto"><i style="width:' + Math.max(3, p) + '%"></i></div></div>' +
        "</div>" +
        '<div class="source-meta">' +
          '<span class="badge">' + esc(f.name) + "</span>" +
          '<span class="badge">' + esc(c.name) + "</span>" +
          '<span class="badge">数量 ' + esc(fmtNum(it[2])) + "</span>" +
          (it[5] != null ? '<span class="badge">权重 ' + esc(fmtPct(it[5])) + "</span>" : "") +
          (it[6] != null && Number(it[6]) < 100 ? '<span class="badge">条件 ' + esc(fmtPct(it[6])) + "</span>" : "") +
          (it[7] ? '<span class="badge warm nbt-badge" title="' + esc(it[7]) + '">' + esc(nbtLabel(it[7])) + "</span>" : "") +
          (it[8] ? '<span class="badge">损坏 ' + esc(it[8]) + "</span>" : "") +
        "</div>" +
      "</button>";
    }

    q("view").innerHTML =
      '<div class="card item-hero detail-hero has-bg"' + heroStyle("buildings") + '>' + itemIcon(rec.id, rec.name, initialNbt || firstNbt(rec), 52) + '<div style="flex:1;min-width:0"><h1>' + esc(rec.name) + (initialNbtLabel ? ' <span class="item-variant-title">· ' + esc(initialNbtLabel) + '</span>' : '') + "</h1><div class=\"id mono\">" + esc(rec.id) + "</div>" +
        (rec.names.size > 1 ? '<div class="tiny dim" style="margin-top:4px">另有名称：' + esc(Array.from(rec.names).slice(1).join(" / ")) + "</div>" : "") +
      "</div></div>" +
      (rec.nbts.size ? (function () {
        const all = Array.from(rec.nbts);
        return '<div class="section variant-section"><div class="section-head"><div class="section-title">变体 / NBT</div><div class="section-note" id="variant-count">' + all.length + ' 种 · 可搜索</div></div>' +
          '<div class="variant-toolbar"><input class="variant-search" id="variant-search" placeholder="搜索后点变体查看出现位置" autocomplete="off"><button class="variant-clear" data-action="clear-variant">清除</button></div>' +
          '<div class="variant-grid">' +
          all.map(function (n) {
            const text = nbtLabel(n);
            return '<button class="variant-item" data-variant="' + esc(n) + '" data-search="' + esc(String(n).toLowerCase()) + '">' +
              '<span class="variant-ico">' + texIcon(rec.id, n, n, 'chip-ico', 22) + '</span>' +
              '<span class="variant-text">' + esc(text) + '</span>' +
              '<span class="variant-arrow">' + icon("chevron", 13) + '</span></button>';
          }).join("") + '</div></div>';
      })() : "") +
      (function () {
        const ammo = (GUIDE.ammo || []).filter(function (x) { return x.id === rec.id || x.itemId === rec.id; })[0];
        if (!ammo || !(ammo.guns || []).length) return "";
        const gm = {}; (GUIDE.guns || []).forEach(function (x) { gm[x.id] = x.name; });
        return '<div class="section"><div class="section-head"><div class="section-title">适用枪械</div><div class="section-note">' + ammo.guns.length + ' 把</div></div><div class="list">' +
          ammo.guns.map(function (id) { return '<button class="row-card" data-go="' + guideDetailHref("guns", id) + '"><div class="row-main"><div class="row-title">' + esc(gm[id] || id) + '</div><div class="row-sub mono">' + esc(id) + '</div></div><div class="row-right"><span class="badge">查看枪械</span></div></button>'; }).join("") + "</div></div>";
      })() +
      '<div class="section"><div class="section-head"><div class="section-title">最佳来源</div><div class="section-note">按实际掉率排序</div></div><div class="list">' + best.map(sourceCard).join("") + "</div></div>" +
      (sources.length > 5 ? '<div class="section"><div class="section-head"><div class="section-title">全部掉落点</div><div class="section-note">' + sources.length + " 处</div></div><div class=\"list\">" + rest.map(sourceCard).join("") + "</div>" +
        (!showAll && sources.length > 35 ? '<button class="btn ghost block" style="margin-top:10px" data-action="show-all-sources">显示全部 ' + sources.length + " 处</button>" : "") +
      "</div>" : "") +
      '<div class="section callout"><div class="callout-title">掉落数据 · 5.11.19</div>「实际掉落概率」是表内计算后的结果；「权重」与「条件」是原始生成参数。数量为单次生成的范围。多体建筑的同一座建筑不同区块，掉落可能不同。</div>';

    ui.showAllSources = false;
    if(BOOK.recipes[id])q("view").querySelector(".item-hero").insertAdjacentHTML("afterend",craftSection(id));
    if(recipeBook.has(id))q("view").querySelector(".item-hero").insertAdjacentHTML("afterend",'<button class="btn ghost block item-usage" data-go="#/me/materials/'+encodeURIComponent(id)+'">查看合成用途</button>');
    if (initialNbt) setTimeout(function () {
      const input = document.getElementById('variant-search');
      if (input) {
        input.value = nbtLabel(initialNbt);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, 80);
  }

  /* ---------------- 怪物 ---------------- */
  let lastLab="ent_zombie_extreme_zero_patient",labReturn="#/creatures/monsters";
  function labPane(key,mode){
    return '<wz-lab data-key="'+esc(key)+'" data-mode="'+mode+'"></wz-lab>';
  }
  function renderLabRoom(id){
    const sample=GUIDE.monsters.find(m=>m.id===(id||lastLab))||GUIDE.monsters[0];
    lastLab=sample.id;
    renderTopbar({back:labReturn,title:"怪物实验室",sub:"生物观察室"});
    q('view').classList.add("lab-route");
    q('view').innerHTML=labPane(sample.labKey,"room")+
      '<p class="lab-tip">右侧人形高 1.8 格。点怪物名可切换。</p>';
  }
  document.addEventListener("labopen",e=>{
    const {full,id}=e.detail;
    if(!full)labReturn=currentHash();
    go(full?"#/monster/"+encodeURIComponent(id):"#/creatures/lab/"+encodeURIComponent(id));
  });
  document.addEventListener("labchange",e=>{
    const {id,full}=e.detail,lab=e.target;
    lastLab=id;
    const next=(full?"#/creatures/lab/":"#/monster/")+encodeURIComponent(id);
    history.replaceState(history.state,"",next);activeRoute=next;
    if(!full){
      const top=lab.getBoundingClientRect().top,focused=document.activeElement,inside=lab.contains(focused);
      renderMonster(id,lab);
      if(inside)focused.focus({preventScroll:true});
      window.scrollBy({top:lab.getBoundingClientRect().top-top,behavior:"instant"});
    }
  });
  function renderMonsters() {
    labReturn="#/creatures/monsters";
    renderTopbar({
      back: "#/creatures",
      title: "怪物图鉴",
      sub: allMonsters().length + " 种 · 按威胁等级分类",
      actions: ['<button class="icon-btn accent" data-action="add-monster" aria-label="录入怪物">' + icon("plus") + "</button>"]
    });
    document.title = "怪物图鉴 · 亡者世界";
    q("view").innerHTML =
      '<div class="detail-hero' + heroClass("monsters") + '"' + heroStyle("monsters") + '><h1>怪物图鉴</h1><div class="meta"><span class="badge">整合包资料核对</span><span class="badge custom">蓝 / 紫 / 橙 / 红 / 绿</span></div>' +
        '<div class="hero-desc" style="margin-top:10px">按威胁等级浏览。基础属性优先采用 Beta 5.11.22 脚本值，每页 8 个。</div></div>' +
      '<button type="button" class="lab-entry" data-go="#/creatures/lab/'+esc(lastLab)+'">'+
        '<img src="./images/lab/lit.webp" alt=""><span><strong>进入怪物实验室</strong><small>隔离观察 · '+GUIDE.monsters.length+' 种怪物</small></span>'+icon("chevron",22)+'</button>'+
      '<div class="section"><div class="searchbar">' + icon("search") + '<input id="monster-search" type="search" placeholder="搜名称、攻击方式或特性" value="' + esc(ui.monsterQuery) + '" autocomplete="off"></div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title">威胁等级</div><div class="section-note">旧版评级与新增资料</div></div><div class="chip-row" id="monster-levels"></div></div>' +
      '<div class="section"><button class="btn ghost block monster-handbook-btn" data-go="#/creatures/monsters/stats">查看怪物数值手册 · 142 实体</button></div>' +
      '<div class="section"><div class="page-bar" id="monster-pager"></div><div class="list monster-grid" id="monster-list"></div><div class="page-bar" id="monster-pager-bottom"></div></div>' +
      '<button class="fab" data-action="add-monster" aria-label="录入怪物">' + icon("plus", 20) + "</button>";

    q("monster-search").addEventListener("input", debounce(function (e) {
      ui.monsterQuery = e.target.value;
      ui.monsterPage = 1;
      renderMonsterList();
    }, 100));
    renderMonsterLevels();
    renderMonsterList();
  }
  function renderMonsterStats() {
    const rows = (GUIDE.monsterStats || []).slice();
    const hb = GUIDE.monsterHandbook || {};
    const maxHp = rows.reduce(function (a, x) { return (x.hp || 0) > (a ? a.hp : 0) ? x : a; }, null);
    const maxArmor = rows.reduce(function (a, x) { return (x.armor || 0) > (a ? a.armor : 0) ? x : a; }, null);
    const maxAtk = rows.reduce(function (a, x) { return (x.attack || 0) > (a ? a.attack : 0) ? x : a; }, null);
    renderTopbar({ back: "#/creatures/monsters", title: "怪物数值手册", sub: (hb.entities || rows.length) + " 实体 · 5 项基础属性" });
    document.title = "怪物数值手册 · 亡者世界";
    q("view").innerHTML =
      '<div class="detail-hero' + heroClass("monsters") + '"' + heroStyle("monsters") + '><h1>怪物数值手册</h1><div class="meta"><span class="badge">' + (hb.version || GUIDE.meta.version) + '</span><span class="badge custom">attribute.js / InControl</span></div><div class="hero-desc" style="margin-top:10px">属性 → 结算 → 刷怪 → 尸潮 → 深渊/末日。基础属性和困难城区修正取自 Beta 5.11.22。</div></div>' +
      '<div class="section"><div class="stat-grid">' +
        '<div class="stat-box"><b>' + (hb.entities || rows.length) + '</b><span>实体</span></div>' +
        '<div class="stat-box"><b>' + (maxHp ? fmtNum(maxHp.hp) : "—") + '</b><span>最高生命</span></div>' +
        '<div class="stat-box"><b>' + (maxArmor ? fmtNum(maxArmor.armor) : "—") + '</b><span>最高护甲</span></div>' +
        '<div class="stat-box"><b>' + (maxAtk ? fmtNum(maxAtk.attack) : "—") + '</b><span>最高攻击</span></div>' +
      '</div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title">核心规则</div><div class="section-note">速查</div></div><div class="handbook-rules">' +
        (hb.quick || []).map(function (x) { return '<div class="handbook-rule">' + esc(x) + '</div>'; }).join("") +
      '</div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title">倍率层</div><div class="section-note">连乘，不是加算</div></div><div class="table-wrap"><table class="data-table handbook-table"><thead><tr><th>层</th><th>倍率</th><th>说明</th></tr></thead><tbody>' +
        (hb.layers || []).map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td>' + esc(x.value) + '</td><td>' + esc(x.note) + '</td></tr>'; }).join("") +
      '</tbody></table></div></div>' +
      '<div class="section"><div class="section-head"><div class="section-title">实体基础数值</div><div class="section-note">142 实体 · 140 条脚本记录，另含尸壳、溺尸旧版值</div></div>' +
        '<div class="searchbar">' + icon("search") + '<input id="stat-search" type="search" placeholder="搜实体 ID、名称或来源" autocomplete="off"></div>' +
        '<div class="chip-row"><button class="chip active" data-action="stat-filter" data-filter="全部">全部</button><button class="chip" data-action="stat-filter" data-filter="正常">正常（旧版记录）</button><button class="chip" data-action="stat-filter" data-filter="深渊尸潮">深渊尸潮</button><button class="chip" data-action="stat-filter" data-filter="待核对">待核对</button></div>' +
        '<div class="table-wrap"><table class="data-table" id="stat-table"><thead><tr><th>名称</th><th>实体 ID</th><th>生命</th><th>攻击</th><th>简单</th><th>困难</th><th>护甲</th><th>移速</th><th>跟随</th><th>刷怪</th><th>来源</th></tr></thead><tbody></tbody></table></div></div>';
    const input = q("stat-search");
    if(input){input.value=parseHash().query.get("q")||"";ui.statFilter="全部";}
    if (input) input.addEventListener("input", debounce(function () { renderStatRows(); }, 100));
    renderStatRows();
  }
  function renderStatRows() {
    const box = q("stat-table");
    const species=new Map(allMonsters().map(m=>[m.id,m]));
    function statLink(x){
      const link=species.get(x.monsterRef);
      const m=link||x;
      const attr=link?'data-go="#/monster/'+encodeURIComponent(m.id)+'"':'data-action="entity-model" data-key="'+esc(x.faunaKey)+'"';
      return '<button type="button" class="mob-cell" '+attr+'><img src="'+esc(m.thumb||m.image)+'" alt="" loading="lazy"><b>'+esc(x.name)+'</b></button>';
    }
    if (!box) return;
    const tbody = box.querySelector("tbody");
    const qq = (q("stat-search") ? q("stat-search").value : "").trim().toLowerCase();
    const f = ui.statFilter || "全部";
    const rows = (GUIDE.monsterStats || []).filter(function (x) {
      if (f !== "全部" && x.spawnStatus !== f) return false;
      if (!qq) return true;
      return [x.id, x.name, x.source].join(" ").toLowerCase().indexOf(qq) >= 0;
    });
    tbody.innerHTML = rows.map(function (x) {
      const n = function (v) { return v == null ? "—" : fmtNum(v); };
      return '<tr><td>' + statStar(x) + statLink(x) + '</td><td class="mono">' + esc(x.id) + '</td><td>' + n(x.hp) + '</td><td>' + n(x.attack) + '</td><td>' + n(x.easy) + '</td><td>' + n(x.hard) + '</td><td>' + n(x.armor) + '</td><td>' + n(x.moveSpeed) + '</td><td>' + n(x.followRange) + '</td><td>' + esc(x.spawnStatus) + '</td><td>' + esc(x.source) + '</td></tr>';
    }).join("");
  }
  function renderMonsterZones() {
    const box = q("monster-zones");
    if (!box) return;
    box.innerHTML = MONSTER_LEVELS.map(function (z) {
      return '<button class="chip ' + (ui.monsterZone === z ? "active" : "") + '" data-action="monster-zone" data-zone="' + esc(z) + '">' + esc(z) + "</button>";
    }).join("");
  }

  const MONSTER_GROUPS = ["全部", "普通感染体", "特殊感染体", "真菌感染体", "头目"];
  function monsterGroup(m) {
    if (m && m.group) return m.group;
    const cat = String(m.category || "");
    const info = monsterThreatInfo(m);
    if (cat === "Boss" || cat === "头目" || cat === "头领" || info.key === "leader" || info.key === "minor" || info.key === "calamity") return "头目";
    if (cat === "真菌" || info.key === "fungus" || info.fungus || /真菌|Spore|Fungus/i.test(String(m.source || ""))) return "真菌感染体";
    if (cat === "普通感染体" || cat === "感染动物" || info.key === "normal") return "普通感染体";
    return "特殊感染体";
  }
  const MONSTER_ZONE_ORDER = ["真菌", "郊区", "办公区", "酒店区", "住宅区", "商业区", "荒地", "其他"];
  function monsterZones(m) {
    if (!m) return ["其他"];
    if (String(m.level || "") === "真菌" || /真菌|Spore|Fungus/i.test(String(m.source || ""))) return ["真菌"];
    const txt = String(m.spawn || "") + " " + (Array.isArray(m.regions) ? m.regions.join(" ") : String(m.regions || ""));
    const set = new Set();
    if (/全区域|T1[–-]T3|T1.?T3/.test(txt)) {
      set.add("郊区"); set.add("办公区"); set.add("酒店区"); set.add("住宅区"); set.add("商业区");
    }
    if (/T1|郊区/.test(txt)) set.add("郊区");
    if (/T2.*炎热|办公/.test(txt)) set.add("办公区");
    if (/T3.*炎热|酒店/.test(txt)) set.add("酒店区");
    if (/T2.*寒冷|住宅/.test(txt)) set.add("住宅区");
    if (/T3.*寒冷|商业|零售/.test(txt)) set.add("商业区");
    if (/T4|荒地|尸潮/.test(txt)) set.add("荒地");
    return set.size ? Array.from(set) : ["其他"];
  }
  function monsterZoneCats() {
    const set = new Set();
    allMonsters().forEach(function (m) { monsterZones(m).forEach(function (z) { set.add(z); }); });
    return ["全部"].concat(MONSTER_ZONE_ORDER.filter(function (z) { return set.has(z); }));
  }
  function monsterCats() { return MONSTER_GROUPS.slice(); }
  const MONSTER_LEVEL_RANK = { "普通": 1, "特殊": 2, "真菌": 3, "头目": 4, "灾厄 I": 5, "灾厄 II": 6 };
  function monsterExactLevels() {
    const set = new Set();
    allMonsters().forEach(function (m) { if (m.level) set.add(String(m.level)); });
    return Array.from(set).sort(function (a, b) { return (MONSTER_LEVEL_RANK[a] || 99) - (MONSTER_LEVEL_RANK[b] || 99); });
  }
  function renderMonsterCategoriesExact() {
    const box = q("monster-cat-exact");
    if (!box) return;
    const cats = monsterZoneCats();
    const level = ui.monsterLevel || "全部";
    const base = allMonsters().filter(function (m) { return level === "全部" || m.level === level; });
    box.innerHTML = cats.map(function (c) {
      const n = c === "全部" ? base.length : base.filter(function (m) { return monsterZones(m).indexOf(c) >= 0; }).length;
      return '<button class="chip ' + ((ui.monsterCatExact || "全部") === c ? "active" : "") + '" data-action="monster-cat-exact" data-cat="' + esc(c) + '">' + esc(c) + ' <span class="n">' + n + "</span></button>";
    }).join("");
  }
  function monsterLevelColor(lv) {
    if (lv === "真菌") return "green";
    if (lv === "普通") return "blue";
    if (lv === "特殊") return "purple";
    if (lv === "头目") return "orange";
    if (lv === "灾厄 I" || lv === "灾厄 II" || lv === "灾厄") return "red";
    return "";
  }
  function renderMonsterLevels() {
    const box = q("monster-levels");
    if (!box) return;
    const levels = monsterExactLevels();
    const region = ui.monsterRegion || "全部";
    const base = allMonsters().filter(function (m) { return region === "全部" || monsterZones(m).indexOf(region) >= 0; });
    box.innerHTML = ["全部"].concat(levels).map(function (lv) {
      const n = lv === "全部" ? base.length : base.filter(function (m) { return m.level === lv; }).length;
      const color = monsterLevelColor(lv);
      return '<button class="chip monster-level ' + color + ' ' + ((ui.monsterLevel || "全部") === lv ? "active" : "") + '" data-action="monster-level" data-lv="' + esc(lv) + '">' + esc(lv) + ' <span class="n">' + n + "</span></button>";
    }).join("");
  }
  function renderMonsterRegions() {
    const box = q("monster-regions");
    if (!box) return;
    const set = new Set();
    allMonsters().forEach(function (m) { monsterZones(m).forEach(function (z) { set.add(z); }); });
    const zones = MONSTER_ZONE_ORDER.filter(function (z) { return set.has(z); });
    const level = ui.monsterLevel || "全部";
    const base = allMonsters().filter(function (m) { return level === "全部" || m.level === level; });
    box.innerHTML = ["全部"].concat(zones).map(function (z) {
      const n = z === "全部" ? base.length : base.filter(function (m) { return monsterZones(m).indexOf(z) >= 0; }).length;
      return '<button class="chip ' + ((ui.monsterRegion || "全部") === z ? "active" : "") + '" data-action="monster-region" data-region="' + esc(z) + '">' + esc(z) + ' <span class="n">' + n + "</span></button>";
    }).join("");
  }
  function renderMonsterCats() {
    const cats = monsterCats();
    q("monster-cats").innerHTML = cats.map(function (c) {
      const n = c === "全部" ? allMonsters().length : allMonsters().filter(function (m) { return monsterGroup(m) === c; }).length;
      return '<button class="chip ' + (ui.monsterCat === c ? "active" : "") + '" data-action="monster-cat" data-cat="' + esc(c) + '">' + esc(c) + ' <span class="n">' + n + "</span></button>";
    }).join("");
  }
  function monsterSpawnTiers(m) {
    const set = new Set();
    const sp = spawnForMonster(m);
    if (sp && sp.city) Object.keys(sp.city).forEach(function (t) { if (sp.city[t]) set.add(t); });
    if (sp && sp.anywhere) set.add("全图");
    if (sp && sp.buildings && sp.buildings.length) set.add("建筑");
    if (sp && sp.horde && ((sp.horde.hard || []).length || (sp.horde.normal || []).length)) set.add("尸潮");
    const txt = String(m.spawn || "") + " " + (Array.isArray(m.regions) ? m.regions.join(" ") : "");
    ["T1", "T2", "T3", "T4"].forEach(function (t) { if (txt.indexOf(t) >= 0) set.add(t); });
    return set;
  }
  function monsterCardStats(m) {
    const tiers = monsterSpawnTiers(m);
    const tierHTML = ["T1", "T2", "T3", "T4"].map(function (t) {
      return '<i class="tier-dot ' + (tiers.has(t) ? "on" : "") + '" data-tier="' + t + '">' + t + '</i>';
    }).join("");
    const extras = [];
    if (tiers.has("全图")) extras.push("全图");
    if (tiers.has("建筑")) extras.push("建筑");
    if (tiers.has("尸潮")) extras.push("尸潮");
    return '<div class="monster-card-stats"><span class="stat-chips">' +
      '<span class="stat-chip" title="生命"><img class="stat-ico" src="./images/ui/stat-heart-half.webp" alt="">' + esc(fmtNum(m.hp)) + '</span>' +
      '<span class="stat-chip" title="护甲"><img class="stat-ico" src="./images/ui/stat-armor-half.webp" alt="">' + esc(fmtNum(m.armor)) + '</span>' +
      '<span class="stat-chip" title="攻击"><img class="stat-ico" src="./images/ui/stat-attack.webp" alt="">' + esc(fmtNum(m.attack)) + '</span>' +
      '</span><span class="tier-dots" role="img" aria-label="刷新区域">' + tierHTML + '</span>' +
      (extras.length ? '<i class="tier-any">' + extras.join("·") + '</i>' : "") +
    '</div>';
  }

  function renderMonsterList() {
    const query = ui.monsterQuery.trim().toLowerCase();
    const all = allMonsters().filter(function (m) {
      if (ui.monsterLevel && ui.monsterLevel !== "全部" && m.level !== ui.monsterLevel) return false;

      if (!query) return true;
      return searchHit(query, [m.name, m.en, m.aka, m.category, m.attackType, m.desc, m.behavior, m.spawn, m.strategy, m.drops].join(" "));
    });
    const per = 8;
    const pages = Math.max(1, Math.ceil(all.length / per));
    let page = ui.monsterPage || 1;
    if (page > pages) page = pages;
    if (page < 1) page = 1;
    ui.monsterPage = page;
    const list = all.slice((page - 1) * per, page * per);
    q("monster-list").innerHTML = list.length ? list.map(function (m) {
      return '<button class="row-card monster-row" data-go="#/monster/' + encodeURIComponent(m.id) + '">' +
        monsterAvatar(m, 64) +
        '<div class="row-main"><div class="row-title">' + esc(m.name) + (m._custom ? ' <span class="badge custom">自制</span>' : m._override ? ' <span class="badge override">已补充</span>' : "") + "</div>" +
          '<div class="row-sub">' + esc(m.en || "") + (m.rating ? " · " + esc(m.rating) : "") + " · " + esc(m.category || "") + "</div>" + monsterCardStats(m) + "</div>" +
        '<div class="row-right">' + monsterThreatBadge(m) + "</div>" +
        "</button>";
    }).join("") : '<div class="empty">' + icon("search", 28) + '<div class="em-title">没有匹配的怪物</div><div class="em-sub">换个关键词或等级</div></div>';
    const pagerHTML = '<button class="page-btn" data-action="monster-page" data-delta="-1"' + (page <= 1 ? " disabled" : "") + '>上一页</button><span>' + page + " / " + pages + " · 共 " + all.length + ' 个</span><button class="page-btn" data-action="monster-page" data-delta="1"' + (page >= pages ? " disabled" : "") + '>下一页</button>';
    const pager = q("monster-pager");
    if (pager) pager.innerHTML = pagerHTML;
    const pagerBottom = q("monster-pager-bottom");
    if (pagerBottom) pagerBottom.innerHTML = pagerHTML;
  }

  function sceneTable(de) {
    if (!de) return "";
    const rows = [];
    function add(label, x) {
      if (!x) return;
      rows.push('<tr><td>' + esc(label) + '</td><td>' + fmtNum(x.hp) + '</td><td>' + fmtNum(x.dmg) + '</td><td>' + fmtNum(x.armor) + '</td><td>' + fmtNum(x.toPlayer) + '</td></tr>');
    }
    add("基础 / 野外普通", de.base ? { hp: de.base.hp, dmg: de.base.dmg, armor: de.base.armor, toPlayer: de.base.dmg } : null);
    ["easy", "normal", "hard"].forEach(function (d) { add("野外 · " + ({ easy: "简单", normal: "普通", hard: "困难" }[d]), de.wild && de.wild[d]); });
    ["T1", "T2", "T3", "T4"].forEach(function (t) {
      ["normal", "hard"].forEach(function (d) {
        add("城区 " + t + " · " + (d === "normal" ? "普通" : "困难"), de.city && de.city[t] && de.city[t][d]);
      });
    });
    if (de.horde) {
      add("尸潮 · 普通", de.horde.normal);
      add("尸潮 · 困难", de.horde.hard);
    }
    return '<div class="section"><div class="section-head"><div class="section-title">场景数值</div><div class="section-note">基础 × 倍率</div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>场景</th><th>生命</th><th>攻击</th><th>护甲</th><th>打向玩家</th></tr></thead><tbody>' + rows.join("") + '</tbody></table></div></div>';
  }
  function spawnNotes(m, sp) {
    if (!sp) return "";
    let h = '<div class="section"><div class="section-head"><div class="section-title">刷怪与尸潮</div><div class="section-note">' + (sp.abyssHorde ? "深渊尸潮" : sp.status === "unimplemented" ? "待核对" : "旧版刷新记录") + '</div></div><div class="guide-note">' + icon("info", 18) + "<div>";
    if (sp.abyssHorde) {
      ["normal","hard"].forEach(function(key){
        const tiers = sp.abyssHorde[key];
        if (tiers && tiers.length) h += "深渊尸潮 · " + (key==="hard" ? "困难" : "普通") + "表档位 " + tiers.join("、") + "<br>";
      });
      h += "档位来自整合包表名，具体触发条件以游戏为准。<br>";
    }
    if (sp.natural != null) h += sp.natural ? "旧版资料记录了自然刷新。<br>" : "旧版资料未记录自然刷新。<br>";
    if (sp.anywhere) h += "任意群系刷新：概率 " + sp.anywhere.rate + "；" + (sp.anywhere.conditions || []).join("、") + "<br>";
    const city = sp.city || {};
    Object.keys(city).forEach(function (t) {
      const x = city[t];
      if (!x) return;
      h += t + " 城区 · 每秒参数  " + x.rate + (x.districts && x.districts.length ? "；" + x.districts.join("/") : "") + (x.conditions && x.conditions.length ? "；" + x.conditions.join("、") : "") + "<br>";
    });
    const hordeDays = (sp.horde && (sp.horde.hard || [])) || [];
    if (hordeDays.length) h += "困难尸潮表档位：" + hordeDays.slice(0, 12).join("、") + (hordeDays.length > 12 ? "…" : "") + "<br>";
    if (sp.buildings && sp.buildings.length) h += "关联建筑：" + sp.buildings.map(function (b) { return b.name; }).join("、") + "<br>";
    h += "</div></div></div>";
    return h;
  }
  function monsterSceneSection(m) {
    const de = diffForMonster(m);
    const sp = spawnForMonster(m);
    if (!de && !sp) return "";
    return (m.labKey?"":sceneTable(de)) + spawnNotes(m, sp);
  }
  function buildingHordeSection(building) {
    const hb = hordeForBuilding(building.template||building.id);
    if (!hb) return "";
    const mobs = (hb.mobs || []).map(function (x) {
      return '<tr><td>' + esc(x.name || x.id) + '</td><td>' + fmtNum(x.share) + '%</td><td>' + fmtNum(x.expect) + '</td><td>' + fmtNum(x.hpNormal) + ' / ' + fmtNum(x.hpHard) + '</td><td>' + fmtNum(x.armorNormal) + ' / ' + fmtNum(x.armorHard) + '</td><td>' + fmtNum(x.toPlayerNormal) + ' / ' + fmtNum(x.toPlayerHard) + '</td></tr>';
    }).join("");
    return '<div class="section"><div class="section-head"><div class="section-title">尸潮生成 · 5.11.19 名单</div><div class="section-note">' + esc(hb.tier || "") + ' · 期望 ' + fmtNum(hb.amount && hb.amount.avg) + ' 只</div></div>' +
      '<div class="guide-note">' + icon("info", 18) + '<div>数量 ' + fmtNum(hb.amount && hb.amount.min) + '–' + fmtNum(hb.amount && hb.amount.max) + ' 只；生命加成 ×' + fmtNum(hb.healthBonus && hb.healthBonus.min) + (hb.healthBonus && hb.healthBonus.max !== hb.healthBonus.min ? '–' + fmtNum(hb.healthBonus.max) : '') + '；攻击随机 ×0.5–1.0。</div></div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>怪物</th><th>占比</th><th>期望只数</th><th>生命 普通/困难</th><th>护甲 普通/困难</th><th>打向玩家 普通/困难</th></tr></thead><tbody>' + mobs + '</tbody></table></div></div>';
  }
  function renderMonster(id,retainedLab) {
    const m = findMonster(id);
    if (!m) { go("#/creatures/monsters"); return; }
    renderTopbar({
      back: "#/creatures/monsters",
      title: m.name,
      sub: m.en || m.category || "",
      actions: [
        favStar("monsters",m.id,m.name),
        '<button class="icon-btn" data-action="edit-monster" data-id="' + esc(m.id) + '" aria-label="编辑">' + icon("edit") + "</button>"
      ]
    });
    document.title = m.name + " · 怪物图鉴";
    const incomplete = ["hp", "attack", "armor", "attackType", "spawn", "behavior", "strategy", "drops"].some(function (k) {
      return !m[k] || m[k] === "待补充";
    });
    const ti = monsterThreatInfo(m);
    const descParts = [];
    if (m.desc) descParts.push(String(m.desc).trim());
    if (m.behavior && String(m.behavior).trim() !== String(m.desc || "").trim()) descParts.push(String(m.behavior).trim());
    const monsterDesc = descParts.filter(Boolean).join("\n\n") || "待补充";
    q("view").innerHTML =
      '<div class="detail-hero has-bg"' + heroStyle("monsters") + '><div style="display:flex;align-items:center;gap:12px">' + monsterAvatar(m, 54) + '<div style="flex:1;min-width:0"><h1>' + esc(m.name) + "</h1><div class=\"meta\">" + (m.en ? '<span class="badge">' + esc(m.en) + "</span>" : "") + '<span class="badge">' + esc(m.category || "未分类") + '</span>' + (m.category===ti.label?'':'<span class="badge threat-meta ' + ti.key + '">' + esc(ti.label) + '</span>') + '<span class="badge custom">等级 · ' + esc(monsterZoneLabel(m)) + "</span>" + (m.variants > 1 ? '<span class="badge">' + m.variants + " 个变体</span>" : "") + (m.version ? '<span class="badge override">' + esc(m.version) + "</span>" : "") + (m._custom ? '<span class="badge custom">自制</span>' : m._override ? '<span class="badge override">已补充</span>' : "") + "</div></div></div>" +
        (m.labKey?"":monsterVitalsHTML(m)) +
      "</div>" +
      (m.labKey?(retainedLab?'<div id="keep-lab"></div>':labPane(m.labKey,"inline")):"") +
      (m.faunaKey&&m.labKey?"":monsterHeroHTML(m)) +
      '<div class="section threat-section ' + ti.key + '"><div class="section-head"><div class="section-title">威胁评级</div><div class="section-note">原表记录</div></div>' +
        '<div class="threat-block">' + monsterThreatBadge(m) + '<div class="threat-desc">' + (m.rating ? "" + esc(m.rating) : "暂无评级") + "</div></div></div>" +
      '<div class="section"><div class="section-head"><div class="section-title">出没与攻击</div></div><dl class="kv">' +
        '<dt>攻击方式</dt><dd>' + esc(m.attackType || window.WZ_STRIKES[m.labKey]?.label || "—") + "</dd>" +
        '<dt>刷新方式</dt><dd>' + esc((m.spawnTypes || []).join("、") || "待补充") + "</dd>" +
        '<dt>刷新说明</dt><dd>' + esc(m.spawn || "待补充") + "</dd>" +
      "</dl></div>" + monsterSceneSection(m) +
      '<div class="section"><div class="section-head"><div class="section-title">资料描述</div></div><div class="text-block">' + esc(monsterDesc) + "</div></div>" +
      '<div class="section"><div class="section-head"><div class="section-title">打法建议</div></div><div class="callout red"><div class="callout-title">生存提示</div><div class="text-block">' + esc(m.strategy || "待补充") + "</div></div></div>" +
      '<div class="section"><div class="section-head"><div class="section-title">掉落</div></div><div class="text-block">' + esc(m.drops || "暂无记录") + "</div></div>" +
      (incomplete ? '<div class="section callout"><div class="callout-title">资料待补充</div>可在本机补录缺失资料。</div>' : "") +
      '<div class="section"><div class="section-head"><div class="section-title">资料来源</div></div><div class="tiny dim">' + esc([m.source||"自行录入",m.statsSource].filter(Boolean).join(" · ")) + "</div></div>" +
      '<div class="section" style="display:flex;gap:8px"><button class="btn" style="flex:1" data-action="edit-monster" data-id="' + esc(m.id) + '">' + icon("edit", 17) + "编辑/补充</button>" +
        (m._custom ? '<button class="btn danger" data-action="delete-monster" data-id="' + esc(m.id) + '">' + icon("trash", 17) + "删除</button>" : (m._override ? '<button class="btn ghost" data-action="reset-monster" data-id="' + esc(m.id) + '">恢复初始</button>' : "")) +
      "</div>";
    if(retainedLab)q("keep-lab").replaceWith(retainedLab);
    q("view").insertAdjacentHTML("beforeend", commentsHTML("monster", m.id)); mountPageComments("monster", m.id);
  }

  /* ---------------- 机器 ---------------- */
  const lessons={
    mc_thermoelectric:{
      slug:"thermo",mod:"沉浸工程",name:"热传导发电机",alias:"温差发电机",part:"immersiveengineering:thermoelectric_generator",
      topic:"利用冷热两侧给蓄电池充电",caption:"侧视图 · 蓝冰和熔岩紧贴机身的相对两面",example:"immersiveengineering:capacitor_lv",exampleName:"低压蓄电池的配方",
      summary:"用蓝冰与熔岩建立温差，从顶部接出第一条低压线路。",
      steps:[
        ["留出冷热两格","在不易燃的地面上放发电机。左右两格预留给冷源和热源，先把熔岩一侧围好，顶部留给接线器。"],
        ["成对摆放温源","一侧紧贴蓝冰，正对的另一侧放熔岩源。两个温源与机器同高，中间不要隔墙。也可用浮冰替代蓝冰。"],
        ["把电送进蓄电池","在机顶放低压接线器。用工程师锤把低压蓄电池的一面设为输入，在该面放另一个低压接线器。手持低压线圈依次右击两端。"]
      ],check:"先用工程师电表看电池储量是否增加。没有读数时检查输入面、两端接线器和温源方位。中继器不能替代贴在机器上的接线器。"
    }
  };
  const machineItems={};
  function workshopTile(path,fallback){
    const slug={'':'ie_workbench','/rs':'mc_refined_storage','/security':'tech_radar','/ie':'mc_thermoelectric'}[path];
    const pic=handbook?.thumb(slug);
    return pic?'<img class="guide-game-icon" width="35" height="35" alt="" decoding="async" src="'+pic+'">':icon(fallback,27);
  }
  function machineLessons(){
    if(!handbook)return "";
    const launch=(path,cls,iconName,title,note)=>'<button class="workshop-launch '+cls+'" data-go="#/world/build'+path+'"><span class="workshop-logo">'+workshopTile(path,iconName)+'</span><span><b>'+title+'</b><small>'+note+'</small></span>'+icon("chevron",19)+'</button>';
    return launch('','','box','机器搭建手册','60 篇教程 · 20 台多方块逐层看')+
      launch('/rs','factory-link','gear','RS 存储与科技','15 条演示 · 库存、流体与自动入库')+
      launch('/security','guard-link','shield','安防与防御工事','营地布防 · 尸潮联防、炮塔与门禁')+
      launch('/ie','ie-link','bolt','沉浸工程产线','9 条三维演示 · 炼钢、发电与生物柴油');
  }
  function machineIntro(m){
    if(handbook?.has(m.id)&&!lessons[m.id])return '<div id="machine-reader"></div>';
    const l=lessons[m.id],part=l?.part||machineItems[m.id]||m.blockIds?.[0];
    const h='<div class="work-hero '+(l?l.slug+'-scene':'')+'"><div>'+fieldLabel(l?l.mod:m.mod||"WORKSHOP")+
      '<h1>'+esc(m.name)+'</h1><p>'+esc(l?l.summary:(m.purpose||""))+'</p></div></div>';
    const craft=part?craftSection(part,"制作配方",true):"";
    if(!l)return h+craft;
    return h+'<div id="machine-single"></div><section class="section"><div class="section-head"><div class="section-title">'+l.topic+'</div><span class="section-note">'+l.alias+'</span></div>'+
      '<div class="work-detail"><figure><img src="./images/workshop/'+l.slug+'.svg" alt="'+l.caption+'"><figcaption>'+l.caption+'</figcaption></figure><ol>'+
      l.steps.map(([title,desc],i)=>'<li><span>0'+(i+1)+'</span><div><b>'+title+'</b><p>'+desc+'</p></div></li>').join('')+'</ol></div>'+
      '<div class="guide-note work-tip">'+icon("info",18)+'<div>'+l.check+'</div></div>'+
      '<div class="craft-tabs"><button data-go="'+craftHref(l.example)+'">'+l.exampleName+icon("chevron",15)+'</button><button data-go="#/world/machines">全部机器</button></div></section>'+craft;
  }


  function renderTechPage(){
    renderTopbar({back:"#/world",title:"科技板块",sub:"RS 存储 · 抽屉 · 管道 · 发电"});
    document.title="科技板块 · 亡者世界";
    q("view").innerHTML='<div id="machine-book"></div>';
    handbook.mount(q("machine-book"),null,{...workshopOpts,view:"routes"});
  }
  function renderMachines() {
    renderTopbar({
      back: "#/world",
      title: "实用机器",
      sub: allMachines().length + " 条 · RS 与科技 / 沉浸工程",
      actions: ['<button class="icon-btn accent" data-action="add-machine" aria-label="录入机器">' + icon("plus") + "</button>"]
    });
    document.title = "实用机器 · 亡者世界";
    q("view").innerHTML =
      '<div class="work-hero factory-hero"><div>'+fieldLabel("WORKSHOP")+'<h1>实用机器</h1><p>搭好仓库，接通管道，再把电送到机器。</p></div></div>'+machineLessons()+
      '<div class="section"><div class="searchbar">' + icon("search") + '<input id="machine-search" type="search" placeholder="搜机器名称、模组或用途" value="' + esc(ui.machineQuery) + '" autocomplete="off"></div></div>' +
      '<div class="section"><div class="chip-row" id="machine-cats"></div></div>' +
      '<div class="section"><div class="list" id="machine-list"></div></div>' +
      '<button class="fab" data-action="add-machine">' + icon("plus", 18) + "录入机器</button>";

    q("machine-search").addEventListener("input", debounce(function (e) {
      ui.machineQuery = e.target.value;
      renderMachineList();
    }, 100));
    renderMachineCats();
    renderMachineList();
  }
  function machineCats() {
    const set = new Set(["全部"]);
    allMachines().forEach(function (m) { if (m.category) set.add(m.category); });
    return Array.from(set);
  }
  function renderMachineCats() {
    const cats = machineCats();
    q("machine-cats").innerHTML = cats.map(function (c) {
      const n = c === "全部" ? allMachines().length : allMachines().filter(function (m) { return m.category === c; }).length;
      return '<button class="chip ' + (ui.machineCat === c ? "active" : "") + '" data-action="machine-cat" data-cat="' + esc(c) + '">' + esc(c) + ' <span class="n">' + n + "</span></button>";
    }).join("");
  }
  function renderMachineList() {
    const query = ui.machineQuery.trim().toLowerCase();
    const list = allMachines().filter(function (m) {
      if (ui.machineCat !== "全部" && m.category !== ui.machineCat) return false;
      if (!query) return true;
      return searchHit(query, [m.name, m.id, m.mod, m.category, m.stage, m.purpose, m.howToGet, m.tips, m.id.startsWith('ie_')?'Immersive Engineering 沉浸工艺':'', lessons[m.id]?.alias, lessons[m.id]?.mod].join(" "));
    });
    q("machine-list").innerHTML = list.length ? list.map(function (m) {
      return '<button class="row-card" data-go="#/machine/' + encodeURIComponent(m.id) + '">' +
        machineIcon(m, 42) +
        '<div class="row-main"><div class="row-title">' + esc(m.name) + (m._custom ? ' <span class="badge custom">自制</span>' : m._override ? ' <span class="badge override">已补充</span>' : "") + "</div>" +
          '<div class="row-sub">' + esc([m.mod, m.stage].filter(Boolean).join(" · ")) + " · " + esc((m.purpose || "").slice(0, 34)) + "</div></div>" +
        '<div class="row-right"><span class="badge">' + esc(m.category || "未分类") + "</span></div>" +
        "</button>";
    }).join("") : '<div class="empty">' + icon("search", 28) + '<div class="em-title">没有匹配的机器</div><div class="em-sub">换个关键词，或点右下角录入新条目</div></div>';
  }

  function machineSourceList(machine) {
    const map = new Map();
    (machine.blockIds || []).forEach(function (bid) {
      (blockMap.get(bid) || []).forEach(function (b) {
        b.sources.forEach(function (s) {
          const k = s.building + "|" + s.floor;
          if (map.has(k)) { map.get(k).count++; return; }
          map.set(k, { block: b, source: s, count: 1 });
        });
      });
    });
    return Array.from(map.values());
  }

  function renderMachine(id) {
    const m = findMachine(id);
    if (!m) { go("#/world/machines"); return; }
    renderTopbar({
      back: "#/world/machines",
      title: m.name,
      sub: [m.mod, m.stage].filter(Boolean).join(" · "),
      actions: [
        favStar("machines",m.id,m.name),
        '<button class="icon-btn" data-action="edit-machine" data-id="' + esc(m.id) + '" aria-label="编辑">' + icon("edit") + "</button>"
      ]
    });
    document.title = m.name + " · 实用机器";
    const allSrcs = machineSourceList(m);
    const srcs = allSrcs.slice(0, 16);
    const sourcesHTML = srcs.length ? '<div class="list">' + srcs.map(function (x) {
      const target = (/校车/.test([x.source.building,x.source.floor].join(" ")) && partMap.get(x.source.buildingId+"~bus")) || partMap.get(x.source.buildingId);
      const link = target ? "#/loot/building/" + encodeURIComponent(target.region.id) + "/" + encodeURIComponent(target.building.id) : "#/loot";
      return '<button class="row-card" data-go="' + link + '">' +
        '<div class="avatar" style="color:var(--green)">' + icon("box", 18) + "</div>" +
        '<div class="row-main"><div class="row-title">' + esc(x.source.building) + (x.count > 1 ? ' <span class="badge">×' + x.count + " 个区块</span>" : "") + '</div><div class="row-sub">' + esc(x.source.floor) + " · " + esc(x.block.name) + (x.block.note ? " → " + esc(x.block.note) : "") + "</div></div>" +
        (x.source.chance != null ? '<div class="row-right"><div class="big">' + fmtPct(x.source.chance) + '</div><div class="cap">生成概率</div></div>' : "") +
        "</button>";
    }).join("") + "</div>" : '<div class="tiny dim">暂无建筑生成点记录。可在编辑里填写方块 ID（例如 refinedstorage:controller）来自动关联。</div>';

    q("view").classList.add("record","machine-guide");
    q("view").innerHTML = machineIntro(m) +
      ((lessons[m.id]||handbook?.has(m.id))&&!m._override ? "" :
      '<div class="section"><div class="section-head"><div class="section-title">用途</div></div><div class="text-block">' + esc(m.purpose || "待补充") + "</div></div>" +
      '<div class="section"><div class="section-head"><div class="section-title">获取方式</div></div><div class="callout green"><div class="callout-title">去哪找 / 怎么做</div><div class="text-block">' + esc(m.howToGet || "待补充") + "</div></div></div>" +
      (m.materials ? '<div class="section"><div class="section-head"><div class="section-title">主要材料</div></div><div class="text-block">' + esc(m.materials) + "</div></div>" : "") +
      '<div class="section"><div class="section-head"><div class="section-title">使用要点</div></div><div class="text-block">' + esc(m.tips || "待补充") + "</div></div>" ) +
      '<div class="section"><div class="section-head"><div class="section-title">建筑生成点</div><div class="section-note">' + (allSrcs.length ? allSrcs.length + " 处" : "来自建筑方块表") + "</div></div>" + sourcesHTML +
        (allSrcs.length > 16 ? '<div class="tiny dim" style="margin-top:8px">仅显示前 16 处，其余 ' + (allSrcs.length - 16) + " 处可在对应建筑中查看。</div>" : "") + "</div>" +
      (m.source ? '<div class="section"><div class="section-head"><div class="section-title">资料来源</div></div><div class="tiny dim">' + esc(m.source) + "</div></div>" : "") +
      '<div class="section" style="display:flex;gap:8px"><button class="btn" style="flex:1" data-action="edit-machine" data-id="' + esc(m.id) + '">' + icon("edit", 17) + "编辑/补充</button>" +
        (m._custom ? '<button class="btn danger" data-action="delete-machine" data-id="' + esc(m.id) + '">' + icon("trash", 17) + "删除</button>" : (m._override ? '<button class="btn ghost" data-action="reset-machine" data-id="' + esc(m.id) + '">恢复初始</button>' : "")) +
      "</div>";
    if(q("machine-reader"))handbook.mount(q("machine-reader"),m.id,workshopOpts);
    if(q("machine-single"))handbook?.device(q("machine-single"),m.id);
  }

  function savedEntries(){
    const entries=[];
    favKeys.forEach(type=>state.favorites[type].forEach(id=>{
      let item,href,sub="",pic="",shelf=shelfOf(type);
      if(type==="regions"||type==="buildings"){
        const [rid,bid]=id.split("/");
        const r=lootRegionById(rid);
        if(r){
          if(bid){
            item=r.buildings.find(b=>b.id===bid);sub=r.name;
            href="#/loot/building/"+encodeURIComponent(rid)+"/"+encodeURIComponent(bid);
            if(item)pic=buildingThumb(item,46);
          }else{
            item=r;sub=r.tier+" · "+r.buildings.length+" 座建筑";href="#/loot/region/"+encodeURIComponent(rid);
            const src=lootRegionImage(r);if(src)pic='<img src="'+esc(src)+'" alt="">';
          }
        }
      }else if(type==="items"||type==="materials"){
        item=itemIndex.get(id)||recipeBook.get(id);
        href=(itemIndex.has(id)?"#/item/":"#/me/materials/")+encodeURIComponent(id);sub=id;
        if(item)pic=itemIndex.has(id)?itemIcon(id,item.name,firstNbt(item),36):guideThumb(item,36,"materials");
      }else if(type==="monsters"){
        item=findMonster(id);href="#/monster/"+encodeURIComponent(id);
        if(item){pic=monsterAvatar(item,40);sub=item.category}
      }else if(type==="variants"){
        const split=id.indexOf("|"),key=id.slice(0,split),nbt=id.slice(split+1),rec=itemIndex.get(key);
        if(rec&&rec.nbts.has(nbt)){
          item={name:nbtLabel(nbt)};sub=rec.name;
          href="#/item/"+encodeURIComponent(key)+"?nbt="+encodeURIComponent(nbt);
          pic=itemIcon(key,rec.name,nbt,38);
          if(key==="tacz:modern_kinetic_gun")shelf="guns";
          if(key==="tacz:attachment")shelf="equipment";
          if(key==="tacz:ammo")shelf="ammo";
        }
      }else if(type==="trades"){
        const owner=GUIDE.npcs.find(n=>n.id===id.split("/")[0]);
        item=owner?.trade?.items?.find(x=>x.tradeKey===id);
        if(item){
          href=guideDetailHref("npcs",owner.id)+"?trade="+encodeURIComponent(id);
          sub=owner.name+" · "+item.price+" "+item.currencyName+" 换 "+item.count+" 件";
          pic=tradeIconHTML(item,36);
        }
      }else if(type==="stats"){
        item=GUIDE.monsterStats.find(x=>x.id===id);sub=id;href="#/creatures/monsters/stats?q="+encodeURIComponent(id);
      }else if(type==="machines"){
        item=findMachine(id);href="#/machine/"+encodeURIComponent(id);
        if(item)pic=machineIcon(item,36);
      }else if(type==="pieces"){
        const rec=armorParts.get(id);
        if(rec){item=rec.p;sub=rec.item.name;pic=itemIcon(id,item.name,null,38);href=guideDetailHref("armor",rec.item.id)}
      }else if(type==="attachments"){
        item=window.WZ_GUNSMITH.attachments[id];
        if(item){sub=item.typeLabel;pic=guideThumb(item,40,type);href="#/me/attachment/"+encodeURIComponent(id)}
      }else if(GUIDE_TYPES[type]){
        item=GUIDE_TYPES[type].data.find(x=>x.id===id);
        if(item){pic=guideThumb(item,42,type);sub=guideRowTag(type,item);href=guideDetailHref(type,id)}
      }
      const group=shelves.find(x=>x[0]===shelf);
      entries.push({type,id,shelf,name:item && item.name||id,href:item&&href,sub:item?(sub||group[1]):"当前版本未收录，可取消收藏",pic:pic||icon(group[2],22)});
    }));
    const order=Array.isArray(state.settings.starOrder)?state.settings.starOrder:[];
    const rank=new Map(order.map((k,i)=>[k,i]));
    return entries.sort((a,b)=>(rank.get(b.type+"|"+b.id)??-1)-(rank.get(a.type+"|"+a.id)??-1));
  }
  function savedCard(r){
    return '<article class="saved-card"><button class="saved-open" '+(r.href?'data-go="'+esc(r.href)+'"':'disabled')+'><span class="saved-pic">'+r.pic+'</span><span><b>'+esc(r.name)+'</b><small>'+esc(r.sub)+'</small></span></button>'+favStar(r.type,r.id,r.name)+'</article>';
  }
  function baseLink(href,symbol,label,sub){
    return '<button class="base-link" data-go="'+href+'"><span>'+icon(symbol,21)+'</span><span><b>'+label+'</b><small>'+esc(sub)+'</small></span>'+icon("chevron",17)+'</button>';
  }
  function renderArt(){
    renderTopbar({back:"#/me",title:"新版贴图"});
    document.title="新版贴图 · 亡者世界图鉴";
    q("view").innerHTML='<div id="art-host"></div>';
    window.openTextureLibrary(q("art-host"),true);
  }
  function renderMe(){
    renderTopbar({});
    document.title="基地 · 亡者世界图鉴";
    const all=savedEntries(),groups=new Set(all.map(x=>x.shelf));
    q("view").innerHTML='<div class="outpost">'+
      '<section class="base-hero"><div class="base-eyebrow"><i></i> DECEASEDCRAFT &nbsp; / &nbsp; 5.11.22</div><h1>生存基地</h1><p>已收藏 <strong>'+all.length+'</strong> 条资料，覆盖 '+groups.size+' 个分类</p>'+
      '<div class="base-hero-actions"><button data-go="#/me/favorites">'+icon("star",18)+'基地收藏 '+icon("chevron",16)+'</button><button data-go="#/me/faq">'+icon("help",18)+'整合包常见问题</button><button class="radio-link" data-go="#/me/radio" aria-label="无线电 · 社区">'+icon("radio",18)+'无线电<small>社区</small></button></div></section>'+
      '<section class="base-block"><div class="base-heading"><h2>分类收藏</h2><button data-go="#/me/favorites">查看全部 '+icon("chevron",15)+'</button></div>'+
      '<div class="base-grid">'+shelves.map(([key,title,sym])=>'<button data-go="#/me/favorites/'+key+'">'+icon(sym,19)+'<b>'+title+'</b><span>'+all.filter(x=>x.shelf===key).length+'</span></button>').join("")+'</div></section>'+
      (all.length?'<section class="base-block"><div class="base-heading"><h2>最近收藏</h2></div><div class="saved-grid">'+all.slice(0,6).map(savedCard).join("")+'</div></section>':'<div class="base-tip">'+icon("star",17)+'浏览区域、装备或材料时，点空心星标即可收藏。收藏保存在当前浏览器。</div>')+
      '<section class="base-block"><div class="base-heading"><h2>常用工具</h2></div><div class="base-tools">'+
      baseLink("#/me/recipes","book","合成配方库","查成品、摆法和机器加工顺序")+
      baseLink("#/world/machines","gear","实用机器","RS 存储与沉浸工程教程")+
      baseLink("#/me/materials","recipe","合成材料","按材料查看用途和掉落来源")+
      baseLink("#/world/changelog","book","整合包更新","查看 Beta 5.11.22 文件差异")+
      baseLink("#/me/textures","box","新版贴图","184 张新增 · 95 张更新，可对照原图")+
      baseLink("#/settings","settings","图鉴设置","外观、安装与本机数据")+
      '</div></section><details class="base-block base-backup" open><summary>本机档案与备份</summary><p>收藏、自制条目和资料补充保存在当前浏览器。更换设备、站点地址或清理浏览器数据前，请先导出备份。</p>'+
      '<div class="base-backup-actions"><button data-action="export">'+icon("download",17)+'导出备份</button><button data-action="import">'+icon("upload",17)+'导入备份</button><button data-action="about">'+icon("info",17)+'资料来源</button><button data-action="install">'+icon("install",17)+'安装图鉴</button></div></details></div>';
  }
  function renderFavorites(){
    renderTopbar({back:"#/me",title:"基地收藏"});
    document.title="基地收藏 · 亡者世界图鉴";
    const all=savedEntries(),key=parseHash().parts[2]||"all",group=shelves.find(x=>x[0]===key);
    const list=group?all.filter(x=>x.shelf===key):all;
    const tabs=[["all","全部"],...shelves];
    q("view").innerHTML='<div class="outpost"><div class="base-heading"><h1>基地收藏</h1><span>共 '+all.length+' 条</span></div>'+
      '<div class="base-search">'+icon("search",19)+'<input id="saved-query" type="search" placeholder="按名称或 ID 搜索收藏" aria-label="搜索收藏"></div>'+
      '<div class="base-tabs">'+tabs.map(([k,label])=>'<button data-go="#/me/favorites'+(k==="all"?"":"/"+k)+'" aria-pressed="'+(k===key)+'">'+label+' <span>'+(k==="all"?all.length:all.filter(x=>x.shelf===k).length)+'</span></button>').join("")+'</div>'+
      '<div id="saved-results"></div></div>';
    const input=q("saved-query");
    input.value=ui.savedQuery||"";
    function paint(){
      ui.savedQuery=input.value;
      const term=input.value.trim().toLowerCase(),hits=list.filter(r=>!term||[r.name,r.id,r.sub].join(" ").toLowerCase().includes(term));
      q("saved-results").innerHTML=hits.length?'<div class="saved-grid">'+hits.map(savedCard).join("")+'</div>':
        '<div class="base-empty">'+icon(term?"search":"star",32)+'<h2>'+(term?'没有匹配的收藏':'还没有收藏'+(group?group[1]:'资料'))+'</h2><p>'+(term?'试试其他名称或 ID。':'点列表或详情页的星标，随时回到这里查看。')+'</p>'+(term?'<button id="saved-clear">清空搜索</button>':'<button data-go="'+(group?group[3]:"#/loot")+'">去浏览'+(group?group[1]:'图鉴')+'</button>')+'</div>';
      if(q("saved-clear"))q("saved-clear").onclick=()=>{input.value="";paint();input.focus()};
    }
    input.oninput=paint;paint();
  }
  function renderMaterials(id){
    const m=recipeBook.get(id), title=m?m.name:"合成材料";
    renderTopbar({back:m?(ui.craftParents?.[currentHash()]||"#/me/materials"):"#/me",title,actions:m?[matStar(m)]:[]});
    document.title=title+" · 亡者世界图鉴";
    if(m){
      q("view").innerHTML='<div class="outpost"><div class="base-heading"><h1>'+esc(title)+'</h1></div><p class="base-tip">'+esc(id)+'</p>'+craftSection(id,'制作配方',true)+'<h2>用于制作</h2><div class="saved-grid">'+m.uses.map(({type,item,href,sub})=>baseLink(href||guideDetailHref(type,item.id),GUIDE_TYPES[type]?.icon||"recipe",esc(item.name)+(type==="armor"&&sub?" · "+esc(sub):""),GUIDE_TYPES[type]?.title||sub)).join("")+'</div>'+lootSourcesSection([id],12)+'</div>';
      return;
    }
    q("view").innerHTML='<div class="outpost"><div class="base-heading"><h1>合成材料</h1><span>'+recipeBook.size+' 种</span></div><div class="base-search">'+icon("search",18)+'<input id="mat-query" type="search" placeholder="查找材料名称、物品 ID 或标签" aria-label="搜索材料"></div><section id="mat-results" class="saved-grid"></section></div>';
    let limit=60;
    q("mat-query").value=ui.materialQuery||"";
    function paint(){
      const term=q("mat-query").value.toLowerCase().trim();
      const hits=Array.from(recipeBook.values()).filter(m=>(m.name+" "+m.id).toLowerCase().includes(term));
      q("mat-results").innerHTML=hits.slice(0,limit).map(m=>savedCard({type:itemIndex.has(m.id)?"items":"materials",id:m.id,name:m.name,sub:m.uses.length+" 种用途 · "+m.id,pic:guideThumb(m,38,"materials"),href:"#/me/materials/"+encodeURIComponent(m.id)})).join("")||emptyHTML("没有匹配的材料","请换个关键词");
      if(hits.length>limit){
        q("mat-results").insertAdjacentHTML("beforeend",'<button class="show-craft" id="mat-more">查看更多 · '+limit+' / '+hits.length+'</button>');
        q("mat-more").onclick=()=>{limit+=60;paint()};
      }
    }
    q("mat-query").oninput=()=>{ui.materialQuery=q("mat-query").value;limit=60;paint()};paint();
  }
  function renderAttachment(id){
    const x=window.WZ_GUNSMITH.attachments[id];
    if(!x){go("#/me/favorites/equipment");return}
    renderTopbar({back:"#/me/favorites/equipment",title:x.name,actions:[favStar("attachments",id,x.name)]});
    document.title=x.name+" · 亡者世界图鉴";
    const fits=Object.values(window.WZ_GUNSMITH.guns).filter(g=>(g.fits||[]).includes(id)&&g.allow.includes(x.type));
    q("view").innerHTML='<div class="outpost"><div class="base-heading"><h1>'+esc(x.name)+'</h1>'+guideThumb(x,64,"attachments")+'</div><p class="base-tip">'+esc(x.typeLabel+" · "+(x.mods||[]).join(" / "))+'</p>'+craftSection(id)+'<h2>适配枪械</h2><div class="saved-grid">'+(fits.map(g=>baseLink("#/gear/gunsmith/"+encodeURIComponent(g.id),"crosshair",esc(g.name),g.type)).join("")||"当前标签未列出直接适配的枪械。")+'</div></div>';
  }


  const FAQ=[
    ["装备与搜刮","士兵无线电在哪里买？怎么用？","杰克逊商店用 18 个高面额末日币块换 1 部无线电，初始库存 3。右键使用会在玩家所在位置呼叫一名友方士兵，同时消耗 1 部无线电。","Jackson_shop.json · soldier_radio.js","#/creatures/npc/npc_jackson?trade=npc_jackson%2Fitem_17","定位交易"],
    ["安装与启动","这个包需要哪个游戏版本？分配多少内存？","清单指定 Minecraft 1.20.1 和 Forge 47.4.10，推荐给游戏分配 7168 MB（7 GiB）内存。给系统和启动器留出余量。","manifest.json"],
    ["安装与启动","为什么解压后找不到完整的 mods 文件夹？","这是 CurseForge 清单包，434 条文件记录需要由支持该格式的启动器下载。用启动器的整合包导入功能选择原始 ZIP，等依赖下载完成再启动。","manifest.json · overrides"],
    ["安装与启动","从 CB 5.11.19 升级，旧存档能直接用吗？","两份包的模组和配置存在差异。先备份整个旧实例，单独导入 Beta，再用存档副本检查背包、建筑和载具。遇到缺失注册项提示先退出，保留原存档。","本地清单比对 · 操作建议"],
    ["安装与启动","启动闪退或进不去服务器，先查什么？","先确认启动器下载完整，核对游戏、Forge 和整合包版本，再检查客户端与服务器的模组是否一致。查看实例 logs/latest.log 里的首个报错和 crash-reports 目录里的最新报告，排查缺失依赖或内存不足。","排查建议"],
    ["生存机制","尸潮多久一次？能靠睡觉跳过吗？","默认每 15 个游戏日触发，第一天不触发。起始时间为 12000 tick，默认持续 10000 tick，每 2000 tick 一波，每波基础数量 20。尸潮期间不能睡觉，多人和具体波次脚本可能改变数量。","config/hordes-common.toml"],
    ["生存机制","感染还在吗？感染后会生成僵尸玩家吗？","玩家感染仍然开启，感染可伴随缓慢和饥饿。Beta 将 infectionSpawnsZombiePlayers 设为 false，关闭了感染生成僵尸玩家这一项。","config/hordes-common.toml"],
    ["生存机制","困难模式下，为什么越深入城区怪物越强？","困难城区的敌对生物会额外获得生命、护甲和攻击倍率。T1 到 T4 依次为 1.25、1.5、1.75 和 2 倍。部分僵尸还有区域修正，尸潮另有事件修正。可以在怪物详情查看估算值。","config/incontrol/spawn.json","#/creatures/monsters/stats","查看怪物数值"],
    ["生存机制","末日模式怎么查询、开启和关闭？","输入 /apocalypseMode status 查看状态。使用 /apocalypseMode enable 开启，使用 /apocalypseMode disable 关闭。专用服务器会检查权限。","KubeJS · apocalypse_difficulty.js","#/world/difficulty","查看世界难度"],
    ["装备与搜刮","新枪用什么子弹？在哪里查合成配方？","在枪械库搜索枪名或 ID，进入完整资料，点使用弹药查看适用枪械、材料和旧版掉落记录。rebel:20ap 和 suffuse:.22wmr 只有引用，包内缺少独立弹药索引。","TACZ · index / recipes","#/gear/guns","打开枪械库"],
    ["装备与搜刮","为什么改枪台显示配件不匹配？","图鉴按枪械槽位和配件标签筛选，部分配件需要转接件，另有内置配件。旧方案保留原编号，升级后请在游戏里复核配件能否安装。","TACZ · tacz_tags","#/gear/gunsmith","打开改枪台"],
    ["装备与搜刮","怎么查材料在哪个建筑、哪个容器？","在区域战利品页搜索物品名称或 ID，点物品后从掉落来源进入建筑。图鉴会定位包含它的容器。掉落表沿用 5.11.19，未收录的材料可以从基地的合成材料页反查用途。","旧版建筑战利品表","#/me/materials","查看合成材料"],
    ["装备与搜刮","为什么有些载具标着旧版？","Beta 的模组清单没有列出 Q.M.P，但包内还保留了部分配方覆盖。旧版车型单独归档。仅有定义或配方也不能保证游戏里能生成对应载具。","modlist.html · MTS 配置","#/world/vehicles","查看载具"],
    ["图鉴与存档","怎样收藏？换设备后怎么恢复？","在列表、详情或配方旁点星标，再到基地收藏按分类查找。再次点亮起的星标可取消。收藏按浏览器和站点地址分别保存，换设备或网址前先在基地导出 JSON 备份，新站导入即可合并。","本地存储","#/me","返回基地"],
    ["图鉴与存档","哪些数据已更新到 5.11.22？","本次按文件更新了枪械、配件、弹药关联、套装、近战、怪物属性和载具等。另核对了 11 家商店的 183 条交易。建筑掉落、建筑尸潮名单和剧情沿用旧图鉴。更新日志列出了对比范围。","图鉴资料说明","#/world/changelog","查看整合包更新"],
    ["图鉴与存档","无线电社区在哪里？离线能用吗？","解压后可直接打开 index.html，浏览图鉴、搜索和收藏。安装为离线应用需要 localhost 或 HTTPS，首次打开时请等待缓存完成。在「基地」顶部点「无线电」即可进入社区。登录、评论、聊天和照片墙需要配套服务器，静态包不含该服务。","部署说明","#/me/radio","打开无线电"]
  ];
  FAQ.splice(8,0,FAQ.shift());
  function renderFAQ(){
    renderTopbar({back:ui.faqBack||"#/me",title:"整合包常见问题"});
    document.title="整合包常见问题 · 亡者世界图鉴";
    q("view").innerHTML='<div class="outpost faq"><section class="base-hero"><div class="base-eyebrow"><i></i> BETA 5.11.22</div><h1>整合包常见问题</h1><div class="base-search">'+icon("search",20)+'<input id="faq-query" type="search" aria-label="搜索常见问题" placeholder="搜索安装、内存、尸潮、感染、改枪…"></div></section><div class="base-tabs" id="faq-tabs"></div><div id="faq-results"></div></div>';
    let group="全部";const input=q("faq-query");
    input.value=parseHash().query.get("q")||"";
    const categories=["全部","安装与启动","生存机制","装备与搜刮","图鉴与存档"];
    function show(){
      const term=input.value.trim().toLowerCase(), rows=FAQ.filter(x=>(x[0]===group||group==="全部")&&x.slice(0,4).join(" ").toLowerCase().includes(term));
      q("faq-tabs").innerHTML=categories.map(x=>'<button data-faq="'+x+'" aria-pressed="'+(x===group)+'">'+x+'</button>').join("");
      q("faq-results").innerHTML=rows.length?rows.map(([cat,question,answer,src,link,label],i)=>'<details class="faq-row"'+(i===0?' open':'')+'><summary><small>'+cat+'</small><b>'+esc(question)+'</b>'+icon("chevron",18)+'</summary><div><p>'+esc(answer)+'</p><footer><small>'+esc(src)+'</small>'+(link?'<button data-go="'+esc(link)+'">'+esc(label)+icon("chevron",14)+'</button>':'')+'</footer></div></details>').join(""):'<div class="base-empty"><h2>没有找到相关问题</h2><button id="faq-reset">查看全部问题</button></div>';
      if(q("faq-reset"))q("faq-reset").onclick=()=>{group="全部";input.value="";show();input.focus()};
    }
    q("faq-tabs").onclick=e=>{const el=e.target.closest("[data-faq]");if(el){group=el.dataset.faq;show()}};
    input.oninput=show;show();
  }

  // Add sibling controls without nesting a button inside the navigation button.
  function enableCardStars(){
    const links=new Map();
    Object.keys(GUIDE_TYPES).forEach(t=>GUIDE_TYPES[t].data.forEach(x=>links.set(guideDetailHref(t,x.id),[t,x.id,x.name])));
    DATA.regions.forEach(r=>{
      const rid=encodeURIComponent(r.id);
      links.set("#/loot/region/"+rid,["regions",r.id,r.name]);
      r.buildings.forEach(b=>links.set("#/loot/building/"+rid+"/"+encodeURIComponent(b.id),["buildings",r.id+"/"+b.id,b.name]));
    });
    const selector="button.row-card,button.region-card,button.region-building-card,button.melee-item,button.vehicle-card,button.tech-card,button.gs-gun-card,button.gs-att-row[data-att-id],button.global-result,button.variant-item,button.compare-row,button.source-card";
    function decorate(el){
      if(el.parentElement?.classList.contains("save-wrap")||!el.isConnected)return;
      const d=el.dataset,href=(d.go||d.globalGo||"").split("?")[0];
      let info=links.get(href);
      if(d.globalGo?.includes("?trade=")){const k=new URLSearchParams(d.globalGo.split("?")[1]).get("trade");info=["trades",k,el.querySelector("b")?.textContent]}
      if(d.gunId)info=["guns",d.gunId,el.querySelector(".gs-gun-name")?.textContent];
      if(d.attId)info=["attachments",d.attId,window.WZ_GUNSMITH.attachments[d.attId]?.name];
      if(d.itemId)info=lootRef(d.itemId,d.variant);
      else if(d.variant && el.classList.contains("variant-item") && ui.currentItemRec)info=lootRef(ui.currentItemRec.id,d.variant);
      if(/^#\/(monster|machine|item)\//.test(href))info=[href.split("/")[1]+"s",decodeURIComponent(href.split("/")[2]),el.querySelector(".row-title,b")?.textContent];
      if(!info||!favKeys.includes(info[0]))return;
      const wrap=document.createElement("div");
      wrap.className="save-wrap "+(el.matches(".region-card,.region-building-card,.vehicle-card,.tech-card,.melee-item")?"save-photo":"save-inline");
      el.before(wrap);wrap.appendChild(el);wrap.insertAdjacentHTML("beforeend",favStar(...info));
    }
    const obs=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(el=>{
      if(el.nodeType!==1||el.matches(".save-wrap,.save-star,svg")||!el.isConnected)return;
      if(el.matches(selector))decorate(el);
      el.querySelectorAll(selector).forEach(decorate);
    })));
    obs.observe(document.body,{childList:true,subtree:true});
  }


  function closeMeDrawer(){}
  function openMeDrawer(){go("#/me")}

















































  function renderCommunity() {
    renderTopbar({back:"#/me", title:"无线电", sub:"基地 · 社区"});
    document.title = "无线电 · 社区 · 亡者世界图鉴";
    q("view").innerHTML = '<div id="community-root"><div class="empty">' + icon("radio",28) + '<div class="em-title">正在连接社区服务器…</div></div></div>';
    loadCommunity();
  }
  function communityOfflineHTML() {
    return '<div class="outpost"><section class="base-empty radio-offline"><div class="radio-icon">'+icon("radio",34)+'</div><h2>无线电 · 社区未连接</h2><p>登录、聊天和照片墙需要连接社区服务器。<br>离线时仍可浏览图鉴、收藏和备份。</p><button data-go="#/me">返回基地</button></section></div>';
  }
  function openCommunityAuth(mode) {
    const isReg = mode === "register";
    const isAdmin = mode === "admin";
    openSheet({
      title: isAdmin ? "管理员登录" : (isReg ? "注册邮箱账号" : "邮箱登录"),
      body: '<div class="text-block"><form id="community-auth-form" class="community-auth-form">' +
        (isAdmin
          ? '<label>管理员账号<input id="auth-user" required autocomplete="username" maxlength="80" placeholder="管理员账号"></label>'
          : '<label>邮箱<input id="auth-email" type="email" required autocomplete="email" placeholder="you@example.com"></label>') +
        '<label>密码<input id="auth-password" type="password" required minlength="' + (isAdmin ? "1" : "8") + '" autocomplete="' + (isAdmin ? "current-password" : (isReg ? "new-password" : "current-password")) + '" placeholder="' + (isAdmin ? "管理员密码" : "至少 8 位") + '"></label>' +
        (isReg ? '<label>昵称<input id="auth-name" maxlength="24" placeholder="聊天显示名（可选）"></label>' : "") +
        '<button class="btn primary block" type="submit">' + (isAdmin ? "登录管理后台" : (isReg ? "注册并登录" : "登录")) + '</button></form>' +
        '<div class="tiny dim" style="margin-top:10px">' + (isAdmin ? "管理员账号用于图片替换与内容管理，使用独立会话。" : "账号只用于本站聊天；不会上传游戏数据。") + '</div></div>',
      foot: '<button class="btn ghost block" data-action="close-sheet">取消</button>'
    });
    setTimeout(function () {
      const f = q("community-auth-form");
      if (!f) return;
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        let url, body;
        if (isAdmin) {
          url = "/api/admin/login";
          body = { user: q("auth-user").value, password: q("auth-password").value };
        } else {
          url = isReg ? "/api/auth/register" : "/api/auth/login";
          body = { email: q("auth-email").value, password: q("auth-password").value };
          if (isReg) body.name = q("auth-name").value;
        }
        fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
          .then(function (x) { if (!x.ok) throw new Error(x.d.error || "失败"); closeSheet(); loadCommunity(); if (isAdmin) toast("管理员已登录"); })
          .catch(function (err) { toast(err.message || "登录失败"); });
      });
    }, 0);
  }


  const CMS = { edit: null, data: { texts: {}, images: {} }, loaded: false };
  function cmsLoad() {
    if (CMS.loaded) return Promise.resolve(CMS.data);
    return fetch('/api/content').then(function (r) { return r.json(); }).then(function (d) { CMS.data = { texts: d.texts || {}, images: d.images || {} }; CMS.loaded = true; return CMS.data; }).catch(function () { return CMS.data; });
  }
  function cmsRoute() { return location.hash.split('?')[0]; }
  function cmsTextEls() {
    return Array.from(document.querySelectorAll('#view h1, #view h2, #view .section-title, #view .text-block, #view p')).filter(function (el) { return el.children.length === 0 && el.textContent.trim().length > 1; });
  }
  function cmsApply() {
    if(!window.WZ_ONLINE)return;
    cmsLoad().then(function () {
      const route = cmsRoute();
      cmsTextEls().forEach(function (el, i) { el.dataset.cmsKey = route + '|t|' + i; const v = CMS.data.texts[el.dataset.cmsKey]; if (v != null) el.textContent = v; });
      Array.from(document.querySelectorAll('#view img')).forEach(function (img, i) { img.dataset.cmsKey = route + '|i|' + i; const v = CMS.data.images[img.dataset.cmsKey]; if (v) img.src = v; });
    });
  }
  function cmsStart(mode) {
    CMS.edit = mode;
    toast(mode === 'text' ? '文本编辑：点击页面文字修改' : '图片编辑：点击图片输入新地址');
  }
  document.addEventListener('click', function (e) {
    if (!CMS.edit) return;
    const el = e.target.closest('[data-cms-key]'); if (!el) return;
    e.preventDefault(); e.stopPropagation();
    const key = el.dataset.cmsKey; const isImg = el.tagName === 'IMG';
    const value = prompt(isImg ? '图片新地址（URL）' : '新的文字', isImg ? el.src : el.textContent);
    if (value == null) return;
    fetch(isImg ? '/api/admin/image' : '/api/admin/text', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: key, value: value }) })
      .then(function (r) { if (!r.ok) throw new Error('保存失败'); if (isImg) el.src = value; else el.textContent = value; toast('已保存'); CMS.loaded = false; })
      .catch(function (err) { toast(err.message); });
  });
  new MutationObserver(function () { setTimeout(cmsApply, 0); }).observe(document.getElementById('view'), { childList: true, subtree: true });
  setTimeout(cmsApply, 400);

  function renderAdminPanel() {
    renderTopbar({ back: "#/me/radio", title: "管理面板", sub: "评论 · 聊天 · 照片" });
    document.title = "管理面板 · 亡者世界";
    q("view").innerHTML = '<div class="section"><div class="tiny dim">正在加载…</div></div>';
    Promise.all([
      fetch("/api/posts").then(function (r) { return r.json(); }),
      fetch("/api/photos").then(function (r) { return r.json(); }),
      fetch("/api/admin/comments").then(function (r) { return r.json(); })
    ]).then(function (arr) {
      const posts = (arr[0] || {}).posts || [], photos = (arr[1] || {}).photos || [], comments = (arr[2] || {}).comments || [];
      function actions(kind, id, userId) {
        return '<button class="admin-mini danger" data-admin-del="' + kind + '" data-id="' + esc(id) + '">删除</button>' +
          (userId ? '<button class="admin-mini" data-mute="' + esc(userId) + '">禁言 24h</button>' : "");
      }
      let h = '<div class="section"><div class="chip-row"><button class="btn primary" data-action="cms-text">编辑当前页文本</button><button class="btn ghost" data-action="cms-image">替换当前页图片</button></div></div>' + '<div class="section"><div class="section-head"><div class="section-title">评论管理</div><div class="section-note">' + comments.length + ' 条</div></div><div class="admin-list">' +
        (comments.length ? comments.map(function (c) {
          return '<div class="admin-row"><div class="admin-main"><b>' + esc(c.user) + '</b><span class="tiny dim"> ' + esc(c.targetType) + ' / ' + esc(c.targetId) + '</span><div class="admin-text">' + esc(c.text) + '</div></div>' + actions("comments", c.id, c.userId) + '</div>';
        }).join("") : '<div class="tiny dim">暂无评论</div>') + "</div></div>";
      h += '<div class="section"><div class="section-head"><div class="section-title">聊天管理</div><div class="section-note">' + posts.length + ' 条</div></div><div class="admin-list">' +
        (posts.length ? posts.slice().reverse().map(function (x) {
          return '<div class="admin-row"><div class="admin-main"><b>' + esc(x.user) + '</b><div class="admin-text">' + esc(x.text || "[图片]") + '</div></div>' + actions("posts", x.id, x.userId) + '</div>';
        }).join("") : '<div class="tiny dim">暂无聊天</div>') + "</div></div>";
      h += '<div class="section"><div class="section-head"><div class="section-title">照片管理</div><div class="section-note">' + photos.length + ' 张</div></div><div class="admin-list">' +
        (photos.length ? photos.slice().reverse().map(function (x) {
          return '<div class="admin-row"><img class="admin-thumb" src="' + esc(x.image || "") + '" alt=""><div class="admin-main"><b>' + esc(x.user) + '</b><div class="admin-text">' + esc(x.caption || "") + '</div></div>' + actions("photos", x.id, x.userId) + '</div>';
        }).join("") : '<div class="tiny dim">暂无照片</div>') + "</div></div>";
      q("view").innerHTML = h;
      q("view").querySelectorAll('[data-admin-del]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!confirm('确认删除这条内容？')) return;
          fetch('/api/admin/' + btn.dataset.adminDel + '/' + encodeURIComponent(btn.dataset.id), { method: 'DELETE' })
            .then(function () { renderAdminPanel(); }).catch(function () { toast('删除失败'); });
        });
      });
      q("view").querySelectorAll('[data-mute]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (!confirm('禁言该用户 24 小时？')) return;
          fetch('/api/admin/mute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: btn.dataset.mute, hours: 24, reason: '管理员操作' }) })
            .then(function () { toast('已禁言 24 小时'); renderAdminPanel(); }).catch(function () { toast('禁言失败'); });
        });
      });
    }).catch(function () { q("view").innerHTML = '<div class="section"><div class="tiny dim">加载失败，请确认管理员已登录。</div></div>'; });
  }

  function loadCommunity() {
    const root = q("community-root");
    if (!root) return;
    if (!window.WZ_ONLINE || typeof fetch !== "function") { root.innerHTML = communityOfflineHTML(); return; }
    Promise.all([
      fetch("/api/me").then(function (r) { return r.json(); }),
      fetch("/api/config").then(function (r) { return r.json(); }),
      fetch("/api/posts").then(function (r) { return r.json(); }),
      fetch("/api/photos").then(function (r) { return r.json(); }),
      fetch("/api/explored").then(function (r) { return r.json(); })
    ]).then(function (arr) {
      const me = arr[0] || {}, cfg = arr[1] || {}, posts = (arr[2] || {}).posts || [], photos = (arr[3] || {}).photos || [], explored = (arr[4] || {}).explored || [];
      const user = me.user || null;
      const admin = me.admin || null;
      let profileActions;
      if (admin) {
        profileActions = '<button class="btn primary" data-action="admin-panel">管理面板</button><button class="btn ghost" data-action="admin-logout">退出管理员</button>' + (user ? '<button class="btn ghost" data-action="community-logout">退出账号</button>' : '');
      } else if (user) {
        profileActions = '<button class="btn ghost" data-action="community-logout">退出</button>';
      } else {
        profileActions = '<button class="btn primary" data-action="community-login">邮箱登录</button><button class="btn ghost" data-action="community-register">注册</button><button class="btn ghost" data-action="admin-login">管理员登录</button>';
      }
      let h = '<div class="section"><div class="card profile-card"><div class="profile-avatar">' + icon("user", 26) + '</div><div style="flex:1;min-width:0"><div class="profile-name">' + esc(admin ? ("管理员 · " + admin) : (user ? user.name : "未登录")) + (admin ? ' <span class="admin-badge">ADMIN</span>' : '') + '</div><div class="profile-sub">' + (admin ? "管理员已登录 · 拥有管理权限" : (user ? "邮箱账号已登录" : "邮箱登录 / 注册后参与聊天")) + '</div></div>' +
        profileActions + "</div></div>";
      h += '<div class="section"><div class="section-head"><div class="section-title">基地</div><div class="section-note">账号与收藏</div></div><div class="menu-list">' +
        '<button class="menu-item" data-go="#/me/favorites"><span class="menu-ico">' + icon("star", 17) + '</span><span class="menu-main"><span class="menu-title">基地收藏</span><span class="menu-sub">区域、建筑、枪械、装备等 12 类</span></span>' + icon("chevron", 17) + "</button>" +
        '<button class="menu-item" data-go="#/settings"><span class="menu-ico">' + icon("settings", 17) + '</span><span class="menu-main"><span class="menu-title">设置</span><span class="menu-sub">主题、导出、安装</span></span>' + icon("chevron", 17) + "</button>" +
        '<button class="menu-item" data-action="export"><span class="menu-ico">' + icon("download", 17) + '</span><span class="menu-main"><span class="menu-title">导出备份</span><span class="menu-sub">收藏与自制内容</span></span>' + icon("chevron", 17) + "</button>" +
        "</div></div>";
      h += '<div class="section"><div class="section-head"><div class="section-title">聊天</div><div class="section-note">' + posts.length + ' 条</div></div><div class="community-chat" id="community-chat">' +
        (posts.length ? posts.slice(-50).map(function (p) { return '<div class="chat-row"><b>' + esc(p.user) + '</b><span>' + esc(p.text) + '</span>' + (p.image ? '<img class="chat-img" src="' + esc(p.image) + '" alt="">' : '') + '</div>'; }).join("") : '<div class="guide-note">' + icon("info", 18) + "<div>还没有人说话。登录后发第一条。</div></div>") +
        '</div>' + (user ? '<form id="community-form" class="community-form"><input id="community-input" maxlength="500" placeholder="说点什么…" autocomplete="off"><button class="btn primary" type="submit">发送</button></form>' : "") + "</div>";
      h += '<div class="section"><div class="section-head"><div class="section-title">照片墙</div><div class="section-note">' + photos.length + ' 张</div></div>' +
        (photos.length ? '<div class="community-photos">' + photos.slice(-30).map(function (p) { return (p.image || p.dataUrl) ? '<figure class="community-photo"><img src="' + esc(p.image || p.dataUrl) + '" alt="' + esc(p.caption || "") + '"><figcaption>' + esc(p.caption || "") + '</figcaption></figure>' : ""; }).join("") + "</div>" : '<div class="guide-note">' + icon("info", 18) + "<div>还没有照片。Exposure 照片上传接口已预留。</div></div>") + "</div>";
      h += '<div class="section"><div class="section-head"><div class="section-title">已探索建筑</div><div class="section-note">' + explored.length + ' 条</div></div>' +
        (explored.length ? '<div class="list">' + explored.slice(-50).map(function (e) { return '<div class="row-card" style="cursor:default"><div class="row-main"><div class="row-title">' + esc(e.building || "未命名") + '</div><div class="row-sub">' + esc(e.region || "") + " · " + esc(e.user || "") + "</div></div></div>"; }).join("") + "</div>" : '<div class="guide-note">' + icon("info", 18) + "<div>还没有同步记录。后续由游戏内电脑 Mod 上传。</div></div>") + "</div>";
      root.innerHTML = h;
      const form = q("community-form");
      if (form) form.addEventListener("submit", function (e) {
        e.preventDefault();
        const input = q("community-input");
        if (!input || !input.value.trim()) return;
        fetch("/api/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: input.value.trim() }) })
          .then(function () { input.value = ""; loadCommunity(); })
          .catch(function () { toast("发送失败"); });
      });
    }).catch(function () { root.innerHTML = communityOfflineHTML(); });
  }

  function renderSettings() {
    renderTopbar({ back: "#/me", title: "设置" });
    document.title = "设置 · 亡者世界图鉴";
    const isPc = viewMode() === "pc";
    q("view").innerHTML =
      '<div class="section"><div class="section-head"><div class="section-title">界面与账号</div></div><div class="menu-list">' +
        '<button class="menu-item" data-action="toggle-theme"><span class="menu-ico">' + icon("moon", 17) + '</span><span class="menu-main"><span class="menu-title">深色 / 浅色</span><span class="menu-sub">切换页面配色</span></span>' + icon("chevron", 17) + "</button>" +
        '<button class="menu-item" data-action="toggle-view"><span class="menu-ico">' + icon("monitor", 17) + '</span><span class="menu-main"><span class="menu-title">电脑 / 手机版</span><span class="menu-sub">' + (isPc ? "当前：电脑版（更宽的布局）" : "当前：手机版") + "</span></span>" + icon("chevron", 17) + "</button>" +
      "</div></div>" +
      '<div class="section"><div class="section-head"><div class="section-title">数据与安装</div></div><div class="menu-list">' +
        '<button class="menu-item" data-action="export"><span class="menu-ico">' + icon("download", 17) + '</span><span class="menu-main"><span class="menu-title">导出备份</span><span class="menu-sub">收藏与自制内容导出为 JSON</span></span>' + icon("chevron", 17) + "</button>" +
        '<button class="menu-item" data-action="import"><span class="menu-ico">' + icon("upload", 17) + '</span><span class="menu-main"><span class="menu-title">导入备份</span><span class="menu-sub">合并攻略包</span></span>' + icon("chevron", 17) + "</button>" +
        '<button class="menu-item" data-action="install"><span class="menu-ico">' + icon("install", 17) + '</span><span class="menu-main"><span class="menu-title">安装到手机桌面</span><span class="menu-sub">HTTPS 环境下可离线</span></span>' + icon("chevron", 17) + "</button>" +
        '<button class="menu-item" data-action="reset-overrides">恢复初始资料</button><button class="menu-item" data-action="clear-custom">清除自制条目</button>'+
        '<button class="menu-item" data-action="about"><span class="menu-ico">' + icon("info", 17) + '</span><span class="menu-main"><span class="menu-title">数据来源与说明</span><span class="menu-sub">战利品、剧情、作者与版权</span></span>' + icon("chevron", 17) + "</button>" +
      "</div></div>" +
      '<div class="section tiny dim" style="text-align:center;line-height:1.9">亡者世界图鉴 · 玩家自制<br>所有资料仅供参考，以官方整合包数据为准</div>';
  }

  function openMsLogin() {
    openSheet({
      title: "我的世界正版登录",
      body: '<div class="text-block"><b>占位登录（待接入微软 OAuth）</b><br><br>当前静态站无法直接完成微软账号登录，需要部署社区服务器并配置微软 OAuth 的 client id 与回调地址。<br><br>社区在线版会内置完整登录流程；离线版这里先保留入口。</div>',
      foot: '<button class="btn primary block" data-action="close-sheet">知道了</button>'
    });
  }
































  function emptyHTML(title, sub) {
    return '<div class="empty">' + icon("star", 28) + '<div class="em-title">' + esc(title) + '</div><div class="em-sub">' + esc(sub) + "</div></div>";
  }

  /* ---------------- 表单 / 弹层 ---------------- */
  let focusBeforeSheet=null;
  function openSheet(opts) {
    const overlay = q("overlay");
    if(overlay.hidden)focusBeforeSheet=document.activeElement;
    document.querySelector(".app").inert=true;
    overlay.hidden = false;
    overlay.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(opts.title) + '">' +
      '<div class="sheet-head"><div class="sheet-title">' + esc(opts.title) + '</div><button class="icon-btn" data-action="close-sheet" aria-label="关闭">' + icon("close") + "</button></div>" +
      '<div class="sheet-body">' + opts.body + "</div>" +
      (opts.foot ? '<div class="sheet-foot">' + opts.foot + "</div>" : "") +
      "</div>";
    document.body.style.overflow = "hidden";
    const first=overlay.querySelector("input:not([type=hidden]), textarea, select") || overlay.querySelector("button");
    first?.focus({preventScroll:true});
  }
  function closeSheet(silent) {
    const overlay = q("overlay");
    if (overlay.hidden) return;
    overlay.hidden = true;
    overlay.innerHTML = "";
    document.body.style.overflow = "";
    document.querySelector(".app").inert=false;
    if(!silent && focusBeforeSheet?.isConnected)focusBeforeSheet.focus({preventScroll:true});
    focusBeforeSheet=null;
    if (!silent) ui.editing = null;
  }

  function monsterForm(m) {
    m = m || {};
    const cats = ["普通感染体", "特殊感染体", "变异体", "感染动物", "Boss", "尸潮", "武装人类", "友好生物", "其他"];
    return '<form id="monster-form" class="form-grid">' +
      '<div class="field"><label>名称 <span class="req">*</span></label><input name="name" required maxlength="40" value="' + esc(m.name || "") + '" placeholder="例如：喘鸣体"></div>' +
      '<div class="form-2"><div class="field"><label>英文名</label><input name="en" maxlength="60" value="' + esc(m.en || "") + '" placeholder="Wheezer"></div>' +
      '<div class="field"><label>类别</label><select name="category">' + cats.map(function (c) { return '<option ' + (m.category === c ? "selected" : "") + ">" + c + "</option>"; }).join("") + "</select></div></div>" +
      '<div class="form-2"><div class="field"><label>威胁等级（1-5）</label><select name="threat">' + [1,2,3,4,5].map(function (n) { return '<option value="' + n + '" ' + (Number(m.threat) === n ? "selected" : "") + ">" + n + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label>攻击方式</label><input name="attackType" maxlength="60" value="' + esc(m.attackType || "") + '" placeholder="近战 / 远程 / 爆炸"></div></div>' +
      '<div class="form-2"><div class="field"><label>生命</label><input name="hp" maxlength="40" value="' + esc(m.hp || "") + '" placeholder="40 / 待补充"></div>' +
      '<div class="field"><label>护甲</label><input name="armor" maxlength="40" value="' + esc(m.armor || "") + '" placeholder="12"></div></div>' +
      '<div class="field"><label>攻击力</label><input name="attack" maxlength="40" value="' + esc(m.attack || "") + '" placeholder="9"></div>' +
      '<div class="field"><label>出现区域</label><textarea name="spawn" maxlength="300" placeholder="荒地、实验室、距离出生点 15k 外…">' + esc(m.spawn || "") + "</textarea></div>" +
      '<div class="field"><label>资料描述 / 行为特性</label><textarea name="behavior" maxlength="800" placeholder="特殊攻击、增益、刷新条件…">' + esc(m.behavior || "") + "</textarea></div>" +
      '<div class="field"><label>打法建议</label><textarea name="strategy" maxlength="800" placeholder="怎么打、用什么武器、注意什么…">' + esc(m.strategy || "") + "</textarea></div>" +
      '<div class="field"><label>掉落</label><textarea name="drops" maxlength="400" placeholder="掉落物 / 待补充">' + esc(m.drops || "") + "</textarea></div>" +
      '<div class="field"><label>资料来源</label><input name="source" maxlength="120" value="' + esc(m.source || "") + '" placeholder="Wiki / 自己的实测"></div>' +
      '<div class="tiny dim">保存后会立即出现在怪物列表中，并只存储在本机。</div>' +
      "</form>";
  }

  function machineForm(m) {
    m = m || {};
    const cats = ["发电与能源", "动力与传动", "加工与制造", "存储与物流", "生存与医疗", "其他"];
    const stages = ["前期", "中期", "中后期", "后期"];
    return '<form id="machine-form" class="form-grid">' +
      '<div class="field"><label>名称 <span class="req">*</span></label><input name="name" required maxlength="40" value="' + esc(m.name || "") + '" placeholder="例如：热传导发电机"></div>' +
      '<div class="form-2"><div class="field"><label>模组</label><input name="mod" maxlength="40" value="' + esc(m.mod || "") + '" placeholder="Refined Storage"></div>' +
      '<div class="field"><label>分类</label><select name="category">' + cats.map(function (c) { return '<option ' + (m.category === c ? "selected" : "") + ">" + c + "</option>"; }).join("") + "</select></div></div>" +
      '<div class="field"><label>阶段</label><select name="stage">' + stages.map(function (s) { return '<option ' + (m.stage === s ? "selected" : "") + ">" + s + "</option>"; }).join("") + "</select></div>" +
      '<div class="field"><label>用途</label><textarea name="purpose" maxlength="500" placeholder="这台机器解决什么问题…">' + esc(m.purpose || "") + "</textarea></div>" +
      '<div class="field"><label>获取方式</label><textarea name="howToGet" maxlength="600" placeholder="在哪座建筑搜到 / 怎么合成…">' + esc(m.howToGet || "") + "</textarea></div>" +
      '<div class="field"><label>主要材料</label><textarea name="materials" maxlength="400" placeholder="钢、铜、线圈…">' + esc(m.materials || "") + "</textarea></div>" +
      '<div class="field"><label>使用要点</label><textarea name="tips" maxlength="800" placeholder="转速、供电、摆放姿势、常见坑…">' + esc(m.tips || "") + "</textarea></div>" +
      '<div class="field"><label>关联方块 ID</label><input name="blockIds" maxlength="300" value="' + esc((m.blockIds || []).join(", ")) + '" placeholder="refinedstorage:controller, ..."><div class="hint">用英文逗号分隔。填写后会自动从建筑方块表关联生成地点。</div></div>' +
      '<div class="field"><label>资料来源</label><input name="source" maxlength="120" value="' + esc(m.source || "") + '" placeholder="Wiki / 自己的实测"></div>' +
      '<div class="tiny dim">保存后会立即出现在机器列表中，并只存储在本机。</div>' +
      "</form>";
  }

  function openMonsterForm(id) {
    const existing = id ? findMonster(id) : null;
    const isCustom = existing && existing._custom;
    openSheet({
      title: existing ? "编辑怪物" : "录入怪物",
      body: monsterForm(existing || {}),
      foot: '<button class="btn primary block" type="submit" form="monster-form">' + icon("check", 18) + "保存</button>"
    });
    q("monster-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = {};
      fd.forEach(function (v, k) { data[k] = String(v).trim(); });
      data.threat = Number(data.threat) || 1;
      if (!data.name) { toast("请填写名称"); return; }
      if (existing) {
        if (isCustom) {
          const idx = state.customMonsters.findIndex(function (x) { return x.id === existing.id; });
          if (idx >= 0) state.customMonsters[idx] = Object.assign({}, state.customMonsters[idx], data);
        } else {
          state.overrides.monsters[existing.id] = Object.assign({}, state.overrides.monsters[existing.id], data);
        }
        saveState();
        closeSheet();
        toast("已保存");
        if (location.hash.indexOf("#/monster/") === 0 && decodeURIComponent(location.hash.split("/")[2] || "") === existing.id) renderMonster(existing.id);
        else route();
      } else {
        const item = Object.assign({ id: "custom_m_" + Date.now() }, data);
        state.customMonsters.push(item);
        saveState();
        closeSheet();
        toast("已添加");
        go("#/monster/" + encodeURIComponent(item.id));
      }
    });
  }

  function openMachineForm(id) {
    const existing = id ? findMachine(id) : null;
    const isCustom = existing && existing._custom;
    openSheet({
      title: existing ? "编辑机器" : "录入机器",
      body: machineForm(existing || {}),
      foot: '<button class="btn primary block" type="submit" form="machine-form">' + icon("check", 18) + "保存</button>"
    });
    q("machine-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = {};
      fd.forEach(function (v, k) { data[k] = String(v).trim(); });
      data.blockIds = String(data.blockIds || "").split(/[,，]/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!data.name) { toast("请填写名称"); return; }
      if (existing) {
        if (isCustom) {
          const idx = state.customMachines.findIndex(function (x) { return x.id === existing.id; });
          if (idx >= 0) state.customMachines[idx] = Object.assign({}, state.customMachines[idx], data);
        } else {
          state.overrides.machines[existing.id] = data;
        }
        saveState();
        closeSheet();
        toast("已保存");
        if (location.hash.indexOf("#/machine/") === 0 && decodeURIComponent(location.hash.split("/")[2] || "") === existing.id) renderMachine(existing.id);
        else route();
      } else {
        const item = Object.assign({ id: "custom_mc_" + Date.now() }, data);
        state.customMachines.push(item);
        saveState();
        closeSheet();
        toast("已添加");
        go("#/machine/" + encodeURIComponent(item.id));
      }
    });
  }

  function aboutSheet() {
    openSheet({
      title: "数据来源与说明",
      body:
        '<div class="text-block">' +
        "<b>战利品数据</b>\n来自 QQ 频道「花生之鸠生花」整理的《亡者世界 v" + esc(DATA.meta.version) + " 建筑物战利品表》，共 " + DATA.meta.entries.toLocaleString() + " 条，已按区域/建筑/区块/楼层/容器整理。\n\n" +
        "<b>剧情</b>\n剧情书与任务线整理自官方资源包及「雨幕之下」。\n\n" +
        "<b>官方整合包</b>\nDeceasedCraft 整合包作者为 TqLxQuanZ；版本号、任务书与模组内容以官方发布为准。本站不提供整合包下载，请前往 https://www.curseforge.com/minecraft/modpacks/deceasedcraft/files/10565770 官网下载（CurseForge）。\n\n" +
        "<b>网站与展示</b>\n网页版由（ '▿ ' ）提供并维护；本地版以 2026-10-30 网站快照为基础。\n\n" +
        "<b>其他资料</b>\n怪物/NPC 种子资料参考 DeceasedCraft 官方 Wiki、MC百科；枪械、载具、套装、近战和怪物属性已按 Beta 5.11.22 覆盖文件更新，缺少新来源的资料沿用 5.11.19；部分攻略思路与演示参考 B站 UP 主「老king呀老king」「alan_llllll」「无敌萝卜王」的视频。带「待补充」的字段表示公开资料不足，可在详情页自行编辑。\n\n" +
        "<b>贴图与怪物形象</b>\n枪械、弹药和配件图标取自 Beta 5.11.22 的显示配置。孢子装备图标、部分物品和实体头像沿用本机 CB 5.11.19 的模组与资源包；网站图片、部分怪物贴图来源于 MC百科、B站整合包官方视频，以及 B站 UP 主「老king呀老king」「alan_llllll」「无敌萝卜王」。部分来源难以逐一确认，版权归原作者所有。页面背景使用整合包任务书官方美术（districts_art），仅作非商业攻略示意，如有侵权请联系删除。\n\n" +
        "<b>配方说明</b>\n配方按 5.11.22 脚本、数据包和模组配方文件整理，部分动态配方和条件配方未收录。请以当前存档的 JEI 为准。载具沿用 MTS 覆盖文件和标注的旧版定义。\n\n" +
        "<b>原声音乐</b>\n播放器收录 TqLxQuanZ（B站 UID 373594976）于 2026-05-30 发布的 7 首「亡者世界」配乐视频音频，包含《搜寻》《一线生机》《遗忘》《曾经的身影》《我们的蜕变》《曾经的我们》《残破》。版权归原作者所有，本工具仅作非商业攻略试听；可手动切换、暂停或停止播放。\n\n" +
        "<b>关于离线</b>\n图鉴与音频在本地，在线社区与自动翻译需要另行接入后端。收藏与补充内容保存在浏览器 localStorage，不会上传。\n\n" +
        "<b>关于分享</b>\n可以在「基地」里导出 JSON 攻略包发给朋友，对方导入后即可合并。当前版本为单机离线版，所有数据都保存在本机。\n\n" +
        "<b>免责声明</b>\n非官方工具，与整合包作者无关。所有资料仅供参考，以官方整合包数据、游戏内任务书与 JEI 为准；版本更新后可能有出入。" +
        "</div>",
      foot: '<button class="btn primary block" data-action="close-sheet">知道了</button>'
    });
  }

  function installSheet() {
    const standalone = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches;
    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const fileMode = location.protocol === "file:";
    const insecure = !window.isSecureContext && !fileMode;
    let body;
    if (standalone) {
      body = "当前已经是独立应用模式，直接从桌面图标打开即可，断网也能用。";
    } else if (fileMode) {
      body = "<b>当前从本地文件夹打开</b>\n页面本身可以完全离线使用，但浏览器不会提供「安装到主屏幕」入口。\n\n想要桌面图标 + 离线缓存，请把解压后的整个网站文件夹部署到 HTTPS 静态托管（GitHub Pages / Netlify / Vercel 等），再用手机访问并安装。";
    } else if (insecure) {
      body = "<b>当前通过局域网 HTTP 打开</b>\n手机浏览器通常不会在这种地址上启用 Service Worker，因此即使添加到主屏幕，也不能保证断网后还能打开。\n\n要真正离线使用，二选一：\n1. 在电脑上保留完整网站目录，直接打开 index.html。\n2. 把完整网站目录部署到 HTTPS 静态托管，再安装。\n\n如果你只是想在电脑开着时用手机查资料，现在这样也够用。";
    } else if (iOS) {
      body = "<b>iPhone / iPad（Safari）</b>\n1. 用 Safari 打开本页面\n2. 点底部「分享」按钮\n3. 选择「添加到主屏幕」\n4. 确认添加\n\n安装后从桌面图标打开，数据会由 Service Worker 缓存，断网也能用。";
    } else {
      body = "<b>Android（Chrome / Edge）</b>\n1. 用浏览器打开本页面\n2. 点右上角菜单\n3. 选择「安装应用」或「添加到主屏幕」\n4. 确认安装\n\n安装后从桌面图标打开，数据会由 Service Worker 缓存，断网也能用。";
    }
    openSheet({
      title: standalone ? "已安装" : "安装到手机桌面",
      body: '<div class="text-block">' + body + "</div>",
      foot: '<button class="btn primary block" data-action="close-sheet">知道了</button>'
    });
  }

  /* ---------------- 备份 ---------------- */
  function exportBackup() {
    const payload = {
      app: "wz-guide",
      schema: 2,
      pack: GUIDE.meta.version,
      exportedAt: new Date().toISOString(),
      data: state,
    };
    downloadFile("亡者世界图鉴-备份-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify(payload, null, 2));
    toast("已导出备份");
  }
  function downloadFile(filename, text) {
    const blob = new Blob([text], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 400);
  }
  function importBackup() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.addEventListener("change", function () {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const obj = JSON.parse(String(reader.result));
          const data = obj.data || obj;
          if (!data || !data.favorites) throw new Error("格式不对");
          mergeImported(data);
          toast("导入完成");
          route();
        } catch (e) {
          toast("导入失败：不是有效的备份文件");
        }
      };
      reader.readAsText(file, "utf-8");
    });
    input.click();
  }
  function mergeImported(data) {
    const incoming=cleanFavs(data.favorites);
    if (Array.isArray(data.settings?.starOrder)) {
      const previous=Array.isArray(state.settings.starOrder)?state.settings.starOrder:[];
      const valid=new Set(favKeys.flatMap(k=>incoming[k].map(id=>k+"|"+id)));
      state.settings.starOrder=Array.from(new Set([...data.settings.starOrder.filter(k=>valid.has(k)),...previous]));
    }
    favKeys.forEach(function(k){
      const arr=incoming[k];

      arr.forEach(function (id) {
        if (state.favorites[k].indexOf(id) < 0) state.favorites[k].push(id);
      });
    });
    (data.customMonsters || []).forEach(function (m) {
      if (m && m.id && !state.customMonsters.some(function (x) { return x.id === m.id; })) state.customMonsters.push(m);
    });
    (data.customMachines || []).forEach(function (m) {
      if (m && m.id && !state.customMachines.some(function (x) { return x.id === m.id; })) state.customMachines.push(m);
    });
    const om = (data.overrides && data.overrides.monsters) || {};
    const omc = (data.overrides && data.overrides.machines) || {};
    Object.keys(om).forEach(function (k) { state.overrides.monsters[k] = Object.assign({}, state.overrides.monsters[k] || {}, om[k]); });
    Object.keys(omc).forEach(function (k) { state.overrides.machines[k] = Object.assign({}, state.overrides.machines[k] || {}, omc[k]); });
    saveState();
  }
  /* ---------------- 事件 ---------------- */
  document.addEventListener("click", function (e) {
    const actionEl = e.target.closest("[data-action]");
    if (actionEl) {
      const action = actionEl.dataset.action;
      if (action !== "toggle-acc" && action !== "toggle-container") e.preventDefault();
      handleAction(action, actionEl, e);
      return;
    }
    const itemEl = e.target.closest("[data-item-id]");
    if (itemEl) {
      e.preventDefault();
      ui.itemBack = currentHash();
      const rawVariant = itemEl.dataset.variant || '';
      const variant = rawVariant ? nbtLabel(rawVariant) : '';
      go("#/item/" + encodeURIComponent(itemEl.dataset.itemId) + (rawVariant ? "?nbt=" + encodeURIComponent(rawVariant) : ""));
      if (variant) setTimeout(function () {
        const input = document.getElementById('variant-search');
        if (input) { input.value = variant; input.dispatchEvent(new Event('input', { bubbles: true })); }
      }, 180);
      return;
    }
    const goEl = e.target.closest("[data-go]");
    if (goEl) {
      e.preventDefault();
      if (goEl.classList.contains("saved-open")) ui.openedFavorite=goEl.dataset.go;
      if(goEl.matches("#tabbar .active") && currentHash()===goEl.dataset.go){
        window.scrollTo({top:0,behavior:motion()}); return;
      }
      if (goEl.hasAttribute("data-sibling")) scrollPositions[goEl.dataset.go] = 0;
      go(goEl.dataset.go);
      return;
    }
    if (e.target === q("overlay")) closeSheet();
  });

  document.addEventListener("keydown", function (e) {
    if(e.isComposing || e.defaultPrevented || e.keyCode===229 || document.querySelector("dialog[open]"))return;
    const editing=e.target.closest('input,textarea,select,[contenteditable=true]');
    const overlay=q("overlay");
    if(!overlay.hidden && e.key==="Tab"){
      const nodes=[...overlay.querySelectorAll("button,input,select,textarea,a[href],[tabindex]")].filter(n=>n.tabIndex>=0&&!n.disabled&&n.getClientRects().length);
      const first=nodes[0],last=nodes[nodes.length-1];
      if(first && (e.shiftKey?document.activeElement===first:document.activeElement===last)){
        e.preventDefault();(e.shiftKey?last:first).focus();
      }return;
    }
    if(overlay.hidden && !editing && !e.altKey && !e.shiftKey &&
      (((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k") || (!e.ctrlKey&&!e.metaKey&&e.key==="/")) &&
      !document.querySelector('#poster-modal:not([hidden]),#musicFab[aria-expanded="true"]')){
      e.preventDefault();openGlobalSearch();return;
    }
    if(e.key==="Escape" && editing && overlay.hidden){
      if(editing.matches('input[type=search]')&&editing.value){
        e.preventDefault(); editing.value=""; editing.dispatchEvent(new Event("input",{bubbles:true}));
      }else editing.blur();
      return;
    }
    if (e.key === "Escape") {
      const pm = q("poster-modal");
      if (pm && !pm.hidden) { pm.hidden = true; return; }
      const ov = q("overlay");
      if (ov && !ov.hidden) { closeSheet(); return; }
      const back = document.querySelector(".back-btn");
      if (back) { back.click(); return; }
      if (location.hash && location.hash !== "#/loot" && location.hash !== "#/") { go("#/loot"); }
      return;
    }
    if ((e.key==="Enter" || e.key===" ") && e.target.matches(".poster-view")){
      e.preventDefault();e.target.click();return;
    }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-item-id]")) {
      e.preventDefault();
      ui.itemBack = currentHash();
      go("#/item/" + encodeURIComponent(e.target.dataset.itemId)+(e.target.dataset.variant?"?nbt="+encodeURIComponent(e.target.dataset.variant):""));
    }
  });

  function handleAction(action, el, e) {
    switch (action) {
      case "save-entry": toggleFav(el.dataset.favType,el.dataset.favId); break;
      case "community-login": openCommunityAuth("login"); break;
      case "community-register": openCommunityAuth("register"); break;
      case "admin-login": openCommunityAuth("admin"); break;
      case "admin-panel": renderAdminPanel(); break;
      case "global-search": openGlobalSearch(); break;
      case "toggle-lang": ui.lang = ui.lang === "en" ? "zh" : "en"; try { localStorage.setItem("wz_lang", ui.lang); } catch (e) {} route(); break;
      case "armor-analysis": openArmorAnalysis(); break;
      case "npc-trade-list": openNpcTradeList(); break;
      case "cms-text": cmsStart("text"); break;
      case "cms-image": cmsStart("image"); break;
      case "admin-logout": fetch("/api/admin/logout", { method: "POST" }).then(function () { loadCommunity(); }).catch(function () { toast("退出失败"); }); break;
      case "community-logout": fetch("/api/auth/logout", { method: "POST" }).then(function () { loadCommunity(); }).catch(function () { toast("退出失败"); }); break;
      case "toggle-theme": {
        const next = (document.documentElement.dataset.theme === "light") ? "dark" : "light";
        applyTheme(next);
        el.setAttribute("aria-label", next==="dark"?"切换浅色背景":"切换深色背景");
        el.innerHTML=icon(next==="dark"?"sun":"moon");
        break;
      }
      case "install": installApp(); break;
      case "close-sheet": closeSheet(); break;
      case "clear-loot-search": {
        const input = q("loot-search");
        if (input) { input.value = ""; ui.lootQuery = ""; applyLootSearch(""); input.focus(); }
        const btn = document.querySelector('[data-action="clear-loot-search"]');
        if (btn) btn.hidden = true;
        break;
      }
      case "toggle-acc": {
        const acc = el.closest(".accordion");
        if (acc) acc.classList.toggle("open");
        break;
      }
      case "toggle-container": {
        const block = el.closest(".container-block");
        if (!block) break;
        const open = block.classList.toggle("open");
        if (open) {
          fillContainer(block);
          const targetId = block.dataset.targetItem;
          if (targetId) {
            setTimeout(function () {
              const rows = Array.from(block.querySelectorAll('.item-row[data-item-id]'));
              const nbt = String(block.dataset.targetNbt || '').replace(/\n/g, ' ').trim();
              const row = rows.find(function (r) {
                if (r.dataset.itemId !== targetId) return false;
                if (!nbt) return true;
                return r.textContent.replace(/\s+/g, ' ').indexOf(nbt.replace(/\s+/g, ' ')) >= 0;
              });
              if (row) { row.classList.add('flash-item'); row.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
            }, 60);
          }
        }
        break;
      }
      case "building-3d": openBuilding3D(); break;
      case "building-route": openBuildingRoute(); break;
      case "building-part": {
        ui.buildingPart[el.dataset.key] = Number(el.dataset.part);
        const parsed = parseHash();
        if (parsed.parts[1] === "building") renderBuilding(parsed.parts[2], parsed.parts[3]);
        break;
      }
      case "fav-item": toggleFav("items", el.dataset.id); break;
      case "fav-monster": toggleFav("monsters", el.dataset.id); break;
      case "fav-machine": toggleFav("machines", el.dataset.id); break;
      case "clear-variant": { const vi = document.getElementById("variant-search"); if (vi) { vi.value = ""; vi.dispatchEvent(new Event("input", { bubbles: true })); } break; }
    case "show-all-sources": ui.showAllSources = true; renderItem(parseHash().parts[1]); break;
      case "region-page": {
        if (!ui.regionPage) ui.regionPage = {};
        const rid = el.dataset.region || "";
        const delta = parseInt(el.dataset.delta || "0", 10) || 0;
        ui.regionPage[rid] = Math.max(1, (ui.regionPage[rid] || 1) + delta);
        const reg = DATA.regions.filter(function (r) { return r.id === rid; })[0];
        if (reg) renderRegionList(reg);
        break;
      }
      case "entity-model": {
        const key=el.dataset.key,item=window.WZ_FAUNA.models[key];
        if(item)openSheet({title:item.label,body:labPane(key,"stats")});
        break;
      }
      case "view-poster": {
        const im = q("poster-modal-img"), box = q("poster-modal");
        if (im) im.src = el.dataset.img || "";
        if (box) box.hidden = false;
        break;
      }
      case "close-poster": { const box = q("poster-modal"); if (box) box.hidden = true; break; }
      case "monster-cat-exact": ui.monsterCatExact = el.dataset.cat; renderMonsterCategoriesExact(); renderMonsterLevels(); renderMonsterList(); break;
      case "monster-level": ui.monsterLevel = el.dataset.lv; ui.monsterPage = 1; renderMonsterLevels(); renderMonsterRegions(); renderMonsterList(); break;
      case "monster-region": ui.monsterRegion = el.dataset.region; ui.monsterPage = 1; renderMonsterLevels(); renderMonsterRegions(); renderMonsterList(); break;
      case "vehicle-page": { const g = el.dataset.group; if (!ui.vehiclePage) ui.vehiclePage = {}; ui.vehiclePage[g] = Math.max(1, (ui.vehiclePage[g] || 1) + (parseInt(el.dataset.delta || "0", 10) || 0)); renderVehicleGroup(g); break; }
      case "stat-filter": ui.statFilter = el.dataset.filter || "全部"; Array.prototype.forEach.call(document.querySelectorAll("[data-action=\"stat-filter\"]"), function (b) { b.classList.toggle("active", b.dataset.filter === ui.statFilter); }); renderStatRows(); break;
      case "monster-page": { const d = parseInt(el.dataset.delta || "0", 10) || 0; ui.monsterPage = (ui.monsterPage || 1) + d; renderMonsterList(); break; }
      case "monster-cat": ui.monsterCat = el.dataset.cat; renderMonsterCats(); renderMonsterList(); break;
      case "monster-zone": ui.monsterZone = el.dataset.zone; renderMonsterZones(); renderMonsterList(); break;
      case "guide-group": ui.guideGroup[el.dataset.type] = el.dataset.group; renderGuideGroups(el.dataset.type); renderGuideRows(el.dataset.type); break;
      case "npc-trade-toggle": {
        const open = !ui.npcTradeOpen[el.dataset.id];
        ui.npcTradeOpen[el.dataset.id] = open;
        document.querySelectorAll('[data-npc-extra="' + el.dataset.id + '"]').forEach(function (row) { row.hidden = !open; });
        el.textContent = open ? "收起" : "展开全部 " + (el.dataset.total || "") + " 条";
        break;
      }
      case "building-region": ui.buildingRegion = el.dataset.region; renderBuildingRegions(); renderBuildingRows(); break;
      case "machine-cat": ui.machineCat = el.dataset.cat; renderMachineCats(); renderMachineList(); break;

      case "add-monster": openMonsterForm(null); break;
      case "edit-monster": openMonsterForm(el.dataset.id); break;
      case "add-machine": openMachineForm(null); break;
      case "edit-machine": openMachineForm(el.dataset.id); break;
      case "delete-monster": {
        if (!confirm("确定删除这条自制怪物资料？此操作不可恢复。")) break;
        state.customMonsters = state.customMonsters.filter(function (x) { return x.id !== el.dataset.id; });
        state.favorites.monsters = state.favorites.monsters.filter(function (x) { return x !== el.dataset.id; });
        saveState(); toast("已删除"); go("#/monsters");
        break;
      }
      case "delete-machine": {
        if (!confirm("确定删除这条自制机器资料？此操作不可恢复。")) break;
        state.customMachines = state.customMachines.filter(function (x) { return x.id !== el.dataset.id; });
        state.favorites.machines = state.favorites.machines.filter(function (x) { return x !== el.dataset.id; });
        saveState(); toast("已删除"); go("#/machines");
        break;
      }
      case "reset-monster": {
        if (!confirm("恢复这条怪物的初始资料？本地补充的内容会被清除。")) break;
        delete state.overrides.monsters[el.dataset.id];
        saveState(); toast("已恢复"); renderMonster(el.dataset.id);
        break;
      }
      case "reset-machine": {
        if (!confirm("恢复这条机器的初始资料？本地补充的内容会被清除。")) break;
        delete state.overrides.machines[el.dataset.id];
        saveState(); toast("已恢复"); renderMachine(el.dataset.id);
        break;
      }
      case "reset-overrides": {
        if (!confirm("清除所有对初始资料的本地修改？自制条目和收藏不受影响。")) break;
        state.overrides = { monsters: {}, machines: {} };
        saveState(); toast("已恢复初始资料"); renderMe();
        break;
      }
      case "clear-custom": {
        if (!confirm("清空所有自制怪物？此操作不可恢复。")) break;
        const ids = state.customMonsters.map(function (x) { return x.id; }).concat(state.customMachines.map(function (x) { return x.id; }));
        state.customMonsters = [];
        state.customMachines = [];
        state.favorites.monsters = state.favorites.monsters.filter(function (x) { return ids.indexOf(x) < 0; });
        state.favorites.machines = state.favorites.machines.filter(function (x) { return ids.indexOf(x) < 0; });
        saveState(); toast("已清空自制条目"); renderMe();
        break;
      }
      case "export": exportBackup(); break;
      case "import": importBackup(); break;
      case "toggle-view": applyViewMode(viewMode() === "pc" ? "mobile" : "pc"); route(); break;
      case "open-me": openMeDrawer(); break;
      case "close-me": closeMeDrawer(); break;
      case "ms-login": openMsLogin(); break;
      case "community-logout":
        fetch("/api/logout", { method: "POST" }).then(function () { loadCommunity(); }).catch(function () { toast("退出失败"); });
        break;
      case "about": aboutSheet(); break;
      case "open-site-changelog": openSiteChangelog(); break;
      default: break;
    }
  }

  /* ---------------- 安装 / PWA ---------------- */
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    ui.installPrompt = e;
  });
  window.addEventListener("appinstalled", function () {
    ui.installPrompt = null;
    toast("已安装到桌面");
  });
  function installApp() {
    if (ui.installPrompt) {
      ui.installPrompt.prompt();
      ui.installPrompt.userChoice.then(function (choice) {
        if (choice && choice.outcome === "accepted") toast("正在安装…");
        ui.installPrompt = null;
      });
    } else {
      installSheet();
    }
  }
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    });
  }

  /* ---------------- Toast ---------------- */
  let toastTimer;
  function toast(msg,undo) {
    const el=q("toast");
    clearTimeout(toastTimer);
    el.textContent=msg;
    const hide=()=>{el.classList.remove("show");el.inert=true;};
    if(typeof undo==="function"){
      const b=document.createElement("button");
      b.type="button"; b.textContent="撤销"; b.id="undo-save";
      b.onclick=()=>{hide();undo()};
      el.appendChild(b);
    }
    el.inert=false;
    el.classList.add("show");
    toastTimer=setTimeout(hide,undo?5000:1900);
  }

  /* ---------------- 启动 ---------------- */
  // 给独立模块（改枪台等）复用顶栏、主题与通用图标
  window.WZ_APP_UI = {
    q: q, esc: esc, icon: icon, renderTopbar: renderTopbar,
    heroClass: heroClass, heroStyle: heroStyle, toast: toast,
    favStar,recipeSection,effectSection,lootSourcesSection,commentsHTML,mountPageComments,go: go, closeSheet: closeSheet, openSheet: openSheet
  };
  function installWatermark() {
    if (document.querySelector(".site-watermark")) return;
    const d = document.createElement("div");
    d.className = "site-watermark";
    d.textContent = "该资料仅供参考，所有资料以官方整合包数据为准";
    document.body.appendChild(d);
  }
  function setupBackTop() {
    if (q("back-top")) return;
    const btn = document.createElement("button");
    btn.id = "back-top";
    btn.className = "back-top";
    btn.type = "button";
    btn.setAttribute("aria-label", "返回顶部");
    btn.innerHTML = '<span aria-hidden="true">↑</span><span class="up-label">回到顶部</span>';
    btn.addEventListener("click", function () {
      try { window.scrollTo({ top: 0, behavior: motion() }); } catch (e) { window.scrollTo(0, 0); }
    });
    document.querySelector(".site-watermark").before(btn);
    function onScroll() {
      const y = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      btn.classList.toggle("show", y > 260);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
  installWatermark();
  setupBackTop();
  function loadBuildingContent() {
    if (!window.WZ_ONLINE || typeof fetch !== "function") return;
    fetch("/api/buildings/content").then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.content) {
        window.WZ_BUILDING_CONTENT = Object.assign({}, window.WZ_BUILDING_CONTENT || {}, d.content);
        if (location.hash.indexOf("#/loot/region/") === 0) route();
      }
    }).catch(function () {});
  }
  if (!q("poster-modal")) {
    const pm = document.createElement("div");
    pm.id = "poster-modal"; pm.className = "poster-modal"; pm.hidden = true;
    pm.innerHTML = '<div class="poster-modal-inner"><button class="poster-modal-close" data-action="close-poster" aria-label="关闭">✕</button><img id="poster-modal-img" alt="原图"></div>';
    pm.addEventListener("click", function (e) { if (e.target === pm) pm.hidden = true; });
    document.body.appendChild(pm);
  }
  applyViewMode(getViewMode());
  catalogRecipes();enableCardStars();
  loadBuildingContent();
  window.addEventListener("hashchange", route);
  applyTheme(getTheme());
  window.WZ_VARIANT_HELPERS = { label: nbtLabel, open: openVariantLocations, currentRec: function () { return ui.currentItemRec; } };
  route();
  if(window.WZ_CRAFT) catalogRecipes();
  else window.addEventListener("load", function(){
    setTimeout(function(){
      if(window.WZ_CRAFT || !window.WZ_ENSURE_CRAFT) return;
      window.WZ_ENSURE_CRAFT().then(function(){ catalogRecipes(); }).catch(function(){});
    }, 1500);
  }, {once:true});
})();

  document.addEventListener('click', function (e) {
    const vitem = e.target.closest('.variant-item');
    if (vitem) {
      const input = document.getElementById('variant-search');
      if (input) {
        const VH = window.WZ_VARIANT_HELPERS; if (!VH) return; input.value = VH.label(vitem.dataset.variant || '');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelectorAll('.variant-item.active').forEach(function (x) { x.classList.remove('active'); });
        vitem.classList.add('active');
      }
      if (window.WZ_VARIANT_HELPERS) window.WZ_VARIANT_HELPERS.open(window.WZ_VARIANT_HELPERS.currentRec(), vitem.dataset.variant || '');
      return;
    }
    const chip = e.target.closest('.variant-chip');
    if (!chip) return;
    const input = document.getElementById('variant-search');
    if (!input) return;
    input.value = chip.textContent.replace(/\s+/g, ' ').replace(/^.*?-\s*/, '').trim();
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
  document.addEventListener('pointerdown', function (e) {
    const row = e.target.closest('.variant-row');
    if (!row || e.target.closest('.variant-chip')) return;
    row.dataset.drag = '1';
    row.dataset.startX = String(e.clientX);
    row.dataset.startScroll = String(row.scrollLeft);
    row.classList.add('dragging');
  });
  document.addEventListener('pointermove', function (e) {
    const row = document.querySelector('.variant-row.dragging');
    if (!row) return;
    row.scrollLeft = Number(row.dataset.startScroll || 0) - (e.clientX - Number(row.dataset.startX || 0));
  });
  document.addEventListener('pointerup', function () {
    document.querySelectorAll('.variant-row.dragging').forEach(function (row) { row.classList.remove('dragging'); });
  });
  document.addEventListener('wheel', function (e) {
    const row = e.target.closest('.variant-row');
    if (!row || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    if (e.ctrlKey || row.scrollWidth<=row.clientWidth) return;
    const x=row.scrollLeft;
    row.scrollLeft += e.deltaY;
    if (row.scrollLeft!==x) e.preventDefault();
  }, { passive: false });
  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'variant-search') return;
    const q = String(e.target.value || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const section = e.target.closest('.section');
    if (!section) return;
    const cards = Array.from(document.querySelectorAll('.source-card'));
    const hasNbtMatch = !!q && cards.some(function (card) { return (card.dataset.nbt || '').replace(/\s+/g, ' ').trim().toLowerCase().indexOf(q) >= 0; });
    cards.forEach(function (card) { card.style.display = (!hasNbtMatch || (card.dataset.nbt || '').replace(/\s+/g, ' ').trim().toLowerCase().indexOf(q) >= 0) ? '' : 'none'; });
    let first = null;
    const vItems = Array.from(section.querySelectorAll('.variant-item'));
    vItems.forEach(function (item) {
      const hit = !q || (item.dataset.search || '').indexOf(q) >= 0;
      item.style.display = hit ? '' : 'none';
      item.classList.remove('flash');
      if (hit && q) { first = first || item; item.classList.add('flash'); }
    });
    const countEl = document.getElementById('variant-count');
    if (countEl) countEl.textContent = (q ? vItems.filter(function (x) { return x.style.display !== 'none'; }).length + ' / ' : '') + vItems.length + ' 种' + (q ? ' · 已筛选' : ' · 可搜索');
    if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });

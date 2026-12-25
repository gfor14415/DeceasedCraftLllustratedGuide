/* 亡者世界 · TACZ 改枪台 */
(function () {
  "use strict";

  const GS = window.WZ_GUNSMITH || { guns: {}, attachments: {}, slots: [], attachmentOrder: {}, counts: {} };
  const GUIDE = window.WZ_GUIDES || { guns: [] };
  const BUILD_KEY = "wz_gunsmith_builds";
  const RECORD_KEY = "wz_gunsmith_records_v1";
  const MAX_RECORDS = 30;
  const UI = function () { return window.WZ_APP_UI || {}; };
  const TIERS = function () { return window.WZ_TIERS_UI || null; };

  const SLOT_ORDER = ["scope", "muzzle", "stock", "grip", "laser", "extended_mag"];
  const SLOT_NAMES = { scope: "瞄具", muzzle: "枪口", get stock(){return state.gunId==="bf1:sw_model3"?"副手":"枪托"}, grip: "握把", laser: "激光", extended_mag: "弹匣 / 弹药" };
  const SLOT_ICONS = { scope: "◎", muzzle: "⌁", stock: "▰", grip: "╱", laser: "◉", extended_mag: "▣" };
  const TYPE_ORDER = ["步枪", "冲锋枪", "手枪", "机枪", "狙击枪", "霰弹枪", "精确射手步枪", "重型武器", "特殊武器", "卡宾枪", "枪械"];

  const STATS = [
    { key: "damage", label: "伤害", unit: "", digits: 1, better: "high", max: 100 },
    { key: "headshot", label: "爆头倍率", unit: "×", digits: 2, better: "high", max: 3 },
    { key: "rpm", label: "射速", unit: "RPM", digits: 0, better: "high", max: 1200 },
    { key: "mag", label: "弹容", unit: "发", digits: 0, better: "high", max: 100 },
    { key: "reload", label: "换弹", unit: "s", digits: 2, better: "low", max: 6 },
    { key: "recoilPitch", label: "垂直后坐力", unit: "", digits: 2, better: "low", max: 3 },
    { key: "recoilYaw", label: "水平后坐力", unit: "", digits: 2, better: "low", max: 3 },
    { key: "inaccStand", label: "腰射散布", unit: "", digits: 2, better: "low", max: 20 },
    { key: "inaccAim", label: "瞄准散布", unit: "", digits: 2, better: "low", max: 10 },
    { key: "aimTime", label: "瞄准时间", unit: "s", digits: 3, better: "low", max: 1.2 },
    { key: "weight", label: "重量", unit: "kg", digits: 2, better: "low", max: 30 },
    { key: "armorIgnore", label: "护甲穿透", unit: "%", digits: 0, better: "high", max: 100, scale: 100 },
    { key: "pierce", label: "穿透", unit: "", digits: 0, better: "high", max: 5 },
    { key: "speed", label: "枪口初速", unit: "m/s", digits: 0, better: "high", max: 1200 },
    { key: "range", label: "有效射程", unit: "m", digits: 0, better: "high", max: 200 },
  ];

  const PRESETS = [
    { id: "hipfire", name: "冲锋腰射", desc: "低散布、快开镜，适合室内和尸群近战", accent: "#7ea8c9" },
    { id: "range", name: "远距点射", desc: "瞄准散布与后坐力优先，适合步枪/狙击", accent: "#7fc79a" },
    { id: "penetration", name: "穿透穿甲", desc: "优先 FMJ / 穿甲弹与高穿透枪口", accent: "#e0a94a" },
    { id: "control", name: "稳定压枪", desc: "优先降低垂直/水平后坐力", accent: "#b09acb" },
    { id: "stealth", name: "消音潜行", desc: "消音器 + 低散布，降低枪声传播", accent: "#e07a5f" },
  ];

  const guideGuns = (GUIDE.guns || []).slice();
  const guideById = {};
  guideGuns.forEach(function (g) { guideById[g.id] = g; });

  let state = {
    gunId: "",
    attachments: {},
    modal: null,
    gunQuery: "",
    gunType: "全部",
    attQuery: "",
  };

  function esc(s) {
    const f = UI().esc;
    if (f) return f(s);
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function icon(name, size) {
    const f = UI().icon;
    return f ? f(name, size) : "";
  }
  function topbar(opts) { if (UI().renderTopbar) UI().renderTopbar(opts); }
  function heroClass(k) { return UI().heroClass ? UI().heroClass(k) : ""; }
  function heroStyle(k) { return UI().heroStyle ? UI().heroStyle(k) : ""; }
  function toast(msg) { if (UI().toast) UI().toast(msg); }

  function fmt(v, digits) {
    if (v == null || isNaN(v)) return "—";
    const n = Number(v);
    if (!isFinite(n)) return "—";
    return n.toFixed(digits == null ? 1 : digits).replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1");
  }
  function pct(n) { return (n > 0 ? "+" : "") + Math.round(n) + "%"; }

  function saveBuilds(obj) {
    try { localStorage.setItem(BUILD_KEY, JSON.stringify(obj)); } catch (e) {}
  }
  function loadBuilds() {
    try { return JSON.parse(localStorage.getItem(BUILD_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function buildFor(gunId) {
    const all = loadBuilds();
    return cleanBuild(gunId, all[gunId]);
  }
  function persistBuild() {
    if (!state.gunId) return;
    const all = loadBuilds();
    all[state.gunId] = cleanBuild(state.gunId, state.attachments);
    saveBuilds(all);
  }
  function loadRecords() {
    try { return JSON.parse(localStorage.getItem(RECORD_KEY) || "[]").filter(r=>r && gunData(r.gunId)).map(r=>({...r,attachments:cleanBuild(r.gunId,r.attachments)})); } catch (e) { return []; }
  }
  function saveRecords(list) {
    try { localStorage.setItem(RECORD_KEY, JSON.stringify(list)); } catch (e) {}
  }
  function recordsFor(gunId) {
    return loadRecords().filter(function (r) { return r.gunId === gunId; });
  }
  function recordName() {
    const gd = guideGun(state.gunId) || gunData(state.gunId) || {};
    const d = new Date();
    const pad = function (n) { return n < 10 ? "0" + n : String(n); };
    return (gd.name || "枪械") + " " + (d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }
  function addRecord(name, source, atts, gunId) {
    const gid = gunId || state.gunId;
    if (!gid) return null;
    const list = loadRecords();
    const rec = {
      id: "rec_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      gunId: gid,
      name: String(name || recordName()).slice(0, 60),
      attachments: cleanBuild(gid, atts || state.attachments),
      source: source || "手动存档",
      createdAt: new Date().toISOString(),
    };
    list.unshift(rec);
    const same = list.filter(function (r) { return r.gunId === gid; });
    if (same.length > MAX_RECORDS) {
      const drop = new Set(same.slice(MAX_RECORDS).map(function (r) { return r.id; }));
      saveRecords(list.filter(function (r) { return !drop.has(r.id); }));
    } else saveRecords(list);
    return rec;
  }
  function deleteRecord(id) {
    saveRecords(loadRecords().filter(function (r) { return r.id !== id; }));
  }
  function loadRecord(id) {
    const rec = loadRecords().filter(function (r) { return r.id === id; })[0];
    if (!rec) return false;
    state.gunId = rec.gunId;
    state.attachments = Object.assign({}, rec.attachments || {});
    persistBuild();
    return true;
  }

  /* ---------- 改枪分享码 ---------- */
  function utf8ToB64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return btoa(bin);
  }
  function b64ToUtf8(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function encodeBuildCode(gunId, atts, note) {
    atts = cleanBuild(gunId, atts);
    const gunList = GS.shareGuns || Object.keys(GS.guns || {}).sort();
    const attList = GS.shareAtts || Object.keys(GS.attachments || {}).sort();
    const slotList = (GS.slots || []).map(function (x) { return x.id; });
    const gi = gunList.indexOf(gunId);
    if (gi < 0) return "WZG1-" + utf8ToB64(JSON.stringify({ v: 1, g: gunId, a: atts || {}, n: note || "" }));
    let body = gi.toString(36) + "-";
    slotList.forEach(function (slot) {
      const id = atts && atts[slot];
      const ai = attList.indexOf(id);
      if (ai >= 0) body += slotList.indexOf(slot).toString(36) + ai.toString(36).padStart(2, "0");
    });
    return "WZG2-" + body;
  }
  function decodeBuildCode(code) {
    const text = String(code || "").trim();
    if (text.indexOf("WZG2-") === 0) {
      const gunList = GS.shareGuns || Object.keys(GS.guns || {}).sort();
      const attList = GS.shareAtts || Object.keys(GS.attachments || {}).sort();
      const slotList = (GS.slots || []).map(function (x) { return x.id; });
      const parts = text.slice(5).split("-");
      const gunId = gunList[parseInt(parts[0], 36)];
      if (!gunId) return null;
      const attachments = {};
      const body = parts[1] || "";
      for (let i = 0; i + 3 <= body.length; i += 3) {
        const slot = slotList[parseInt(body[i], 36)];
        const att = attList[parseInt(body.slice(i + 1, i + 3), 36)];
        if (installable(gunId,slot,att)) attachments[slot] = att;
      }
      const gs = gunData(gunId) || {};
      const gd = guideGun(gunId) || {};
      return { gunId: gunId, gunName: gd.name || gs.name || gunId, attachments: attachments, note: "" };
    }
    if (text.indexOf("WZG1-") !== 0) return null;
    let b64 = text.slice(5).replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4) b64 += "=";
    let obj;
    try { obj = JSON.parse(b64ToUtf8(b64)); } catch (e) { return null; }
    if (!obj || obj.v !== 1 || typeof obj.g !== "string") return null;
    const gs = gunData(obj.g);
    const gd = guideGun(obj.g);
    const gun = gs || gd;
    if (!gun) return null;
    const atts = cleanBuild(obj.g, obj.a);
    return { gunId: obj.g, gunName: (gd && gd.name) || (gs && gs.name) || obj.g, attachments: atts, note: obj.n || "" };
  }
  function describeBuild(gunId, atts) {
    atts = cleanBuild(gunId, atts);
    const gs = gunData(gunId);
    const gd = guideGun(gunId);
    if (!gs && !gd) return null;
    const parts = [];
    SLOT_ORDER.forEach(function (slot) {
      const a = attData((atts || {})[slot]);
      if (a) parts.push({ slot: slot, slotName: SLOT_NAMES[slot] || slot, name: a.name });
    });
    return {
      gunId: gunId,
      gunName: (gd && gd.name) || (gs && gs.name) || gunId,
      parts: parts,
      stats: calc(gs || {}, atts || {})
    };
  }
  function importBuildCode(code) {
    const payload = decodeBuildCode(code);
    if (!payload) return null;
    const all = loadBuilds();
    all[payload.gunId] = Object.assign({}, payload.attachments);
    saveBuilds(all);
    state.gunId = payload.gunId;
    state.attachments = Object.assign({}, payload.attachments);
    addRecord(payload.note || ("分享码导入 " + recordName()), "分享码导入", payload.attachments, payload.gunId);
    return payload;
  }

  function gunData(id) {
    return (GS.guns || {})[id] || null;
  }
  function guideGun(id) {
    return guideById[id] || null;
  }
  function attData(id) {
    return (GS.attachments || {})[id] || null;
  }
  function mergedAtt(gun, att) {
    if (!gun || !att) return att;
    const ex = (gun.exclusive || {})[att.id];
    return ex ? Object.assign({}, att, ex, { mods: (att.mods || []).concat(ex.mods || []) }) : att;
  }

  // TaCZ range profile. Base damage for the first distance segment replaces
  // bullet.damage before fire mode adjustments, then attachments are applied.
  const shotProfiles = {"bf1:liu":{"burst":{"damage":-5,"rpm":240,"head_shot_multiplier":-0.25}},"bf1:vg15":{"semi":{"damage":1,"rpm":-311,"armor_ignore":0.05,"head_shot_multiplier":0.2}},"bf1:zk383":{"burst":{"damage":-1.5,"rpm":206,"armor_ignore":-0.1,"head_shot_multiplier":-0.16},"semi":{"armor_ignore":0.05,"head_shot_multiplier":0.1}},"tacz:b93r":{"semi":{"head_shot_multiplier":0.25}},"tacz:fn_fal":{"auto":{"damage":-2,"rpm":300,"armor_ignore":-0.1,"head_shot_multiplier":-0.3}},"tacz:hcar":{"burst":{"damage":-2,"head_shot_multiplier":-0.25}},"tacz:hk_g3":{"auto":{"damage":-1,"rpm":200,"armor_ignore":-0.2,"head_shot_multiplier":-0.25}},"tacz:hk_mk23":{"burst":{"rpm":250,"head_shot_multiplier":-0.5}},"tacz:mk14":{"auto":{"damage":-3,"rpm":380,"armor_ignore":-0.2,"head_shot_multiplier":-0.25}},"tacz:p90":{"burst":{"damage":0.5,"head_shot_multiplier":-0.25}},"tacz:qr_24":{"burst":{"head_shot_multiplier":-0.25}},"tacz:spas_12":{"burst":{"damage":-8,"armor_ignore":-0.1}},"tacz:spr15hb":{"semi":{"damage":1,"rpm":-400,"head_shot_multiplier":0.25}},"tacz:type_81":{"semi":{"damage":2,"rpm":-330,"head_shot_multiplier":0.25}}};
  const sourceStats = new WeakMap(), selectedModes = new Map();
  function rangeProfile(gun,mode) {
    if(!sourceStats.has(gun)){
      sourceStats.set(gun,{
        damage:Number(gun.damageAdjust?.[0]?.damage??gun.damage??0),
        rpm:Number(gun.rpm??0),armorIgnore:Number(gun.armorIgnore??0),
        headshot:Number(gun.headshot??1)
      });
    }
    const original=sourceStats.get(gun),which=mode??selectedModes.get(gun.id)??gun.fireModes?.[0];
    const add=shotProfiles[gun.id]?.[which]||{};
    return {
      damage:Math.max(0,original.damage+(add.damage??0)),
      rpm:Math.max(1,original.rpm+(add.rpm??0)),
      armorIgnore:original.armorIgnore+(add.armor_ignore??0),
      headshot:Math.max(0,original.headshot+(add.head_shot_multiplier??0))
    };
  }
  const catalog=window.WZ_GUNSMITH?.guns||{};
  for(const gun of Object.values(catalog))Object.assign(gun,rangeProfile(gun,gun.fireModes?.[0]));
  for(const entry of window.WZ_GUIDES?.guns||[]){
    const gun=catalog[entry.id];
    if(gun){entry.damage=gun.damage;entry.rpm=gun.rpm;entry.headshot=gun.headshot;entry.armorIgnore=gun.armorIgnore}
  }
  function setRangeMode(id,mode,selected){
    const gun=gunData(id);if(!gun?.fireModes?.includes(mode))return;
    selectedModes.set(id,mode);
    const bench=document.querySelector('.gs-dock wz-arms'),table=document.querySelector('.gs-stat-table');
    if(!bench||bench.dataset.key!==id||!table)return;
    const header=table.querySelector('.gs-stat-header');if(!header)return;
    table.replaceChildren(header);
    table.insertAdjacentHTML('beforeend',statRows(calc(gun,{},mode),calc(gun,selected||{},mode)));
  }

  function calc(gun, selected, mode) {
    if (!gun) return { damage: 0, rpm: 0, mag: 0, reload: 0, recoilPitch: 0, recoilYaw: 0,
      inaccStand: 0, inaccAim: 0, aimTime: 0, weight: 0, armorIgnore: 0, pierce: 0, speed: 0, range: 0, silence: 0 };
    const shot = rangeProfile(gun, mode);
    let damage = shot.damage;
    let rpm = shot.rpm;
    let mag = +gun.mag || 0;
    let weight = +gun.weight || 0;
    let adsAdd = 0, adsMult = 1;
    let recoilPitch = +gun.recoilPitch || 0;
    let recoilYaw = +gun.recoilYaw || 0;
    let inaccStand = +((gun.inaccuracy || {}).stand) || 0;
    let inaccAim = +((gun.inaccuracy || {}).aim) || 0;
    let armorIgnore = shot.armorIgnore;
    let pierce = +gun.pierce || 0;
    let speed = +gun.speed || 0;
    let range = +gun.range || 0;
    let headshot = shot.headshot;
    let silence = 0;
    let magLevel = 0;
    let flags = [];

    SLOT_ORDER.forEach(function (slot) {
      const id = selected[slot];
      if (!id) return;
      const a = mergedAtt(gun, attData(id));
      if (!a) return;
      weight += +a.weight || 0;
      adsAdd += +a.adsAdd || 0;
      adsMult *= +a.adsMult || 1;
      recoilPitch *= +a.recoilPitchMult || 1;
      recoilYaw *= +a.recoilYawMult || 1;
      inaccStand *= +a.inaccMult || 1;
      inaccAim *= +a.aimInaccMult || 1;
      damage *= +a.damageMult || 1;
      rpm *= +a.rpmMult || 1;
      speed *= +a.ammoSpeedMult || 1;
      if (a.armorIgnoreMult) armorIgnore *= a.armorIgnoreMult;
      if (a.armorIgnoreAdd) armorIgnore += a.armorIgnoreAdd;
      if (a.pierceAdd) pierce += a.pierceAdd;
      if (a.rangeMult) range *= a.rangeMult;
      if (a.rangeAdd) range += a.rangeAdd;
      if (a.headshotMult) headshot *= a.headshotMult;
      if (a.silenceAdd) silence += a.silenceAdd;
      if (a.magLevel) magLevel = Math.max(magLevel, a.magLevel);
      if (a.armorIgnoreSpecial) flags.push("穿甲特殊");
      if (a.pierceSpecial) flags.push("穿透特殊");
      if (a.rangeSpecial) flags.push("射程特殊");
      if (a.headshotSpecial) flags.push("爆头特殊");
    });
    if (magLevel && Array.isArray(gun.extendedMag) && gun.extendedMag[magLevel - 1] != null) {
      mag = +gun.extendedMag[magLevel - 1] || mag;
    }
    armorIgnore = Math.max(0, Math.min(1, armorIgnore));
    return {
      damage: damage, rpm: rpm, mag: mag, reload: +gun.reloadTactical || 0,
      recoilPitch: recoilPitch, recoilYaw: recoilYaw,
      inaccStand: inaccStand, inaccAim: inaccAim,
      aimTime: (Number(gun.aimTime) || 0) * adsMult + adsAdd,
      weight: weight, armorIgnore: armorIgnore, pierce: pierce,
      speed: speed, range: range, headshot: headshot, silence: silence,
      flags: Array.from(new Set(flags)),
    };
  }

  function statValue(stats, def) {
    let v = stats[def.key] || 0;
    if (def.scale) v *= def.scale;
    return v;
  }
  function statClass(base, cur, better) {
    const eps = 0.0001;
    if (Math.abs(cur - base) < eps) return "same";
    const good = better === "high" ? cur > base : cur < base;
    return good ? "good" : "bad";
  }
  function deltaText(base, cur, def) {
    const d = cur - base;
    if (Math.abs(d) < 0.0001) return "±0";
    const sign = d > 0 ? "+" : "−";
    return sign + fmt(Math.abs(d), def.digits);
  }
  function statRows(base, cur) {
    return STATS.map(function (def) {
      const b = statValue(base, def);
      const c = statValue(cur, def);
      const cls = statClass(b, c, def.better);
      const width = Math.max(0, Math.min(100, (c / (def.max || 1)) * 100));
      const baseWidth = Math.max(0, Math.min(100, (b / (def.max || 1)) * 100));
      // 配件带来的那一段单独画：改善绿、变差红（方向看 def.better，跟「变化」列同一套判定）。
      // 后坐力 / 散布 / 瞄速 / 重量这些越低越好的指标，被配件压下去时是绿条。
      const lo = Math.min(width, baseWidth);
      const hi = Math.max(width, baseWidth);
      const deltaWidth = hi - lo;
      const deltaBar = cls === "same" || deltaWidth < 0.4 ? "" :
        '<i class="' + cls + '" style="left:' + lo + '%;width:' + deltaWidth + '%"></i>';
      return '<div class="gs-stat-row">' +
        '<div class="gs-stat-label">' + esc(def.label) + '</div>' +
        '<div class="gs-stat-base">' + fmt(b, def.digits) + '</div>' +
        '<div class="gs-stat-value ' + cls + '">' + fmt(c, def.digits) + '<span>' + esc(def.unit) + '</span></div>' +
        '<div class="gs-stat-delta ' + cls + '">' + deltaText(b, c, def) + '</div>' +
        '<div class="gs-stat-bar"><i class="base" style="width:' + lo + '%"></i>' + deltaBar +
        '<b style="left:' + baseWidth + '%"></b></div>' +
        '</div>';
    }).join("");
  }

  function typeOptions() {
    const present = new Set(["全部"]);
    guideGuns.forEach(function (g) {
      const t = (gunData(g.id) || {}).type || g.type || "枪械";
      present.add(t);
    });
    return Array.from(present).sort(function (a, b) {
      if (a === "全部") return -1;
      if (b === "全部") return 1;
      const ia = TYPE_ORDER.indexOf(a), ib = TYPE_ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  }

  function fireBadges(gs) {
    const labels = (gs && gs.fireModeLabels) || [];
    const bolt = gs && gs.boltLabel ? ['<span class="gs-badge bolt">' + esc(gs.boltLabel) + '</span>'] : [];
    return labels.map(function (x) { return '<span class="gs-badge fire">' + esc(x) + '</span>'; }).join("") + bolt.join("");
  }
  function fireText(gs) {
    const labels = ((gs && gs.fireModeLabels) || []).slice();
    if (gs && gs.bolt === "manual_action") labels.push("手动上膛");
    return labels.join(" / ");
  }

  function gunCard(g) {
    const gs = gunData(g.id);
    const modes = gs ? (fireText(gs) || g.type || "枪械") : (g.type || "枪械");
    const T = TIERS();
    const tierMinis = T && T.available() ? '<span class="gs-tier-minis">' + T.mini(g.id) + '</span>' : "";
    return '<button class="gs-gun-card" data-gs-action="open" data-gun-id="' + esc(g.id) + '">' +
      '<div class="gs-gun-thumb">' + gunImg(g, gs, 76) + '</div>' +
      '<div class="gs-gun-body"><div class="gs-gun-name">' + esc(g.name || (gs && gs.name) || g.id) + '</div>' +
      '<div class="gs-gun-sub"><span class="gs-sub-text">' + esc((gs && gs.type) || g.type || "枪械") + ' · ' + esc(modes) + '</span>' + tierMinis + '</div>' +
      '<div class="gs-gun-stats"><span>伤害 <b>' + fmt(gs ? gs.damage : g.damage, 1) + '</b></span><span>RPM <b>' + fmt(gs ? gs.rpm : g.rpm, 0) + '</b></span><span>弹容 <b>' + ((gs && gs.magLabel) ? esc(gs.magLabel) : fmt(gs ? gs.mag : g.mag, 0)) + '</b></span></div></div>' +
      '<span class="gs-gun-arrow">' + icon("chevron", 16) + '</span></button>';
  }
  function gunImg(g, gs, size) {
    const src = g.image || (gs && gs.image) || "";
    if (src) return '<img loading="lazy" src="' + esc(src) + '" alt="' + esc(g.name) + '" onerror="this.style.display=\'none\'">';
    return '<span class="gs-fallback">' + icon("gun", Math.round(size * 0.55)) + '</span>';
  }

  function renderHub() {
    const UIx = UI();
    if (UIx.closeSheet) UIx.closeSheet(true);
    closeModal();
    state.modal = null;
    topbar({ back: "#/gear", title: "改枪台", sub: "TACZ 配件 / 数值 / 推荐" });
    document.title = "改枪台 · 亡者世界";
    const types = typeOptions();
    const total = guideGuns.length;
    const attCount = Object.keys(GS.attachments || {}).length;
    const list = guideGuns.filter(function (g) {
      const gs = gunData(g.id) || {};
      return state.gunType === "全部" || (gs.type || g.type) === state.gunType;
    }).filter(function (g) {
      const q = state.gunQuery.toLowerCase();
      if (!q) return true;
      const gs = gunData(g.id) || {};
      return [g.name, g.id, gs.name, gs.type, (gs.fireModeLabels || []).join(" ")].join(" ").toLowerCase().indexOf(q) >= 0;
    });
    const view = UIx.q ? UIx.q("view") : document.getElementById("view");
    view.innerHTML =
      '<div class="detail-hero ' + heroClass("guns") + '"' + heroStyle("guns") + '><h1>改枪台</h1>' +
      '<div class="meta"><span class="badge">' + total + ' 把枪</span><span class="badge">' + attCount + ' 个配件</span><span class="badge">前后对比</span></div>' +
      '<div class="hero-desc" style="margin-top:10px">按 TACZ 的 index / data 还原枪械数值与配件槽位。选枪后可以装配瞄具、枪口、枪托、握把、激光和弹匣/弹药，实时查看伤害、射速、弹容、散布、后坐力等变化。</div></div>' +
      '<div class="section"><div class="gs-toolbar">' +
      '<div class="gs-search"><span>' + icon("search", 18) + '</span><input id="gs-gun-search" type="search" placeholder="搜索枪械名称 / 类型 / 开火模式" value="' + esc(state.gunQuery) + '"></div>' +
      '<div class="gs-chiprow">' + types.map(function (t) {
        return '<button class="chip ' + (state.gunType === t ? "active" : "") + '" data-gs-action="gun-type" data-type="' + esc(t) + '">' + esc(t) + '</button>';
      }).join("") + '</div></div>' +
      '<div class="gs-gun-grid" id="gs-gun-grid"></div></div>' +
      '<div class="section"><button class="btn ghost block" data-go="#/gear/guntable">枪械数据表（伤害 / RPM / 弹容 / 弹药）</button></div>' +
      '<div class="section"><div class="guide-note">' + icon("info", 18) + '<div>数值来自 TACZ 的枪械/配件文件；不同枪包与整合包版本可能有差异，以游戏内 Z 键面板为准。</div></div></div>';
    const grid = UIx.q ? UIx.q("gs-gun-grid") : document.getElementById("gs-gun-grid");
    if (!grid) return;
    if (!list.length) {
      grid.innerHTML = '<div class="empty"><div class="em-title">没有找到枪械</div><div class="em-sub">换个关键词或类型试试。</div></div>';
      return;
    }
    const L = window.WZ_LAZY;
    if (L && L.list) L.list(grid, list, gunCard);
    else grid.innerHTML = list.map(gunCard).join("");
  }

  function slotCard(gun, slot, att) {
    const a = att ? mergedAtt(gun, att) : null;
    /* 槽位一行一个：修正值用 chip 全列出来（最多 6 条），不再截成「a · b · c」 */
    const mods = a ? (a.mods || []).slice(0, 6) : [];
    const modsHTML = mods.length
      ? '<div class="gs-slot-mods">' + mods.map(function (m) { return '<span class="gs-slot-mod">' + esc(m) + '</span>'; }).join("") + '</div>'
      : (a ? '<div class="gs-slot-mods none">无数值修正</div>' : "");
    return '<button class="gs-slot ' + (a ? "filled" : "") + '" data-gs-action="slot" data-slot="' + esc(slot) + '">' +
      '<div class="gs-slot-head"><span>' + esc(SLOT_NAMES[slot] || slot) + '</span><span class="gs-slot-plus">' + (a ? "更换" : "+ 安装") + '</span></div>' +
      '<div class="gs-slot-main">' + (a ? attIcon(a, 46) + '<div><div class="gs-slot-name">' + esc(a.name) + '</div>' + modsHTML + '</div>' : '<div class="gs-slot-empty">' + SLOT_ICONS[slot] + ' 未安装</div>') + '</div>' +
      '</button>';
  }

  function renderWorkspace(gunId, keep=false) {
    const UIx = UI();
    closeModal();
    const g = guideGun(gunId);
    const gs = gunData(gunId);
    if (!g && !gs) {
      renderHub();
      return;
    }
    const item = Object.assign({}, gs || {}, g || {});
    if (!state.gunId || state.gunId !== gunId) {
      state.gunId = gunId;
      state.attachments = buildFor(gunId);
    }
    state.modal = null;
    topbar({ back: "#/gear/gunsmith",actions:[UI().favStar("guns",item.id,item.name)], title: item.name || "改枪台", sub: (gs ? gs.type : item.type) || "改枪" });
    document.title = (item.name || "改枪台") + " · 改枪台";
    const base = calc(gs || {}, {});
    const cur = calc(gs || {}, state.attachments);
    const allow = (gs && gs.allow) || [];
    const slots = SLOT_ORDER.filter(function (s) { return allow.indexOf(s) >= 0; });
    const view = UIx.q ? UIx.q("view") : document.getElementById("view");
    const modes = fireBadges(gs);
    const builds = loadBuilds();
    const recs = recordsFor(gunId);
    const hasSaved = Object.prototype.hasOwnProperty.call(builds, gunId);
    const saved = cleanBuild(gunId, builds[gunId]);
    const dirty = !hasSaved || JSON.stringify(saved) !== JSON.stringify(state.attachments);
    const workspaceHTML =
      '<div class="gs-head">' +
        '<div class="gs-head-icon">' + gunImg(item, gs, 92) + '</div>' +
        '<div class="gs-head-body"><div class="gs-kicker">' + esc((gs && gs.type) || item.type || "枪械") + '</div><h1>' + esc(item.name || gunId) + '</h1>' +
        '<div class="gs-badges">' + modes + ((TIERS() && TIERS().available()) ? '<span class="gs-tier-minis">' + TIERS().mini(gunId, true) + '</span>' : "") + '</div>' +
        '<div class="gs-head-ammo">' + esc((gs && gs.ammoName) || item.ammo || "—") + (gs && gs.bulletAmount > 1 ? " · " + gs.bulletAmount + " 弹丸" : "") + '</div></div>' +
        '<button class="gs-switch" data-gs-action="gun-picker">换枪</button>' +
      '</div>' +
      '<div class="gs-actions"><button class="gs-btn" data-gs-action="reset">' + icon("trash", 16) + ' 清空配件</button>' +
        '<button class="gs-btn primary" data-gs-action="save">' + icon("check", 16) + (dirty ? " 保存当前方案" : " 当前已保存") + '</button>' +
        '<button class="gs-btn" data-gs-action="preset" data-preset="recommended">推荐方案</button>' +
        '<button class="gs-btn" data-gs-action="share-code">' + icon("share", 16) + ' 分享码</button>' +
        '<button class="gs-btn" data-gs-action="import-code">' + icon("download", 16) + ' 导入码</button></div>' +
              '<div class="gs-dock'+(slots.length?'':' gs-plain')+'"><wz-arms data-type="guns" data-key="'+esc(gunId)+'" data-build="'+esc(JSON.stringify(state.attachments))+'"></wz-arms>' +
      (slots.length?'<div class="gs-rack" aria-label="兼容配件"></div>':'')+'</div>' +
'<div class="gs-bench-grid">' +
        '<div class="gs-bench-col"><div class="section"><div class="section-head"><div class="section-title">配件槽位</div><div class="gs-sub">' + slots.length + ' 个可用槽位</div></div>' +
          (slots.length ? '<div class="gs-slots">' + slots.map(function (s) { return slotCard(gs || {}, s, attData(state.attachments[s])); }).join("") + '</div>' : '<div class="guide-note">' + icon("info", 18) + '<div>这把枪没有可选配件。</div></div>') +
        (slots.some(k=>window.WZ_CRAFT?.recipes[state.attachments[k]])?'<div class="craft-tabs">'+slots.map(k=>{
           const id=state.attachments[k];
           return window.WZ_CRAFT.recipes[id]?'<button data-go="#/me/recipes/'+encodeURIComponent(id)+'">'+esc(SLOT_NAMES[k]||k)+'配方</button>':'';
         }).join('')+'</div>':'')+
        '</div></div>' +
        '<div class="gs-bench-col"><div class="section"><div class="section-head"><div class="section-title">枪械数值</div><div class="gs-legend"><span class="good">绿=改善</span><span class="bad">红=变差</span></div></div>' +
          '<div class="gs-stat-table"><div class="gs-stat-header"><span>项目</span><span>基础</span><span>当前</span><span>变化</span><span></span></div>' + statRows(base, cur) + '</div>' +
          (cur.flags.length ? '<div class="gs-flags">特殊修正：' + cur.flags.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join("") + '</div>' : "") +
          '<div class="gs-note">后坐力为 TACZ 后坐力曲线的峰值；散布为对应姿态的基础值。护甲穿透按百分比显示。</div></div>' +
        '</div>' +
      '</div>' +
      gunInfoSections(item) +
      '<div class="section"><div class="section-head"><div class="section-title">方案记录库</div><div class="gs-sub">' + recs.length + ' 条 · 手动存档</div></div>' +
        '<div class="gs-record-actions"><button class="gs-btn" data-gs-action="save-record">' + icon("check", 16) + ' 保存当前为记录</button><span class="gs-record-hint">当前方案自动保存；记录库可保留多套并区分来源</span></div>' +
        (recs.length ? '<div class="gs-records">' + recs.map(function (r) {
          const d = new Date(r.createdAt);
          const when = isNaN(d.getTime()) ? "" : (d.getMonth() + 1) + "-" + (d.getDate() < 10 ? "0" : "") + d.getDate() + " " + (d.getHours() < 10 ? "0" : "") + d.getHours() + ":" + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes();
          const n = Object.keys(r.attachments || {}).length;
          return '<div class="gs-record"><div class="gs-record-main"><b>' + esc(r.name) + '</b><small>' + esc(when) + " · " + esc(r.source) + " · " + n + ' 件</small></div>' +
            '<button class="gs-record-btn" data-gs-action="load-record" data-record-id="' + esc(r.id) + '">载入</button>' +
            '<button class="gs-record-btn danger" data-gs-action="delete-record" data-record-id="' + esc(r.id) + '">删除</button></div>';
        }).join("") + '</div>' : '<div class="guide-note">' + icon("info", 18) + '<div>还没有手动存档。点「保存当前为记录」把当前配件组合存进记录库；分享码导入也会自动留档。</div></div>') +
      '</div>' +
      '<div class="section"><div class="section-head"><div class="section-title">推荐方案</div><div class="gs-sub">一键装配，可再手动调整</div></div><div class="gs-presets">' +
        PRESETS.map(function (p) {
          const picked = pickPreset(gs || {}, p.id);
          const names = Object.keys(picked).map(function (s) { return attData(picked[s]); }).filter(Boolean).map(function (a) { return a.name; });
          return '<div class="gs-preset" style="--gs-accent:' + p.accent + '"><div class="gs-preset-head"><b>' + esc(p.name) + '</b><span>' + names.length + ' 件</span></div>' +
            '<div class="gs-preset-desc">' + esc(p.desc) + '</div><div class="gs-preset-name">' + esc(names.join(" · ") || "当前枪械没有匹配配件") + '</div>' +
            '<button class="gs-preset-btn" data-gs-action="apply-preset" data-preset="' + p.id + '"' + (names.length ? "" : " disabled") + '>装配这套</button></div>';
        }).join("") + '</div></div>' +
      '<div class="section"><div class="guide-note">' + icon("info", 18) + '<div>配件按槽位和标签初筛，转接件、专属修正和实际数值请在游戏内核对。当前方案会保存在本机。</div></div></div>';
    if(keep&&updateDock(gunId,workspaceHTML))return;
    view.innerHTML=workspaceHTML;
    if(slots.length)openAttachPicker(slots[0]);
    if (UIx.mountPageComments) UIx.mountPageComments("gun", item.id);
  }

  /* 枪械库删掉之后，原本只在枪械详情页出现的「作用 / 合成材料 / 可搜刮建筑」搬到这里。
     分区渲染直接复用 app.js 的 WZ_APP_UI（recipeSection / effectSection / lootSourcesSection），
     没有再写一份。 */
  function gunInfoSections(item) {
    const A = UI();
    if (!A.recipeSection || !item) return "";
    let h = "";
    if (A.effectSection) h += A.effectSection(item.effect, "定位 / 作用", item.description ? "背景：" + item.description : "");
    h += A.recipeSection(item.recipe, "合成材料");
    if (A.lootSourcesSection && item.id) h += A.lootSourcesSection([item.id], 6);
    if (A.commentsHTML) h += A.commentsHTML("gun", item.id);
    return h;
  }

  function attIcon(a, size) {
    if (a.image) return '<img class="gs-att-img" loading="lazy" src="' + esc(a.image) + '" alt="' + esc(a.name) + '" style="width:' + size + 'px;height:' + size + 'px" onerror="this.style.display=\'none\'">';
    return '<span class="gs-att-fallback" style="width:' + size + 'px;height:' + size + 'px">' + (SLOT_ICONS[a.type] || "▣") + '</span>';
  }

  // 'fits' is the expanded union of the pack's allow_attachments tags.
  // A missing tag has no matches. Keep factory parts only on their listed guns.
  const optionsFor = new Map();
  for (const gun of Object.values(GS.guns)) {
    const options = new Map();
    for (const id of gun.fits || []) {
      const part = GS.attachments[id];
      if (!part || !gun.allow?.includes(part.type)) continue;
      const builtin = gun.builtin?.[part.type];
      if (part.hidden && !builtin?.attachments?.includes(id)) continue;
      if (!options.has(part.type)) options.set(part.type, new Set());
      options.get(part.type).add(id);
    }
    optionsFor.set(gun.id, options);
    gun.allow = (gun.allow || []).filter(slot => options.has(slot));
    gun.fits = Array.from(options.values()).flatMap(ids => Array.from(ids));
  }
  function installable(gunId, slot, id) {
    return optionsFor.get(gunId)?.get(slot)?.has(id) === true;
  }
  function cleanBuild(gunId, raw) {
    const clean = {};
    for (const slot of SLOT_ORDER) {
      if (installable(gunId, slot, raw?.[slot])) clean[slot] = raw[slot];
    }
    return clean;
  }

  function isMeleeOnly(a) {
    if (!a.meleeDamage) return false;
    const changed = function (v) { return v != null && Math.abs(v - 1) > 0.0001; };
    return !changed(a.recoilPitchMult) && !changed(a.recoilYawMult) && !changed(a.inaccMult) &&
      !changed(a.aimInaccMult) && !(a.adsAdd || 0) && !changed(a.adsMult) && !(a.magLevel || 0);
  }

  function pickPreset(gun, presetId) {
    const picked = {};
    const allow = gun.allow || [];
    allow.forEach(function (slot) {
      const ids = ((GS.attachmentOrder || {})[slot] || []).filter(function (id) {
        const a = attData(id);
        return installable(gun.id, slot, id) && !isMeleeOnly(a);
      });
      let best = null, bestScore = -1e9;
      ids.forEach(function (id) {
        const a = mergedAtt(gun, attData(id));
        const score = scoreAttachment(a, slot, presetId);
        if (score > bestScore) { bestScore = score; best = id; }
      });
      if (best) picked[slot] = best;
    });
    return picked;
  }

  function scoreAttachment(a, slot, presetId) {
    const inacc = (1 - (a.inaccMult == null ? 1 : a.inaccMult)) * 100;
    const aim = (1 - (a.aimInaccMult == null ? 1 : a.aimInaccMult)) * 100;
    const rp = (1 - (a.recoilPitchMult == null ? 1 : a.recoilPitchMult)) * 100;
    const ry = (1 - (a.recoilYawMult == null ? 1 : a.recoilYawMult)) * 100;
    const dmg = ((a.damageMult == null ? 1 : a.damageMult) - 1) * 100;
    const rpm = ((a.rpmMult == null ? 1 : a.rpmMult) - 1) * 100;
    const weight = -(a.weight || 0);
    const ads = -(a.adsAdd || 0) * 100;
    const zoom = +a.zoom || 1;
    let score = 0;
    if (presetId === "hipfire") {
      score = inacc * 3 + aim * 1.4 + ads * 0.8 + weight * 0.5 + (a.magLevel || 0) * 1.5;
      if (slot === "laser") score += 8;
      if (slot === "grip") score += 4;
      if (slot === "muzzle") score += 2;
      if (slot === "scope") score += zoom > 2.5 ? -80 : (2.5 - zoom) * 2;
    } else if (presetId === "range") {
      score = aim * 3 + rp * 1.8 + ry * 1.2 + (a.rangeAdd || 0) * 0.6 + (a.rangeMult ? (a.rangeMult - 1) * 100 : 0) * 0.6 + weight * 0.2;
      if (slot === "scope") score += 12 + zoom * 4;
      if (slot === "stock") score += 4;
      if (slot === "muzzle") score += 3;
      if (slot === "grip") score += 3;
    } else if (presetId === "penetration") {
      score = (a.pierceSpecial ? 18 : 0) + (a.armorIgnoreSpecial ? 16 : 0) + (a.pierceAdd || 0) * 8 +
        ((a.armorIgnoreMult || 1) - 1) * 100 * 4 + dmg * 0.8 + (a.magLevel || 0) * 1.2 + weight * 0.15;
      if (slot === "extended_mag") score += 6;
      if (slot === "scope" && zoom > 4) score -= 8;
      if (/fmj|ap|穿甲|钨|硬芯/i.test(a.id + " " + a.name)) score += 12;
    } else if (presetId === "control") {
      score = rp * 4 + ry * 2.5 + aim * 1.2 + weight * 0.2;
      if (slot === "stock") score += 6;
      if (slot === "grip") score += 5;
      if (slot === "muzzle") score += 4;
      if (slot === "scope" && zoom > 4) score -= 30;
    } else if (presetId === "stealth") {
      score = (a.silenceAdd ? -a.silenceAdd : 0) * 1.5 + inacc * 1.4 + aim * 1.2 + weight * 0.2;
      if (a.silenceAdd) score += 20;
      if (slot === "muzzle") score += 2;
      if (slot === "scope" && zoom > 4) score -= 30;
    }
    return score;
  }

  function defaultPresetFor(gun) {
    const t = gun.type || "";
    if (t.indexOf("冲锋") >= 0 || t.indexOf("霰弹") >= 0) return "hipfire";
    if (t.indexOf("狙击") >= 0 || t.indexOf("精确") >= 0) return "range";
    if (t.indexOf("机枪") >= 0) return "control";
    if (t.indexOf("重型") >= 0) return "penetration";
    return "control";
  }

  function applyPreset(id) {
    const gs = gunData(state.gunId);
    if (!gs) return;
    const presetId = id === "recommended" ? defaultPresetFor(gs) : id;
    state.attachments = pickPreset(gs, presetId);
    persistBuild();
    renderWorkspaceKeepScroll(state.gunId);
    const p = PRESETS.filter(function (x) { return x.id === presetId; })[0];
    toast("已装配：" + (p ? p.name : "推荐方案"));
  }

  function openModal(html, cls) {
    closeModal();
    const d = document.createElement("div");
    d.className = "gs-modal " + (cls || "");
    d.id = "gs-modal";
    d.innerHTML = '<div class="gs-modal-bg" data-gs-action="close-modal"></div><div class="gs-sheet">' + html + '</div>';
    document.body.appendChild(d);
    document.body.classList.add("gs-modal-open");
    requestAnimationFrame(function () { d.classList.add("show"); });
  }
  function closeModal() {
    const d = document.getElementById("gs-modal");
    if (d) d.remove();
    document.body.classList.remove("gs-modal-open");
    state.modal = null;
  }

  /*bench rack*/
  const fitment={"pairs":{"bf1:obrez":[["suffuse:sight_dbala2","tacz:muzzle_silencer_knight_qd"],["suffuse:sight_dbala2","tacz:muzzle_silencer_phantom_s1"],["suffuse:sight_dbala2","tacz:muzzle_silencer_socom_rc1"],["suffuse:sight_dbala2","tacz:muzzle_silencer_ursus"],["tacz:sight_552","tacz:muzzle_silencer_ursus"]],"gz:1st_vector45acp":[["gucci_attachments:grip_anchorage","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_angled3","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bojin1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_cqr","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_phase","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:pistollaser","gucci_attachments:muzzle_s_fd197"],["tacz:grip_cobra","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg_2","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","gucci_attachments:muzzle_s_fd197"],["tacz:grip_vertical_ranger","gucci_attachments:muzzle_s_fd197"]],"gz:auga3cqc":[["gucci_attachments:grip_anchorage","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_angled3","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bojin1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_cqr","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_phase","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_black","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_blue_grey","gucci_attachments:muzzle_s_fd197"],["suffuse:pistollaser","gucci_attachments:muzzle_s_fd197"],["tacz:grip_cobra","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg_2","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","gucci_attachments:muzzle_s_fd197"],["tacz:grip_vertical_ranger","gucci_attachments:muzzle_s_fd197"]],"gz:aug_9mm":[["gucci_attachments:grip_anchorage","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_angled3","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bojin1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_cqr","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_phase","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:pistollaser","gucci_attachments:muzzle_s_fd197"],["tacz:grip_cobra","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg_2","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","gucci_attachments:muzzle_s_fd197"],["tacz:grip_vertical_ranger","gucci_attachments:muzzle_s_fd197"]],"gz:mp5a2":[["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","gucci_attachments:muzzle_s_fd197"]],"gz:mp5st":[["gucci_attachments:grip_anchorage","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_angled3","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bojin1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_cqr","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_phase","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:pistollaser","gucci_attachments:muzzle_s_fd197"],["tacz:grip_cobra","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg_2","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","gucci_attachments:muzzle_s_fd197"],["tacz:grip_vertical_ranger","gucci_attachments:muzzle_s_fd197"]],"gz:navy_mp5n":[["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"]],"gz:t5smg":[["gucci_attachments:grip_anchorage","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_anchorage","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_angled3","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_angled3","tacz:muzzle_silencer_ptilopsis"],["gucci_attachments:grip_angled3","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_bcm","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bcm","tacz:muzzle_silencer_ptilopsis"],["gucci_attachments:grip_bipod1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bipod1","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_bipod2","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bipod2","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_bipod_aio","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bipod_aio","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_bojin1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bojin1","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_cqr","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_cqr","tacz:muzzle_silencer_ptilopsis"],["gucci_attachments:grip_flat","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_flat","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_phase","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_phase","tacz:muzzle_silencer_ptilopsis"],["gucci_attachments:grip_phase","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_rk1_b25u","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_rk1_b25u","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_rk2","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_rk2","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_rk6","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_rk6","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_td","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_td","tacz:muzzle_silencer_ptilopsis"],["gucci_attachments:grip_td","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_vert1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_vert1","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_vert2","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_vert2","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_vert3","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_vert3","tacz:muzzle_silencer_ursus"],["gucci_attachments:grip_vert6","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_vert6","tacz:muzzle_silencer_ursus"],["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_flashlight","tacz:muzzle_silencer_ptilopsis"],["suffuse:grip_flashlight","tacz:muzzle_silencer_ursus"],["suffuse:grip_td","gucci_attachments:muzzle_b_fjx"],["suffuse:grip_td","gucci_attachments:muzzle_fr_coors2"],["suffuse:grip_td","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td","gucci_attachments:muzzle_s_gsx"],["suffuse:grip_td","gucci_attachments:muzzle_s_widemouth"],["suffuse:grip_td","gucci_attachments:muzzle_s_z60"],["suffuse:grip_td","tacz:muzzle_silencer_phantom_s1"],["suffuse:grip_td","tacz:muzzle_silencer_ptilopsis"],["suffuse:grip_td","tacz:muzzle_silencer_ursus"],["suffuse:grip_td_black","gucci_attachments:muzzle_b_fjx"],["suffuse:grip_td_black","gucci_attachments:muzzle_fr_coors2"],["suffuse:grip_td_black","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_black","gucci_attachments:muzzle_s_gsx"],["suffuse:grip_td_black","gucci_attachments:muzzle_s_widemouth"],["suffuse:grip_td_black","gucci_attachments:muzzle_s_z60"],["suffuse:grip_td_black","tacz:muzzle_silencer_phantom_s1"],["suffuse:grip_td_black","tacz:muzzle_silencer_ptilopsis"],["suffuse:grip_td_black","tacz:muzzle_silencer_ursus"],["suffuse:grip_td_blue_grey","gucci_attachments:muzzle_fr_coors2"],["suffuse:grip_td_blue_grey","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_blue_grey","gucci_attachments:muzzle_s_gsx"],["suffuse:grip_td_blue_grey","gucci_attachments:muzzle_s_z60"],["suffuse:grip_td_blue_grey","tacz:muzzle_silencer_ptilopsis"],["suffuse:grip_td_blue_grey","tacz:muzzle_silencer_ursus"],["suffuse:grip_td_green","gucci_attachments:muzzle_fr_coors2"],["suffuse:grip_td_green","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_green","gucci_attachments:muzzle_s_gsx"],["suffuse:grip_td_green","tacz:muzzle_silencer_ptilopsis"],["suffuse:grip_td_green","tacz:muzzle_silencer_ursus"],["suffuse:pistollaser","gucci_attachments:muzzle_s_fd197"],["suffuse:pistollaser","tacz:muzzle_silencer_ptilopsis"],["tacz:grip_cobra","gucci_attachments:muzzle_s_fd197"],["tacz:grip_cobra","tacz:muzzle_silencer_ursus"],["tacz:grip_magpul_afg","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg","tacz:muzzle_silencer_ursus"],["tacz:grip_magpul_afg_2","gucci_attachments:muzzle_fr_coors2"],["tacz:grip_magpul_afg_2","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg_2","gucci_attachments:muzzle_s_gsx"],["tacz:grip_magpul_afg_2","tacz:muzzle_silencer_ursus"],["tacz:grip_osovets_black","gucci_attachments:muzzle_s_fd197"],["tacz:grip_rk0","gucci_attachments:muzzle_s_fd197"],["tacz:grip_rk1_b25u","gucci_attachments:muzzle_s_fd197"],["tacz:grip_rk6","gucci_attachments:muzzle_s_fd197"],["tacz:grip_se_5","gucci_attachments:muzzle_s_fd197"],["tacz:grip_se_5","tacz:muzzle_silencer_ptilopsis"],["tacz:grip_se_5","tacz:muzzle_silencer_ursus"],["tacz:grip_td","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","tacz:muzzle_silencer_ursus"],["tacz:grip_vertical_military","gucci_attachments:muzzle_s_fd197"],["tacz:grip_vertical_ranger","gucci_attachments:muzzle_s_fd197"],["tacz:grip_vertical_talon","gucci_attachments:muzzle_s_fd197"]],"rebel:csg19b":[["gucci_attachments:grip_anchorage","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_angled3","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bcm","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bipod1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bipod2","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bipod_aio","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bojin1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_cqr","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_flat","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_phase","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_rk1_b25u","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_rk2","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_rk6","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_td","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_vert1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_vert2","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_vert3","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_vert6","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_black","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_blue_grey","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_green","gucci_attachments:muzzle_s_fd197"],["suffuse:pistollaser","gucci_attachments:muzzle_s_fd197"],["tacz:grip_cobra","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg_2","gucci_attachments:muzzle_s_fd197"],["tacz:grip_osovets_black","gucci_attachments:muzzle_s_fd197"],["tacz:grip_rk0","gucci_attachments:muzzle_s_fd197"],["tacz:grip_rk1_b25u","gucci_attachments:muzzle_s_fd197"],["tacz:grip_rk6","gucci_attachments:muzzle_s_fd197"],["tacz:grip_se_5","gucci_attachments:muzzle_s_fd197"],["tacz:grip_td","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","gucci_attachments:muzzle_s_fd197"],["tacz:grip_vertical_military","gucci_attachments:muzzle_s_fd197"],["tacz:grip_vertical_ranger","gucci_attachments:muzzle_s_fd197"]],"suffuse:ar57":[["gucci_attachments:grip_anchorage","suffuse:laser_an_peq_2a"],["gucci_attachments:grip_angled3","suffuse:laser_an_peq_2a"],["gucci_attachments:grip_bipod1","suffuse:laser_an_peq_2a"],["gucci_attachments:grip_bojin1","suffuse:laser_an_peq_2a"],["gucci_attachments:grip_cqr","suffuse:laser_an_peq_2a"],["gucci_attachments:grip_phase","suffuse:laser_an_peq_2a"],["gucci_attachments:grip_td","suffuse:laser_an_peq_2a"],["suffuse:grip_flashlight","suffuse:laser_an_peq_2a"],["suffuse:grip_flashlight","suffuse:laser_pistol"],["suffuse:grip_flashlight","tacz:laser_ngal"],["suffuse:grip_td","suffuse:laser_an_peq_2a"],["suffuse:grip_td_black","suffuse:laser_an_peq_2a"],["suffuse:grip_td_blue_grey","suffuse:laser_an_peq_2a"],["suffuse:grip_td_green","suffuse:laser_an_peq_2a"],["suffuse:pistollaser","suffuse:laser_an_peq_2a"],["tacz:grip_cobra","suffuse:laser_an_peq_2a"],["tacz:grip_magpul_afg","suffuse:laser_an_peq_2a"],["tacz:grip_magpul_afg_2","suffuse:laser_an_peq_2a"],["tacz:grip_troy","suffuse:laser_an_peq_2a"],["tacz:grip_vertical_ranger","suffuse:laser_an_peq_2a"],["gucci_attachments:muzzle_s_fd197","suffuse:laser_an_peq_2a"],["gucci_attachments:muzzle_s_fd197","suffuse:laser_dbala2"],["gucci_attachments:muzzle_s_fd197","suffuse:laser_pistol"],["gucci_attachments:muzzle_s_fd197","tacz:laser_compact"],["gucci_attachments:muzzle_s_fd197","tacz:laser_lopro"],["gucci_attachments:muzzle_s_fd197","tacz:laser_ngal"],["gucci_attachments:muzzle_s_fd197","tacz:laser_nightstick"]],"suffuse:ash12":[["gucci_attachments:grip_cqr","gucci_attachments:muzzle_s_fd197"]],"suffuse:kacpdw":[["suffuse:sight_dbala2","suffuse:laser_an_peq_2a"],["suffuse:sight_dbala2","suffuse:laser_dbala2"],["gucci_attachments:grip_anchorage","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_angled3","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bipod2","suffuse:laser_an_peq_2a"],["gucci_attachments:grip_bipod2","tacz:laser_ngal"],["gucci_attachments:grip_bojin1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_cqr","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_phase","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td","suffuse:laser_an_peq_2a"],["suffuse:grip_td","suffuse:laser_dbala2"],["suffuse:grip_td","suffuse:laser_pistol"],["suffuse:grip_td","tacz:laser_lopro"],["suffuse:grip_td","tacz:laser_ngal"],["suffuse:grip_td_black","suffuse:laser_an_peq_2a"],["suffuse:grip_td_black","suffuse:laser_dbala2"],["suffuse:grip_td_black","suffuse:laser_pistol"],["suffuse:grip_td_black","tacz:laser_lopro"],["suffuse:grip_td_black","tacz:laser_ngal"],["suffuse:grip_td_blue_grey","suffuse:laser_an_peq_2a"],["suffuse:grip_td_blue_grey","suffuse:laser_dbala2"],["suffuse:grip_td_blue_grey","suffuse:laser_pistol"],["suffuse:grip_td_blue_grey","tacz:laser_lopro"],["suffuse:grip_td_blue_grey","tacz:laser_ngal"],["suffuse:grip_td_green","suffuse:laser_an_peq_2a"],["suffuse:grip_td_green","suffuse:laser_dbala2"],["suffuse:grip_td_green","suffuse:laser_pistol"],["suffuse:grip_td_green","tacz:laser_lopro"],["suffuse:grip_td_green","tacz:laser_ngal"],["suffuse:pistollaser","gucci_attachments:muzzle_s_fd197"],["tacz:grip_cobra","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg_2","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","gucci_attachments:muzzle_s_fd197"],["tacz:grip_vertical_ranger","gucci_attachments:muzzle_s_fd197"]],"suffuse:n4":[["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"]],"suffuse:qbz191":[["suffuse:sight_dbala2","suffuse:laser_an_peq_2a"]],"suffuse:rm277":[["suffuse:sight_dbala2","suffuse:laser_an_peq_2a"],["tacz:scope_mk4ert","suffuse:laser_an_peq_2a"],["tacz:scope_mk4ert","suffuse:laser_dbala2"],["tacz:scope_mk4ert","suffuse:laser_pistol"],["tacz:scope_mk4ert","tacz:laser_compact"],["tacz:scope_mk4ert","tacz:laser_lopro"],["tacz:scope_mk4ert","tacz:laser_ngal"],["tacz:scope_mk4ert","tacz:laser_nightstick"],["tacz:scope_mk5hd","suffuse:laser_an_peq_2a"],["tacz:scope_mk5hd","suffuse:laser_dbala2"],["tacz:scope_mk5hd","suffuse:laser_pistol"],["tacz:scope_mk5hd","tacz:laser_compact"],["tacz:scope_mk5hd","tacz:laser_lopro"],["tacz:scope_mk5hd","tacz:laser_ngal"],["tacz:scope_mk5hd","tacz:laser_nightstick"],["tacz:scope_standard_8x","suffuse:laser_an_peq_2a"],["tacz:scope_standard_8x","suffuse:laser_dbala2"],["tacz:scope_standard_8x","suffuse:laser_pistol"],["tacz:scope_standard_8x","tacz:laser_compact"],["tacz:scope_standard_8x","tacz:laser_lopro"],["tacz:scope_standard_8x","tacz:laser_ngal"],["tacz:scope_standard_8x","tacz:laser_nightstick"],["tacz:scope_xl50","suffuse:laser_an_peq_2a"],["tacz:scope_xl50","suffuse:laser_dbala2"],["tacz:scope_xl50","suffuse:laser_pistol"],["tacz:scope_xl50","tacz:laser_compact"],["tacz:scope_xl50","tacz:laser_lopro"],["tacz:scope_xl50","tacz:laser_ngal"],["tacz:scope_xl50","tacz:laser_nightstick"]],"suffuse:ump45":[["gucci_attachments:grip_anchorage","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_angled3","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bojin1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_cqr","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_phase","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td","suffuse:laser_an_peq_2a"],["suffuse:grip_td","suffuse:laser_dbala2"],["suffuse:grip_td","tacz:laser_lopro"],["suffuse:grip_td","tacz:laser_ngal"],["suffuse:grip_td_black","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_black","suffuse:laser_an_peq_2a"],["suffuse:grip_td_black","suffuse:laser_dbala2"],["suffuse:grip_td_black","tacz:laser_lopro"],["suffuse:grip_td_black","tacz:laser_ngal"],["suffuse:grip_td_blue_grey","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_blue_grey","suffuse:laser_an_peq_2a"],["suffuse:grip_td_blue_grey","suffuse:laser_dbala2"],["suffuse:grip_td_blue_grey","tacz:laser_lopro"],["suffuse:grip_td_blue_grey","tacz:laser_ngal"],["suffuse:grip_td_green","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_green","suffuse:laser_an_peq_2a"],["suffuse:grip_td_green","suffuse:laser_dbala2"],["suffuse:grip_td_green","tacz:laser_lopro"],["suffuse:grip_td_green","tacz:laser_ngal"],["suffuse:pistollaser","gucci_attachments:muzzle_s_fd197"],["tacz:grip_cobra","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg_2","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","gucci_attachments:muzzle_s_fd197"],["tacz:grip_vertical_ranger","gucci_attachments:muzzle_s_fd197"]],"suffuse:xm7":[["suffuse:sight_dbala2","suffuse:laser_an_peq_2a"],["tacz:scope_mk4ert","suffuse:laser_an_peq_2a"],["tacz:scope_mk4ert","suffuse:laser_dbala2"],["tacz:scope_mk4ert","suffuse:laser_pistol"],["tacz:scope_mk4ert","tacz:laser_compact"],["tacz:scope_mk4ert","tacz:laser_lopro"],["tacz:scope_mk4ert","tacz:laser_ngal"],["tacz:scope_mk4ert","tacz:laser_nightstick"],["tacz:scope_mk5hd","suffuse:laser_an_peq_2a"],["tacz:scope_mk5hd","suffuse:laser_dbala2"],["tacz:scope_mk5hd","suffuse:laser_pistol"],["tacz:scope_mk5hd","tacz:laser_compact"],["tacz:scope_mk5hd","tacz:laser_lopro"],["tacz:scope_mk5hd","tacz:laser_ngal"],["tacz:scope_mk5hd","tacz:laser_nightstick"],["tacz:scope_standard_8x","suffuse:laser_an_peq_2a"],["tacz:scope_standard_8x","suffuse:laser_dbala2"],["tacz:scope_standard_8x","suffuse:laser_pistol"],["tacz:scope_standard_8x","tacz:laser_compact"],["tacz:scope_standard_8x","tacz:laser_lopro"],["tacz:scope_standard_8x","tacz:laser_ngal"],["tacz:scope_standard_8x","tacz:laser_nightstick"],["tacz:scope_xl50","suffuse:laser_an_peq_2a"],["tacz:scope_xl50","suffuse:laser_dbala2"],["tacz:scope_xl50","suffuse:laser_pistol"],["tacz:scope_xl50","tacz:laser_compact"],["tacz:scope_xl50","tacz:laser_lopro"],["tacz:scope_xl50","tacz:laser_ngal"],["tacz:scope_xl50","tacz:laser_nightstick"]],"tacz:aug":[["bf1:scope_nvk_nxt","suffuse:laser_an_peq_2a"],["bf1:scope_nvk_nxt","suffuse:laser_dbala2"],["bf1:sight_fusion_holo","suffuse:laser_an_peq_2a"],["bf1:sight_nydar","suffuse:laser_an_peq_2a"],["bf1:sight_nydar","suffuse:laser_dbala2"],["bf1:sight_okp8","suffuse:laser_an_peq_2a"],["bf1:sight_reflector","suffuse:laser_an_peq_2a"],["bf1:sight_reflector","suffuse:laser_dbala2"],["bf1:sight_reflector","tacz:laser_ngal"],["suffuse:scope_compm4","suffuse:laser_an_peq_2a"],["suffuse:scope_sig_tango_msr_1_6","suffuse:laser_an_peq_2a"],["suffuse:scope_sig_tango_msr_1_6","suffuse:laser_dbala2"],["suffuse:sight_cobra_ekp_818","suffuse:laser_an_peq_2a"],["tacz:oem_sight_aug","suffuse:laser_an_peq_2a"],["tacz:oem_sight_aug","suffuse:laser_dbala2"],["tacz:scope_acog_ta31","suffuse:laser_an_peq_2a"],["tacz:scope_amg_10","suffuse:laser_an_peq_2a"],["tacz:scope_amg_10","suffuse:laser_dbala2"],["tacz:scope_aug_default","suffuse:laser_an_peq_2a"],["tacz:scope_c79","suffuse:laser_an_peq_2a"],["tacz:scope_c79","suffuse:laser_dbala2"],["tacz:scope_elcan_4x","suffuse:laser_an_peq_2a"],["tacz:scope_hamr","suffuse:laser_an_peq_2a"],["tacz:scope_hamr","suffuse:laser_dbala2"],["tacz:scope_lpvo_1_6","suffuse:laser_an_peq_2a"],["tacz:scope_qmk152","suffuse:laser_an_peq_2a"],["tacz:scope_reap_ir","suffuse:laser_an_peq_2a"],["tacz:scope_vudu","suffuse:laser_an_peq_2a"],["tacz:scope_xm157","suffuse:laser_an_peq_2a"],["tacz:scope_xm157","suffuse:laser_dbala2"],["tacz:sight_1p87","suffuse:laser_an_peq_2a"],["tacz:sight_552","suffuse:laser_an_peq_2a"],["tacz:sight_552","suffuse:laser_dbala2"],["tacz:sight_552","tacz:laser_ngal"],["tacz:sight_acro_rifle","suffuse:laser_an_peq_2a"],["tacz:sight_apm4s","suffuse:laser_an_peq_2a"],["tacz:sight_coyote","suffuse:laser_an_peq_2a"],["tacz:sight_deltapoint_rifle","suffuse:laser_an_peq_2a"],["tacz:sight_exp3","suffuse:laser_an_peq_2a"],["tacz:sight_fastfire_rifle","suffuse:laser_an_peq_2a"],["tacz:sight_okp7","suffuse:laser_an_peq_2a"],["tacz:sight_okp7","suffuse:laser_dbala2"],["tacz:sight_pk06_rifle","suffuse:laser_an_peq_2a"],["tacz:sight_srs_02","suffuse:laser_an_peq_2a"],["tacz:sight_t2","suffuse:laser_an_peq_2a"],["tacz:sight_uh1","suffuse:laser_an_peq_2a"]],"tacz:deagle":[["bf1:scope_nvk_nxt","tacz:muzzle_silencer_mirage"],["bf1:scope_nvk_nxt","tacz:muzzle_silencer_ptilopsis"],["bf1:scope_nvk_nxt","tacz:muzzle_silencer_wraith"],["suffuse:sight_dbala2","tacz:muzzle_silencer_mirage"],["suffuse:sight_dbala2","tacz:muzzle_silencer_ptilopsis"],["suffuse:sight_dbala2","tacz:muzzle_silencer_wraith"],["tacz:scope_mk4ert","tacz:muzzle_silencer_mirage"],["tacz:scope_mk4ert","tacz:muzzle_silencer_ptilopsis"],["tacz:scope_mk4ert","tacz:muzzle_silencer_wraith"],["tacz:scope_standard_8x","tacz:muzzle_silencer_mirage"],["tacz:scope_standard_8x","tacz:muzzle_silencer_ptilopsis"],["tacz:scope_standard_8x","tacz:muzzle_silencer_wraith"],["tacz:scope_xl50","tacz:muzzle_silencer_mirage"],["tacz:scope_xl50","tacz:muzzle_silencer_ptilopsis"],["tacz:scope_xl50","tacz:muzzle_silencer_wraith"],["tacz:scope_xm157","tacz:muzzle_silencer_wraith"]],"tacz:deagle_golden":[["suffuse:sight_dbala2","tacz:deagle_golden_long_barrel"],["suffuse:sight_dbala2","tacz:muzzle_silencer_phantom_s1"],["tacz:scope_contender","tacz:muzzle_silencer_phantom_s1"],["tacz:sight_552","tacz:muzzle_silencer_phantom_s1"]],"tacz:fn_fal":[["suffuse:grip_td","suffuse:laser_an_peq_2a"],["suffuse:grip_td_black","suffuse:laser_an_peq_2a"],["suffuse:grip_td_blue_grey","suffuse:laser_an_peq_2a"],["suffuse:grip_td_green","suffuse:laser_an_peq_2a"]],"tacz:hk416d":[["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_black","suffuse:laser_an_peq_2a"],["suffuse:grip_td_blue_grey","suffuse:laser_an_peq_2a"]],"tacz:hk_g3":[["suffuse:grip_td_blue_grey","suffuse:laser_an_peq_2a"]],"tacz:hk_mp5a5":[["gucci_attachments:grip_cqr","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:pistollaser","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","gucci_attachments:muzzle_s_fd197"]],"tacz:m4a1":[["suffuse:sight_dbala2","suffuse:laser_an_peq_2a"],["suffuse:grip_td","tacz:laser_lopro"],["suffuse:grip_td","tacz:laser_ngal"],["suffuse:grip_td_black","tacz:laser_lopro"],["suffuse:grip_td_black","tacz:laser_ngal"],["suffuse:grip_td_blue_grey","tacz:laser_lopro"],["suffuse:grip_td_blue_grey","tacz:laser_ngal"],["suffuse:grip_td_green","tacz:laser_ngal"]],"tacz:p90":[["bf1:sight_nydar","suffuse:laser_pistol"],["bf1:sight_okp8","tacz:laser_nightstick"],["bf1:sight_reflector","tacz:laser_nightstick"],["suffuse:scope_sig_tango_msr_1_6","suffuse:laser_pistol"],["suffuse:scope_sig_tango_msr_1_6","tacz:laser_nightstick"],["tacz:scope_acog_ta31","tacz:laser_nightstick"],["tacz:scope_c79","suffuse:laser_pistol"],["tacz:scope_c79","tacz:laser_nightstick"],["tacz:scope_lpvo_1_6","tacz:laser_nightstick"],["tacz:scope_xm157","suffuse:laser_pistol"],["tacz:sight_exp3","suffuse:laser_pistol"],["tacz:sight_exp3","tacz:laser_nightstick"],["tacz:sight_okp7","suffuse:laser_pistol"],["tacz:sight_srs_02","tacz:laser_nightstick"]],"tacz:qbz_191":[["suffuse:sight_dbala2","suffuse:laser_an_peq_2a"]],"tacz:qbz_95":[["bf1:scope_nvk_nxt","suffuse:laser_an_peq_2a"],["bf1:scope_nvk_nxt","tacz:laser_ngal"],["bf1:sight_nydar","suffuse:laser_an_peq_2a"],["bf1:sight_okp8","suffuse:laser_an_peq_2a"],["suffuse:scope_sig_tango_msr_1_6","suffuse:laser_an_peq_2a"],["suffuse:sight_dbala2","suffuse:laser_an_peq_2a"],["suffuse:sight_dbala2","suffuse:laser_dbala2"],["suffuse:sight_dbala2","tacz:laser_lopro"],["suffuse:sight_dbala2","tacz:laser_ngal"],["tacz:scope_c79","suffuse:laser_an_peq_2a"],["tacz:scope_lpvo_1_6","suffuse:laser_an_peq_2a"],["tacz:scope_vudu","suffuse:laser_an_peq_2a"],["tacz:scope_xm157","suffuse:laser_an_peq_2a"]],"tacz:scar_h":[["gucci_attachments:grip_bipod2","suffuse:laser_an_peq_2a"],["suffuse:grip_td","suffuse:laser_an_peq_2a"],["suffuse:grip_td","suffuse:laser_dbala2"],["suffuse:grip_td","suffuse:laser_pistol"],["suffuse:grip_td","tacz:laser_lopro"],["suffuse:grip_td","tacz:laser_ngal"],["suffuse:grip_td_black","suffuse:laser_an_peq_2a"],["suffuse:grip_td_black","suffuse:laser_dbala2"],["suffuse:grip_td_black","suffuse:laser_pistol"],["suffuse:grip_td_black","tacz:laser_lopro"],["suffuse:grip_td_black","tacz:laser_ngal"],["suffuse:grip_td_blue_grey","suffuse:laser_an_peq_2a"],["suffuse:grip_td_blue_grey","suffuse:laser_dbala2"],["suffuse:grip_td_blue_grey","suffuse:laser_pistol"],["suffuse:grip_td_blue_grey","tacz:laser_lopro"],["suffuse:grip_td_blue_grey","tacz:laser_ngal"],["suffuse:grip_td_green","suffuse:laser_an_peq_2a"],["suffuse:grip_td_green","suffuse:laser_dbala2"],["suffuse:grip_td_green","suffuse:laser_pistol"],["suffuse:grip_td_green","tacz:laser_lopro"],["suffuse:grip_td_green","tacz:laser_ngal"]],"tacz:scar_l":[["gucci_attachments:grip_bipod2","suffuse:laser_an_peq_2a"],["suffuse:grip_td","suffuse:laser_an_peq_2a"],["suffuse:grip_td","suffuse:laser_dbala2"],["suffuse:grip_td","suffuse:laser_pistol"],["suffuse:grip_td","tacz:laser_lopro"],["suffuse:grip_td","tacz:laser_ngal"],["suffuse:grip_td_black","suffuse:laser_an_peq_2a"],["suffuse:grip_td_black","suffuse:laser_dbala2"],["suffuse:grip_td_black","suffuse:laser_pistol"],["suffuse:grip_td_black","tacz:laser_lopro"],["suffuse:grip_td_black","tacz:laser_ngal"],["suffuse:grip_td_blue_grey","suffuse:laser_an_peq_2a"],["suffuse:grip_td_blue_grey","suffuse:laser_dbala2"],["suffuse:grip_td_blue_grey","suffuse:laser_pistol"],["suffuse:grip_td_blue_grey","tacz:laser_lopro"],["suffuse:grip_td_blue_grey","tacz:laser_ngal"],["suffuse:grip_td_green","suffuse:laser_an_peq_2a"],["suffuse:grip_td_green","suffuse:laser_dbala2"],["suffuse:grip_td_green","suffuse:laser_pistol"],["suffuse:grip_td_green","tacz:laser_lopro"],["suffuse:grip_td_green","tacz:laser_ngal"]],"tacz:ump45":[["gucci_attachments:grip_anchorage","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_angled3","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_bojin1","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_cqr","gucci_attachments:muzzle_s_fd197"],["gucci_attachments:grip_phase","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_black","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_blue_grey","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td_green","gucci_attachments:muzzle_s_fd197"],["suffuse:pistollaser","gucci_attachments:muzzle_s_fd197"],["tacz:grip_cobra","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg","gucci_attachments:muzzle_s_fd197"],["tacz:grip_magpul_afg_2","gucci_attachments:muzzle_s_fd197"],["tacz:grip_troy","gucci_attachments:muzzle_s_fd197"],["tacz:grip_vertical_ranger","gucci_attachments:muzzle_s_fd197"]],"tacz:vector45":[["gucci_attachments:muzzle_fr_coors2","tacz:grip_vertical_ranger"],["gucci_attachments:muzzle_s_fd197","tacz:grip_osovets_black"],["gucci_attachments:muzzle_s_fd197","tacz:grip_rk0"],["gucci_attachments:muzzle_s_fd197","tacz:grip_rk1_b25u"],["gucci_attachments:muzzle_s_fd197","tacz:grip_rk6"],["gucci_attachments:muzzle_s_fd197","tacz:grip_td"],["gucci_attachments:muzzle_s_fd197","tacz:grip_vertical_military"],["gucci_attachments:muzzle_s_fd197","tacz:grip_vertical_ranger"],["gucci_attachments:muzzle_s_fd197","tacz:grip_vertical_talon"],["gucci_attachments:muzzle_s_gsx","tacz:grip_vertical_ranger"],["tacz:muzzle_silencer_phantom_s1","tacz:grip_vertical_ranger"],["tacz:muzzle_silencer_ursus","tacz:grip_vertical_ranger"]],"tacz:mcx_spear_lt":[["suffuse:grip_flashlight","gucci_attachments:muzzle_s_fd197"],["suffuse:grip_td","suffuse:laser_an_peq_2a"],["suffuse:grip_td_black","suffuse:laser_an_peq_2a"],["suffuse:grip_td_blue_grey","suffuse:laser_an_peq_2a"],["suffuse:grip_td_green","suffuse:laser_an_peq_2a"]],"tacz:mk18":[["gucci_attachments:grip_anchorage","tacz:bayonet_m9"],["gucci_attachments:grip_angled3","tacz:bayonet_m9"],["gucci_attachments:grip_bojin1","tacz:bayonet_m9"],["gucci_attachments:grip_cqr","tacz:bayonet_m9"],["gucci_attachments:grip_phase","tacz:bayonet_m9"],["suffuse:grip_flashlight","tacz:bayonet_m9"],["suffuse:grip_td","tacz:bayonet_m9"],["suffuse:grip_td","suffuse:laser_an_peq_2a"],["suffuse:grip_td_black","tacz:bayonet_m9"],["suffuse:grip_td_black","suffuse:laser_an_peq_2a"],["suffuse:grip_td_blue_grey","tacz:bayonet_m9"],["suffuse:grip_td_blue_grey","suffuse:laser_an_peq_2a"],["suffuse:grip_td_green","tacz:bayonet_m9"],["suffuse:grip_td_green","suffuse:laser_an_peq_2a"],["suffuse:pistollaser","tacz:bayonet_m9"],["tacz:grip_cobra","tacz:bayonet_m9"],["tacz:grip_magpul_afg","tacz:bayonet_m9"],["tacz:grip_magpul_afg_2","tacz:bayonet_m9"],["tacz:grip_troy","tacz:bayonet_m9"],["tacz:grip_vertical_ranger","tacz:bayonet_m9"]],"tacz:mrad":[["tacz:scope_mk5hd","suffuse:laser_an_peq_2a"],["tacz:scope_xl50","suffuse:laser_an_peq_2a"]],"tacz:urgi":[["suffuse:grip_flashlight","tacz:bayonet_m9"],["tacz:grip_troy","tacz:bayonet_m9"]]},"items":{"bf1:handgun":{"tacz:muzzle_silencer_mirage":"无安装骨骼，仅应用属性","tacz:muzzle_silencer_ptilopsis":"无安装骨骼，仅应用属性","tacz:muzzle_silencer_wraith":"无安装骨骼，仅应用属性"},"bf1:lewis":{"suffuse:sight_dbala2":"原挂点有间隙"},"bf1:liu":{"tacz:grip_se_5":"接口重叠较多，需复核"},"bf1:m1916":{"bf1:marksman_scope":"接口重叠较多，需复核","suffuse:sight_dbala2":"原挂点有间隙"},"bf1:martini":{"bf1:marksman_scope":"接口重叠较多，需复核","suffuse:sight_dbala2":"原挂点有间隙"},"bf1:mg0815":{"bf1:marksman_scope":"接口重叠较多，需复核"},"bf1:obrez":{"suffuse:sight_dbala2":"原挂点有间隙"},"bf1:rorsch_mk4":{"bf1:sight_nydar":"接口重叠较多，需复核"},"bf1:rsc1917":{"tacz:grip_se_5":"接口重叠较多，需复核"},"bf1:smg0818":{"suffuse:sight_dbala2":"原挂点有间隙"},"bf1:sw_model3":{"bf1:raider_club":"独立副手，按左手挂点显示"},"bf1:vg15":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:arx200_nero":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:auga3cqc":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:aug_9mm":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:black_market_akm":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:black_market_rpk74":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:classic_rpk74":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:custom_p416_g3":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:lightweight_m4":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:lvoa_c":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:m16a2":{"suffuse:sight_dbala2":"原挂点有间隙","tacz:muzzle_compensator_trident":"接口重叠较多，需复核"},"gz:military_ak74":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:military_p416":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:mp5a2":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:mp5st":{"tacz:muzzle_brake_cyclone_d2":"接口重叠较多，需复核"},"gz:navy_mp5n":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:police_m4":{"bf1:sight_nydar":"接口重叠较多，需复核","tacz:grip_se_5":"接口重叠较多，需复核"},"gz:sasg_12":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:t97nsrg3":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:tactical_pp19_01":{"tacz:grip_se_5":"接口重叠较多，需复核"},"gz:tactical_sasg_12k":{"tacz:grip_se_5":"接口重叠较多，需复核"},"rebel:asr":{"suffuse:sight_dbala2":"原挂点有间隙","tacz:grip_se_5":"接口重叠较多，需复核"},"suffuse:ar57":{"gucci_attachments:muzzle_b_estein290":"接口重叠较多，需复核","gucci_attachments:muzzle_b_komodo":"接口重叠较多，需复核","gucci_attachments:muzzle_fr_kx30":"接口重叠较多，需复核","gucci_attachments:muzzle_s_widemouth":"接口重叠较多，需复核","tacz:muzzle_brake_cyclone_d2":"接口重叠较多，需复核","tacz:muzzle_compensator_trident":"接口重叠较多，需复核"},"suffuse:ash12":{"suffuse:sight_dbala2":"原挂点有间隙","suffuse:laser_an_peq_2a":"无安装骨骼，仅应用属性","suffuse:laser_dbala2":"无安装骨骼，仅应用属性","tacz:laser_lopro":"无安装骨骼，仅应用属性","tacz:laser_ngal":"无安装骨骼，仅应用属性"},"suffuse:dvl10":{"tacz:grip_magpul_afg":"接口重叠较多，需复核","tacz:grip_se_5":"接口重叠较多，需复核"},"suffuse:gepardpdw":{"suffuse:sight_dbala2":"原挂点有间隙"},"suffuse:m200":{"gucci_attachments:muzzle_b_claun50":"接口重叠较多，需复核","gucci_attachments:muzzle_b_estein290":"接口重叠较多，需复核","gucci_attachments:muzzle_b_fjx":"接口重叠较多，需复核","gucci_attachments:muzzle_b_komodo":"接口重叠较多，需复核","gucci_attachments:muzzle_kraken":"接口重叠较多，需复核","gucci_attachments:muzzle_pws":"接口重叠较多，需复核","gucci_attachments:muzzle_s_fss5":"接口重叠较多，需复核","gucci_attachments:muzzle_s_widemouth":"接口重叠较多，需复核","tacz:muzzle_brake_cthulhu":"接口重叠较多，需复核","tacz:muzzle_brake_cyclone_d2":"接口重叠较多，需复核","tacz:muzzle_brake_pioneer":"接口重叠较多，需复核","tacz:muzzle_brake_trex":"接口重叠较多，需复核","tacz:muzzle_compensator_trident":"接口重叠较多，需复核","tacz:muzzle_silencer_vulture":"接口重叠较多，需复核"},"suffuse:pp19":{"tacz:oem_stock_tactical":"无对应节点，机身不变"},"suffuse:qbu191":{"gucci_attachments:muzzle_b_estein290":"接口重叠较多，需复核","gucci_attachments:muzzle_fr_kx30":"接口重叠较多，需复核","gucci_attachments:muzzle_s_fss5":"接口重叠较多，需复核","gucci_attachments:muzzle_s_widemouth":"接口重叠较多，需复核","tacz:muzzle_brake_cyclone_d2":"接口重叠较多，需复核","tacz:muzzle_brake_pioneer":"接口重叠较多，需复核","tacz:muzzle_compensator_trident":"接口重叠较多，需复核"},"suffuse:qbz192":{"tacz:grip_se_5":"接口重叠较多，需复核","gucci_attachments:muzzle_b_estein290":"接口重叠较多，需复核","gucci_attachments:muzzle_b_komodo":"接口重叠较多，需复核","gucci_attachments:muzzle_fr_kx30":"接口重叠较多，需复核","gucci_attachments:muzzle_s_fss5":"接口重叠较多，需复核","gucci_attachments:muzzle_s_widemouth":"接口重叠较多，需复核","tacz:muzzle_brake_cyclone_d2":"接口重叠较多，需复核","tacz:muzzle_brake_pioneer":"接口重叠较多，需复核","tacz:muzzle_brake_trex":"接口重叠较多，需复核","tacz:muzzle_compensator_trident":"接口重叠较多，需复核","tacz:muzzle_silencer_socom_rc1":"接口重叠较多，需复核"},"suffuse:qbz951":{"tacz:grip_se_5":"接口重叠较多，需复核","gucci_attachments:muzzle_b_estein290":"接口重叠较多，需复核","gucci_attachments:muzzle_fr_kx30":"接口重叠较多，需复核","gucci_attachments:muzzle_s_fss5":"接口重叠较多，需复核","gucci_attachments:muzzle_s_widemouth":"接口重叠较多，需复核","tacz:muzzle_brake_cyclone_d2":"接口重叠较多，需复核","tacz:muzzle_brake_pioneer":"接口重叠较多，需复核","tacz:muzzle_brake_trex":"接口重叠较多，需复核","tacz:muzzle_compensator_trident":"接口重叠较多，需复核","tacz:oem_stock_tactical":"无对应节点，机身不变"},"suffuse:qbz951s":{"bf1:sight_nydar":"接口重叠较多，需复核","tacz:grip_se_5":"接口重叠较多，需复核","gucci_attachments:muzzle_b_estein290":"接口重叠较多，需复核","gucci_attachments:muzzle_fr_kx30":"接口重叠较多，需复核","gucci_attachments:muzzle_s_fss5":"接口重叠较多，需复核","gucci_attachments:muzzle_s_widemouth":"接口重叠较多，需复核","tacz:muzzle_brake_cyclone_d2":"接口重叠较多，需复核","tacz:muzzle_brake_pioneer":"接口重叠较多，需复核","tacz:muzzle_brake_trex":"接口重叠较多，需复核","tacz:muzzle_compensator_trident":"接口重叠较多，需复核","tacz:oem_stock_tactical":"无对应节点，机身不变"},"suffuse:tec9":{"gucci_attachments:grip_phase":"接口重叠较多，需复核","tacz:grip_se_5":"接口重叠较多，需复核"},"suffuse:xm7":{"tacz:grip_se_5":"接口重叠较多，需复核"},"tacz:deagle":{"suffuse:sight_dbala2":"原挂点有间隙"},"tacz:deagle_golden":{"suffuse:sight_dbala2":"原挂点有间隙"},"tacz:g36k":{"tacz:grip_se_5":"接口重叠较多，需复核"},"tacz:hk_mp5a5":{"tacz:oem_stock_light":"隐藏原枪托，无替换节点"},"tacz:m16a1":{"suffuse:sight_dbala2":"原挂点有间隙","gucci_attachments:muzzle_fr_kx30":"接口重叠较多，需复核","gucci_attachments:muzzle_s_widemouth":"接口重叠较多，需复核","tacz:muzzle_brake_cyclone_d2":"接口重叠较多，需复核","tacz:muzzle_compensator_trident":"接口重叠较多，需复核"},"tacz:m16a4":{"tacz:grip_troy":"接口重叠较多，需复核","tacz:muzzle_compensator_trident":"接口重叠较多，需复核"},"tacz:rhino357":{"suffuse:sight_dbala2":"原挂点有间隙"},"tacz:sks_tactical":{"tacz:grip_se_5":"接口重叠较多，需复核","tacz:oem_stock_light":"隐藏原枪托，无替换节点"},"tacz:ump45":{"tacz:grip_se_5":"接口重叠较多，需复核"},"tacz:ak12":{"tacz:oem_stock_light":"隐藏原枪托，无替换节点","tacz:oem_stock_tactical":"隐藏原枪托，无替换节点"},"tacz:ak74m":{"tacz:oem_stock_light":"隐藏原枪托，无替换节点"}}};
  function fitRisk(key,id,build){
    const installed=Object.values(build);
    const other=(fitment.pairs[key]||[]).filter(pair=>pair.includes(id))
      .map(([a,b])=>a===id?b:a).filter(part=>installed.includes(part));
    return {note:fitment.items[key]?.[id]||'',other}
  }
  function fillDock(gs,slot,ids,rows,currentId,keep){
    const panel=document.querySelector('.gs-dock .gs-rack');
    if(!panel)return;
    const list=panel.querySelector('.gs-rack-list'),offset=keep&&list?list.scrollTop:0;
    const header=panel.previousElementSibling;
    const controls=SLOT_ORDER.filter(key=>optionsFor.get(gs.id)?.has(key)).map(key=>
      '<button type="button" data-gs-action="slot" data-slot="'+key+'" aria-pressed="'+(key===slot)+'" class="'+(state.attachments[key]?'filled':'')+'">'+
      esc(key==='extended_mag'?'弹匣':SLOT_NAMES[key])+'</button>').join('');
    const name=esc(SLOT_NAMES[slot]),query=keep?state.attQuery||'':'';
    const equipped=currentId?attData(currentId):null;
    const action=equipped?'<button class="gs-strip" data-gs-action="clear-slot" data-slot="'+slot+'">卸下</button>':'';
    panel.dataset.slot=slot;
    panel.innerHTML='<div class="gs-rack-title"><b>'+name+'</b><small aria-live="polite"></small>'+action+'</div>'+
     '<div class="gs-rack-rail" aria-label="切换安装位">'+controls+'</div>'+
     '<div class="gs-rack-options"><label class="gs-find">'+icon('search',16)+'<input id="gs-att-search" type="search" aria-label="搜索兼容配件" placeholder="搜索兼容配件" value="'+esc(query)+'"></label>'+
     '<div class="gs-rack-list gs-att-list" id="gs-att-list" aria-label="'+name+'兼容配件">'+rows+
     '<div hidden class="gs-empty-search">没有匹配的配件</div></div></div>';
    for(const row of panel.querySelectorAll('.gs-att-row')){
      const {note,other}=fitRisk(gs.id,row.dataset.attId,state.attachments);
      if(!note&&!other.length)continue;
      const tip=document.createElement('small');tip.className='gs-contact';
      tip.textContent=[note,...other.map(x=>'与'+attData(x).name+'可能重叠')].filter(Boolean).join(' · ');
      row.querySelector('.gs-att-body').append(tip);
      if(row.classList.contains('active')&&other.length){
        const control=document.createElement('button');control.className='gs-separate';
        control.type='button';control.setAttribute('aria-pressed','false');
        control.textContent='隐藏冲突件';control.title='仅在模型中临时隐藏，保留配件与数值';
        control.onclick=()=>header.view?.command('separate');
        panel.querySelector('.gs-strip').before(control)
      }
    }
    state.attQuery=query;
    header.selectSocket?.(slot);
    filterAttList(query);
    const rack=panel.querySelector('.gs-rack-list');
    if(keep)rack.scrollTop=offset;
    else if(equipped){
     const active=rack.querySelector('.gs-att-row.active');
     if(active)rack.scrollTop=Math.max(0,active.offsetTop-8)
    }
  }

  function focusDock(){
    const el=document.querySelector('.gs-dock');if(!el)return;
    const top=document.getElementById('tabbar')?.getBoundingClientRect().bottom||0;
    const y=Math.max(top,document.getElementById('topbar')?.getBoundingClientRect().bottom||0)+6;
    const r=el.getBoundingClientRect();
    if(r.top<y-2||r.bottom>innerHeight-4)window.scrollBy({top:r.top-y,behavior:'instant'})
  }
  function updateDock(gunId,html){
    const dock=document.querySelector('.gs-dock'),host=dock?.querySelector('wz-arms');
    if(!host||host.dataset.key!==gunId)return false;
    // Refresh the numeric panels and save controls without disconnecting the WebGL custom element.
    const fragment=document.createElement('template');
    fragment.innerHTML=html;
    for(const selector of ['.gs-actions','.gs-bench-grid','.gs-record-actions']){
      const old=document.querySelector('#view '+selector),fresh=fragment.content.querySelector(selector);
      if(!old||!fresh)continue;
      if(selector==='.gs-record-actions')old.closest('.section').replaceWith(fresh.closest('.section'));
      else old.replaceWith(fresh)
    }
    host.setBuild?.(state.attachments);
    const slot=dock.querySelector('.gs-rack')?.dataset.slot;
    if(slot)openAttachPicker(slot,true);
    return true
  }

  /*end rack*/
  function openAttachPicker(slot,keep=false) {
    const gs = gunData(state.gunId);
    if (!gs) return;
    if(!keep)state.attQuery = "";
    const currentId = state.attachments[slot] || "";
    const allowed = optionsFor.get(gs.id)?.get(slot);
    if (!allowed?.size) return;
    const ids = Array.from(allowed).sort((a,b)=>attData(a).name.localeCompare(attData(b).name, "zh"));
    const cur = calc(gs, state.attachments);
    const rows = ids.map(function (id) {
      const a = mergedAtt(gs, attData(id));
      const preview = calc(gs, Object.assign({}, state.attachments, { [slot]: id }));
      const delta = compareSummary(cur, preview);
      return '<button class="gs-att-row ' + (id === currentId ? "active" : "") + '" data-gs-action="attach" data-slot="'+slot+'" data-att-id="' + esc(id) + '">' +
        attIcon(a, 54) + '<div class="gs-att-body"><div class="gs-att-name">' + esc(a.name) + (id === currentId ? '<span class="gs-equipped">已装备</span>' : '') + '</div>' +
        '<div class="gs-att-mods">' + esc((a.mods || []).slice(0, 4).join(" · ") || "无数值修正") + '</div>' +
        (delta.length ? '<div class="gs-att-delta">' + delta.map(function (x) { return '<span class="' + x.cls + '">' + esc(x.text) + '</span>'; }).join("") + '</div>' : '') +
        '</div><span class="gs-att-add">' + icon("chevron", 16) + '</span></button>';
    }).join("");
    fillDock(gs,slot,ids,rows,currentId,keep);
  }

  function compareSummary(base, cur) {
    const out = [];
    [["recoilPitch", "垂直后坐力", 1], ["recoilYaw", "水平后坐力", 1], ["inaccStand", "腰射散布", 1], ["inaccAim", "瞄准散布", 1],
      ["damage", "伤害", 0], ["rpm", "射速", 0], ["mag", "弹容", 0], ["weight", "重量", 1], ["aimTime", "瞄准时间", 1]].forEach(function (x) {
      const k = x[0], label = x[1], dg = x[2];
      const d = (cur[k] || 0) - (base[k] || 0);
      if (Math.abs(d) < 0.0001) return;
      const lowerBetter = ["recoilPitch", "recoilYaw", "inaccStand", "inaccAim", "weight", "aimTime"].indexOf(k) >= 0;
      const good = lowerBetter ? d < 0 : d > 0;
      out.push({ cls: good ? "good" : "bad", text: label + " " + (d > 0 ? "+" : "−") + fmt(Math.abs(d), dg) });
    });
    return out.slice(0, 4);
  }

  function openGunPicker() {
    const q = state.gunQuery.toLowerCase();
    const list = guideGuns.filter(function (g) {
      const gs = gunData(g.id) || {};
      if (state.gunType !== "全部" && (gs.type || g.type) !== state.gunType) return false;
      if (!q) return true;
      return [g.name, g.id, gs.name, gs.type].join(" ").toLowerCase().indexOf(q) >= 0;
    });
    openModal(
      '<div class="gs-sheet-head"><div><div class="gs-sheet-kicker">改枪台</div><div class="gs-sheet-title">选择枪械</div></div>' +
      '<button class="gs-sheet-close" data-gs-action="close-modal" aria-label="关闭">' + icon("close", 18) + '</button></div>' +
      '<div class="gs-search small"><span>' + icon("search", 16) + '</span><input id="gs-gun-picker-search" type="search" placeholder="搜索枪械" value="' + esc(state.gunQuery) + '"></div>' +
      '<div class="gs-chiprow tight">' + typeOptions().map(function (t) {
        return '<button class="chip ' + (state.gunType === t ? "active" : "") + '" data-gs-action="gun-type" data-type="' + esc(t) + '">' + esc(t) + '</button>';
      }).join("") + '</div>' +
      '<div class="gs-att-list gun-list">' + list.map(function (g) {
        const gs = gunData(g.id) || {};
        return '<button class="gs-att-row" data-gs-action="switch-gun" data-gun-id="' + esc(g.id) + '">' +
          '<div class="gs-att-thumb">' + gunImg(g, gs, 52) + '</div><div class="gs-att-body"><div class="gs-att-name">' + esc(g.name || gs.name) + '</div>' +
          '<div class="gs-att-mods">' + esc((gs.type || g.type || "枪械") + " · " + (fireText(gs) || "开火模式未知")) + '</div></div><span class="gs-att-add">' + icon("chevron", 16) + '</span></button>';
      }).join("") + '</div>'
    );
    state.modal = { type: "guns" };
  }

  function copyTextValue(text) {
    function fallback() {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      toast(ok ? "分享码已复制" : "复制失败，请手动长按选择");
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast("分享码已复制"); }).catch(fallback);
    } else {
      fallback();
    }
  }

  function openShareCodeModal() {
    if (!state.gunId) return;
    const g = guideGun(state.gunId) || gunData(state.gunId) || {};
    const code = encodeBuildCode(state.gunId, state.attachments, g.name || "");
    const count = Object.keys(state.attachments || {}).length;
    openModal(
      '<div class="gs-sheet-head"><div><div class="gs-sheet-kicker">改枪台</div><div class="gs-sheet-title">分享方案</div></div>' +
      '<button class="gs-sheet-close" data-gs-action="close-modal" aria-label="关闭">' + icon("close", 18) + '</button></div>' +
      '<div class="field"><label>方案分享码</label><textarea id="gs-share-text" class="mono" rows="2" readonly>' + esc(code) + '</textarea></div>' +
      '<div class="gs-note">已包含 ' + count + ' 个配件。把这段代码发给朋友，对方在改枪台「导入码」粘贴即可还原方案。</div>' +
      '<div class="gs-actions"><button class="gs-btn primary" data-gs-action="copy-share-code">复制分享码</button>' +
      '<button class="gs-btn" data-gs-action="close-modal">关闭</button></div>'
    );
  }

  function openImportCodeModal() {
    openModal(
      '<div class="gs-sheet-head"><div><div class="gs-sheet-kicker">改枪台</div><div class="gs-sheet-title">导入分享码</div></div>' +
      '<button class="gs-sheet-close" data-gs-action="close-modal" aria-label="关闭">' + icon("close", 18) + '</button></div>' +
      '<div class="field"><label>粘贴 WZG2- 或 WZG1- 分享码</label><textarea id="gs-import-text" class="mono" rows="2" placeholder="WZG2-..."></textarea></div>' +
      '<div class="gs-note">导入后会自动保存为当前枪械方案，并打开改枪台。</div>' +
      '<div class="gs-actions"><button class="gs-btn primary" data-gs-action="do-import-code">导入方案</button>' +
      '<button class="gs-btn" data-gs-action="close-modal">取消</button></div>'
    );
    setTimeout(function () {
      const ta = document.getElementById("gs-import-text");
      if (ta) ta.focus();
    }, 60);
  }

  function setAttach(slot, id) {
    if (!optionsFor.get(state.gunId)?.has(slot) || (id && !installable(state.gunId, slot, id))) {
      toast("此配件与当前枪械不兼容"); return;
    }
    const rack=document.querySelector('.gs-dock .gs-rack');
    if(rack&&rack.dataset.slot!==slot)openAttachPicker(slot);
    if (id) state.attachments[slot] = id;
    else delete state.attachments[slot];
    persistBuild();
    closeModal();
    renderWorkspaceKeepScroll(state.gunId);
    if (!document.querySelector(".gs-dock")) toast(id ? "已安装配件" : "已卸下配件");
  }

  function setupDelegation() {
    document.addEventListener("click", function (e) {
      const el = e.target.closest("[data-gs-action]");
      if (!el) return;
      const action = el.getAttribute("data-gs-action");
      if (action === "open") {
        e.preventDefault();
        location.hash = "#/gear/gunsmith/" + encodeURIComponent(el.getAttribute("data-gun-id"));
      } else if (action === "gun-type") {
        state.gunType = el.getAttribute("data-type") || "全部";
        if (state.modal && state.modal.type === "guns") openGunPicker();
        else renderHub();
      } else if (action === "slot") {
        openAttachPicker(el.getAttribute("data-slot"));
        focusDock();
      } else if (action === "attach") {
        setAttach(el.getAttribute("data-slot"),el.getAttribute("data-att-id"));
      } else if (action === "clear-slot") {
        setAttach(el.getAttribute("data-slot"), "");
      } else if (action === "close-modal") {
        closeModal();
      } else if (action === "reset") {
        state.attachments = {};
        persistBuild();
        renderWorkspaceKeepScroll(state.gunId);
        toast("已清空配件");
      } else if (action === "save") {
        persistBuild();
        renderWorkspaceKeepScroll(state.gunId);
        toast("当前方案已保存在本机");
      } else if (action === "save-record") {
        const nm = window.prompt("方案名称", recordName());
        if (nm === null) return;
        addRecord(nm, "手动存档");
        renderWorkspaceKeepScroll(state.gunId);
        toast("已存入方案记录库");
      } else if (action === "load-record") {
        if (loadRecord(el.getAttribute("data-record-id"))) {
          renderWorkspaceKeepScroll(state.gunId);
          toast("已载入记录");
        }
      } else if (action === "delete-record") {
        if (window.confirm("删除这条方案记录？")) {
          deleteRecord(el.getAttribute("data-record-id"));
          renderWorkspaceKeepScroll(state.gunId);
          toast("已删除记录");
        }
      } else if (action === "share-code") {
        openShareCodeModal();
      } else if (action === "import-code") {
        openImportCodeModal();
      } else if (action === "copy-share-code") {
        const ta = document.getElementById("gs-share-text");
        if (ta) copyTextValue(ta.value);
      } else if (action === "do-import-code") {
        const ta = document.getElementById("gs-import-text");
        const payload = ta ? importBuildCode(ta.value) : null;
        if (!payload) {
          toast("分享码无效或枪械不存在");
          return;
        }
        closeModal();
        location.hash = "#/gear/gunsmith/" + encodeURIComponent(payload.gunId);
        toast("已导入：" + payload.gunName);
      } else if (action === "apply-preset") {
        applyPreset(el.getAttribute("data-preset"));
      } else if (action === "preset") {
        applyPreset("recommended");
      } else if (action === "gun-picker") {
        openGunPicker();
      } else if (action === "switch-gun") {
        const gid = el.getAttribute("data-gun-id");
        const keepY = window.scrollY;
        closeModal();
        location.hash = "#/gear/gunsmith/" + encodeURIComponent(gid);
        requestAnimationFrame(function () { window.scrollTo(0, keepY); });
        setTimeout(function () { window.scrollTo(0, keepY); }, 60);
      }
    });
    document.addEventListener("input", function (e) {
      if (e.target.id === "gs-gun-search") {
        state.gunQuery = e.target.value;
        const v = e.target.value;
        const sel = document.activeElement;
        renderHub();
        const inp = document.getElementById("gs-gun-search");
        if (inp) { inp.focus(); inp.value = v; inp.setSelectionRange(v.length, v.length); }
      } else if (e.target.id === "gs-gun-picker-search") {
        state.gunQuery = e.target.value;
        const v = e.target.value;
        openGunPicker();
        const inp = document.getElementById("gs-gun-picker-search");
        if (inp) { inp.focus(); inp.value = v; inp.setSelectionRange(v.length, v.length); }
      } else if (e.target.id === "gs-att-search") {
        state.attQuery = e.target.value;
        filterAttList(e.target.value);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
  }

  function filterAttList(q) {
    q = q.toLowerCase().trim();
    const box = document.getElementById("gs-att-list");
    if (!box) return;
    Array.prototype.forEach.call(box.querySelectorAll(".gs-att-row"), function (row) {
      row.hidden = !!q && !(row.querySelector('.gs-att-name').textContent+' '+row.dataset.attId).toLowerCase().includes(q);
    });
    const n=box.querySelectorAll('.gs-att-row:not([hidden])').length;
    const tip=box.querySelector('.gs-empty-search');
    if(tip)tip.hidden=!!n;
    const caption=box.closest('.gs-rack')?.querySelector('.gs-rack-title small');
    if(caption)caption.textContent=(q?'匹配 ':'可装 ')+n+' 件';
  }

  function renderWorkspaceKeepScroll(gunId) {
    const y = window.scrollY;
    renderWorkspace(gunId,true);
    requestAnimationFrame(function () { window.scrollTo(0, y); });
  }

  setupDelegation();

  window.WZ_GUNSMITH_UI = {
    cleanBuild, installable, fitRisk,
    previewStats: (k,a,mode)=>calc(gunData(k),a,mode),
    setRangeMode,
    renderHub: renderHub,
    renderWorkspace: function (id) {
      state.gunId = id;
      state.attachments = buildFor(id);
      renderWorkspace(id);
    },
    renderWorkspaceKeepScroll: renderWorkspaceKeepScroll,
    calc: calc,
    encodeBuildCode: encodeBuildCode,
    decodeBuildCode: decodeBuildCode,
    describeBuild: describeBuild,
    importBuildCode: importBuildCode,
    recommendedAttachments: function (gunId, presetId) {
      const gs = gunData(gunId);
      if (!gs) return {};
      const pid = presetId === "recommended" || !presetId ? defaultPresetFor(gs) : presetId;
      return pickPreset(gs, pid);
    },
  };
})();

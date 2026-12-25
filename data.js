// 1. サウンドエンジン
let audioCtx = null;
let soundEnabled = true;
let bgmInterval = null;

function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  const btn = document.getElementById('sound-toggle');
  if (btn) btn.innerText = soundEnabled ? '🔊' : '🔇';
  if (!soundEnabled && bgmInterval) { clearInterval(bgmInterval); bgmInterval = null; }
}

function playSE(type) {
  if (!soundEnabled) return;
  initAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain); gain.connect(audioCtx.destination);

  if (type === 'shoot') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.start(now); osc.stop(now + 0.08);
  } else if (type === 'slash') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.start(now); osc.stop(now + 0.14);
  } else if (type === 'hit') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.05);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.start(now); osc.stop(now + 0.05);
  } else if (type === 'gem') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1180, now + 0.04);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.start(now); osc.stop(now + 0.09);
  } else if (type === 'levelup') {
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'triangle'; o.connect(g); g.connect(audioCtx.destination);
      o.frequency.setValueAtTime(freq, now + idx * 0.07);
      g.gain.setValueAtTime(0.12, now + idx * 0.07);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.25);
      o.start(now + idx * 0.07); o.stop(now + idx * 0.07 + 0.25);
    });
  } else if (type === 'boom') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(25, now + 0.45);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.start(now); osc.stop(now + 0.45);
  }
}

function startBGM() {
  if (bgmInterval) clearInterval(bgmInterval);
  const notes = [146.83, 146.83, 174.61, 146.83, 220.00, 207.65, 196.00, 174.61];
  let step = 0;
  bgmInterval = setInterval(() => {
    if (!soundEnabled || isPaused || isGameOver || gameState !== 'playing') return;
    initAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(notes[step % notes.length], now);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + 0.18);
    step++;
  }, 220);
}

// 1.5 全50ステージ・チャプターデータ＆難易度スケーリング
const MAX_STAGE_LIMIT = 50;

const CHAPTER_THEMES = [
  { name: 'Ch.1 荒廃した市街地', floorColor: '#1b241a', bgColor: '#10151c', bossName: '暴走メカゴリラ・Mk1', finalBossName: '深淵の魔王アビスロード' },
  { name: 'Ch.2 灼熱の溶岩地帯', floorColor: '#2d1612', bgColor: '#1a0a08', bossName: '溶岩巨兵マグマゴーレム', finalBossName: '紅蓮の炎帝イフリート' },
  { name: 'Ch.3 極寒の氷河基地', floorColor: '#142634', bgColor: '#0a141d', bossName: '氷結装甲イエティ', finalBossName: '絶対零度の氷女王' },
  { name: 'Ch.4 猛毒の地下下水道', floorColor: '#182b1c', bgColor: '#0b160d', bossName: '変異ヘドロキメラ', finalBossName: '疫病の支配者ヴェノムロード' },
  { name: 'Ch.5 砂塵の古代遺跡', floorColor: '#2e2618', bgColor: '#19140c', bossName: '古代守護者スフィンクス', finalBossName: '砂漠の冥王アヌビス' },
  { name: 'Ch.6 サイバー電脳都市', floorColor: '#151b33', bgColor: '#090c1a', bossName: '重機動殲滅ドローンΩ', finalBossName: '電脳神オメガ・コア' },
  { name: 'Ch.7 呪われた暗黒森林', floorColor: '#1f162b', bgColor: '#100a17', bossName: '死霊騎士デュラハン', finalBossName: '冥界の死神タナトス' },
  { name: 'Ch.8 雷鳴の天空要塞', floorColor: '#1d2733', bgColor: '#0e141b', bossName: '雷撃機甲ワイバーン', finalBossName: '天空の雷帝ゼウス' },
  { name: 'Ch.9 混沌の次元裂け目', floorColor: '#2b1326', bgColor: '#160813', bossName: '次元捕食者ヴォイドビースト', finalBossName: '混沌の覇王カオス' },
  { name: 'Ch.10 神々の終焉・虚無の玉座', floorColor: '#241418', bgColor: '#12070a', bossName: '終焉の裁定者セラフィム', finalBossName: '創世と破壊の邪神ラグナロク' }
];

function getStageInfo(stageNum) {
  const s = Math.max(1, Math.min(MAX_STAGE_LIMIT, Number(stageNum) || 1));
  const chapterIdx = Math.min(CHAPTER_THEMES.length - 1, Math.floor((s - 1) / 5));
  const theme = CHAPTER_THEMES[chapterIdx];
  const subStage = ((s - 1) % 5) + 1;

  const hpMult = 1.85 * Math.pow(1.36, s - 1) * (1 + (s - 1) * 0.75);
  const atkMult = 1.3 * Math.pow(1.22, s - 1) * (1 + (s - 1) * 0.25);
  const spdBonus = Math.min(0.95, 0.2 + (s - 1) * 0.02);

  return {
    stage: s,
    chapterIdx,
    subStage,
    title: `${theme.name} (${subStage}/5)`,
    theme,
    hpMult,
    atkMult,
    spdBonus
  };
}

// 2. 装備・キャラ・ペットマスターデータ（Ver.4.0 新武器2種追加：全12武器）
const GRADE_NAMES = ['白(ノーマル)', '緑(グッド)', '青(ベター)', '紫(エクセレント)', '金(エピック)', '赤(レジェンド)'];

const GEAR_MASTER = {
  // 武器（全12種）
  kunai: { id: 'kunai', slot: 'weapon', name: 'クナイ', tier: 'B', icon: '🗡️', baseAtk: 25, baseHp: 0, evoName: '幽霊手裏剣', evoIcon: '💠', evoPair: 'xpScroll', cooldown: 32, dmg: 18 },
  katana: { id: 'katana', slot: 'weapon', name: 'カタナ', tier: 'B', icon: '🔪', baseAtk: 28, baseHp: 0, evoName: '妖刀・村正', evoIcon: '⛩️', evoPair: 'roninArmor', cooldown: 40, dmg: 26 },
  shotgun: { id: 'shotgun', slot: 'weapon', name: 'ショットガン', tier: 'A', icon: '🔫', baseAtk: 35, baseHp: 0, evoName: 'ガトリング', evoIcon: '🔥', evoPair: 'might', cooldown: 56, dmg: 15 },
  revolver: { id: 'revolver', slot: 'weapon', name: 'リボルバー', tier: 'A', icon: '🧨', baseAtk: 38, baseHp: 0, evoName: '死神の双銃', evoIcon: '💀', evoPair: 'ammoThruster', cooldown: 44, dmg: 38 },
  bat: { id: 'bat', slot: 'weapon', name: '野球バット', tier: 'A', icon: '🏏', baseAtk: 36, baseHp: 0, evoName: 'ルシール', evoIcon: '🩸', evoPair: 'heart', cooldown: 46, dmg: 32 },
  lightchaser: { id: 'lightchaser', slot: 'weapon', name: 'ライトチェイサー', tier: 'S', icon: '⚔️', baseAtk: 60, baseHp: 0, evoName: 'エターナルライト', evoIcon: '🌟', evoPair: 'rapid', cooldown: 36, dmg: 45 },
  voidpower: { id: 'voidpower', slot: 'weapon', name: '破壊の力', tier: 'S', icon: '🕳️', baseAtk: 65, baseHp: 0, evoName: '暗黒の星', evoIcon: '🌌', evoPair: 'exoBracer', cooldown: 68, dmg: 24 },
  chaos: { id: 'chaos', slot: 'weapon', name: '混沌の剣', tier: 'S', icon: '🔱', baseAtk: 62, baseHp: 0, evoName: '魂の裁決者', evoIcon: '👑', evoPair: 'magnet', cooldown: 28, dmg: 34 },
  voidgloves: { id: 'voidgloves', slot: 'weapon', name: '破壊者の手甲', tier: 'S', icon: '👊', baseAtk: 68, baseHp: 0, evoName: '神滅拳・覇王', evoIcon: '💥', evoPair: 'might', cooldown: 24, dmg: 42 },
  railgun: { id: 'railgun', slot: 'weapon', name: 'プラズマレールガン', tier: 'S', icon: '🛰️', baseAtk: 72, baseHp: 0, evoName: '超電磁・神雷砲', evoIcon: '⚡', evoPair: 'rapid', cooldown: 42, dmg: 52 },
  twinlance: { id: 'twinlance', slot: 'weapon', name: '星滅の双槍', tier: 'SS', icon: '⚡', baseAtk: 95, baseHp: 0, evoName: '神鋳・星辰の双槍', evoIcon: '🌠', evoPair: 'rapid', cooldown: 26, dmg: 55 },
  amaterasu: { id: 'amaterasu', slot: 'weapon', name: '天叢雲の神器', tier: 'SS', icon: '☀️', baseAtk: 105, baseHp: 0, evoName: '真・三種の神器', evoIcon: '👑', evoPair: 'might', cooldown: 30, dmg: 60 },

  // ネックレス
  trendyCharm: { id: 'trendyCharm', slot: 'necklace', name: 'トレンディチャーム', tier: 'A', icon: '📿', baseAtk: 22, baseHp: 0 },
  eternalNecklace: { id: 'eternalNecklace', slot: 'necklace', name: 'エターナルネックレス', tier: 'S', icon: '💎', baseAtk: 45, baseHp: 0 },

  // グローブ
  fingerlessGloves: { id: 'fingerlessGloves', slot: 'gloves', name: 'フィンガーレス', tier: 'A', icon: '🧤', baseAtk: 24, baseHp: 0 },
  eternalGloves: { id: 'eternalGloves', slot: 'gloves', name: 'エターナルグローブ', tier: 'S', icon: '🥊', baseAtk: 48, baseHp: 0 },

  // アーマー
  metalSuit: { id: 'metalSuit', slot: 'armor', name: 'メタルスーツ', tier: 'A', icon: '🦺', baseAtk: 0, baseHp: 80 },
  eternalSuit: { id: 'eternalSuit', slot: 'armor', name: 'エターナルバトルスーツ', tier: 'S', icon: '🛡️', baseAtk: 0, baseHp: 160, revive: true },

  // ベルト
  stylishBelt: { id: 'stylishBelt', slot: 'belt', name: 'スタイリッシュベルト', tier: 'A', icon: '🎗️', baseAtk: 0, baseHp: 60 },
  twistingBelt: { id: 'twistingBelt', slot: 'belt', name: '混沌のベルト', tier: 'S', icon: '🌀', baseAtk: 15, baseHp: 120 },

  // ブーツ
  lightRunners: { id: 'lightRunners', slot: 'boots', name: 'ライトランナー', tier: 'A', icon: '👢', baseAtk: 0, baseHp: 65, spdBonus: 0.1 },
  voidTreads: { id: 'voidTreads', slot: 'boots', name: '破壊者フットアーマー', tier: 'S', icon: '🥾', baseAtk: 10, baseHp: 130, spdBonus: 0.18 }
};

const SURVIVORS = {
  common: { id: 'common', name: 'コモン', capColor: '#e53935', bodyColor: '#1e88e5', desc: 'バランス型（全ダメージ+5%）', atkMult: 1.05, spdMult: 1.0 },
  tsukuyomi: { id: 'tsukuyomi', name: 'ツキヨミ', capColor: '#7b1fa2', bodyColor: '#4a148c', desc: '剣術の達人（攻撃+15%・速度+8%）', atkMult: 1.15, spdMult: 1.08 },
  king: { id: 'king', name: 'キング', capColor: '#ff8f00', bodyColor: '#e65100', desc: '歴戦の傭兵（攻撃+22%・速度+4%）', atkMult: 1.22, spdMult: 1.04 },
  yang: { id: 'yang', name: 'マスター・ヤン', capColor: '#111111', bodyColor: '#ffffff', isPanda: true, desc: '【SS級】パンダ拳法家（攻撃+35%・気功波援護）', atkMult: 1.35, spdMult: 1.12 }
};

const PETS = {
  dog: { id: 'dog', name: 'レックス(犬)', icon: '🐕', desc: '近くの敵に噛みついて素早く攻撃！', cooldown: 40, dmg: 18 },
  frog: { id: 'frog', name: 'クロちゃん(蛙)', icon: '🐸', desc: '貫通する毒の泡を吐き出して援護！', cooldown: 55, dmg: 24 },
  eagle: { id: 'eagle', name: 'ムーリカ(鷹)', icon: '🦅', desc: '高速の羽根手裏剣を連射する強ペット！', cooldown: 32, dmg: 28 },
  awakenedFrog: { id: 'awakenedFrog', name: '覚醒クロちゃん', icon: '🐲', desc: '【SS級】全方位に毒炎弾を連射する最強相棒！', cooldown: 24, dmg: 40 }
};

// 3. 永続セーブデータ
const SAVE_KEY = 'miniSurvivorMasterSave';

function getDefaultSave() {
  return {
    gems: 500,
    coins: 500,
    maxStage: 1,
    lastPatrolTime: Date.now(),
    selectedSurvivor: 'common',
    unlockedSurvivors: ['common'],
    selectedPet: 'dog',
    unlockedPets: ['dog'],
    talents: { atk: 1, hp: 1, spd: 1, heal: 1 },
    slotLevels: { weapon: 1, necklace: 1, gloves: 1, armor: 1, belt: 1, boots: 1 },
    dexUnlocked: ['kunai', 'metalSuit'],
    bag: [
      { uid: 1, masterId: 'kunai', grade: 0 },
      { uid: 2, masterId: 'metalSuit', grade: 0 }
    ],
    equipped: {
      weapon: 1, necklace: null, gloves: null, armor: 2, belt: null, boots: null
    },
    nextUid: 3,
    migratedOldKeys: []
  };
}

function loadAndMigrateSaveData() {
  const def = getDefaultSave();
  let current = null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    current = raw ? JSON.parse(raw) : null;
  } catch (e) {
    current = null;
  }
  if (!current || typeof current !== 'object') current = def;

  if (!current.talents) current.talents = def.talents;
  if (!current.slotLevels) current.slotLevels = def.slotLevels;
  if (!Array.isArray(current.dexUnlocked)) current.dexUnlocked = [];
  if (!Array.isArray(current.bag)) current.bag = def.bag;
  if (!current.equipped) current.equipped = def.equipped;
  if (!Array.isArray(current.unlockedSurvivors)) current.unlockedSurvivors = ['common'];
  if (!Array.isArray(current.unlockedPets)) current.unlockedPets = ['dog'];
  if (typeof current.maxStage !== 'number' || current.maxStage < 1) current.maxStage = 1;
  if (current.maxStage > MAX_STAGE_LIMIT) current.maxStage = MAX_STAGE_LIMIT;

  current.bag.forEach(item => {
    if (item && item.masterId && !current.dexUnlocked.includes(item.masterId)) {
      current.dexUnlocked.push(item.masterId);
    }
  });

  localStorage.setItem(SAVE_KEY, JSON.stringify(current));
  return current;
}

let saveData = loadAndMigrateSaveData();
let selectedStage = Math.max(1, Math.min(MAX_STAGE_LIMIT, saveData.maxStage));
let activeGearFilter = null;

function saveGame() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  updateLobbyUI();
}

function getDexBonus() {
  const count = saveData.dexUnlocked.length;
  return { count, mult: 1 + count * 0.03, pct: count * 3 };
}

function getUpgradeAllCost() {
  const vals = Object.values(saveData.slotLevels);
  const avgLv = Math.max(1, Math.floor(vals.reduce((a, b) => a + b, 0) / 6));
  return avgLv * 120;
}

function upgradeEquippedGears() {
  const cost = getUpgradeAllCost();
  if (saveData.coins < cost) return;
  saveData.coins -= cost;
  Object.keys(saveData.slotLevels).forEach(slot => {
    saveData.slotLevels[slot] = (saveData.slotLevels[slot] || 1) + 1;
  });
  playSE('levelup');
  saveGame();
}

function getPlayerTotalStats() {
  let totalAtk = 50 + ((saveData.talents.atk || 1) - 1) * 15;
  let totalHp = 120 + ((saveData.talents.hp || 1) - 1) * 35;
  let spdMult = 1 + ((saveData.talents.spd || 1) - 1) * 0.05;
  let hasRevive = false;

  Object.entries(saveData.equipped).forEach(([slot, uid]) => {
    if (!uid) return;
    const item = saveData.bag.find(i => i.uid === uid);
    if (!item) return;
    const master = GEAR_MASTER[item.masterId];
    if (!master) return;
    const slotLv = saveData.slotLevels[slot] || 1;
    const gradeMult = 1 + (item.grade || 0) * 0.45;
    const lvMult = 1 + (slotLv - 1) * 0.12;
    totalAtk += Math.floor((master.baseAtk || 0) * gradeMult * lvMult);
    totalHp += Math.floor((master.baseHp || 0) * gradeMult * lvMult);
    if (master.spdBonus) spdMult += master.spdBonus;
    if (master.revive || (master.slot === 'armor' && item.grade >= 3)) hasRevive = true;
  });

  const surv = SURVIVORS[saveData.selectedSurvivor] || SURVIVORS.common;
  const dex = getDexBonus();
  totalAtk = Math.floor(totalAtk * surv.atkMult * dex.mult);
  totalHp = Math.floor(totalHp * dex.mult);
  spdMult *= surv.spdMult;

  const weaponItem = saveData.bag.find(i => i.uid === saveData.equipped.weapon);
  const weaponMaster = (weaponItem && GEAR_MASTER[weaponItem.masterId]) ? GEAR_MASTER[weaponItem.masterId] : GEAR_MASTER.kunai;

  return { totalAtk, totalHp, spdMult, hasRevive, weaponMaster };
}

function switchLobbyTab(tabName, btnEl) {
  document.querySelectorAll('.lobby-tab').forEach(el => el.style.display = 'none');
  const target = document.getElementById(`tab-${tabName}`);
  if (target) target.style.display = 'flex';
  document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  updateLobbyUI();
}

function switchEquipSub(subName, btnEl) {
  document.querySelectorAll('.equip-sub-view').forEach(el => el.style.display = 'none');
  const target = document.getElementById(`sub-${subName}`);
  if (target) target.style.display = 'block';
  document.querySelectorAll('.sub-tab-btn').forEach(el => el.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  updateLobbyUI();
}

function selectGearSlot(slotName) {
  activeGearFilter = activeGearFilter === slotName ? null : slotName;
  updateLobbyUI();
}

function equipGear(uid) {
  const item = saveData.bag.find(i => i.uid === uid);
  if (!item) return;
  const master = GEAR_MASTER[item.masterId];
  if (!master) return;
  saveData.equipped[master.slot] = uid;
  playSE('gem');
  saveGame();
}

function mergeGear(masterId, grade) {
  const matches = saveData.bag.filter(i => i.masterId === masterId && i.grade === grade);
  if (matches.length < 3 || grade >= 5) return;

  const toRemove = matches.slice(0, 3);
  const wasEquippedSlot = Object.keys(saveData.equipped).find(slot => toRemove.some(r => r.uid === saveData.equipped[slot]));

  saveData.bag = saveData.bag.filter(i => !toRemove.some(r => r.uid === i.uid));
  const newUid = saveData.nextUid++;
  saveData.bag.push({ uid: newUid, masterId: masterId, grade: grade + 1 });

  if (wasEquippedSlot) saveData.equipped[wasEquippedSlot] = newUid;
  playSE('levelup');
  saveGame();
}

function getPatrolReward() {
  const last = saveData.lastPatrolTime || Date.now();
  const elapsedMs = Math.max(0, Date.now() - last);
  const mins = Math.min(1440, Math.floor(elapsedMs / 60000));
  const effectiveMins = Math.max(1, mins);
  const coins = effectiveMins * (20 + saveData.maxStage * 18);
  const gems = Math.floor(effectiveMins / 5) * 6 + 10 + Math.floor(saveData.maxStage * 1.5);
  return { mins, coins, gems };
}

function claimPatrol() {
  const reward = getPatrolReward();
  saveData.coins += reward.coins;
  saveData.gems += reward.gems;
  saveData.lastPatrolTime = Date.now();
  playSE('levelup');
  saveGame();
  alert(`🚓 パトロール報酬を受け取りました！\n🪙 コイン +${reward.coins}\n💎 ジェム +${reward.gems}`);
}

function getTalentCost(type) {
  return (saveData.talents[type] || 1) * 100;
}

function upgradeTalent(type) {
  const cost = getTalentCost(type);
  if (saveData.coins < cost) return;
  saveData.coins -= cost;
  saveData.talents[type] = (saveData.talents[type] || 1) + 1;
  playSE('levelup');
  saveGame();
}

function pullCrate(times) {
  const cost = times === 10 ? 900 : 100;
  const logEl = document.getElementById('gacha-log');
  if (saveData.gems < cost) {
    if (logEl) logEl.innerHTML = '<span style="color:#ff5252;">💎 ジェムが足りません！バトルやパトロールで集めよう</span>';
    return;
  }
  saveData.gems -= cost;
  playSE('levelup');

  const allGears = Object.values(GEAR_MASTER);
  const ssGears = allGears.filter(g => g.tier === 'SS');
  const sGears = allGears.filter(g => g.tier === 'S');
  const aGears = allGears.filter(g => g.tier === 'A');
  const bGears = allGears.filter(g => g.tier === 'B');

  let logHtml = `<b>🎁 ${times}回開封結果：</b><br>`;

  for (let t = 0; t < times; t++) {
    const r = Math.random();
    if (r < 0.14) {
      const lockedSurvs = Object.keys(SURVIVORS).filter(id => !saveData.unlockedSurvivors.includes(id));
      const lockedPets = Object.keys(PETS).filter(id => !saveData.unlockedPets.includes(id));
      if (lockedSurvs.length > 0 && Math.random() < 0.5) {
        const sId = lockedSurvs[0];
        saveData.unlockedSurvivors.push(sId);
        saveData.selectedSurvivor = sId;
        logHtml += `<span style="color:#ff1744;">★キャラ解放！ ${SURVIVORS[sId].name}</span><br>`;
        continue;
      } else if (lockedPets.length > 0) {
        const pId = lockedPets[0];
        saveData.unlockedPets.push(pId);
        saveData.selectedPet = pId;
        logHtml += `<span style="color:#00e5ff;">★ペット解放！ ${PETS[pId].icon} ${PETS[pId].name}</span><br>`;
        continue;
      }
    }

    let chosen = bGears[0];
    let grade = 0;
    const gr = Math.random();
    if (gr < 0.03) {
      chosen = ssGears[Math.floor(Math.random() * ssGears.length)];
      grade = 3;
    } else if (gr < 0.11) {
      chosen = sGears[Math.floor(Math.random() * sGears.length)];
      grade = 2;
    } else if (gr < 0.45) {
      chosen = aGears[Math.floor(Math.random() * aGears.length)];
      grade = 1;
    } else {
      chosen = bGears[Math.floor(Math.random() * bGears.length)];
      grade = 0;
    }

    saveData.bag.push({ uid: saveData.nextUid++, masterId: chosen.id, grade: grade });
    if (!saveData.dexUnlocked.includes(chosen.id)) saveData.dexUnlocked.push(chosen.id);

    const color = chosen.tier === 'SS' ? '#00e5ff' : (chosen.tier === 'S' ? '#ff1744' : (chosen.tier === 'A' ? '#ffd54f' : '#fff'));
    logHtml += `<span style="color:${color};">[${chosen.tier}] ${chosen.icon} ${chosen.name} (${GRADE_NAMES[grade].split('(')[0]})</span><br>`;
  }

  if (logEl) logEl.innerHTML = logHtml;
  saveGame();
}

function changeStage(delta) {
  selectedStage = Math.max(1, Math.min(Math.min(MAX_STAGE_LIMIT, saveData.maxStage), selectedStage + delta));
  updateLobbyUI();
  playSE('hit');
}

function setTextSafe(id, text) {
  const el = document.getElementById(id);
  if (el) el.innerText = text;
}

function updateLobbyUI() {
  setTextSafe('ui-gems', saveData.gems);
  setTextSafe('ui-coins', saveData.coins);
  setTextSafe('max-stage-text', saveData.maxStage);
  setTextSafe('selected-stage-text', selectedStage);

  const sInfo = getStageInfo(selectedStage);
  setTextSafe('chapter-name-text', sInfo.title);
  setTextSafe('stage-reward-text', `クリア報酬: 💎${100 + selectedStage * 60} / 🪙${200 + selectedStage * 150}`);

  const pRev = getPatrolReward();
  setTextSafe('patrol-status-text', `蓄積(${pRev.mins}分): 🪙${pRev.coins} / 💎${pRev.gems}`);

  ['atk', 'hp', 'spd', 'heal'].forEach(t => {
    setTextSafe(`t-${t}-lv`, saveData.talents[t] || 1);
    setTextSafe(`t-${t}-cost`, `🪙 ${getTalentCost(t)}`);
  });

  const defaultIcons = { weapon: '🗡️', necklace: '📿', gloves: '🧤', armor: '🦺', belt: '🎗️', boots: '👢' };
  Object.keys(defaultIcons).forEach(slot => {
    const el = document.getElementById(`slot-${slot}`);
    if (!el) return;
    const uid = saveData.equipped[slot];
    const item = uid ? saveData.bag.find(i => i.uid === uid) : null;
    const lv = saveData.slotLevels[slot] || 1;
    if (item && GEAR_MASTER[item.masterId]) {
      const m = GEAR_MASTER[item.masterId];
      el.innerHTML = `${m.icon}<span class="slot-lv-tag">Lv.${lv}</span>`;
      el.className = `gear-slot grade-${item.grade} ${m.tier === 'SS' ? 'tier-SS' : ''}`;
      el.style.opacity = '1';
    } else {
      el.innerHTML = `${defaultIcons[slot]}<span class="slot-lv-tag">Lv.${lv}</span>`;
      el.className = 'gear-slot';
      el.style.opacity = '0.45';
    }
  });

  const stats = getPlayerTotalStats();
  setTextSafe('total-power-text', `ATK: ${stats.totalAtk} / HP: ${stats.totalHp}`);
  setTextSafe('btn-upgrade-gear', `⬆️ 装備一括強化 (🪙${getUpgradeAllCost()})`);

  const bagGrid = document.getElementById('gear-bag-grid');
  if (bagGrid) {
    bagGrid.innerHTML = '';
    const validBag = saveData.bag.filter(i => i && GEAR_MASTER[i.masterId]);
    const filteredBag = activeGearFilter ? validBag.filter(i => GEAR_MASTER[i.masterId].slot === activeGearFilter) : validBag;
    filteredBag.sort((a, b) => b.grade - a.grade);

    filteredBag.forEach(item => {
      const m = GEAR_MASTER[item.masterId];
      const isEquipped = saveData.equipped[m.slot] === item.uid;
      const div = document.createElement('div');
      div.className = `bag-item grade-${item.grade} ${m.tier === 'SS' ? 'tier-SS' : ''} ${isEquipped ? 'equipped-mark' : ''}`;
      div.innerHTML = `${m.icon}<span class="bag-name">${m.name}</span>`;
      div.onclick = () => equipGear(item.uid);
      bagGrid.appendChild(div);
    });
  }

  const mergeGrid = document.getElementById('merge-list-grid');
  if (mergeGrid) {
    mergeGrid.innerHTML = '';
    const counts = {};
    saveData.bag.forEach(i => {
      if (!i || !GEAR_MASTER[i.masterId]) return;
      const key = `${i.masterId}_${i.grade}`;
      counts[key] = (counts[key] || 0) + 1;
    });
    Object.keys(counts).forEach(key => {
      const [mId, gStr] = key.split('_');
      const grade = parseInt(gStr);
      const m = GEAR_MASTER[mId];
      if (!m) return;
      const cnt = counts[key];
      const canMerge = cnt >= 3 && grade < 5;
      const div = document.createElement('div');
      div.className = `bag-item grade-${grade} ${m.tier === 'SS' ? 'tier-SS' : ''}`;
      div.style.opacity = canMerge ? '1' : '0.45';
      div.innerHTML = `${m.icon}<span class="bag-name">${m.name}<br>(${cnt}/3)</span>`;
      if (canMerge) div.onclick = () => mergeGear(mId, grade);
      mergeGrid.appendChild(div);
    });
  }

  const charRow = document.getElementById('char-select-row');
  if (charRow) {
    charRow.innerHTML = '';
    Object.values(SURVIVORS).forEach(s => {
      const unlocked = saveData.unlockedSurvivors.includes(s.id);
      const selected = saveData.selectedSurvivor === s.id;
      const div = document.createElement('div');
      div.className = `select-card ${selected ? 'selected' : ''}`;
      div.style.opacity = unlocked ? '1' : '0.4';
      div.innerHTML = `<div style="width:20px;height:20px;border-radius:50%;background:${s.isPanda ? '#fff' : s.capColor};margin:2px auto;border:2px solid #000;"></div><div style="font-size:11px; font-weight:bold;">${unlocked ? s.name : '🔒未解放'}</div><div style="font-size:9px; color:#b0bec5;">${s.desc}</div>`;
      if (unlocked) div.onclick = () => { saveData.selectedSurvivor = s.id; saveGame(); playSE('gem'); };
      charRow.appendChild(div);
    });
  }

  const petRow = document.getElementById('pet-select-row');
  if (petRow) {
    petRow.innerHTML = '';
    Object.values(PETS).forEach(p => {
      const unlocked = saveData.unlockedPets.includes(p.id);
      const selected = saveData.selectedPet === p.id;
      const div = document.createElement('div');
      div.className = `select-card ${selected ? 'selected' : ''}`;
      div.style.opacity = unlocked ? '1' : '0.4';
      div.innerHTML = `<div style="font-size:24px;">${unlocked ? p.icon : '🔒'}</div><div style="font-size:11px; font-weight:bold;">${p.name}</div><div style="font-size:9px; color:#b0bec5;">${p.desc}</div>`;
      if (unlocked) div.onclick = () => { saveData.selectedPet = p.id; saveGame(); playSE('gem'); };
      petRow.appendChild(div);
    });
  }

  const dex = getDexBonus();
  setTextSafe('dex-bonus-text', `図鑑解放ボーナス(${dex.count}/${Object.keys(GEAR_MASTER).length})：ATK +${dex.pct}% / HP +${dex.pct}%`);
  const dexGrid = document.getElementById('dex-list-grid');
  if (dexGrid) {
    dexGrid.innerHTML = '';
    Object.values(GEAR_MASTER).forEach(m => {
      const has = saveData.dexUnlocked.includes(m.id);
      const div = document.createElement('div');
      div.className = `bag-item ${m.tier === 'SS' ? 'tier-SS' : ''}`;
      div.style.opacity = has ? '1' : '0.3';
      div.innerHTML = `${has ? m.icon : '❓'}<span class="bag-name">[${m.tier}] ${m.name}</span>`;
      dexGrid.appendChild(div);
    });
  }
}

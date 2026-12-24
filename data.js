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
  document.getElementById('sound-toggle').innerText = soundEnabled ? '🔊' : '🔇';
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

// 2. 装備マスターデータ（全6部位＋S級装備）
const GRADE_NAMES = ['白(ノーマル)', '緑(グッド)', '青(ベター)', '紫(エクセレント)', '金(エピック)', '赤(レジェンド)'];

const GEAR_MASTER = {
  // 武器
  kunai: { id: 'kunai', slot: 'weapon', name: 'クナイ', tier: 'B', icon: '🗡️', baseAtk: 25, baseHp: 0, evoName: '幽霊手裏剣', evoIcon: '💠', evoPair: 'xpScroll', cooldown: 32, dmg: 18 },
  katana: { id: 'katana', slot: 'weapon', name: 'カタナ', tier: 'B', icon: '🔪', baseAtk: 28, baseHp: 0, evoName: '妖刀・村正', evoIcon: '⛩️', evoPair: 'roninArmor', cooldown: 40, dmg: 26 },
  shotgun: { id: 'shotgun', slot: 'weapon', name: 'ショットガン', tier: 'A', icon: '🔫', baseAtk: 35, baseHp: 0, evoName: 'ガトリング', evoIcon: '🔥', evoPair: 'might', cooldown: 56, dmg: 15 },
  revolver: { id: 'revolver', slot: 'weapon', name: 'リボルバー', tier: 'A', icon: '🧨', baseAtk: 38, baseHp: 0, evoName: '死神の双銃', evoIcon: '💀', evoPair: 'ammoThruster', cooldown: 44, dmg: 38 },
  bat: { id: 'bat', slot: 'weapon', name: '野球バット', tier: 'A', icon: '🏏', baseAtk: 36, baseHp: 0, evoName: 'ルシール', evoIcon: '🩸', evoPair: 'heart', cooldown: 46, dmg: 32 },
  lightchaser: { id: 'lightchaser', slot: 'weapon', name: 'ライトチェイサー', tier: 'S', icon: '⚔️', baseAtk: 60, baseHp: 0, evoName: 'エターナルライト', evoIcon: '🌟', evoPair: 'rapid', cooldown: 36, dmg: 45 },
  voidpower: { id: 'voidpower', slot: 'weapon', name: '破壊の力', tier: 'S', icon: '🕳️', baseAtk: 65, baseHp: 0, evoName: '暗黒の星', evoIcon: '🌌', evoPair: 'exoBracer', cooldown: 68, dmg: 24 },
  chaos: { id: 'chaos', slot: 'weapon', name: '混沌の剣', tier: 'S', icon: '🔱', baseAtk: 62, baseHp: 0, evoName: '魂の裁決者', evoIcon: '👑', evoPair: 'magnet', cooldown: 28, dmg: 34 },

  // ネックレス（攻撃UP）
  trendyCharm: { id: 'trendyCharm', slot: 'necklace', name: 'トレンディチャーム', tier: 'A', icon: '📿', baseAtk: 22, baseHp: 0 },
  eternalNecklace: { id: 'eternalNecklace', slot: 'necklace', name: 'エターナルネックレス', tier: 'S', icon: '💎', baseAtk: 45, baseHp: 0 },

  // グローブ（攻撃UP）
  fingerlessGloves: { id: 'fingerlessGloves', slot: 'gloves', name: 'フィンガーレス', tier: 'A', icon: '🧤', baseAtk: 24, baseHp: 0 },
  eternalGloves: { id: 'eternalGloves', slot: 'gloves', name: 'エターナルグローブ', tier: 'S', icon: '🥊', baseAtk: 48, baseHp: 0 },

  // アーマー（HPUP・紫以上で復活効果）
  metalSuit: { id: 'metalSuit', slot: 'armor', name: 'メタルスーツ', tier: 'A', icon: '🦺', baseAtk: 0, baseHp: 80 },
  eternalSuit: { id: 'eternalSuit', slot: 'armor', name: 'エターナルバトルスーツ', tier: 'S', icon: '🛡️', baseAtk: 0, baseHp: 160, revive: true },

  // ベルト（HPUP）
  stylishBelt: { id: 'stylishBelt', slot: 'belt', name: 'スタイリッシュベルト', tier: 'A', icon: '🎗️', baseAtk: 0, baseHp: 60 },
  twistingBelt: { id: 'twistingBelt', slot: 'belt', name: '混沌のベルト', tier: 'S', icon: '🌀', baseAtk: 15, baseHp: 120 },

  // ブーツ（HP・移動速度UP）
  lightRunners: { id: 'lightRunners', slot: 'boots', name: 'ライトランナー', tier: 'A', icon: '👢', baseAtk: 0, baseHp: 65, spdBonus: 0.1 },
  voidTreads: { id: 'voidTreads', slot: 'boots', name: '破壊者フットアーマー', tier: 'S', icon: '🥾', baseAtk: 10, baseHp: 130, spdBonus: 0.18 }
};

// 操作サバイバー3種
const SURVIVORS = {
  common: { id: 'common', name: 'コモン', icon: '🧑', capColor: '#e53935', desc: 'バランス型サバイバー（全ダメージ+5%）', atkMult: 1.05, spdMult: 1.0 },
  tsukuyomi: { id: 'tsukuyomi', name: 'ツキヨミ', icon: '🥷', capColor: '#7b1fa2', desc: '剣術の達人（攻撃力+15%・移動速度+8%）', atkMult: 1.15, spdMult: 1.08 },
  king: { id: 'king', name: 'キング', icon: '🤠', capColor: '#ff8f00', desc: '歴戦の傭兵（会心ダメージ・攻撃力+22%）', atkMult: 1.22, spdMult: 1.04 }
};

// 相棒ペット3種
const PETS = {
  dog: { id: 'dog', name: 'レックス(犬)', icon: '🐕', desc: '近くの敵に噛みついて素早く攻撃！', cooldown: 40, dmg: 18 },
  frog: { id: 'frog', name: 'クロちゃん(蛙)', icon: '🐸', desc: '貫通する毒の泡を吐き出して援護！', cooldown: 55, dmg: 24 },
  eagle: { id: 'eagle', name: 'ムーリカ(鷹)', icon: '🦅', desc: '高速の羽根手裏剣を連射する最強ペット！', cooldown: 32, dmg: 28 }
};
// 3. セーブデータ初期化＆管理
let saveData = JSON.parse(localStorage.getItem('miniSurvivorGrandSave')) || {
  gems: 500,
  coins: 500,
  maxStage: 1,
  lastPatrolTime: Date.now(),
  selectedSurvivor: 'common',
  unlockedSurvivors: ['common'],
  selectedPet: 'dog',
  unlockedPets: ['dog'],
  talents: { atk: 1, hp: 1, spd: 1, heal: 1 },
  bag: [
    { uid: 1, masterId: 'kunai', grade: 0 },
    { uid: 2, masterId: 'metalSuit', grade: 0 }
  ],
  equipped: {
    weapon: 1, necklace: null, gloves: null, armor: 2, belt: null, boots: null
  },
  nextUid: 3
};

let selectedStage = saveData.maxStage;
let activeGearFilter = null;

function saveGame() {
  localStorage.setItem('miniSurvivorGrandSave', JSON.stringify(saveData));
  updateLobbyUI();
}

// 装備による合計ステータス計算
function getPlayerTotalStats() {
  let totalAtk = 50 + (saveData.talents.atk - 1) * 15;
  let totalHp = 120 + (saveData.talents.hp - 1) * 35;
  let spdMult = 1 + (saveData.talents.spd - 1) * 0.05;
  let hasRevive = false;

  Object.values(saveData.equipped).forEach(uid => {
    if (!uid) return;
    const item = saveData.bag.find(i => i.uid === uid);
    if (!item) return;
    const master = GEAR_MASTER[item.masterId];
    const gradeMult = 1 + item.grade * 0.45;
    totalAtk += Math.floor((master.baseAtk || 0) * gradeMult);
    totalHp += Math.floor((master.baseHp || 0) * gradeMult);
    if (master.spdBonus) spdMult += master.spdBonus;
    if (master.revive || (master.slot === 'armor' && item.grade >= 3)) hasRevive = true;
  });

  const surv = SURVIVORS[saveData.selectedSurvivor] || SURVIVORS.common;
  totalAtk = Math.floor(totalAtk * surv.atkMult);
  spdMult *= surv.spdMult;

  const weaponItem = saveData.bag.find(i => i.uid === saveData.equipped.weapon);
  const weaponMaster = weaponItem ? GEAR_MASTER[weaponItem.masterId] : GEAR_MASTER.kunai;

  return { totalAtk, totalHp, spdMult, hasRevive, weaponMaster };
}

// ロビー下部タブ切り替え
function switchLobbyTab(tabName, btnEl) {
  document.querySelectorAll('.lobby-tab').forEach(el => el.style.display = 'none');
  document.getElementById(`tab-${tabName}`).style.display = 'flex';
  document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  updateLobbyUI();
}

function switchEquipSub(subName, btnEl) {
  document.querySelectorAll('.equip-sub-view').forEach(el => el.style.display = 'none');
  document.getElementById(`sub-${subName}`).style.display = 'block';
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
  saveData.equipped[master.slot] = uid;
  playSE('gem');
  saveGame();
}

// グレード合成（同じ装備・同じグレード3つで次ランクへ）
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

// パトロール放置報酬
function getPatrolReward() {
  const elapsedMs = Date.now() - saveData.lastPatrolTime;
  const mins = Math.min(1440, Math.floor(elapsedMs / 60000)); // 最大24時間分
  const effectiveMins = Math.max(1, mins); // 最低1分分は受け取れるように
  const coins = effectiveMins * (15 + saveData.maxStage * 8);
  const gems = Math.floor(effectiveMins / 5) * 5 + 10;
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

// タレント強化
function getTalentCost(type) {
  return saveData.talents[type] * 100;
}

function upgradeTalent(type) {
  const cost = getTalentCost(type);
  if (saveData.coins < cost) return;
  saveData.coins -= cost;
  saveData.talents[type]++;
  playSE('levelup');
  saveGame();
}

// 1回 / 10連サプライクレートガチャ
function pullCrate(times) {
  const cost = times === 10 ? 900 : 100;
  if (saveData.gems < cost) {
    document.getElementById('gacha-log').innerHTML = '<span style="color:#ff5252;">💎 ジェムが足りません！バトルやパトロールで集めよう</span>';
    return;
  }
  saveData.gems -= cost;
  playSE('levelup');

  const allGears = Object.values(GEAR_MASTER);
  const sGears = allGears.filter(g => g.tier === 'S');
  const aGears = allGears.filter(g => g.tier === 'A');
  const bGears = allGears.filter(g => g.tier === 'B');

  let logHtml = `<b>🎁 ${times}回開封結果：</b><br>`;

  for (let t = 0; t < times; t++) {
    const r = Math.random();
    // 10%でペットかサバイバー解放抽選
    if (r < 0.12) {
      const lockedSurvs = Object.keys(SURVIVORS).filter(id => !saveData.unlockedSurvivors.includes(id));
      const lockedPets = Object.keys(PETS).filter(id => !saveData.unlockedPets.includes(id));
      if (lockedSurvs.length > 0 && Math.random() < 0.5) {
        const sId = lockedSurvs[0];
        saveData.unlockedSurvivors.push(sId);
        saveData.selectedSurvivor = sId;
        logHtml += `<span style="color:#ff1744;">★キャラ解放！ ${SURVIVORS[sId].icon} ${SURVIVORS[sId].name}</span><br>`;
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
    if (gr < 0.08) {
      chosen = sGears[Math.floor(Math.random() * sGears.length)];
      grade = 2; // S級は青グレード排出
    } else if (gr < 0.40) {
      chosen = aGears[Math.floor(Math.random() * aGears.length)];
      grade = 1; // A級は緑グレード排出
    } else {
      chosen = bGears[Math.floor(Math.random() * bGears.length)];
      grade = 0;
    }

    saveData.bag.push({ uid: saveData.nextUid++, masterId: chosen.id, grade: grade });
    const color = chosen.tier === 'S' ? '#ff1744' : (chosen.tier === 'A' ? '#ffd54f' : '#fff');
    logHtml += `<span style="color:${color};">[${chosen.tier}] ${chosen.icon} ${chosen.name} (${GRADE_NAMES[grade].split('(')[0]})</span><br>`;
  }

  document.getElementById('gacha-log').innerHTML = logHtml;
  saveGame();
}

function changeStage(delta) {
  selectedStage = Math.max(1, Math.min(saveData.maxStage, selectedStage + delta));
  updateLobbyUI();
  playSE('hit');
}

// ロビーUI全体の描画更新
function updateLobbyUI() {
  document.getElementById('ui-gems').innerText = saveData.gems;
  document.getElementById('ui-coins').innerText = saveData.coins;
  document.getElementById('max-stage-text').innerText = saveData.maxStage;
  document.getElementById('selected-stage-text').innerText = selectedStage;
  document.getElementById('stage-reward-text').innerText = `クリア報酬: 💎${100 + selectedStage * 50} / 🪙${150 + selectedStage * 100}`;

  // パトロール表示
  const pRev = getPatrolReward();
  document.getElementById('patrol-status-text').innerText = `蓄積(${pRev.mins}分): 🪙${pRev.coins} / 💎${pRev.gems}`;

  // タレント表示
  ['atk', 'hp', 'spd', 'heal'].forEach(t => {
    document.getElementById(`t-${t}-lv`).innerText = saveData.talents[t];
    document.getElementById(`t-${t}-cost`).innerText = `🪙 ${getTalentCost(t)}`;
  });

  // 6部位装備スロット表示
  const defaultIcons = { weapon: '🗡️', necklace: '📿', gloves: '🧤', armor: '🦺', belt: '🎗️', boots: '👢' };
  Object.keys(defaultIcons).forEach(slot => {
    const el = document.getElementById(`slot-${slot}`);
    const uid = saveData.equipped[slot];
    const item = uid ? saveData.bag.find(i => i.uid === uid) : null;
    if (item) {
      const m = GEAR_MASTER[item.masterId];
      el.innerText = m.icon;
      el.className = `gear-slot grade-${item.grade}`;
    } else {
      el.innerText = defaultIcons[slot];
      el.className = 'gear-slot';
      el.style.opacity = '0.4';
    }
    if (item) el.style.opacity = '1';
  });

  const stats = getPlayerTotalStats();
  const surv = SURVIVORS[saveData.selectedSurvivor] || SURVIVORS.common;
  const pet = PETS[saveData.selectedPet] || PETS.dog;
  document.getElementById('preview-char-icon').innerText = surv.icon;
  document.getElementById('preview-pet-icon').innerText = pet.icon;
  document.getElementById('total-power-text').innerText = `ATK: ${stats.totalAtk} / HP: ${stats.totalHp}`;

  // バッグ一覧表示
  const bagGrid = document.getElementById('gear-bag-grid');
  bagGrid.innerHTML = '';
  const filteredBag = activeGearFilter ? saveData.bag.filter(i => GEAR_MASTER[i.masterId].slot === activeGearFilter) : saveData.bag;
  filteredBag.sort((a, b) => b.grade - a.grade);

  filteredBag.forEach(item => {
    const m = GEAR_MASTER[item.masterId];
    const isEquipped = saveData.equipped[m.slot] === item.uid;
    const div = document.createElement('div');
    div.className = `bag-item grade-${item.grade} ${isEquipped ? 'equipped-mark' : ''}`;
    div.innerHTML = `${m.icon}<span class="bag-name">${m.name}</span>`;
    div.onclick = () => equipGear(item.uid);
    bagGrid.appendChild(div);
  });

  // 合成可能一覧表示
  const mergeGrid = document.getElementById('merge-list-grid');
  mergeGrid.innerHTML = '';
  const counts = {};
  saveData.bag.forEach(i => {
    const key = `${i.masterId}_${i.grade}`;
    counts[key] = (counts[key] || 0) + 1;
  });
  Object.keys(counts).forEach(key => {
    const [mId, gStr] = key.split('_');
    const grade = parseInt(gStr);
    const m = GEAR_MASTER[mId];
    const cnt = counts[key];
    const canMerge = cnt >= 3 && grade < 5;
    const div = document.createElement('div');
    div.className = `bag-item grade-${grade}`;
    div.style.opacity = canMerge ? '1' : '0.45';
    div.innerHTML = `${m.icon}<span class="bag-name">${m.name}<br>(${cnt}/3)</span>`;
    if (canMerge) div.onclick = () => mergeGear(mId, grade);
    mergeGrid.appendChild(div);
  });

  // サバイバー＆ペット選択一覧
  const charRow = document.getElementById('char-select-row');
  charRow.innerHTML = '';
  Object.values(SURVIVORS).forEach(s => {
    const unlocked = saveData.unlockedSurvivors.includes(s.id);
    const selected = saveData.selectedSurvivor === s.id;
    const div = document.createElement('div');
    div.className = `select-card ${selected ? 'selected' : ''}`;
    div.style.opacity = unlocked ? '1' : '0.4';
    div.innerHTML = `<div style="font-size:28px;">${unlocked ? s.icon : '🔒'}</div><div style="font-size:11px; font-weight:bold;">${s.name}</div>`;
    if (unlocked) div.onclick = () => { saveData.selectedSurvivor = s.id; saveGame(); playSE('gem'); };
    charRow.appendChild(div);
  });

  const petRow = document.getElementById('pet-select-row');
  petRow.innerHTML = '';
  Object.values(PETS).forEach(p => {
    const unlocked = saveData.unlockedPets.includes(p.id);
    const selected = saveData.selectedPet === p.id;
    const div = document.createElement('div');
    div.className = `select-card ${selected ? 'selected' : ''}`;
    div.style.opacity = unlocked ? '1' : '0.4';
    div.innerHTML = `<div style="font-size:28px;">${unlocked ? p.icon : '🔒'}</div><div style="font-size:11px; font-weight:bold;">${p.name}</div>`;
    if (unlocked) div.onclick = () => { saveData.selectedPet = p.id; saveGame(); playSE('gem'); };
    petRow.appendChild(div);
  });
}

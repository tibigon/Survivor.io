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

// 2. セーブデータ・全8種メイン武器・ガチャ設定
const WEAPONS = {
  kunai: {
    id: 'kunai', name: 'クナイ', rarity: 'B', icon: '🗡️',
    evoName: '幽霊手裏剣', evoIcon: '💠', evoPair: 'xpScroll',
    desc: '自動追尾連射（★5＋経験値書で幽霊手裏剣にイボルブ）', cooldown: 32, dmg: 18
  },
  katana: {
    id: 'katana', name: 'カタナ', rarity: 'B', icon: '🔪',
    evoName: '妖刀・村正', evoIcon: '⛩️', evoPair: 'roninArmor',
    desc: '前後同時斬撃（★5＋浪人の鎧で妖刀・村正にイボルブ）', cooldown: 40, dmg: 26
  },
  shotgun: {
    id: 'shotgun', name: 'ショットガン', rarity: 'A', icon: '🔫',
    evoName: 'ガトリング', evoIcon: '🔥', evoPair: 'might',
    desc: '扇状散弾（★5＋強力弾頭でガトリングにイボルブ）', cooldown: 56, dmg: 15
  },
  revolver: {
    id: 'revolver', name: 'リボルバー', rarity: 'A', icon: '🧨',
    evoName: '死神の双銃', evoIcon: '💀', evoPair: 'ammoThruster',
    desc: '超高威力貫通弾（★5＋推進器で死神の双銃にイボルブ）', cooldown: 44, dmg: 38
  },
  bat: {
    id: 'bat', name: '野球バット', rarity: 'A', icon: '🏏',
    evoName: 'ルシール', evoIcon: '🩸', evoPair: 'heart',
    desc: '広範囲なぎ払い（★5＋フィットネスで全方位ルシールにイボルブ）', cooldown: 46, dmg: 32
  },
  lightchaser: {
    id: 'lightchaser', name: 'ライトチェイサー', rarity: 'S', icon: '⚔️',
    evoName: 'エターナルライト', evoIcon: '🌟', evoPair: 'rapid',
    desc: '【最強S級】貫通剣気波（★5＋弾倉で全方位剣陣にイボルブ）', cooldown: 36, dmg: 45
  },
  voidpower: {
    id: 'voidpower', name: '破壊の力', rarity: 'S', icon: '🕳️',
    evoName: '暗黒の星', evoIcon: '🌌', evoPair: 'exoBracer',
    desc: '【最強S級】敵を吸い込むブラックホール生成（★5＋外骨格で進化）', cooldown: 68, dmg: 24
  },
  chaos: {
    id: 'chaos', name: '混沌の剣', rarity: 'S', icon: '🔱',
    evoName: '魂の裁決者', evoIcon: '👑', evoPair: 'magnet',
    desc: '【最強S級】敵を自動追尾して斬り刻む光剣（★5＋磁石で進化）', cooldown: 28, dmg: 34
  }
};

let saveData = JSON.parse(localStorage.getItem('miniSurvivorEvolveSave')) || {
  gems: 300,
  coins: 0,
  maxStage: 1,
  unlockedWeapons: ['kunai'],
  equippedWeapon: 'kunai',
  talents: { atk: 1, hp: 1, spd: 1 }
};
if (!saveData.talents) saveData.talents = { atk: 1, hp: 1, spd: 1 };
if (saveData.coins === undefined) saveData.coins = 0;

let selectedStage = saveData.maxStage;

function saveGame() {
  localStorage.setItem('miniSurvivorEvolveSave', JSON.stringify(saveData));
  updateHomeUI();
}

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

function updateHomeUI() {
  document.getElementById('home-gems').innerText = saveData.gems;
  document.getElementById('home-coins').innerText = saveData.coins;
  document.getElementById('gacha-gems').innerText = saveData.gems;
  document.getElementById('max-stage-text').innerText = saveData.maxStage;
  document.getElementById('selected-stage-text').innerText = selectedStage;
  document.getElementById('stage-reward-text').innerText = `報酬: 💎${100 + selectedStage * 50} / 🪙${150 + selectedStage * 100}`;

  ['atk', 'hp', 'spd'].forEach(t => {
    document.getElementById(`t-${t}-lv`).innerText = saveData.talents[t];
    document.getElementById(`t-${t}-cost`).innerText = `🪙 ${getTalentCost(t)}`;
  });

  const w = WEAPONS[saveData.equippedWeapon] || WEAPONS.kunai;
  const panel = document.getElementById('home-equip-panel');
  panel.className = `equip-panel rarity-${w.rarity}`;
  document.getElementById('home-weapon-icon').innerText = w.icon;
  document.getElementById('home-weapon-name').innerText = `[${w.rarity}] ${w.name}`;
  document.getElementById('home-weapon-desc').innerText = w.desc;

  const inv = document.getElementById('weapon-inventory');
  inv.innerHTML = '';
  Object.values(WEAPONS).forEach(wp => {
    const unlocked = saveData.unlockedWeapons.includes(wp.id);
    const equipped = saveData.equippedWeapon === wp.id;
    const div = document.createElement('div');
    div.className = `w-slot rarity-${wp.rarity} ${unlocked ? 'unlocked' : ''} ${equipped ? 'equipped' : ''}`;
    div.innerHTML = `<div style="font-size:22px;">${unlocked ? wp.icon : '🔒'}</div><div style="font-size:9px; font-weight:bold;">[${wp.rarity}] ${wp.name}</div>`;
    if (unlocked) {
      div.onclick = () => { saveData.equippedWeapon = wp.id; saveGame(); playSE('gem'); };
    }
    inv.appendChild(div);
  });
}

function changeStage(delta) {
  selectedStage = Math.max(1, Math.min(saveData.maxStage, selectedStage + delta));
  updateHomeUI();
  playSE('hit');
}

function openGacha() {
  document.getElementById('gacha-modal').style.display = 'flex';
  updateHomeUI();
}
function closeGacha() {
  document.getElementById('gacha-modal').style.display = 'none';
}

function pullGacha() {
  if (saveData.gems < 100) {
    document.getElementById('gacha-result-text').innerText = 'ジェムが足りません！ステージを遊んで集めよう';
    return;
  }
  saveData.gems -= 100;
  playSE('levelup');

  const chest = document.getElementById('gacha-chest');
  chest.style.transform = 'scale(1.3) rotate(10deg)';
  setTimeout(() => chest.style.transform = 'scale(1) rotate(0deg)', 200);

  // 排出率：S級(8%), A級(32%), B級(60%)
  const rand = Math.random();
  const sPool = ['lightchaser', 'voidpower', 'chaos'];
  const aPool = ['shotgun', 'revolver', 'bat'];
  const bPool = ['kunai', 'katana'];

  let pulledId = 'kunai';
  if (rand < 0.08) pulledId = sPool[Math.floor(Math.random() * sPool.length)];
  else if (rand < 0.40) pulledId = aPool[Math.floor(Math.random() * aPool.length)];
  else pulledId = bPool[Math.floor(Math.random() * bPool.length)];

  const wp = WEAPONS[pulledId];
  const isNew = !saveData.unlockedWeapons.includes(pulledId);
  if (isNew) {
    saveData.unlockedWeapons.push(pulledId);
    saveData.equippedWeapon = pulledId;
    document.getElementById('gacha-result-text').innerHTML = `🎉 NEW! <span style="color:${wp.rarity==='S'?'#ff1744':'#ffd54f'}">[${wp.rarity}] ${wp.name}</span> を獲得＆装備！`;
  } else {
    saveData.gems += 40;
    document.getElementById('gacha-result-text').innerHTML = `[${wp.rarity}] ${wp.name}（所持済みのため💎40還元）`;
  }
  saveGame();
}
// 3. ゲーム本編の変数と初期化
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameState = 'home';
let isPaused = false;
let isGameOver = false;
let frameCount = 0;
let playFrames = 0;
let killCount = 0;
let battleCoins = 0;
let screenFlash = 0;
let midBossSpawned = false;
let finalBossSpawned = false;

let player = {};
let enemies = [];
let enemyBullets = [];
let bullets = [];
let slashes = [];
let fireZones = [];
let blackHoles = [];
let drills = [];
let soccerBalls = [];
let gems = [];
let items = [];
let crates = [];
let floatingTexts = [];
let skillState = {};
let evoState = {};

const keys = {};
window.addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

let touchStart = null, touchCurrent = null;
canvas.addEventListener('pointerdown', e => {
  if (gameState !== 'playing') return;
  const rect = canvas.getBoundingClientRect();
  touchStart = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  touchCurrent = { ...touchStart };
});
canvas.addEventListener('pointermove', e => {
  if (!touchStart) return;
  const rect = canvas.getBoundingClientRect();
  touchCurrent = { x: e.clientX - rect.left, y: e.clientY - rect.top };
});
window.addEventListener('pointerup', () => { touchStart = null; touchCurrent = null; });

function startGame() {
  initAudio();
  gameState = 'playing';
  isPaused = false;
  isGameOver = false;
  frameCount = 0;
  playFrames = 0;
  killCount = 0;
  battleCoins = 0;
  midBossSpawned = false;
  finalBossSpawned = false;

  const wp = WEAPONS[saveData.equippedWeapon] || WEAPONS.kunai;
  const atkBonus = 1 + (saveData.talents.atk - 1) * 0.12;
  const hpBonus = (saveData.talents.hp - 1) * 25;
  const spdBonus = 1 + (saveData.talents.spd - 1) * 0.05;

  player = {
    x: 0, y: 0, radius: 18,
    speed: 3.3 * spdBonus,
    hp: 120 + hpBonus, maxHp: 120 + hpBonus,
    lv: 1, xp: 0, nextXp: 10, xpMult: 1.0,
    facing: 1, aimAngle: 0, walkCycle: 0,
    weaponId: wp.id,
    baseDamage: wp.dmg,
    damageMult: atkBonus,
    armorMult: 1.0,
    durationMult: 1.0,
    attackCooldown: wp.cooldown,
    attackTimer: 0,
    extraProjectiles: 0,
    magnetRange: 85,
    guardianCount: 0, guardianAngle: 0,
    lightningLv: 0, lightningTimer: 0,
    molotovLv: 0, molotovTimer: 0,
    drillLv: 0,
    droneALv: 0, droneATimer: 0,
    droneBLv: 0, droneBTimer: 0,
    soccerLv: 0,
    forceLv: 0
  };

  enemies = []; enemyBullets = []; bullets = []; slashes = [];
  fireZones = []; blackHoles = []; drills = []; soccerBalls = [];
  gems = []; items = []; crates = []; floatingTexts = [];

  skillState = {
    mainWeapon: 1, guardian: 0, lightning: 0, molotov: 0, drill: 0,
    droneA: 0, droneB: 0, soccer: 0, forceField: 0,
    rapid: 0, might: 0, heart: 0, xpScroll: 0, oilBond: 0,
    ammoThruster: 0, magnet: 0, roninArmor: 0, exoBracer: 0, sportShoes: 0
  };
  evoState = {
    mainWeapon: false, guardian: false, lightning: false, molotov: false,
    drill: false, destroyer: false, soccer: false, forceField: false
  };

  for (let i = 0; i < 6; i++) spawnCrate();

  document.getElementById('home-screen').style.display = 'none';
  document.getElementById('hud').style.display = 'block';
  document.getElementById('boss-hud').style.display = 'none';
  startBGM();
}

function returnHome() {
  gameState = 'home';
  if (bgmInterval) clearInterval(bgmInterval);
  document.getElementById('result-modal').style.display = 'none';
  document.getElementById('pause-modal').style.display = 'none';
  document.getElementById('hud').style.display = 'none';
  document.getElementById('home-screen').style.display = 'flex';
  updateHomeUI();
}

function quitToHome() {
  saveData.coins += battleCoins;
  saveGame();
  returnHome();
}

// 4. 全スキル＆イボルブ（ドローン合体含む）定義
const SKILL_DEFS = {
  mainWeapon: { id: 'mainWeapon', cat: 'weapon', title: 'メイン武器強化', maxLv: 5, icon: '⚔️', pairIcon: () => WEAPONS[player.weaponId].evoPair, desc: '装備武器の威力と攻撃数がアップ！',
    apply: () => { player.damageMult += 0.25; if (skillState.mainWeapon % 2 === 0) player.extraProjectiles += 1; } },
  droneA: { id: 'droneA', cat: 'weapon', title: 'タイプAドローン', maxLv: 5, icon: '🛸', pairIcon: '🛰️', desc: '白ミサイルを連射（タイプBドローン★5と合体で破壊者に進化）',
    apply: () => { player.droneALv += 1; } },
  droneB: { id: 'droneB', cat: 'weapon', title: 'タイプBドローン', maxLv: 5, icon: '🛰️', pairIcon: '🛸', desc: '黒ミサイルを連射（タイプAドローン★5と合体で破壊者に進化）',
    apply: () => { player.droneBLv += 1; } },
  soccer: { id: 'soccer', cat: 'weapon', title: 'サッカーボール', maxLv: 5, icon: '⚽', pairIcon: '👟', desc: '敵に当たって跳ね回る（★5＋スポーツ靴で量子ボール進化）',
    apply: () => { player.soccerLv += 1; spawnSoccerBall(); } },
  forceField: { id: 'forceField', cat: 'weapon', title: 'フォースフィールド', maxLv: 5, icon: '🟢', pairIcon: '❤️', desc: '周囲の敵に継続ダメージ（★5＋フィットネスで死神の領域進化）',
    apply: () => { player.forceLv += 1; } },
  guardian: { id: 'guardian', cat: 'weapon', title: 'ガーディアン', maxLv: 5, icon: '🥏', pairIcon: '🔋', desc: '周囲を回転する円盤（★5＋弾倉でディフェンサー進化）',
    apply: () => { player.guardianCount += 1; } },
  lightning: { id: 'lightning', cat: 'weapon', title: '落雷発生器', maxLv: 5, icon: '⚡', pairIcon: '🧲', desc: '敵に雷を落とす（★5＋磁石でサンダーバッテリー進化）',
    apply: () => { player.lightningLv += 1; } },
  molotov: { id: 'molotov', cat: 'weapon', title: '火炎瓶', maxLv: 5, icon: '🍾', pairIcon: '🛢️', desc: '地面に炎エリアを生成（★5＋石油債券でインフェルノ進化）',
    apply: () => { player.molotovLv += 1; } },
  drill: { id: 'drill', cat: 'weapon', title: 'ドリルショット', maxLv: 5, icon: '🔩', pairIcon: '🚀', desc: '飛び回り敵を貫通（★5＋推進器でホイッスル進化）',
    apply: () => { player.drillLv += 1; spawnDrill(); } },

  // 補助スキル（パッシブ）
  rapid: { id: 'rapid', cat: 'passive', title: 'エネルギー弾倉', maxLv: 5, icon: '🔋', desc: '攻撃クールダウンが 12% 短縮',
    apply: () => { player.attackCooldown = Math.max(8, Math.floor(player.attackCooldown * 0.88)); } },
  might: { id: 'might', cat: 'passive', title: '強力弾頭', maxLv: 5, icon: '💥', desc: '全攻撃ダメージが +20% アップ',
    apply: () => { player.damageMult += 0.2; } },
  heart: { id: 'heart', cat: 'passive', title: 'フィットネス', maxLv: 5, icon: '❤️', desc: '最大HP+35 ＆ HPを50回復',
    apply: () => { player.maxHp += 35; player.hp = Math.min(player.maxHp, player.hp + 50); } },
  sportShoes: { id: 'sportShoes', cat: 'passive', title: 'スポーツ靴', maxLv: 5, icon: '👟', desc: '移動速度が +12% アップ',
    apply: () => { player.speed *= 1.12; } },
  roninArmor: { id: 'roninArmor', cat: 'passive', title: '浪人の鎧', maxLv: 5, icon: '🛡️', desc: '受けるダメージを 10% 軽減',
    apply: () => { player.armorMult *= 0.9; } },
  exoBracer: { id: 'exoBracer', cat: 'passive', title: '外骨格アーム', maxLv: 5, icon: '🦾', desc: '攻撃の持続時間が +20% 延長',
    apply: () => { player.durationMult += 0.2; } },
  xpScroll: { id: 'xpScroll', cat: 'passive', title: '経験値の書', maxLv: 5, icon: '📘', desc: '獲得経験値が +20% アップ',
    apply: () => { player.xpMult += 0.2; } },
  oilBond: { id: 'oilBond', cat: 'passive', title: '石油債券', maxLv: 5, icon: '🛢️', desc: '獲得コインが +30% アップ',
    apply: () => {} },
  ammoThruster: { id: 'ammoThruster', cat: 'passive', title: '弾薬推進器', maxLv: 5, icon: '🚀', desc: '弾速・ドリル速度が +15% アップ',
    apply: () => {} },
  magnet: { id: 'magnet', cat: 'passive', title: '強力磁石', maxLv: 5, icon: '🧲', desc: 'アイテム・ジェム回収範囲が大幅拡大',
    apply: () => { player.magnetRange += 70; } }
};

function getAvailableEvolutions() {
  const evos = [];
  const wp = WEAPONS[player.weaponId];
  if (skillState.mainWeapon >= 5 && skillState[wp.evoPair] >= 1 && !evoState.mainWeapon) {
    evos.push({
      id: 'evo_main', cat: 'evo', title: `【EVO】${wp.evoName}`, icon: wp.evoIcon,
      desc: `${wp.name}が赤星覚醒！次元が違う超火力へ進化！`,
      apply: () => { evoState.mainWeapon = true; player.attackCooldown = Math.max(7, Math.floor(player.attackCooldown * 0.55)); player.damageMult += 0.4; }
    });
  }
  // ドローンA＆B 合体イボルブ（武器枠が1つ空く！）
  if (skillState.droneA >= 5 && skillState.droneB >= 5 && !evoState.destroyer) {
    evos.push({
      id: 'evo_destroyer', cat: 'evo', title: '【合体EVO】破壊者', icon: '🤖',
      desc: 'AとBが合体！ミサイルの雨を降らせる最強ドローンへ進化！',
      apply: () => { evoState.destroyer = true; skillState.droneB = 0; player.droneBLv = 0; }
    });
  }
  if (skillState.soccer >= 5 && skillState.sportShoes >= 1 && !evoState.soccer) {
    evos.push({
      id: 'evo_soccer', cat: 'evo', title: '【EVO】量子ボール', icon: '🔮',
      desc: '超高速で跳ね回り、敵を粉砕する量子エネルギー球へ進化！',
      apply: () => { evoState.soccer = true; soccerBalls.forEach(b => b.isEvo = true); spawnSoccerBall(); }
    });
  }
  if (skillState.forceField >= 5 && skillState.heart >= 1 && !evoState.forceField) {
    evos.push({
      id: 'evo_force', cat: 'evo', title: '【EVO】死神の領域', icon: '🟣',
      desc: '広範囲の敵に大ダメージを与え移動を遅くする闇の結界へ進化！',
      apply: () => { evoState.forceField = true; }
    });
  }
  if (skillState.guardian >= 5 && skillState.rapid >= 1 && !evoState.guardian) {
    evos.push({
      id: 'evo_guardian', cat: 'evo', title: '【EVO】ディフェンサー', icon: '🔥',
      desc: '赤く燃える超高速回転バリアが常時展開し敵を焼き払う！',
      apply: () => { evoState.guardian = true; player.guardianCount = 6; }
    });
  }
  if (skillState.lightning >= 5 && skillState.magnet >= 1 && !evoState.lightning) {
    evos.push({
      id: 'evo_lightning', cat: 'evo', title: '【EVO】サンダーバッテリー', icon: '🌩️',
      desc: '超威力の雷が連続で降り注ぎ敵を粉砕！',
      apply: () => { evoState.lightning = true; }
    });
  }
  if (skillState.molotov >= 5 && skillState.oilBond >= 1 && !evoState.molotov) {
    evos.push({
      id: 'evo_molotov', cat: 'evo', title: '【EVO】インフェルノボム', icon: '🔵',
      desc: '青い超高温の業火が広範囲に広がり続ける！',
      apply: () => { evoState.molotov = true; }
    });
  }
  if (skillState.drill >= 5 && skillState.ammoThruster >= 1 && !evoState.drill) {
    evos.push({
      id: 'evo_drill', cat: 'evo', title: '【EVO】ホイッスルショット', icon: '☄️',
      desc: '巨大な赤い追尾ドリルが敵を次々と貫き続ける！',
      apply: () => { evoState.drill = true; drills.forEach(d => d.isEvo = true); }
    });
  }
  return evos;
}

function openSkillModal(titleText = 'LEVEL UP！スキル選択') {
  isPaused = true;
  playSE('levelup');
  document.getElementById('modal-banner-text').innerText = titleText;
  const modal = document.getElementById('levelup-modal');
  const container = document.getElementById('skill-choices');
  container.innerHTML = '';

  let choices = getAvailableEvolutions();

  const ownedWeapons = Object.keys(SKILL_DEFS).filter(k => SKILL_DEFS[k].cat === 'weapon' && skillState[k] > 0).length;
  const ownedPassives = Object.keys(SKILL_DEFS).filter(k => SKILL_DEFS[k].cat === 'passive' && skillState[k] > 0).length;

  const available = Object.values(SKILL_DEFS).filter(s => {
    if (s.id === 'droneB' && evoState.destroyer) return false;
    if (skillState[s.id] >= s.maxLv) return false;
    if (skillState[s.id] === 0 && s.cat === 'weapon' && ownedWeapons >= 6) return false;
    if (skillState[s.id] === 0 && s.cat === 'passive' && ownedPassives >= 6) return false;
    return true;
  });

  const shuffled = [...available].sort(() => 0.5 - Math.random());
  while (choices.length < 3 && shuffled.length > 0) choices.push(shuffled.shift());

  if (choices.length === 0) {
    choices.push({ id: 'heal', cat: 'passive', title: 'お肉大盛り', icon: '🍖', desc: 'HPを全回復する', apply: () => player.hp = player.maxHp });
  }

  choices.forEach(sk => {
    const isEvo = sk.cat === 'evo';
    const isWeapon = sk.cat === 'weapon';
    const nextLv = isEvo ? 6 : (skillState[sk.id] || 0) + 1;
    const stars = isEvo ? '★EVO覚醒★' : ('★'.repeat(nextLv) + '☆'.repeat(sk.maxLv - nextLv));

    let pairHtml = '';
    if (isWeapon) {
      const pKey = typeof sk.pairIcon === 'function' ? sk.pairIcon() : null;
      const pIcon = pKey ? SKILL_DEFS[pKey].icon : sk.pairIcon;
      pairHtml = `<div class="evo-pair-badge">${pIcon}</div>`;
    }

    const card = document.createElement('button');
    card.className = `skill-card ${isEvo ? 'evo' : (isWeapon ? 'weapon' : '')}`;
    card.innerHTML = `
      <div class="skill-icon-box">${sk.icon}${pairHtml}</div>
      <div class="skill-info">
        <div class="skill-header">
          <span class="skill-title">${sk.title}</span>
          <span class="skill-stars ${isEvo ? 'red-star' : ''}">${stars}</span>
        </div>
        <span class="skill-tag">${isEvo ? '赤星イボルブ' : (isWeapon ? '武器スキル' : '補助スキル')}</span>
        <div class="skill-desc">${sk.desc}</div>
      </div>
    `;
    card.onclick = () => {
      if (!isEvo && skillState[sk.id] !== undefined) skillState[sk.id]++;
      sk.apply();
      modal.style.display = 'none';
      isPaused = false;
    };
    container.appendChild(card);
  });
  modal.style.display = 'flex';
}

// 宝箱ルーレット演出
let rouletteResultSkill = null;
function startChestRoulette() {
  isPaused = true;
  const modal = document.getElementById('roulette-modal');
  const iconEl = document.getElementById('roulette-icon');
  const nameEl = document.getElementById('roulette-name');
  const descEl = document.getElementById('roulette-desc');
  const okBtn = document.getElementById('roulette-ok-btn');

  okBtn.style.display = 'none';
  descEl.innerText = 'スキル抽選中...';
  modal.style.display = 'flex';

  let candidates = getAvailableEvolutions();
  if (candidates.length === 0) {
    candidates = Object.values(SKILL_DEFS).filter(s => !(s.id === 'droneB' && evoState.destroyer) && skillState[s.id] > 0 && skillState[s.id] < s.maxLv);
  }
  if (candidates.length === 0) {
    candidates = [{ id: 'gold', cat: 'passive', title: '金塊ボーナス', icon: '💰', desc: 'コイン +200 ＆ HP全回復！', apply: () => { battleCoins += 200; player.hp = player.maxHp; } }];
  }

  rouletteResultSkill = candidates[Math.floor(Math.random() * candidates.length)];
  const spinIcons = ['⚔️', '🤖', '⚽', '🟢', '🥏', '⚡', '🍾', '🔩'];
  let ticks = 0;

  const timer = setInterval(() => {
    playSE('hit');
    iconEl.innerText = spinIcons[ticks % spinIcons.length];
    nameEl.innerText = 'ルーレット回転中...';
    ticks++;
    if (ticks > 18) {
      clearInterval(timer);
      playSE('levelup');
      iconEl.innerText = rouletteResultSkill.icon;
      nameEl.innerText = rouletteResultSkill.title;
      descEl.innerText = rouletteResultSkill.desc;
      if (rouletteResultSkill.cat !== 'evo' && skillState[rouletteResultSkill.id] !== undefined) {
        skillState[rouletteResultSkill.id]++;
      }
      rouletteResultSkill.apply();
      okBtn.style.display = 'block';
    }
  }, 75);
}

function closeRoulette() {
  document.getElementById('roulette-modal').style.display = 'none';
  isPaused = false;
}

// ポーズ画面
function openPauseModal() {
  isPaused = true;
  const wGrid = document.getElementById('pause-weapons');
  const pGrid = document.getElementById('pause-passives');
  wGrid.innerHTML = ''; pGrid.innerHTML = '';

  const wp = WEAPONS[player.weaponId];
  const weaponKeys = ['mainWeapon', 'droneA', 'droneB', 'soccer', 'forceField', 'guardian', 'lightning', 'molotov', 'drill'];
  let wCount = 0;
  weaponKeys.forEach(k => {
    if (skillState[k] > 0) {
      wCount++;
      const isEvo = (k === 'droneA' && evoState.destroyer) || evoState[k];
      let icon = SKILL_DEFS[k].icon;
      if (k === 'mainWeapon') icon = isEvo ? wp.evoIcon : wp.icon;
      if (k === 'droneA' && evoState.destroyer) icon = '🤖';
      const stars = isEvo ? '★EVO' : '★'.repeat(skillState[k]);
      wGrid.innerHTML += `<div class="mini-slot ${isEvo ? 'evo-done' : ''}">${icon}<span class="mini-stars">${stars}</span></div>`;
    }
  });
  for (let i = wCount; i < 6; i++) wGrid.innerHTML += `<div class="mini-slot" style="opacity:0.3;">・<span class="mini-stars">-</span></div>`;

  const passiveKeys = ['rapid', 'might', 'heart', 'sportShoes', 'roninArmor', 'exoBracer', 'xpScroll', 'oilBond', 'ammoThruster', 'magnet'];
  let pCount = 0;
  passiveKeys.forEach(k => {
    if (skillState[k] > 0) {
      pCount++;
      pGrid.innerHTML += `<div class="mini-slot">${SKILL_DEFS[k].icon}<span class="mini-stars">${'★'.repeat(skillState[k])}</span></div>`;
    }
  });
  for (let i = pCount; i < 6; i++) pGrid.innerHTML += `<div class="mini-slot" style="opacity:0.3;">・<span class="mini-stars">-</span></div>`;

  document.getElementById('evo-guide-list').innerHTML = `
    <b>【イボルブ進化レシピ（武器★5＋対応ペア★1以上）】</b><br>
    ・${wp.icon}${wp.name} ＋ ${SKILL_DEFS[wp.evoPair].icon}${SKILL_DEFS[wp.evoPair].title} → <b>${wp.evoIcon}${wp.evoName}</b><br>
    ・🛸ドローンA(★5) ＋ 🛰️ドローンB(★5) → <b>🤖破壊者（合体）</b><br>
    ・⚽サッカー ＋ 👟靴 → <b>🔮量子ボール</b> ／ 🟢結界 ＋ ❤️HP → <b>🟣死神の領域</b><br>
    ・🥏円盤 ＋ 🔋弾倉 → <b>🔥ディフェンサー</b> ／ ⚡落雷 ＋ 🧲磁石 → <b>🌩️サンダー</b><br>
    ・🍾火炎瓶 ＋ 🛢️債券 → <b>🔵インフェルノ</b> ／ 🔩ドリル ＋ 🚀推進 → <b>☄️ホイッスル</b>
  `;
  document.getElementById('pause-modal').style.display = 'flex';
}

function closePauseModal() {
  document.getElementById('pause-modal').style.display = 'none';
  isPaused = false;
}
// 5. 敵・ボス・木箱・サブ武器生成
function spawnEnemy() {
  const elapsedSec = Math.floor(playFrames / 60);
  const stageMult = 1 + (selectedStage - 1) * 0.45;
  const timeMult = 1 + (elapsedSec / 22);
  const angle = Math.random() * Math.PI * 2;
  const dist = 480;

  const r = Math.random();
  let kind = 'normal';
  if (elapsedSec > 12 && r < 0.22) kind = 'charger';
  else if (elapsedSec > 20 && r < 0.38) kind = 'spitter';

  enemies.push({
    x: player.x + Math.cos(angle) * dist,
    y: player.y + Math.sin(angle) * dist,
    kind: kind, isBoss: false,
    radius: kind === 'charger' ? 22 : 15,
    speed: kind === 'charger' ? 2.1 : (kind === 'spitter' ? 1.2 : 1.5),
    hp: Math.floor((kind === 'charger' ? 85 : 26) * stageMult * timeMult),
    maxHp: Math.floor((kind === 'charger' ? 85 : 26) * stageMult * timeMult),
    knockbackResist: kind === 'charger' ? 0.15 : 1.0,
    shootTimer: Math.floor(Math.random() * 120),
    hitFlash: 0, slowTimer: 0
  });
}

function spawnBoss(isFinal) {
  const stageMult = 1 + (selectedStage - 1) * 0.55;
  const baseHp = isFinal ? 1900 : 800;
  const maxHp = Math.floor(baseHp * stageMult);

  enemies.push({
    x: player.x, y: player.y - 360,
    kind: isFinal ? 'finalBoss' : 'midBoss',
    isBoss: true, isFinalBoss: isFinal,
    radius: isFinal ? 44 : 34,
    speed: isFinal ? 1.65 : 1.45,
    hp: maxHp, maxHp: maxHp,
    knockbackResist: 0,
    shootTimer: 0, dashTimer: 0, hitFlash: 0, slowTimer: 0
  });

  document.getElementById('boss-hud').style.display = 'block';
  document.getElementById('boss-name-text').innerText = isFinal ? '☠️ STAGE BOSS：タイラントロード' : '⚠️ 中ボス：ミュータントキング';
  playSE('boom');
}

function spawnCrate() {
  const angle = Math.random() * Math.PI * 2;
  const dist = 160 + Math.random() * 320;
  crates.push({
    x: player.x + Math.cos(angle) * dist,
    y: player.y + Math.sin(angle) * dist,
    radius: 18, hp: 15, hitFlash: 0
  });
}

function spawnDrill() {
  const a = Math.random() * Math.PI * 2;
  drills.push({
    x: player.x, y: player.y,
    vx: Math.cos(a) * 6.5, vy: Math.sin(a) * 6.5,
    radius: 10, isEvo: evoState.drill
  });
}

function spawnSoccerBall() {
  const a = Math.random() * Math.PI * 2;
  soccerBalls.push({
    x: player.x, y: player.y,
    vx: Math.cos(a) * 5.8, vy: Math.sin(a) * 5.8,
    radius: 13, isEvo: evoState.soccer
  });
}

function getNearestEnemy() {
  let nearest = null, minDist = Infinity;
  for (const e of enemies) {
    const d = Math.hypot(e.x - player.x, e.y - player.y);
    if (d < minDist) { minDist = d; nearest = e; }
  }
  return nearest;
}

function addFloatingText(x, y, text, color = '#fff') {
  floatingTexts.push({ x, y, text, color, life: 32 });
}

function damageEnemy(e, rawDmg) {
  const dmg = Math.floor(rawDmg * player.damageMult);
  e.hp -= dmg;
  e.hitFlash = 4;
  addFloatingText(e.x + (Math.random() - 0.5) * 16, e.y - e.radius, dmg, e.isBoss ? '#ffd54f' : '#fff');
}

function hitCratesAt(x, y, r, dmg) {
  for (let i = crates.length - 1; i >= 0; i--) {
    const c = crates[i];
    if (Math.hypot(x - c.x, y - c.y) < r + c.radius) {
      c.hp -= dmg;
      c.hitFlash = 4;
      if (c.hp <= 0) {
        playSE('hit');
        const dropTypes = ['meat', 'bomb', 'magnet', 'coin', 'coin'];
        const t = dropTypes[Math.floor(Math.random() * dropTypes.length)];
        items.push({ x: c.x, y: c.y, type: t, radius: 16 });
        crates.splice(i, 1);
      }
    }
  }
}

// 6. メイン更新ループ
function update() {
  if (gameState !== 'playing' || isPaused || isGameOver) return;
  frameCount++;
  playFrames++;
  if (screenFlash > 0) screenFlash--;

  const elapsedSec = Math.floor(playFrames / 60);
  if (elapsedSec >= 45 && !midBossSpawned) { midBossSpawned = true; spawnBoss(false); }
  if (elapsedSec >= 90 && !finalBossSpawned) { finalBossSpawned = true; spawnBoss(true); }

  let dx = 0, dy = 0;
  if (keys['w'] || keys['arrowup']) dy -= 1;
  if (keys['s'] || keys['arrowdown']) dy += 1;
  if (keys['a'] || keys['arrowleft']) dx -= 1;
  if (keys['d'] || keys['arrowright']) dx += 1;

  if (touchStart && touchCurrent) {
    const tx = touchCurrent.x - touchStart.x;
    const ty = touchCurrent.y - touchStart.y;
    const dist = Math.hypot(tx, ty);
    if (dist > 5) { dx = tx / dist; dy = ty / dist; }
  } else if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len; dy /= len;
  }

  if (dx !== 0 || dy !== 0) {
    player.walkCycle += 0.25;
    player.aimAngle = Math.atan2(dy, dx);
    if (dx > 0.1) player.facing = 1;
    if (dx < -0.1) player.facing = -1;
  } else {
    player.walkCycle = 0;
  }

  player.x += dx * player.speed;
  player.y += dy * player.speed;

  const spawnRate = finalBossSpawned ? 65 : Math.max(12, 46 - Math.floor(elapsedSec / 3));
  if (frameCount % spawnRate === 0 && enemies.length < 95) spawnEnemy();
  if (frameCount % 320 === 0 && crates.length < 8) spawnCrate();

  const spdMult = 1 + skillState.ammoThruster * 0.15;

  // 全8種メイン武器＆イボルブ攻撃
  player.attackTimer++;
  if (player.attackTimer >= player.attackCooldown) {
    const target = getNearestEnemy();
    const fireAngle = target ? Math.atan2(target.y - player.y, target.x - player.x) : player.aimAngle;

    if (target || ['bat', 'katana', 'lightchaser', 'voidpower'].includes(player.weaponId)) {
      player.attackTimer = 0;
      const isMainEvo = evoState.mainWeapon;
      const count = 1 + player.extraProjectiles + (isMainEvo ? 2 : 0);

      if (player.weaponId === 'kunai') {
        playSE('shoot');
        for (let i = 0; i < count; i++) {
          const a = fireAngle + (i - (count - 1) / 2) * 0.1;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 10 * spdMult, vy: Math.sin(a) * 10 * spdMult,
            radius: isMainEvo ? 8 : 6, dmg: player.baseDamage * (isMainEvo ? 1.4 : 1),
            pierce: isMainEvo ? 3 : 1, life: 55, color: isMainEvo ? '#ff1744' : '#80d8ff'
          });
        }
      } else if (player.weaponId === 'katana') {
        playSE('slash');
        const dirs = [fireAngle, fireAngle + Math.PI];
        dirs.forEach(dir => {
          slashes.push({
            x: player.x, y: player.y, angle: dir,
            radius: (isMainEvo ? 130 : 90) + player.extraProjectiles * 10,
            dmg: player.baseDamage * (isMainEvo ? 1.4 : 1), knockback: 18, life: 12, maxLife: 12
          });
          if (isMainEvo) {
            bullets.push({
              x: player.x, y: player.y, vx: Math.cos(dir) * 10, vy: Math.sin(dir) * 10,
              radius: 24, dmg: player.baseDamage, pierce: 99, life: 36, isWave: true, angle: dir, color: '#ff1744'
            });
          }
        });
      } else if (player.weaponId === 'shotgun') {
        playSE('shoot');
        const pellets = (isMainEvo ? 7 : 4) + player.extraProjectiles;
        for (let i = 0; i < pellets; i++) {
          const a = fireAngle + (i - (pellets - 1) / 2) * 0.13;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 10 * spdMult, vy: Math.sin(a) * 10 * spdMult,
            radius: 5, dmg: player.baseDamage * (isMainEvo ? 1.3 : 1),
            pierce: isMainEvo ? 2 : 1, life: 34, color: isMainEvo ? '#ff5252' : '#ffd54f'
          });
        }
      } else if (player.weaponId === 'revolver') {
        playSE('shoot');
        const barrels = isMainEvo ? 2 : 1;
        for (let b = 0; b < barrels; b++) {
          for (let i = 0; i < count; i++) {
            const a = fireAngle + (i - (count - 1) / 2) * 0.08 + (b === 1 ? 0.05 : 0);
            bullets.push({
              x: player.x, y: player.y, vx: Math.cos(a) * 14 * spdMult, vy: Math.sin(a) * 14 * spdMult,
              radius: 7, dmg: player.baseDamage * (isMainEvo ? 1.5 : 1),
              pierce: 4, life: 55, color: isMainEvo ? '#e040fb' : '#ffab00'
            });
          }
        }
      } else if (player.weaponId === 'bat') {
        playSE('slash');
        slashes.push({
          x: player.x, y: player.y, angle: fireAngle,
          radius: (isMainEvo ? 135 : 95) + player.extraProjectiles * 12,
          isFullCircle: isMainEvo,
          dmg: player.baseDamage * (isMainEvo ? 1.5 : 1), knockback: 30, life: 12, maxLife: 12
        });
      } else if (player.weaponId === 'lightchaser') {
        playSE('slash');
        for (let i = 0; i < count; i++) {
          const a = fireAngle + (i - (count - 1) / 2) * 0.25;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 11, vy: Math.sin(a) * 11,
            radius: isMainEvo ? 36 : 26, dmg: player.baseDamage * (isMainEvo ? 1.5 : 1),
            pierce: 99, life: 48, isWave: true, angle: a, color: isMainEvo ? '#ffd54f' : '#ff1744'
          });
        }
      } else if (player.weaponId === 'voidpower') {
        playSE('boom');
        const dist = target ? Math.min(220, Math.hypot(target.x - player.x, target.y - player.y)) : 140;
        blackHoles.push({
          x: player.x + Math.cos(fireAngle) * dist,
          y: player.y + Math.sin(fireAngle) * dist,
          radius: isMainEvo ? 85 : 58,
          dmg: player.baseDamage * (isMainEvo ? 1.6 : 1),
          isEvo: isMainEvo,
          life: Math.floor(130 * player.durationMult)
        });
      } else if (player.weaponId === 'chaos') {
        playSE('slash');
        for (let i = 0; i < count + 1; i++) {
          const a = fireAngle + (i - count / 2) * 0.4;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9,
            radius: 10, dmg: player.baseDamage * (isMainEvo ? 1.4 : 1),
            pierce: isMainEvo ? 6 : 3, life: 70, isHomingSword: true, color: isMainEvo ? '#ff1744' : '#e040fb'
          });
        }
      }
    }
  }
  // ブラックホール（破壊の力）更新
  for (let i = blackHoles.length - 1; i >= 0; i--) {
    const bh = blackHoles[i];
    bh.life--;
    for (const e of enemies) {
      const d = Math.hypot(bh.x - e.x, bh.y - e.y);
      if (d < bh.radius * 1.5) {
        if (!e.isBoss && d > 8) {
          const pullA = Math.atan2(bh.y - e.y, bh.x - e.x);
          e.x += Math.cos(pullA) * 2.4;
          e.y += Math.sin(pullA) * 2.4;
        }
        if (bh.life % 20 === 0 && d < bh.radius + e.radius) damageEnemy(e, bh.dmg * 0.5);
      }
    }
    if (bh.life <= 0) {
      playSE('boom');
      hitCratesAt(bh.x, bh.y, bh.radius, bh.dmg * 2);
      for (const e of enemies) {
        if (Math.hypot(bh.x - e.x, bh.y - e.y) < bh.radius + e.radius) damageEnemy(e, bh.dmg * 1.8);
      }
      blackHoles.splice(i, 1);
    }
  }

  // ドローンA＆B（＆合体イボルブ「破壊者」）
  if (player.droneALv > 0 || evoState.destroyer) {
    player.droneATimer++;
    const cd = evoState.destroyer ? 10 : Math.max(18, 42 - player.droneALv * 4);
    if (player.droneATimer >= cd && enemies.length > 0) {
      player.droneATimer = 0;
      const t = enemies[Math.floor(Math.random() * enemies.length)];
      const a = Math.atan2(t.y - (player.y - 28), t.x - (player.x - 24));
      bullets.push({
        x: player.x - 24, y: player.y - 28, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9,
        radius: evoState.destroyer ? 8 : 5, dmg: evoState.destroyer ? 38 : (12 + player.droneALv * 4),
        pierce: 1, life: 55, color: evoState.destroyer ? '#ff1744' : '#ffffff'
      });
    }
  }
  if (player.droneBLv > 0 && !evoState.destroyer) {
    player.droneBTimer++;
    const cd = Math.max(18, 42 - player.droneBLv * 4);
    if (player.droneBTimer >= cd && enemies.length > 0) {
      player.droneBTimer = 0;
      const t = enemies[Math.floor(Math.random() * enemies.length)];
      const a = Math.atan2(t.y - (player.y - 28), t.x - (player.x + 24));
      bullets.push({
        x: player.x + 24, y: player.y - 28, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9,
        radius: 5, dmg: 12 + player.droneBLv * 4, pierce: 1, life: 55, color: '#263238'
      });
    }
  }

  // サッカーボール＆量子ボール
  for (const sb of soccerBalls) {
    const bSpd = sb.isEvo ? 8.5 : 6.0;
    sb.x += sb.vx; sb.y += sb.vy;

    const halfW = canvas.width / 2 - 14;
    const halfH = canvas.height / 2 - 14;
    if (sb.x < player.x - halfW) { sb.x = player.x - halfW; sb.vx = Math.abs(sb.vx); }
    if (sb.x > player.x + halfW) { sb.x = player.x + halfW; sb.vx = -Math.abs(sb.vx); }
    if (sb.y < player.y - halfH) { sb.y = player.y - halfH; sb.vy = Math.abs(sb.vy); }
    if (sb.y > player.y + halfH) { sb.y = player.y + halfH; sb.vy = -Math.abs(sb.vy); }

    const sDmg = sb.isEvo ? 48 : (18 + player.soccerLv * 7);
    hitCratesAt(sb.x, sb.y, sb.radius, sDmg);
    for (const e of enemies) {
      if (Math.hypot(sb.x - e.x, sb.y - e.y) < sb.radius + e.radius && e.hitFlash === 0) {
        damageEnemy(e, sDmg);
        const bounceA = Math.atan2(sb.y - e.y, sb.x - e.x) + (Math.random() - 0.5) * 0.6;
        sb.vx = Math.cos(bounceA) * bSpd;
        sb.vy = Math.sin(bounceA) * bSpd;
        break;
      }
    }
  }

  // フォースフィールド＆死神の領域
  if (player.forceLv > 0 && frameCount % 22 === 0) {
    const fRadius = evoState.forceField ? 125 : (65 + player.forceLv * 10);
    const fDmg = evoState.forceField ? 24 : (6 + player.forceLv * 3);
    hitCratesAt(player.x, player.y, fRadius, fDmg);
    for (const e of enemies) {
      if (Math.hypot(e.x - player.x, e.y - player.y) < fRadius + e.radius) {
        damageEnemy(e, fDmg);
        if (evoState.forceField) e.slowTimer = 30;
      }
    }
  }

  // 火炎瓶＆インフェルノボム
  if (player.molotovLv > 0) {
    player.molotovTimer++;
    const cd = evoState.molotov ? 65 : Math.max(70, 140 - player.molotovLv * 12);
    if (player.molotovTimer >= cd) {
      player.molotovTimer = 0;
      const bottles = evoState.molotov ? 4 : Math.min(4, Math.ceil(player.molotovLv / 2) + 1);
      for (let b = 0; b < bottles; b++) {
        const a = (Math.PI * 2 / bottles) * b + Math.random() * 0.5;
        const dist = 70 + Math.random() * 70;
        fireZones.push({
          x: player.x + Math.cos(a) * dist, y: player.y + Math.sin(a) * dist,
          radius: evoState.molotov ? 68 : 48,
          dmg: evoState.molotov ? 22 : (8 + player.molotovLv * 3),
          isEvo: evoState.molotov,
          life: Math.floor((evoState.molotov ? 210 : 150) * player.durationMult)
        });
      }
    }
  }

  for (let i = fireZones.length - 1; i >= 0; i--) {
    const fz = fireZones[i];
    fz.life--;
    if (fz.life <= 0) { fireZones.splice(i, 1); continue; }
    if (fz.life % 18 === 0) {
      hitCratesAt(fz.x, fz.y, fz.radius, fz.dmg);
      for (const e of enemies) {
        if (Math.hypot(e.x - fz.x, e.y - fz.y) < fz.radius + e.radius) damageEnemy(e, fz.dmg);
      }
    }
  }

  // ドリルショット＆ホイッスルショット
  for (const d of drills) {
    if (d.isEvo && enemies.length > 0 && frameCount % 25 === 0) {
      const target = enemies[Math.floor(Math.random() * enemies.length)];
      const a = Math.atan2(target.y - d.y, target.x - d.x);
      d.vx = Math.cos(a) * 8.5 * spdMult;
      d.vy = Math.sin(a) * 8.5 * spdMult;
    }
    d.x += d.vx; d.y += d.vy;

    const halfW = canvas.width / 2 - 12;
    const halfH = canvas.height / 2 - 12;
    if (d.x < player.x - halfW) { d.x = player.x - halfW; d.vx = Math.abs(d.vx); }
    if (d.x > player.x + halfW) { d.x = player.x + halfW; d.vx = -Math.abs(d.vx); }
    if (d.y < player.y - halfH) { d.y = player.y - halfH; d.vy = Math.abs(d.vy); }
    if (d.y > player.y + halfH) { d.y = player.y + halfH; d.vy = -Math.abs(d.vy); }

    const dDmg = d.isEvo ? 42 : (14 + player.drillLv * 6);
    hitCratesAt(d.x, d.y, d.radius, dDmg);
    for (const e of enemies) {
      if (Math.hypot(d.x - e.x, d.y - e.y) < d.radius + e.radius && e.hitFlash === 0) {
        damageEnemy(e, dDmg);
      }
    }
  }

  // 落雷＆サンダーバッテリー
  if (player.lightningLv > 0) {
    player.lightningTimer++;
    const cd = evoState.lightning ? 36 : Math.max(45, 110 - player.lightningLv * 12);
    if (player.lightningTimer >= cd && enemies.length > 0) {
      player.lightningTimer = 0;
      const strikes = evoState.lightning ? 4 : Math.min(3, Math.ceil(player.lightningLv / 2));
      for (let s = 0; s < strikes; s++) {
        const target = enemies[Math.floor(Math.random() * enemies.length)];
        if (target) {
          const dmg = evoState.lightning ? 70 : (28 + player.lightningLv * 8);
          damageEnemy(target, dmg);
          slashes.push({ x: target.x, y: target.y, isLightning: true, life: 10, maxLife: 10 });
          playSE('hit');
        }
      }
    }
  }

  // ガーディアン＆ディフェンサー
  if (player.guardianCount > 0) {
    player.guardianAngle += evoState.guardian ? 0.09 : 0.045;
    const orbitRadius = evoState.guardian ? 80 : 66;
    for (let g = 0; g < player.guardianCount; g++) {
      const a = player.guardianAngle + (Math.PI * 2 / player.guardianCount) * g;
      const gx = player.x + Math.cos(a) * orbitRadius;
      const gy = player.y + Math.sin(a) * orbitRadius;
      const gDmg = evoState.guardian ? 26 : 10;

      hitCratesAt(gx, gy, 14, gDmg);
      for (const e of enemies) {
        if (Math.hypot(gx - e.x, gy - e.y) < 13 + e.radius && e.hitFlash === 0) {
          damageEnemy(e, gDmg);
          const push = (evoState.guardian ? 12 : 6) * e.knockbackResist;
          const pushAngle = Math.atan2(e.y - player.y, e.x - player.x);
          e.x += Math.cos(pushAngle) * push;
          e.y += Math.sin(pushAngle) * push;
        }
      }
    }
  }

  // 近接斬撃判定
  for (let i = slashes.length - 1; i >= 0; i--) {
    const sl = slashes[i];
    if (sl.life === sl.maxLife && !sl.isLightning) {
      hitCratesAt(sl.x, sl.y, sl.radius, sl.dmg);
      for (const e of enemies) {
        const dist = Math.hypot(e.x - sl.x, e.y - sl.y);
        if (dist < sl.radius + e.radius) {
          const angleToE = Math.atan2(e.y - sl.y, e.x - sl.x);
          let diff = Math.abs(angleToE - sl.angle);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (sl.isFullCircle || diff < 1.15) {
            damageEnemy(e, sl.dmg);
            const kb = sl.knockback * e.knockbackResist;
            e.x += Math.cos(angleToE) * kb;
            e.y += Math.sin(angleToE) * kb;
          }
        }
      }
    }
    sl.life--;
    if (sl.life <= 0) slashes.splice(i, 1);
  }

  // 弾の移動と当たり判定（混沌の剣の追尾含む）
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    if (b.isHomingSword && enemies.length > 0 && frameCount % 8 === 0) {
      const t = getNearestEnemy();
      if (t) {
        const a = Math.atan2(t.y - b.y, t.x - b.x);
        b.vx = Math.cos(a) * 10; b.vy = Math.sin(a) * 10;
      }
    }
    b.x += b.vx; b.y += b.vy; b.life--;
    if (b.life <= 0) { bullets.splice(i, 1); continue; }

    hitCratesAt(b.x, b.y, b.radius, b.dmg);
    for (const e of enemies) {
      if (Math.hypot(b.x - e.x, b.y - e.y) < b.radius + e.radius) {
        if (!b.hitList) b.hitList = new Set();
        if (!b.hitList.has(e)) {
          b.hitList.add(e);
          damageEnemy(e, b.dmg);
          b.pierce--;
          if (b.pierce <= 0) { bullets.splice(i, 1); break; }
        }
      }
    }
  }

  for (const c of crates) { if (c.hitFlash > 0) c.hitFlash--; }

  // 敵AI・物理押し出し
  let activeBoss = null;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.isBoss) activeBoss = e;
    if (e.hitFlash > 0) e.hitFlash--;
    if (e.slowTimer > 0) e.slowTimer--;

    const slowFactor = e.slowTimer > 0 ? 0.55 : 1.0;
    const angle = Math.atan2(player.y - e.y, player.x - e.x);

    if (e.isBoss) {
      e.dashTimer++;
      const spd = ((e.dashTimer % 180 > 140) ? e.speed * 2.3 : e.speed) * slowFactor;
      e.x += Math.cos(angle) * spd;
      e.y += Math.sin(angle) * spd;

      e.shootTimer++;
      if (e.shootTimer >= 110) {
        e.shootTimer = 0;
        const shots = e.isFinalBoss ? 5 : 3;
        for (let s = 0; s < shots; s++) {
          const a = angle + (s - (shots - 1) / 2) * 0.28;
          enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 4.2, vy: Math.sin(a) * 4.2, radius: 7, life: 140 });
        }
      }
    } else if (e.kind === 'spitter') {
      const dist = Math.hypot(player.x - e.x, player.y - e.y);
      if (dist > 220) {
        e.x += Math.cos(angle) * e.speed * slowFactor;
        e.y += Math.sin(angle) * e.speed * slowFactor;
      }
      e.shootTimer++;
      if (e.shootTimer >= 150 && dist < 380) {
        e.shootTimer = 0;
        enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(angle) * 3.8, vy: Math.sin(angle) * 3.8, radius: 6, life: 120 });
      }
    } else {
      e.x += Math.cos(angle) * e.speed * slowFactor;
      e.y += Math.sin(angle) * e.speed * slowFactor;
    }

    for (let j = i + 1; j < enemies.length; j++) {
      const e2 = enemies[j];
      const dxE = e2.x - e.x, dyE = e2.y - e.y;
      const distE = Math.hypot(dxE, dyE);
      const minDistE = e.radius + e2.radius;
      if (distE < minDistE && distE > 0) {
        const overlap = (minDistE - distE) * 0.5;
        e.x -= (dxE / distE) * overlap; e.y -= (dyE / distE) * overlap;
        e2.x += (dxE / distE) * overlap; e2.y += (dyE / distE) * overlap;
      }
    }

    const dxP = player.x - e.x, dyP = player.y - e.y;
    const distP = Math.hypot(dxP, dyP);
    const minDistP = player.radius + e.radius;
    if (distP < minDistP && distP > 0) {
      const overlap = minDistP - distP;
      player.x += (dxP / distP) * overlap * 0.65;
      player.y += (dyP / distP) * overlap * 0.65;
      e.x -= (dxP / distP) * overlap * 0.35;
      e.y -= (dyP / distP) * overlap * 0.35;

      const touchDmg = (e.isBoss ? 1.1 : (e.kind === 'charger' ? 0.75 : 0.45)) * player.armorMult;
      player.hp -= touchDmg;
      if (player.hp <= 0) triggerGameOver();
    }
  }

  if (activeBoss) {
    document.getElementById('boss-hud').style.display = 'block';
    document.getElementById('boss-hp-bar').style.width = `${Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100)}%`;
  } else {
    document.getElementById('boss-hud').style.display = 'none';
  }

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const eb = enemyBullets[i];
    eb.x += eb.vx; eb.y += eb.vy; eb.life--;
    if (eb.life <= 0) { enemyBullets.splice(i, 1); continue; }
    if (Math.hypot(player.x - eb.x, player.y - eb.y) < player.radius + eb.radius) {
      const dmg = Math.floor(14 * player.armorMult);
      player.hp -= dmg;
      addFloatingText(player.x, player.y - 20, `-${dmg}`, '#ff5252');
      enemyBullets.splice(i, 1);
      if (player.hp <= 0) triggerGameOver();
    }
  }

  // 敵の撃破処理
  for (let i = enemies.length - 1; i >= 0; i--) {
    if (enemies[i].hp <= 0) {
      const e = enemies[i];
      killCount++;
      enemies.splice(i, 1);

      if (e.isFinalBoss) {
        triggerStageClear();
        return;
      } else if (e.isBoss) {
        playSE('boom');
        items.push({ x: e.x, y: e.y, type: 'chest', radius: 22 });
        addFloatingText(e.x, e.y - 20, 'TREASURE!', '#ffd54f');
      } else {
        gems.push({ x: e.x, y: e.y, value: e.kind === 'charger' ? 8 : 3, isBig: e.kind === 'charger' });
        if (Math.random() < 0.15) items.push({ x: e.x + 8, y: e.y, type: 'coin', radius: 12 });
      }
    }
  }

  // アイテム取得
  const coinMult = 1 + skillState.oilBond * 0.3;
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    const dist = Math.hypot(player.x - it.x, player.y - it.y);
    if (it.type === 'coin' && dist < player.magnetRange) {
      const a = Math.atan2(player.y - it.y, player.x - it.x);
      it.x += Math.cos(a) * 9; it.y += Math.sin(a) * 9;
    }

    if (dist < player.radius + it.radius) {
      if (it.type === 'chest') {
        items.splice(i, 1);
        startChestRoulette();
        return;
      } else if (it.type === 'coin') {
        playSE('gem');
        const gain = Math.floor(15 * coinMult);
        battleCoins += gain;
        addFloatingText(player.x, player.y - 24, `+${gain}🪙`, '#ffe57f');
      } else if (it.type === 'bomb') {
        screenFlash = 10; playSE('boom');
        addFloatingText(player.x, player.y - 30, 'MEGA BOOM!!', '#ff5252');
        for (const e of enemies) {
          if (!e.isBoss && Math.hypot(e.x - player.x, e.y - player.y) < 460) e.hp = 0;
        }
      } else if (it.type === 'magnet') {
        playSE('gem');
        addFloatingText(player.x, player.y - 30, 'MAGNET!', '#40c4ff');
        for (const g of gems) g.magnetized = true;
      } else if (it.type === 'meat') {
        playSE('gem');
        player.hp = Math.min(player.maxHp, player.hp + 50);
        addFloatingText(player.x, player.y - 30, '+50 HP', '#69f0ae');
      }
      items.splice(i, 1);
    }
  }

  // ジェム回収
  for (let i = gems.length - 1; i >= 0; i--) {
    const g = gems[i];
    const dist = Math.hypot(player.x - g.x, player.y - g.y);
    if (dist < player.magnetRange || g.magnetized) {
      const a = Math.atan2(player.y - g.y, player.x - g.x);
      g.x += Math.cos(a) * 9.5; g.y += Math.sin(a) * 9.5;
    }
    if (dist < player.radius + 10) {
      player.xp += g.value * player.xpMult;
      gems.splice(i, 1);
      playSE('gem');
      if (player.xp >= player.nextXp) {
        player.xp -= player.nextXp;
        player.lv++;
        player.nextXp = Math.floor(player.nextXp * 1.32);
        openSkillModal('LEVEL UP！スキル選択');
      }
    }
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    floatingTexts[i].y -= 0.8;
    floatingTexts[i].life--;
    if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
  }

  document.getElementById('xp-bar').style.width = `${Math.min(100, (player.xp / player.nextXp) * 100)}%`;
  document.getElementById('lv-text').innerText = `LV.${player.lv}`;
  document.getElementById('kill-text').innerText = `💀 ${killCount}`;
  document.getElementById('battle-coin-text').innerText = `🪙 ${battleCoins}`;
  const min = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const sec = String(elapsedSec % 60).padStart(2, '0');
  document.getElementById('time-text').innerText = `${min}:${sec} / 01:30`;
}

function triggerStageClear() {
  isGameOver = true;
  playSE('levelup');
  const clearedStage = selectedStage;
  const gemReward = 100 + clearedStage * 50;
  const coinReward = 150 + clearedStage * 100 + battleCoins;
  saveData.gems += gemReward;
  saveData.coins += coinReward;
  if (clearedStage === saveData.maxStage) {
    saveData.maxStage++;
    selectedStage = saveData.maxStage;
  }
  saveGame();

  document.getElementById('result-title').innerText = `STAGE ${clearedStage} CLEAR!`;
  document.getElementById('result-title').style.color = '#ffd54f';
  document.getElementById('result-detail').innerHTML = `撃破数: ${killCount}体<br>報酬: <span style="color:#84ffff;">💎+${gemReward}</span> / <span style="color:#ffe57f;">🪙+${coinReward}</span>`;
  document.getElementById('result-modal').style.display = 'flex';
}

function triggerGameOver() {
  isGameOver = true;
  playSE('boom');
  const gemBonus = Math.floor(killCount * 0.4);
  saveData.gems += gemBonus;
  saveData.coins += battleCoins;
  saveGame();

  document.getElementById('result-title').innerText = 'GAME OVER';
  document.getElementById('result-title').style.color = '#ff5252';
  document.getElementById('result-detail').innerHTML = `生存時間: ${document.getElementById('time-text').innerText.split(' ')[0]} / 撃破数: ${killCount}体<br>獲得: <span style="color:#84ffff;">💎+${gemBonus}</span> / <span style="color:#ffe57f;">🪙+${battleCoins}</span>`;
  document.getElementById('result-modal').style.display = 'flex';
}

// 7. 描画処理（可愛いポップ絵柄をそのままキープ）
function drawPlayer(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 16, 15, 7, 0, 0, Math.PI * 2); ctx.fill();

  const bob = Math.abs(Math.sin(player.walkCycle)) * 3;
  ctx.translate(0, -bob);

  ctx.fillStyle = '#1e88e5'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-11, -4, 22, 18, 6); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#ffcc80';
  ctx.beginPath(); ctx.arc(0, -10, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = (['lightchaser', 'voidpower', 'chaos'].includes(player.weaponId) || evoState.mainWeapon) ? '#ff1744' : '#e53935';
  ctx.beginPath(); ctx.arc(0, -12, 11.5, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillRect(-12, -13, 24, 4);

  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.arc(player.facing * 4, -9, 2, 0, Math.PI * 2); ctx.fill();

  if (['lightchaser', 'chaos', 'katana'].includes(player.weaponId)) {
    ctx.strokeStyle = player.weaponId === 'chaos' ? '#e040fb' : (evoState.mainWeapon ? '#ffd54f' : '#ff1744');
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(player.facing * 8, 6); ctx.lineTo(player.facing * 26, -14); ctx.stroke();
  } else if (player.weaponId === 'bat') {
    ctx.strokeStyle = evoState.mainWeapon ? '#ff1744' : '#d7ccc8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(player.facing * 8, 6); ctx.lineTo(player.facing * 24, -10); ctx.stroke();
  } else {
    ctx.fillStyle = player.weaponId === 'voidpower' ? '#7c4dff' : '#455a64';
    ctx.fillRect(player.facing === 1 ? 4 : -22, 0, 18, 6);
  }
  ctx.restore();

  ctx.font = '18px sans-serif'; ctx.textAlign = 'center';
  if (evoState.destroyer) ctx.fillText('🤖', x, y - 34);
  else {
    if (player.droneALv > 0) ctx.fillText('🛸', x - 24, y - 28);
    if (player.droneBLv > 0) ctx.fillText('🛰️', x + 24, y - 28);
  }

  const hpW = 44;
  ctx.fillStyle = '#000'; ctx.fillRect(x - hpW/2, y + 22, hpW, 6);
  ctx.fillStyle = '#00e676'; ctx.fillRect(x - hpW/2 + 1, y + 23, (hpW - 2) * Math.max(0, player.hp / player.maxHp), 4);
}

function drawEnemy(e) {
  ctx.save();
  ctx.translate(e.x, e.y);
  const scale = e.radius / 15;
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 13, 13, 6, 0, 0, Math.PI * 2); ctx.fill();

  let bodyColor = '#558b2f';
  let headColor = '#9ccc65';
  if (e.kind === 'charger') { bodyColor = '#b71c1c'; headColor = '#ef5350'; }
  else if (e.kind === 'spitter') { bodyColor = '#00695c'; headColor = '#4db6ac'; }
  else if (e.isBoss) { bodyColor = '#4a148c'; headColor = '#ce93d8'; }

  ctx.fillStyle = e.hitFlash > 0 ? '#fff' : bodyColor;
  ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-10, -4, 20, 16, 5); ctx.fill(); ctx.stroke();

  const dir = player.x >= e.x ? 1 : -1;
  ctx.fillStyle = e.hitFlash > 0 ? '#fff' : headColor;
  ctx.fillRect(dir * 6, -2, dir * 10, 5);
  ctx.beginPath(); ctx.arc(0, -10, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (e.isBoss) {
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.moveTo(-8, -17); ctx.lineTo(-14, -27); ctx.lineTo(-2, -19); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -17); ctx.lineTo(14, -27); ctx.lineTo(2, -19); ctx.fill();
  }

  ctx.fillStyle = '#ff1744';
  ctx.beginPath(); ctx.arc(dir * 4, -10, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCrate(c) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.fillStyle = c.hitFlash > 0 ? '#fff' : '#8d6e63';
  ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 2.5;
  ctx.fillRect(-15, -15, 30, 30);
  ctx.strokeRect(-15, -15, 30, 30);
  ctx.beginPath(); ctx.moveTo(-15, -15); ctx.lineTo(15, 15); ctx.stroke();
  ctx.restore();
}

function drawFieldItem(it) {
  ctx.save();
  ctx.translate(it.x, it.y + Math.sin(frameCount * 0.1) * 3);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();

  ctx.font = '22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const iconMap = { bomb: '💣', magnet: '🧲', meat: '🍖', chest: '🎁', coin: '🪙' };
  ctx.fillText(iconMap[it.type] || '✨', 0, 0);
  ctx.restore();
}

function draw() {
  if (gameState !== 'playing') return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const camX = canvas.width / 2 - player.x;
  const camY = canvas.height / 2 - player.y;

  ctx.save();
  ctx.translate(camX, camY);

  const stageBgColors = ['#1e281d', '#2b2118', '#1c222d', '#2a1824'];
  document.getElementById('game-container').style.background = stageBgColors[(selectedStage - 1) % stageBgColors.length];

  const gridSize = 80;
  const startX = Math.floor((player.x - canvas.width / 2) / gridSize) * gridSize;
  const startY = Math.floor((player.y - canvas.height / 2) / gridSize) * gridSize;
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let x = startX; x < player.x + canvas.width / 2 + gridSize; x += gridSize) {
    ctx.beginPath(); ctx.moveTo(x, player.y - canvas.height / 2); ctx.lineTo(x, player.y + canvas.height / 2); ctx.stroke();
  }
  for (let y = startY; y < player.y + canvas.height / 2 + gridSize; y += gridSize) {
    ctx.beginPath(); ctx.moveTo(player.x - canvas.width / 2, y); ctx.lineTo(player.x + canvas.width / 2, y); ctx.stroke();
  }

  if (player.forceLv > 0) {
    const fRadius = evoState.forceField ? 125 : (65 + player.forceLv * 10);
    ctx.fillStyle = evoState.forceField ? 'rgba(170, 0, 255, 0.18)' : 'rgba(0, 230, 118, 0.16)';
    ctx.beginPath(); ctx.arc(player.x, player.y, fRadius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = evoState.forceField ? '#e040fb' : '#00e676'; ctx.lineWidth = 2; ctx.stroke();
  }

  for (const fz of fireZones) {
    ctx.fillStyle = fz.isEvo ? 'rgba(0, 229, 255, 0.28)' : 'rgba(255, 87, 34, 0.28)';
    ctx.beginPath(); ctx.arc(fz.x, fz.y, fz.radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = fz.isEvo ? '#00e5ff' : '#ff6f00'; ctx.lineWidth = 2; ctx.stroke();
  }

  for (const bh of blackHoles) {
    ctx.fillStyle = bh.isEvo ? 'rgba(49, 27, 146, 0.7)' : 'rgba(18, 18, 28, 0.75)';
    ctx.beginPath(); ctx.arc(bh.x, bh.y, bh.radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = bh.isEvo ? '#ff1744' : '#b388ff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(bh.x, bh.y, bh.radius * 0.35, 0, Math.PI * 2); ctx.fill();
  }

  for (const g of gems) {
    ctx.fillStyle = g.isBig ? '#ffea00' : '#00e676';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
    const s = g.isBig ? 8 : 6;
    ctx.beginPath();
    ctx.moveTo(g.x, g.y - s); ctx.lineTo(g.x + s*0.8, g.y);
    ctx.lineTo(g.x, g.y + s); ctx.lineTo(g.x - s*0.8, g.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  for (const c of crates) drawCrate(c);
  for (const it of items) drawFieldItem(it);

  enemies.sort((a, b) => a.y - b.y);
  for (const e of enemies) drawEnemy(e);

  drawPlayer(player.x, player.y);

  if (player.guardianCount > 0) {
    const orbitRadius = evoState.guardian ? 80 : 66;
    for (let g = 0; g < player.guardianCount; g++) {
      const a = player.guardianAngle + (Math.PI * 2 / player.guardianCount) * g;
      const gx = player.x + Math.cos(a) * orbitRadius;
      const gy = player.y + Math.sin(a) * orbitRadius;
      ctx.fillStyle = evoState.guardian ? '#ff1744' : '#00e5ff';
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(gx, gy, evoState.guardian ? 15 : 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  for (const d of drills) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(Math.atan2(d.vy, d.vx));
    ctx.fillStyle = d.isEvo ? '#ff1744' : '#b0bec5';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-10, -7); ctx.lineTo(-10, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  for (const sb of soccerBalls) {
    ctx.fillStyle = sb.isEvo ? '#aa00ff' : '#ffffff';
    ctx.strokeStyle = sb.isEvo ? '#ea80fc' : '#000000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sb.x, sb.y, sb.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  for (const sl of slashes) {
    if (sl.isLightning) {
      ctx.strokeStyle = evoState.lightning ? '#00e5ff' : '#ffea00'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(sl.x - 10, sl.y - 180); ctx.lineTo(sl.x + 8, sl.y - 90); ctx.lineTo(sl.x, sl.y); ctx.stroke();
    } else {
      ctx.save();
      ctx.translate(sl.x, sl.y);
      ctx.rotate(sl.angle);
      ctx.fillStyle = sl.isFullCircle ? 'rgba(255, 23, 68, 0.35)' : 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      if (sl.isFullCircle) ctx.arc(0, 0, sl.radius, 0, Math.PI * 2);
      else { ctx.moveTo(0, 0); ctx.arc(0, 0, sl.radius, -1.0, 1.0); ctx.closePath(); }
      ctx.fill();
      ctx.restore();
    }
  }

  for (const b of bullets) {
    if (b.isWave) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.strokeStyle = b.color; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(-8, 0, b.radius, -1.1, 1.1); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-6, 0, b.radius - 2, -0.9, 0.9); ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = b.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  for (const eb of enemyBullets) {
    ctx.fillStyle = '#e040fb'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  for (const ft of floatingTexts) {
    ctx.fillStyle = '#000'; ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y);
  }

  ctx.restore();

  if (screenFlash > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${screenFlash * 0.08})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  if (touchStart && touchCurrent) {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(touchStart.x, touchStart.y, 40, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(touchCurrent.x, touchCurrent.y, 15, 0, Math.PI * 2); ctx.fill();
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

updateHomeUI();
loop();

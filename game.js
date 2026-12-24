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

// 2. セーブデータ＆武器・ガチャ設定
const WEAPONS = {
  kunai: { id: 'kunai', name: 'クナイ', rarity: 'B', icon: '🗡️', desc: '近くの敵を自動追尾して高速連射する基本武器', cooldown: 32, dmg: 18 },
  shotgun: { id: 'shotgun', name: 'ショットガン', rarity: 'A', icon: '🔫', desc: '扇状に5発の散弾を放ち、至近距離の敵を粉砕', cooldown: 58, dmg: 15 },
  bat: { id: 'bat', name: '野球バット', rarity: 'A', icon: '🏏', desc: '前方の広範囲をなぎ払い、敵を大きく吹き飛ばす', cooldown: 48, dmg: 32 },
  lightchaser: { id: 'lightchaser', name: 'ライトチェイサー', rarity: 'S', icon: '⚔️', desc: '【最強S級】敵を貫通する巨大な破壊の剣気を連続放出！', cooldown: 36, dmg: 45 }
};

let saveData = JSON.parse(localStorage.getItem('miniSurvivorSave')) || {
  gems: 300,
  maxStage: 1,
  unlockedWeapons: ['kunai'],
  equippedWeapon: 'kunai'
};
let selectedStage = saveData.maxStage;

function saveGame() {
  localStorage.setItem('miniSurvivorSave', JSON.stringify(saveData));
  updateHomeUI();
}

function updateHomeUI() {
  document.getElementById('home-gems').innerText = saveData.gems;
  document.getElementById('gacha-gems').innerText = saveData.gems;
  document.getElementById('max-stage-text').innerText = saveData.maxStage;
  document.getElementById('selected-stage-text').innerText = selectedStage;
  document.getElementById('stage-reward-text').innerText = `クリア報酬: 💎 ${100 + selectedStage * 50}`;

  const w = WEAPONS[saveData.equippedWeapon];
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
    div.innerHTML = `<div style="font-size:26px;">${unlocked ? wp.icon : '🔒'}</div><div style="font-size:10px; font-weight:bold;">[${wp.rarity}] ${wp.name}</div>`;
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

  const rand = Math.random();
  let pulledId = 'kunai';
  if (rand < 0.05) {
    pulledId = 'lightchaser';
  } else if (rand < 0.35) {
    pulledId = Math.random() < 0.5 ? 'shotgun' : 'bat';
  } else {
    pulledId = 'kunai';
  }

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
let screenFlash = 0;
let midBossSpawned = false;
let finalBossSpawned = false;

let player = {};
let enemies = [];
let enemyBullets = [];
let bullets = [];
let slashes = [];
let gems = [];
let items = [];
let floatingTexts = [];
let skillState = {};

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
  midBossSpawned = false;
  finalBossSpawned = false;

  const wp = WEAPONS[saveData.equippedWeapon];
  player = {
    x: 0, y: 0, radius: 18, speed: 3.3,
    hp: 120, maxHp: 120,
    lv: 1, xp: 0, nextXp: 10,
    facing: 1, aimAngle: 0, walkCycle: 0,
    weaponId: wp.id,
    baseDamage: wp.dmg,
    damageMult: 1.0,
    attackCooldown: wp.cooldown,
    attackTimer: 0,
    extraProjectiles: 0,
    magnetRange: 85,
    guardianCount: 0, guardianAngle: 0, guardianEvo: false,
    lightningLv: 0, lightningTimer: 0, lightningEvo: false
  };

  enemies = []; enemyBullets = []; bullets = []; slashes = []; gems = []; items = []; floatingTexts = [];
  skillState = {
    mainWeapon: 1, guardian: 0, lightning: 0, rapid: 0, boots: 0, magnet: 0, might: 0, heart: 0
  };

  document.getElementById('home-screen').style.display = 'none';
  document.getElementById('hud').style.display = 'block';
  document.getElementById('boss-hud').style.display = 'none';
  startBGM();
}

function returnHome() {
  gameState = 'home';
  if (bgmInterval) clearInterval(bgmInterval);
  document.getElementById('result-modal').style.display = 'none';
  document.getElementById('hud').style.display = 'none';
  document.getElementById('home-screen').style.display = 'flex';
  updateHomeUI();
}

// 4. スキル＆進化武器システム
const SKILL_POOL = [
  { id: 'mainWeapon', type: 'weapon', title: 'メイン武器強化', maxLv: 5, icon: '⚔️', desc: '装備武器の威力と攻撃数がアップ！',
    apply: () => { player.damageMult += 0.25; if (skillState.mainWeapon % 2 === 0) player.extraProjectiles += 1; } },
  { id: 'guardian', type: 'weapon', title: 'ガーディアン', maxLv: 5, icon: '🥏', desc: '周囲を回転して敵を弾く円盤を追加（★5＋弾倉で進化）',
    apply: () => { player.guardianCount += 1; } },
  { id: 'lightning', type: 'weapon', title: '落雷発生器', maxLv: 5, icon: '⚡', desc: 'ランダムな敵に雷を落とす（★5＋磁石で進化）',
    apply: () => { player.lightningLv += 1; } },
  { id: 'rapid', type: 'buff', title: 'エネルギー弾倉', maxLv: 5, icon: '🔋', desc: '全武器の攻撃クールダウンが 12% 短縮',
    apply: () => { player.attackCooldown = Math.max(10, Math.floor(player.attackCooldown * 0.88)); } },
  { id: 'might', type: 'buff', title: '強力弾頭', maxLv: 5, icon: '💥', desc: 'すべての攻撃ダメージが +20% アップ',
    apply: () => { player.damageMult += 0.2; } },
  { id: 'boots', type: 'buff', title: 'スニーカー', maxLv: 5, icon: '👟', desc: '移動スピードが 12% アップ',
    apply: () => { player.speed *= 1.12; } },
  { id: 'magnet', type: 'buff', title: '強力磁石', maxLv: 5, icon: '🧲', desc: '経験値ジェムの回収範囲が広がる',
    apply: () => { player.magnetRange += 65; } },
  { id: 'heart', type: 'buff', title: 'フィットネス', maxLv: 5, icon: '❤️', desc: '最大HP+30 ＆ HPを50回復',
    apply: () => { player.maxHp += 30; player.hp = Math.min(player.maxHp, player.hp + 50); } }
];

function openSkillModal(titleText = 'スキル選択！') {
  isPaused = true;
  playSE('levelup');
  document.getElementById('modal-banner-text').innerText = titleText;
  const modal = document.getElementById('levelup-modal');
  const container = document.getElementById('skill-choices');
  container.innerHTML = '';

  let choices = [];
  if (skillState.guardian >= 5 && skillState.rapid >= 1 && !player.guardianEvo) {
    choices.push({
      id: 'evo_guardian', type: 'evo', title: '【進化】ディフェンサー', icon: '🔥',
      desc: '赤く燃える超高速回転バリアが常時展開し敵を焼き払う！',
      apply: () => { player.guardianEvo = true; player.guardianCount = 6; }
    });
  }
  if (skillState.lightning >= 5 && skillState.magnet >= 1 && !player.lightningEvo) {
    choices.push({
      id: 'evo_lightning', type: 'evo', title: '【進化】サンダーバッテリー', icon: '🌩️',
      desc: '超威力の雷が連続で降り注ぎ、周囲の敵も感電させる！',
      apply: () => { player.lightningEvo = true; }
    });
  }

  const available = SKILL_POOL.filter(s => skillState[s.id] < s.maxLv);
  const shuffled = [...available].sort(() => 0.5 - Math.random());
  while (choices.length < 3 && shuffled.length > 0) choices.push(shuffled.shift());

  if (choices.length === 0) {
    choices.push({ id: 'heal', type: 'buff', title: 'お肉大盛り', icon: '🍖', desc: 'HPを全回復する', apply: () => player.hp = player.maxHp });
  }

  choices.forEach(sk => {
    const isEvo = sk.type === 'evo';
    const isWeapon = sk.type === 'weapon';
    const nextLv = isEvo ? 6 : (skillState[sk.id] || 0) + 1;
    const stars = isEvo ? '★MAX進化★' : ('★'.repeat(nextLv) + '☆'.repeat(sk.maxLv - nextLv));

    const card = document.createElement('button');
    card.className = `skill-card ${isEvo ? 'evo' : (isWeapon ? 'weapon' : '')}`;
    card.innerHTML = `
      <div class="skill-icon-box">${sk.icon}</div>
      <div class="skill-info">
        <div class="skill-header">
          <span class="skill-title">${sk.title}</span>
          <span class="skill-stars">${stars}</span>
        </div>
        <span class="skill-tag">${isEvo ? '超進化武器' : (isWeapon ? '武器スキル' : '補助スキル')}</span>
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

// 5. 敵＆ボスのスポーン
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
    hitFlash: 0
  });
}

function spawnBoss(isFinal) {
  const stageMult = 1 + (selectedStage - 1) * 0.55;
  const baseHp = isFinal ? 1800 : 750;
  const maxHp = Math.floor(baseHp * stageMult);

  enemies.push({
    x: player.x, y: player.y - 360,
    kind: isFinal ? 'finalBoss' : 'midBoss',
    isBoss: true, isFinalBoss: isFinal,
    radius: isFinal ? 44 : 34,
    speed: isFinal ? 1.65 : 1.45,
    hp: maxHp, maxHp: maxHp,
    knockbackResist: 0,
    shootTimer: 0, dashTimer: 0, hitFlash: 0
  });

  document.getElementById('boss-hud').style.display = 'block';
  document.getElementById('boss-name-text').innerText = isFinal ? '☠️ STAGE BOSS：タイラントロード' : '⚠️ 中ボス：ミュータントキング';
  playSE('boom');
}

function spawnFieldItem() {
  const angle = Math.random() * Math.PI * 2;
  const dist = 160 + Math.random() * 240;
  const types = ['bomb', 'magnet', 'meat'];
  items.push({
    x: player.x + Math.cos(angle) * dist,
    y: player.y + Math.sin(angle) * dist,
    type: types[Math.floor(Math.random() * types.length)],
    radius: 16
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
  if (frameCount % spawnRate === 0 && enemies.length < 90) spawnEnemy();
  if (frameCount % 550 === 0 && items.length < 5) spawnFieldItem();

  player.attackTimer++;
  if (player.attackTimer >= player.attackCooldown) {
    const target = getNearestEnemy();
    const fireAngle = target ? Math.atan2(target.y - player.y, target.x - player.x) : player.aimAngle;

    if (target || player.weaponId === 'bat' || player.weaponId === 'lightchaser') {
      player.attackTimer = 0;
      const count = 1 + player.extraProjectiles;

      if (player.weaponId === 'kunai') {
        playSE('shoot');
        for (let i = 0; i < count; i++) {
          const a = fireAngle + (i - (count - 1) / 2) * 0.12;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 10, vy: Math.sin(a) * 10,
            radius: 6, dmg: player.baseDamage, pierce: 1, life: 55, color: '#80d8ff'
          });
        }
      } else if (player.weaponId === 'shotgun') {
        playSE('shoot');
        const pellets = 4 + player.extraProjectiles;
        for (let i = 0; i < pellets; i++) {
          const a = fireAngle + (i - (pellets - 1) / 2) * 0.14;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 9, vy: Math.sin(a) * 9,
            radius: 5, dmg: player.baseDamage, pierce: 1, life: 32, color: '#ffd54f'
          });
        }
      } else if (player.weaponId === 'bat') {
        playSE('slash');
        slashes.push({
          x: player.x, y: player.y, angle: fireAngle,
          radius: 95 + player.extraProjectiles * 12,
          dmg: player.baseDamage, knockback: 28, life: 12, maxLife: 12, color: '#ffffff'
        });
      } else if (player.weaponId === 'lightchaser') {
        playSE('slash');
        for (let i = 0; i < count; i++) {
          const a = fireAngle + (i - (count - 1) / 2) * 0.25;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 11, vy: Math.sin(a) * 11,
            radius: 26, dmg: player.baseDamage, pierce: 99, life: 45, isWave: true, angle: a, color: '#ff1744'
          });
        }
      }
    }
  }

  if (player.lightningLv > 0) {
    player.lightningTimer++;
    const cd = player.lightningEvo ? 38 : Math.max(45, 110 - player.lightningLv * 12);
    if (player.lightningTimer >= cd && enemies.length > 0) {
      player.lightningTimer = 0;
      const strikes = player.lightningEvo ? 3 : Math.min(3, Math.ceil(player.lightningLv / 2));
      for (let s = 0; s < strikes; s++) {
        const target = enemies[Math.floor(Math.random() * enemies.length)];
        if (target) {
          const dmg = (player.lightningEvo ? 65 : 28 + player.lightningLv * 8);
          damageEnemy(target, dmg);
          slashes.push({ x: target.x, y: target.y, isLightning: true, life: 10, maxLife: 10 });
          playSE('hit');
        }
      }
    }
  }

  if (player.guardianCount > 0) {
    player.guardianAngle += player.guardianEvo ? 0.085 : 0.045;
    const orbitRadius = player.guardianEvo ? 78 : 66;
    for (let g = 0; g < player.guardianCount; g++) {
      const a = player.guardianAngle + (Math.PI * 2 / player.guardianCount) * g;
      const gx = player.x + Math.cos(a) * orbitRadius;
      const gy = player.y + Math.sin(a) * orbitRadius;

      for (const e of enemies) {
        if (Math.hypot(gx - e.x, gy - e.y) < 13 + e.radius) {
          if (e.hitFlash === 0) {
            const gDmg = player.guardianEvo ? 24 : 10;
            damageEnemy(e, gDmg);
            const push = (player.guardianEvo ? 12 : 6) * e.knockbackResist;
            const pushAngle = Math.atan2(e.y - player.y, e.x - player.x);
            e.x += Math.cos(pushAngle) * push;
            e.y += Math.sin(pushAngle) * push;
          }
        }
      }
    }
  }

  for (let i = slashes.length - 1; i >= 0; i--) {
    const sl = slashes[i];
    if (sl.life === sl.maxLife && !sl.isLightning) {
      for (const e of enemies) {
        const dist = Math.hypot(e.x - sl.x, e.y - sl.y);
        if (dist < sl.radius + e.radius) {
          const angleToE = Math.atan2(e.y - sl.y, e.x - sl.x);
          let diff = Math.abs(angleToE - sl.angle);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          if (diff < 1.1) {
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

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += b.vx; b.y += b.vy; b.life--;
    if (b.life <= 0) { bullets.splice(i, 1); continue; }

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

  let activeBoss = null;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (e.isBoss) activeBoss = e;
    if (e.hitFlash > 0) e.hitFlash--;

    const angle = Math.atan2(player.y - e.y, player.x - e.x);

    if (e.isBoss) {
      e.dashTimer++;
      const spd = (e.dashTimer % 180 > 140) ? e.speed * 2.3 : e.speed;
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
        e.x += Math.cos(angle) * e.speed;
        e.y += Math.sin(angle) * e.speed;
      }
      e.shootTimer++;
      if (e.shootTimer >= 150 && dist < 380) {
        e.shootTimer = 0;
        enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(angle) * 3.8, vy: Math.sin(angle) * 3.8, radius: 6, life: 120 });
      }
    } else {
      e.x += Math.cos(angle) * e.speed;
      e.y += Math.sin(angle) * e.speed;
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

      const touchDmg = e.isBoss ? 1.1 : (e.kind === 'charger' ? 0.75 : 0.45);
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
      player.hp -= 14;
      addFloatingText(player.x, player.y - 20, '-14', '#ff5252');
      enemyBullets.splice(i, 1);
      if (player.hp <= 0) triggerGameOver();
    }
  }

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
      }
    }
  }

  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    if (Math.hypot(player.x - it.x, player.y - it.y) < player.radius + it.radius) {
      if (it.type === 'chest') {
        items.splice(i, 1);
        openSkillModal('🎁 ボス宝箱ボーナス！');
        return;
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

  for (let i = gems.length - 1; i >= 0; i--) {
    const g = gems[i];
    const dist = Math.hypot(player.x - g.x, player.y - g.y);
    if (dist < player.magnetRange || g.magnetized) {
      const a = Math.atan2(player.y - g.y, player.x - g.x);
      g.x += Math.cos(a) * 9.5; g.y += Math.sin(a) * 9.5;
    }
    if (dist < player.radius + 10) {
      player.xp += g.value;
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

  document.getElementById('xp-bar').style.width = `${(player.xp / player.nextXp) * 100}%`;
  document.getElementById('lv-text').innerText = `LV.${player.lv}`;
  document.getElementById('kill-text').innerText = `💀 ${killCount}`;
  const min = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const sec = String(elapsedSec % 60).padStart(2, '0');
  document.getElementById('time-text').innerText = `${min}:${sec} / 01:30`;
}

function triggerStageClear() {
  isGameOver = true;
  playSE('levelup');
  const clearedStage = selectedStage;
  const reward = 100 + clearedStage * 50;
  saveData.gems += reward;
  if (clearedStage === saveData.maxStage) {
    saveData.maxStage++;
    selectedStage = saveData.maxStage;
  }
  saveGame();

  document.getElementById('result-title').innerText = `STAGE ${clearedStage} CLEAR!`;
  document.getElementById('result-title').style.color = '#ffd54f';
  document.getElementById('result-detail').innerHTML = `撃破数: ${killCount}体<br>クリア報酬: <span style="color:#84ffff;">💎 +${reward}</span>`;
  document.getElementById('result-modal').style.display = 'flex';
}

function triggerGameOver() {
  isGameOver = true;
  playSE('boom');
  const bonus = Math.floor(killCount * 0.5);
  saveData.gems += bonus;
  saveGame();

  document.getElementById('result-title').innerText = 'GAME OVER';
  document.getElementById('result-title').style.color = '#ff5252';
  document.getElementById('result-detail').innerHTML = `生存時間: ${document.getElementById('time-text').innerText.split(' ')[0]} / 撃破数: ${killCount}体<br>参加報酬: <span style="color:#84ffff;">💎 +${bonus}</span>`;
  document.getElementById('result-modal').style.display = 'flex';
}

// 7. 描画処理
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

  ctx.fillStyle = player.weaponId === 'lightchaser' ? '#ff1744' : '#e53935';
  ctx.beginPath(); ctx.arc(0, -12, 11.5, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillRect(-12, -13, 24, 4);

  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.arc(player.facing * 4, -9, 2, 0, Math.PI * 2); ctx.fill();

  if (player.weaponId === 'lightchaser') {
    ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(player.facing * 8, 6); ctx.lineTo(player.facing * 26, -14); ctx.stroke();
  } else if (player.weaponId === 'bat') {
    ctx.strokeStyle = '#d7ccc8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(player.facing * 8, 6); ctx.lineTo(player.facing * 24, -10); ctx.stroke();
  } else {
    ctx.fillStyle = '#455a64';
    ctx.fillRect(player.facing === 1 ? 4 : -22, 0, 18, 6);
  }
  ctx.restore();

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

function drawFieldItem(it) {
  ctx.save();
  ctx.translate(it.x, it.y + Math.sin(frameCount * 0.1) * 3);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();

  ctx.font = '24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const iconMap = { bomb: '💣', magnet: '🧲', meat: '🍖', chest: '🎁' };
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

  for (const g of gems) {
    ctx.fillStyle = g.isBig ? '#ffea00' : '#00e676';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
    const s = g.isBig ? 8 : 6;
    ctx.beginPath();
    ctx.moveTo(g.x, g.y - s); ctx.lineTo(g.x + s*0.8, g.y);
    ctx.lineTo(g.x, g.y + s); ctx.lineTo(g.x - s*0.8, g.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  for (const it of items) drawFieldItem(it);

  enemies.sort((a, b) => a.y - b.y);
  for (const e of enemies) drawEnemy(e);

  drawPlayer(player.x, player.y);

  if (player.guardianCount > 0) {
    const orbitRadius = player.guardianEvo ? 78 : 66;
    for (let g = 0; g < player.guardianCount; g++) {
      const a = player.guardianAngle + (Math.PI * 2 / player.guardianCount) * g;
      const gx = player.x + Math.cos(a) * orbitRadius;
      const gy = player.y + Math.sin(a) * orbitRadius;
      ctx.fillStyle = player.guardianEvo ? '#ff1744' : '#00e5ff';
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(gx, gy, player.guardianEvo ? 15 : 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  for (const sl of slashes) {
    if (sl.isLightning) {
      ctx.strokeStyle = '#ffea00'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(sl.x - 10, sl.y - 180); ctx.lineTo(sl.x + 8, sl.y - 90); ctx.lineTo(sl.x, sl.y); ctx.stroke();
    } else {
      ctx.save();
      ctx.translate(sl.x, sl.y);
      ctx.rotate(sl.angle);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, sl.radius, -1.0, 1.0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  for (const b of bullets) {
    if (b.isWave) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 7;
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

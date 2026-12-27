// メインゲームループ・Ver.7.0（フリーズ完全解消＋ランダムステージギミック＋全14武器＋💎ダイヤ大増量）

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const ARENA_HALF = 450;

let gameState = 'lobby';
let gameMode = 'normal';
let isPaused = false;
let isGameOver = false;
let frameCount = 0;
let playFrames = 0;
let killCount = 0;
let battleCoins = 0;
let battleGems = 0;
let screenFlash = 0;
let cameraShake = 0;
let comboCount = 0;
let comboTimer = 0;
let midBoss1Spawned = false;
let midBoss2Spawned = false;
let finalBossSpawned = false;
let rush1Done = false;
let rush2Done = false;
let rushBossTimer = 0;
let bossArena = false;

let activeStageTheme = null;
let activeStageModifier = null;

let player = {};
let petObj = null;
let enemies = [];
let enemyBullets = [];
let bossWarnings = [];
let bullets = [];
let slashes = [];
let fireZones = [];
let blackHoles = [];
let drills = [];
let soccerBalls = [];
let gems = [];
let items = [];
let crates = [];
let particles = [];
let floatingTexts = [];
let ultEffects = [];
let ultCutin = null;
let skillState = {};
let evoState = {};

const keys = {};
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (e.code === 'Space' && gameState === 'playing' && !isPaused) activateWeaponUlt();
});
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

const WEAPON_ULTS = {
  kunai: { name: '影分身・螺旋手裏剣陣', icon: '🥷', color: '#00e5ff' },
  katana: { name: '居合・紅蓮次元断絶斬', icon: '⛩️', color: '#ff1744' },
  shotgun: { name: '地獄のヘルファイア掃射', icon: '🔥', color: '#ff9100' },
  revolver: { name: 'デッドアイ・6連処刑弾', icon: '🎯', color: '#ffea00' },
  bat: { name: 'フルスイング・銀河場外HR', icon: '💥', color: '#ffd54f' },
  lightchaser: { name: 'エターナル・聖剣の審判', icon: '🌟', color: '#fff59d' },
  voidpower: { name: 'ビッグバン・超重力銀河崩壊', icon: '🌌', color: '#e040fb' },
  chaos: { name: '魂の裁決・魔剣ストーム', icon: '👑', color: '#d500f9' },
  voidgloves: { name: '覇王・百烈真空拳', icon: '👊', color: '#ff1744' },
  railgun: { name: 'サテライト・イオンクラッシュ', icon: '🛰️', color: '#00e5ff' },
  frostscythe: { name: '絶対零度・コキュートス', icon: '❄️', color: '#84ffff' },
  twinlance: { name: '天罰・星辰メテオシャワー', icon: '🌠', color: '#00e5ff' },
  amaterasu: { name: '神降ろし・天照大御神', icon: '☀️', color: '#ffd54f' },
  grimoire: { name: '黙示録・アポカリプス', icon: '📕', color: '#ea80fc' }
};

function spawnParticles(x, y, color, count = 10, speed = 5.5) {
  for (let i = 0; i < count; i++) {
    if (particles.length > 300) break;
    const a = Math.random() * Math.PI * 2;
    const spd = (0.4 + Math.random() * 0.85) * speed;
    const life = 16 + Math.floor(Math.random() * 14);
    particles.push({
      x, y,
      vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
      size: 2.5 + Math.random() * 4,
      color, life, maxLife: life
    });
  }
}

function addUltEffect(type, x, y, maxLife = 36, extra = {}) {
  ultEffects.push({ type, x, y, life: maxLife, maxLife, ...extra });
}

function startGame(mode = 'normal') {
  initAudio();
  gameState = 'playing';
  gameMode = mode;
  isPaused = false;
  isGameOver = false;
  frameCount = 0;
  playFrames = 0;
  killCount = 0;
  battleCoins = 0;
  battleGems = 0;
  cameraShake = 0;
  comboCount = 0;
  comboTimer = 0;
  midBoss1Spawned = false;
  midBoss2Spawned = false;
  finalBossSpawned = false;
  rush1Done = false;
  rush2Done = false;
  rushBossTimer = 0;
  bossArena = false;
  ultCutin = null;

  // ステージのランダムテーマ＆ランダムギミックを抽選
  if (typeof CHAPTER_THEMES !== 'undefined' && CHAPTER_THEMES.length > 0) {
    activeStageTheme = CHAPTER_THEMES[Math.floor(Math.random() * CHAPTER_THEMES.length)];
  }
  if (typeof STAGE_MODIFIERS !== 'undefined' && STAGE_MODIFIERS.length > 0) {
    activeStageModifier = STAGE_MODIFIERS[Math.floor(Math.random() * STAGE_MODIFIERS.length)];
  } else {
    activeStageModifier = { id: 'normal', name: '標準戦場', color: '#fff' };
  }

  const modId = activeStageModifier.id;
  const stats = getPlayerTotalStats();
  const wp = stats.weaponMaster;
  const healMult = 1 + ((saveData.talents.heal || 1) - 1) * 0.15;

  player = {
    x: 0, y: 0, radius: 18,
    speed: 3.3 * stats.spdMult * (modId === 'hyper_speed' ? 1.28 : 1.0),
    hp: stats.totalHp, maxHp: stats.totalHp,
    hasRevive: stats.hasRevive,
    invulnTimer: 0,
    healMult: healMult,
    lv: 1, xp: 0, nextXp: 8,
    xpMult: modId === 'elite_invasion' ? 2.0 : 1.0,
    facing: 1, aimAngle: 0, walkCycle: 0,
    weaponId: wp.id,
    baseDamage: wp.dmg,
    damageMult: stats.totalAtk / 50,
    armorMult: 1.0,
    durationMult: 1.0,
    attackCooldown: Math.max(8, Math.floor(wp.cooldown * (modId === 'hyper_speed' ? 0.72 : 1.0))),
    attackTimer: 0,
    extraProjectiles: 0,
    magnetRange: modId === 'magnet_field' ? 240 : 95,
    ultCharge: 100,
    ultActiveTimer: 0,
    guardianCount: 0, guardianAngle: 0,
    lightningLv: 0, lightningTimer: 0,
    molotovLv: 0, molotovTimer: 0,
    drillLv: 0,
    droneALv: 0, droneATimer: 0,
    droneBLv: 0, droneBTimer: 0,
    boomerangLv: 0, boomerangTimer: 0,
    brickLv: 0, brickTimer: 0,
    soccerLv: 0,
    forceLv: 0
  };

  const petData = PETS[saveData.selectedPet] || PETS.dog;
  petObj = {
    x: -28, y: 12,
    icon: petData.icon,
    id: petData.id,
    cooldown: petData.cooldown,
    dmg: petData.dmg,
    timer: 0
  };

  enemies = []; enemyBullets = []; bossWarnings = []; bullets = []; slashes = [];
  fireZones = []; blackHoles = []; drills = []; soccerBalls = [];
  gems = []; items = []; crates = []; particles = []; floatingTexts = []; ultEffects = [];

  skillState = {
    mainWeapon: 1, guardian: 0, lightning: 0, molotov: 0, drill: 0,
    droneA: 0, droneB: 0, boomerang: 0, brick: 0, soccer: 0, forceField: 0,
    rapid: 0, might: 0, heart: 0, xpScroll: 0, oilBond: 0,
    ammoThruster: 0, magnet: 0, roninArmor: 0, exoBracer: 0, sportShoes: 0
  };
  evoState = {
    mainWeapon: false, guardian: false, lightning: false, molotov: false,
    drill: false, destroyer: false, boomerang: false, brick: false, soccer: false, forceField: false
  };

  const crateCount = modId === 'treasure_land' ? 18 : 8;
  for (let i = 0; i < crateCount; i++) spawnCrate();

  document.getElementById('lobby-screen').style.display = 'none';
  document.getElementById('hud').style.display = 'block';
  document.getElementById('boss-hud').style.display = 'none';

  const banner = document.getElementById('rush-banner');
  if (banner) {
    banner.style.display = 'block';
    banner.style.borderColor = activeStageModifier.color;
    banner.style.color = activeStageModifier.color;
    banner.innerText = '🎲 STAGE ' + selectedStage + '：' + activeStageModifier.name;
    setTimeout(() => { banner.style.display = 'none'; }, 4000);
  }

  updateUltUI();
  startBGM();
}

function updateUltUI() {
  const btn = document.getElementById('ult-btn');
  const iconEl = document.getElementById('ult-icon');
  const labelEl = document.getElementById('ult-label');
  if (!btn || !player.weaponId) return;

  const info = WEAPON_ULTS[player.weaponId] || { icon: '🔥' };
  iconEl.innerText = info.icon;
  const pct = Math.min(100, Math.floor(player.ultCharge));
  if (pct >= 100) {
    btn.classList.add('ready');
    labelEl.innerText = '必殺発動！';
  } else {
    btn.classList.remove('ready');
    labelEl.innerText = 'ULT ' + pct + '%';
  }
}

function activateWeaponUlt() {
  if (gameState !== 'playing' || isPaused || isGameOver || player.ultCharge < 100) return;
  player.ultCharge = 0;
  player.invulnTimer = Math.max(player.invulnTimer, 45);
  screenFlash = 18;
  cameraShake = 20;
  playSE('levelup');
  updateUltUI();

  const wId = player.weaponId;
  const ultInfo = WEAPON_ULTS[wId] || { name: '必殺技', icon: '🔥', color: '#ffd54f' };

  ultCutin = { name: ultInfo.name, icon: ultInfo.icon, color: ultInfo.color, timer: 55, maxTimer: 55 };
  spawnParticles(player.x, player.y, ultInfo.color, 50, 11);

  if (wId === 'kunai') {
    addUltEffect('kunai_vortex', player.x, player.y, 48);
    for (let wave = 0; wave < 3; wave++) {
      setTimeout(() => {
        if (gameState !== 'playing') return;
        playSE('shoot');
        cameraShake = 9;
        for (let i = 0; i < 28; i++) {
          const a = (Math.PI * 2 / 28) * i + wave * 0.14;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 14, vy: Math.sin(a) * 14,
            radius: 9, dmg: player.baseDamage * 2.5, pierce: 6, life: 65, isKunai: true, color: '#00e5ff'
          });
        }
      }, wave * 150);
    }
  } else if (wId === 'katana') {
    playSE('boom');
    addUltEffect('katana_cross', player.x, player.y, 38);
    slashes.push({ x: player.x, y: player.y, angle: 0, radius: 520, isFullCircle: true, color: 'rgba(255, 23, 68, 0.5)', dmg: player.baseDamage * 7.5, knockback: 40, life: 16, maxLife: 16 });
  } else if (wId === 'shotgun') {
    player.ultActiveTimer = 200;
    addUltEffect('shotgun_cone', player.x, player.y, 45, { angle: player.aimAngle });
  } else if (wId === 'revolver') {
    const targets = [...enemies].sort((a, b) => (b.isBoss ? 1000 : b.hp) - (a.isBoss ? 1000 : a.hp));
    for (let i = 0; i < 6; i++) {
      const t = targets[i % Math.max(1, targets.length)];
      if (t) addUltEffect('revolver_lockon', t.x, t.y, 24 + i * 5);
      setTimeout(() => {
        if (gameState !== 'playing') return;
        playSE('shoot');
        cameraShake = 11;
        const curT = targets[i % Math.max(1, targets.length)] || getNearestEnemy();
        const a = curT ? Math.atan2(curT.y - player.y, curT.x - player.x) : player.aimAngle;
        bullets.push({
          x: player.x, y: player.y, vx: Math.cos(a) * 19, vy: Math.sin(a) * 19,
          radius: 11, dmg: player.baseDamage * 5.8, pierce: 10, life: 60, color: '#ffea00'
        });
      }, i * 85);
    }
  } else if (wId === 'bat') {
    playSE('boom');
    addUltEffect('bat_homerun', player.x, player.y, 38);
    slashes.push({ x: player.x, y: player.y, angle: 0, radius: 400, isFullCircle: true, color: 'rgba(255, 213, 79, 0.55)', dmg: player.baseDamage * 8.0, knockback: 110, life: 18, maxLife: 18 });
  } else if (wId === 'lightchaser') {
    playSE('slash');
    addUltEffect('lightchaser_sword', player.x, player.y, 42);
    for (let i = 0; i < 20; i++) {
      const a = (Math.PI * 2 / 20) * i;
      bullets.push({
        x: player.x, y: player.y, vx: Math.cos(a) * 13.5, vy: Math.sin(a) * 13.5,
        radius: 40, dmg: player.baseDamage * 5.0, pierce: 99, life: 58, isWave: true, angle: a, color: '#ffd54f'
      });
    }
  } else if (wId === 'voidpower') {
    playSE('boom');
    addUltEffect('void_galaxy', player.x, player.y, 140);
    blackHoles.push({ x: player.x, y: player.y, radius: 205, dmg: player.baseDamage * 6.5, isEvo: true, life: 150 });
  } else if (wId === 'chaos') {
    playSE('slash');
    addUltEffect('chaos_blades', player.x, player.y, 42);
    for (let i = 0; i < 18; i++) {
      const a = (Math.PI * 2 / 18) * i;
      bullets.push({
        x: player.x, y: player.y, vx: Math.cos(a) * 11.5, vy: Math.sin(a) * 11.5,
        radius: 13, dmg: player.baseDamage * 4.5, pierce: 12, life: 115, isHomingSword: true, color: '#ff1744'
      });
    }
  } else if (wId === 'voidgloves') {
    player.ultActiveTimer = 200;
    for (let p = 0; p < 5; p++) {
      setTimeout(() => {
        if (gameState !== 'playing') return;
        playSE('slash');
        addUltEffect('gloves_fist', player.x, player.y, 20, { angle: player.aimAngle + (p - 2) * 0.25 });
      }, p * 120);
    }
  } else if (wId === 'railgun') {
    playSE('boom');
    for (let s = 0; s < 7; s++) {
      const target = enemies[s % Math.max(1, enemies.length)];
      const sx = target ? target.x : player.x + (Math.random() - 0.5) * 320;
      const sy = target ? target.y : player.y + (Math.random() - 0.5) * 320;
      setTimeout(() => {
        if (gameState !== 'playing') return;
        playSE('boom');
        cameraShake = 14;
        addUltEffect('railgun_orbital', sx, sy, 32);
        spawnParticles(sx, sy, '#00e5ff', 22, 8);
        for (const e of enemies) {
          if (Math.hypot(e.x - sx, e.y - sy) < 110 + e.radius) damageEnemy(e, player.baseDamage * 6.5);
        }
      }, s * 95);
    }
  } else if (wId === 'frostscythe') {
    playSE('boom');
    addUltEffect('frost_cocytus', player.x, player.y, 48);
    slashes.push({ x: player.x, y: player.y, angle: 0, radius: 480, isFullCircle: true, color: 'rgba(0, 229, 255, 0.45)', dmg: player.baseDamage * 7.0, knockback: 35, life: 18, maxLife: 18 });
    for (const e of enemies) {
      if (Math.hypot(e.x - player.x, e.y - player.y) < 480) e.slowTimer = 240;
    }
  } else if (wId === 'twinlance') {
    playSE('boom');
    for (let m = 0; m < 10; m++) {
      const mx = player.x + (Math.random() - 0.5) * 420;
      const my = player.y + (Math.random() - 0.5) * 420;
      setTimeout(() => {
        if (gameState !== 'playing') return;
        addUltEffect('twinlance_meteor', mx, my, 26);
        spawnParticles(mx, my, '#00e5ff', 18, 7);
      }, m * 60);
    }
    for (let i = 0; i < 32; i++) {
      const a = (Math.PI * 2 / 32) * i;
      bullets.push({
        x: player.x, y: player.y, vx: Math.cos(a) * 15.5, vy: Math.sin(a) * 15.5,
        radius: 14, dmg: player.baseDamage * 5.5, pierce: 99, life: 62, isLance: true, angle: a, color: i % 2 === 0 ? '#00e5ff' : '#d500f9'
      });
    }
    slashes.push({ x: player.x, y: player.y, angle: 0, radius: 340, isFullCircle: true, color: 'rgba(0, 229, 255, 0.4)', dmg: player.baseDamage * 6.0, knockback: 45, life: 16, maxLife: 16 });
  } else if (wId === 'amaterasu') {
    playSE('boom');
    addUltEffect('amaterasu_sun', player.x, player.y, 55);
    slashes.push({ x: player.x, y: player.y, angle: 0, radius: 460, isFullCircle: true, color: 'rgba(255, 213, 79, 0.45)', dmg: player.baseDamage * 8.5, knockback: 50, life: 20, maxLife: 20 });
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 / 16) * i;
      bullets.push({
        x: player.x, y: player.y, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12,
        radius: 18, dmg: player.baseDamage * 4.5, pierce: 99, life: 75, isSacredOrb: true, color: '#ffd54f'
      });
    }
  } else if (wId === 'grimoire') {
    playSE('boom');
    addUltEffect('grimoire_apocalypse', player.x, player.y, 55);
    for (let s = 0; s < 9; s++) {
      const target = enemies[s % Math.max(1, enemies.length)];
      const sx = target ? target.x : player.x + (Math.random() - 0.5) * 360;
      const sy = target ? target.y : player.y + (Math.random() - 0.5) * 360;
      setTimeout(() => {
        if (gameState !== 'playing') return;
        playSE('boom');
        addUltEffect('railgun_orbital', sx, sy, 28);
        for (const e of enemies) {
          if (Math.hypot(e.x - sx, e.y - sy) < 120 + e.radius) damageEnemy(e, player.baseDamage * 7.2);
        }
      }, s * 75);
    }
    for (let i = 0; i < 20; i++) {
      const a = (Math.PI * 2 / 20) * i;
      bullets.push({
        x: player.x, y: player.y, vx: Math.cos(a) * 11, vy: Math.sin(a) * 11,
        radius: 14, dmg: player.baseDamage * 4.8, pierce: 12, life: 95, isGrimoireOrb: true, isHomingSword: true, color: '#ea80fc'
      });
    }
  }
}

function returnHome() {
  gameState = 'lobby';
  if (bgmInterval) clearInterval(bgmInterval);
  document.getElementById('result-modal').style.display = 'none';
  document.getElementById('pause-modal').style.display = 'none';
  document.getElementById('hud').style.display = 'none';
  document.getElementById('lobby-screen').style.display = 'flex';
  updateLobbyUI();
}

function quitToHome() {
  saveData.coins += battleCoins;
  saveData.gems += battleGems;
  saveGame();
  returnHome();
}

function triggerHordeRush() {
  playSE('boom');
  cameraShake = 14;
  const banner = document.getElementById('rush-banner');
  if (banner) {
    banner.style.display = 'block';
    banner.innerText = '⚠️ HORDE RUSH！大群接近中！ ⚠️';
    setTimeout(() => { banner.style.display = 'none'; }, 3500);
  }

  const sInfo = getStageInfo(selectedStage, activeStageTheme);
  const rushCount = Math.min(65, 45 + Math.floor(selectedStage * 0.4));

  for (let i = 0; i < rushCount; i++) {
    const side = i % 4;
    let rx = (Math.random() - 0.5) * (ARENA_HALF * 1.9);
    let ry = (Math.random() - 0.5) * (ARENA_HALF * 1.9);
    if (side === 0) ry = -ARENA_HALF + 16;
    if (side === 1) ry = ARENA_HALF - 16;
    if (side === 2) rx = -ARENA_HALF + 16;
    if (side === 3) rx = ARENA_HALF - 16;

    let k = 'normal';
    if (selectedStage >= 5 && i % 7 === 0) k = 'assassin';
    else if (selectedStage >= 3 && i % 8 === 0) k = 'titan';
    else if (i % 6 === 0) k = 'ninja';
    else if (i % 5 === 0) k = 'bomber';

    const baseHp = k === 'titan' ? 420 : (k === 'assassin' ? 160 : 85);
    enemies.push({
      x: rx, y: ry,
      kind: k, isBoss: false, isElite: false,
      radius: k === 'titan' ? 25 : 15,
      speed: (k === 'assassin' ? 3.2 : (k === 'ninja' ? 2.9 : (k === 'titan' ? 1.55 : 2.3))) + sInfo.spdBonus,
      hp: Math.floor(baseHp * sInfo.hpMult),
      maxHp: Math.floor(baseHp * sInfo.hpMult),
      atkMult: sInfo.atkMult,
      knockbackResist: k === 'titan' ? 0.1 : 0.45,
      shootTimer: 0, fuseTimer: 0, warpTimer: 0, chargeTimer: 0, aimAngle: 0, hitFlash: 0, slowTimer: 0
    });
  }
}

function spawnEnemy() {
  const elapsedSec = Math.floor(playFrames / 60);
  const sInfo = getStageInfo(selectedStage, activeStageTheme);
  const timeMult = 1 + (elapsedSec / 14);
  const hyperMult = gameMode === 'hyper' ? 1.55 : 1.0;
  const modId = activeStageModifier ? activeStageModifier.id : 'normal';

  const side = Math.floor(Math.random() * 4);
  let rx = (Math.random() - 0.5) * (ARENA_HALF * 1.85);
  let ry = (Math.random() - 0.5) * (ARENA_HALF * 1.85);
  if (side === 0) ry = -ARENA_HALF + 18;
  else if (side === 1) ry = ARENA_HALF - 18;
  else if (side === 2) rx = -ARENA_HALF + 18;
  else rx = ARENA_HALF - 18;

  const r = Math.random();
  let kind = 'normal';
  let isElite = false;

  const eliteChance = modId === 'elite_invasion' ? 0.28 : 0.13;
  if (elapsedSec > 8 && r < eliteChance) { kind = selectedStage >= 4 ? 'titan' : 'shield'; isElite = true; }
  else if (selectedStage >= 7 && elapsedSec > 8 && r < 0.34) { kind = 'warlock'; }
  else if (selectedStage >= 5 && elapsedSec > 6 && r < 0.44) { kind = 'assassin'; }
  else if (selectedStage >= 3 && elapsedSec > 6 && r < 0.54) { kind = 'titan'; }
  else if (elapsedSec > 10 && r < 0.63) { kind = 'ninja'; }
  else if (elapsedSec > 14 && r < 0.71) { kind = 'laserBot'; }
  else if (elapsedSec > 16 && r < 0.79) { kind = 'necro'; }
  else if (elapsedSec > 8 && r < 0.86) { kind = 'shield'; }
  else if (elapsedSec > 12 && r < 0.92) { kind = 'bomber'; }
  else if (elapsedSec > 5 && r < 0.97) { kind = 'charger'; }

  let baseHp = 85;
  let spd = 1.9;
  let rad = 15;
  let kbResist = 0.75;

  if (isElite) { baseHp = 1100; spd = 2.05; rad = 30; kbResist = 0; }
  else if (kind === 'titan') { baseHp = 680; spd = 1.5; rad = 25; kbResist = 0.05; }
  else if (kind === 'assassin') { baseHp = 220; spd = 3.25; rad = 16; kbResist = 0.25; }
  else if (kind === 'warlock') { baseHp = 380; spd = 1.4; rad = 19; kbResist = 0.15; }
  else if (kind === 'ninja') { baseHp = 150; spd = 2.95; rad = 15; kbResist = 0.35; }
  else if (kind === 'laserBot') { baseHp = 320; spd = 1.15; rad = 20; kbResist = 0; }
  else if (kind === 'necro') { baseHp = 250; spd = 1.35; rad = 18; kbResist = 0.25; }
  else if (kind === 'shield') { baseHp = 400; spd = 1.5; rad = 21; kbResist = 0; }
  else if (kind === 'bomber') { baseHp = 120; spd = 2.65; rad = 16; kbResist = 0.4; }
  else if (kind === 'charger') { baseHp = 260; spd = 2.35; rad = 22; kbResist = 0.08; }

  enemies.push({
    x: rx, y: ry,
    kind: kind, isBoss: false, isElite: isElite,
    radius: rad, speed: (spd + sInfo.spdBonus) * hyperMult,
    hp: Math.floor(baseHp * sInfo.hpMult * timeMult),
    maxHp: Math.floor(baseHp * sInfo.hpMult * timeMult),
    atkMult: sInfo.atkMult,
    knockbackResist: kbResist,
    shootTimer: Math.floor(Math.random() * 90),
    fuseTimer: 0, warpTimer: 0, chargeTimer: 0, aimAngle: 0,
    hitFlash: 0, slowTimer: modId === 'frost_world' ? 9999 : 0
  });
}

function spawnBoss(isFinal) {
  const sInfo = getStageInfo(selectedStage, activeStageTheme);
  const baseHp = isFinal ? 16000 : 5200;
  const maxHp = Math.floor(baseHp * sInfo.hpMult);

  bossArena = true;
  cameraShake = 16;

  enemies.push({
    x: 0, y: -ARENA_HALF + 65,
    kind: isFinal ? 'finalBoss' : 'midBoss',
    isBoss: true, isFinalBoss: isFinal, isElite: false,
    radius: isFinal ? 48 : 38,
    speed: (isFinal ? 2.0 : 1.9) + sInfo.spdBonus,
    hp: maxHp, maxHp: maxHp,
    atkMult: sInfo.atkMult,
    knockbackResist: 0,
    shootTimer: 0, dashTimer: 0, skillTimer: 0, hitFlash: 0, slowTimer: 0
  });

  document.getElementById('boss-hud').style.display = 'block';
  document.getElementById('boss-name-text').innerText = isFinal
    ? '☠️ STAGE ' + selectedStage + ' BOSS：' + sInfo.theme.finalBossName
    : '⚠️ 中ボス：' + sInfo.theme.bossName;
  playSE('boom');
}

function spawnCrate() {
  const rx = (Math.random() - 0.5) * (ARENA_HALF * 1.7);
  const ry = (Math.random() - 0.5) * (ARENA_HALF * 1.7);
  crates.push({ x: rx, y: ry, radius: 18, hp: 20, hitFlash: 0 });
}

function spawnDrill() {
  const a = Math.random() * Math.PI * 2;
  drills.push({ x: player.x, y: player.y, vx: Math.cos(a) * 6.5, vy: Math.sin(a) * 6.5, radius: 10, isEvo: evoState.drill });
}

function spawnSoccerBall() {
  const a = Math.random() * Math.PI * 2;
  soccerBalls.push({ x: player.x, y: player.y, vx: Math.cos(a) * 5.8, vy: Math.sin(a) * 5.8, radius: 13, isEvo: evoState.soccer });
}

function getNearestEnemy() {
  let nearest = null, minDist = Infinity;
  for (const e of enemies) {
    const d = Math.hypot(e.x - player.x, e.y - player.y);
    if (d < minDist) { minDist = d; nearest = e; }
  }
  return nearest;
}

function addFloatingText(x, y, text, color = '#fff', isCrit = false) {
  floatingTexts.push({ x, y, text, color, isCrit, life: isCrit ? 40 : 30 });
}

function damageEnemy(e, rawDmg, applyFrost = false) {
  const modId = activeStageModifier ? activeStageModifier.id : 'normal';
  const baseCrit = saveData.selectedSurvivor === 'yang' ? 0.35 : 0.18;
  const critChance = modId === 'berserk_arena' ? Math.min(0.85, baseCrit + 0.35) : baseCrit;
  const isCrit = Math.random() < critChance;
  const dmg = Math.floor(rawDmg * player.damageMult * (isCrit ? 2.5 : 1.0));
  e.hp -= dmg;
  e.hitFlash = 4;
  if (applyFrost) e.slowTimer = Math.max(e.slowTimer, 110);

  spawnParticles(e.x, e.y, applyFrost ? '#84ffff' : (isCrit ? '#ffd54f' : '#80d8ff'), isCrit ? 8 : 4, isCrit ? 6.5 : 4);
  if (isCrit && cameraShake < 4) cameraShake = 3;

  addFloatingText(
    e.x + (Math.random() - 0.5) * 16,
    e.y - e.radius,
    isCrit ? 'CRIT ' + dmg + '!' : dmg,
    applyFrost ? '#84ffff' : (isCrit ? '#ffd54f' : (e.isBoss ? '#ffea00' : '#ffffff')),
    isCrit
  );
}

function hitCratesAt(x, y, r, dmg) {
  const modId = activeStageModifier ? activeStageModifier.id : 'normal';
  for (let i = crates.length - 1; i >= 0; i--) {
    const c = crates[i];
    if (Math.hypot(x - c.x, y - c.y) < r + c.radius) {
      c.hp -= dmg;
      c.hitFlash = 4;
      if (c.hp <= 0) {
        playSE('hit');
        spawnParticles(c.x, c.y, '#d7ccc8', 14, 5.5);
        const dropTypes = modId === 'treasure_land'
          ? ['diamond', 'diamond', 'magnet', 'bomb']
          : ['meat', 'bomb', 'magnet', 'diamond', 'diamond', 'diamond'];
        const t = dropTypes[Math.floor(Math.random() * dropTypes.length)];
        const mult = (modId === 'diamond_rush' || modId === 'treasure_land') ? 2 : 1;
        items.push({ x: c.x, y: c.y, type: t, radius: 16, amount: (12 + selectedStage * 2) * mult });
        crates.splice(i, 1);
      }
    }
  }
}
function update() {
  if (gameState !== 'playing' || isPaused || isGameOver) return;
  frameCount++;
  playFrames++;
  if (screenFlash > 0) screenFlash--;
  if (cameraShake > 0) cameraShake--;
  if (player.ultActiveTimer > 0) player.ultActiveTimer--;
  if (player.invulnTimer > 0) player.invulnTimer--;

  const modId = activeStageModifier ? activeStageModifier.id : 'normal';

  if (modId === 'meteor_storm' && frameCount % 90 === 0 && enemies.length > 0) {
    const t = enemies[Math.floor(Math.random() * enemies.length)];
    if (t) {
      addUltEffect('twinlance_meteor', t.x, t.y, 24);
      spawnParticles(t.x, t.y, '#ff9100', 18, 7);
      slashes.push({ x: t.x, y: t.y, radius: 95, isShockwave: true, life: 12, maxLife: 12 });
      for (const e of enemies) {
        if (Math.hypot(e.x - t.x, e.y - t.y) < 95 + e.radius) damageEnemy(e, player.baseDamage * 3.5);
      }
    }
  }

  if (ultCutin && ultCutin.timer > 0) {
    ultCutin.timer--;
    if (ultCutin.timer <= 0) ultCutin = null;
  }

  for (let i = ultEffects.length - 1; i >= 0; i--) {
    ultEffects[i].life--;
    if (ultEffects[i].life <= 0) ultEffects.splice(i, 1);
  }

  if (comboTimer > 0) {
    comboTimer--;
    if (comboTimer <= 0) comboCount = 0;
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.x += pt.vx; pt.y += pt.vy;
    pt.vx *= 0.92; pt.vy *= 0.92;
    pt.life--;
    if (pt.life <= 0) particles.splice(i, 1);
  }

  for (let i = bossWarnings.length - 1; i >= 0; i--) {
    const w = bossWarnings[i];
    w.timer--;
    if (w.timer <= 0) {
      playSE('boom');
      cameraShake = 14;
      spawnParticles(w.x, w.y, '#ff1744', 28, 8);
      slashes.push({ x: w.x, y: w.y, radius: w.radius, isShockwave: true, life: 16, maxLife: 16 });
      if (player.invulnTimer <= 0 && Math.hypot(player.x - w.x, player.y - w.y) < w.radius + player.radius * 0.7) {
        const wDmg = Math.floor(w.dmg * player.armorMult);
        player.hp -= wDmg;
        player.invulnTimer = 25;
        addFloatingText(player.x, player.y - 26, 'CRITICAL HIT -' + wDmg, '#ff1744', true);
        if (player.hp <= 0) handlePlayerDeath();
      }
      bossWarnings.splice(i, 1);
    }
  }

  const elapsedSec = Math.floor(playFrames / 60);

  if (gameMode === 'bossRush') {
    rushBossTimer++;
    if (rushBossTimer >= 900 && !finalBossSpawned) {
      rushBossTimer = 0;
      spawnBoss(elapsedSec >= 120);
    }
  } else {
    if (elapsedSec >= 60 && !midBoss1Spawned) { midBoss1Spawned = true; spawnBoss(false); }
    if (elapsedSec >= 90 && !rush1Done) { rush1Done = true; triggerHordeRush(); }
    if (elapsedSec >= 120 && !midBoss2Spawned) { midBoss2Spawned = true; spawnBoss(false); }
    if (elapsedSec >= 150 && !rush2Done) { rush2Done = true; triggerHordeRush(); }
    if (elapsedSec >= 180 && !finalBossSpawned) { finalBossSpawned = true; spawnBoss(true); }
  }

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

  const moveSpd = (player.ultActiveTimer > 0 && player.weaponId === 'voidgloves') ? player.speed * 1.45 : player.speed;
  player.x += dx * moveSpd;
  player.y += dy * moveSpd;

  const maxPlayerPos = ARENA_HALF - player.radius;
  if (player.x < -maxPlayerPos) player.x = -maxPlayerPos;
  if (player.x > maxPlayerPos) player.x = maxPlayerPos;
  if (player.y < -maxPlayerPos) player.y = -maxPlayerPos;
  if (player.y > maxPlayerPos) player.y = maxPlayerPos;

  if (saveData.selectedSurvivor === 'yang' && frameCount % 75 === 0) {
    const t = getNearestEnemy();
    if (t) {
      const a = Math.atan2(t.y - player.y, t.x - player.x);
      for (let k = -1; k <= 1; k++) {
        bullets.push({
          x: player.x, y: player.y,
          vx: Math.cos(a + k * 0.15) * 11, vy: Math.sin(a + k * 0.15) * 11,
          radius: 9, dmg: player.baseDamage * 1.1, pierce: 3, life: 45, color: '#00e5ff'
        });
      }
    }
  }

  if (petObj) {
    const targetX = Math.max(-maxPlayerPos, Math.min(maxPlayerPos, player.x - player.facing * 26));
    const targetY = Math.max(-maxPlayerPos, Math.min(maxPlayerPos, player.y + 14));
    petObj.x += (targetX - petObj.x) * 0.12;
    petObj.y += (targetY - petObj.y) * 0.12;

    petObj.timer++;
    if (petObj.timer >= petObj.cooldown) {
      const t = getNearestEnemy();
      if (t) {
        petObj.timer = 0;
        const a = Math.atan2(t.y - petObj.y, t.x - petObj.x);
        if (petObj.id === 'awakenedFrog') {
          for (let s = -1; s <= 1; s++) {
            bullets.push({
              x: petObj.x, y: petObj.y, vx: Math.cos(a + s * 0.25) * 10, vy: Math.sin(a + s * 0.25) * 10,
              radius: 9, dmg: petObj.dmg, pierce: 4, life: 55, color: '#00e676'
            });
          }
        } else {
          const color = petObj.id === 'frog' ? '#00e676' : (petObj.id === 'eagle' ? '#ffd54f' : '#ff8a65');
          bullets.push({
            x: petObj.x, y: petObj.y, vx: Math.cos(a) * 9.5, vy: Math.sin(a) * 9.5,
            radius: petObj.id === 'frog' ? 8 : 5, dmg: petObj.dmg,
            pierce: petObj.id === 'frog' ? 3 : 1, life: 50, color: color
          });
        }
      }
    }
  }

  const baseRate = gameMode === 'hyper' ? 14 : Math.max(10, 23 - Math.floor(selectedStage * 0.28));
  const spawnRate = finalBossSpawned ? 36 : Math.max(5, baseRate - Math.floor(elapsedSec / 6));
  if (frameCount % spawnRate === 0 && enemies.length < 150) spawnEnemy();
  const crateInterval = modId === 'treasure_land' ? 160 : 280;
  if (frameCount % crateInterval === 0 && crates.length < 12) spawnCrate();

  const spdMult = 1 + skillState.ammoThruster * 0.15;
  const activeCd = (player.ultActiveTimer > 0 && ['shotgun', 'voidgloves'].includes(player.weaponId)) ? 6 : player.attackCooldown;

  player.attackTimer++;
  if (player.attackTimer >= activeCd) {
    const target = getNearestEnemy();
    const fireAngle = target ? Math.atan2(target.y - player.y, target.x - player.x) : player.aimAngle;

    if (target || ['bat', 'katana', 'lightchaser', 'voidpower', 'voidgloves', 'twinlance', 'railgun', 'amaterasu', 'frostscythe', 'grimoire'].includes(player.weaponId)) {
      player.attackTimer = 0;
      const isMainEvo = evoState.mainWeapon;
      const count = 1 + player.extraProjectiles + (isMainEvo ? 2 : 0);

      if (player.weaponId === 'frostscythe') {
        playSE('slash');
        for (let i = 0; i < count; i++) {
          const a = fireAngle + (i - (count - 1) / 2) * 0.22;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 11 * spdMult, vy: Math.sin(a) * 11 * spdMult,
            radius: isMainEvo ? 34 : 24, dmg: player.baseDamage * (isMainEvo ? 1.65 : 1),
            pierce: 99, life: 52, isFrostScythe: true, applyFrost: true, color: '#00e5ff'
          });
        }
      } else if (player.weaponId === 'grimoire') {
        playSE('slash');
        for (let i = 0; i < count + 2; i++) {
          const a = fireAngle + (Math.PI * 2 / (count + 2)) * i;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 10 * spdMult, vy: Math.sin(a) * 10 * spdMult,
            radius: isMainEvo ? 18 : 13, dmg: player.baseDamage * (isMainEvo ? 1.75 : 1),
            pierce: 8, life: 68, isGrimoireOrb: true, isHomingSword: true, color: '#ea80fc'
          });
        }
        if (isMainEvo && enemies.length > 0) {
          const t = enemies[Math.floor(Math.random() * enemies.length)];
          if (t) {
            damageEnemy(t, player.baseDamage * 2.2);
            slashes.push({ x: t.x, y: t.y, isLightning: true, life: 10, maxLife: 10 });
          }
        }
      } else if (player.weaponId === 'railgun') {
        playSE('shoot');
        for (let i = 0; i < count; i++) {
          const a = fireAngle + (i - (count - 1) / 2) * 0.12;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 18 * spdMult, vy: Math.sin(a) * 18 * spdMult,
            radius: isMainEvo ? 12 : 8, dmg: player.baseDamage * (isMainEvo ? 1.65 : 1),
            pierce: 99, life: 45, isBeam: true, angle: a, color: isMainEvo ? '#ff1744' : '#00e5ff'
          });
        }
      } else if (player.weaponId === 'amaterasu') {
        playSE('slash');
        for (let i = 0; i < count + 1; i++) {
          const a = fireAngle + (i - count / 2) * 0.25;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 12 * spdMult, vy: Math.sin(a) * 12 * spdMult,
            radius: isMainEvo ? 20 : 15, dmg: player.baseDamage * (isMainEvo ? 1.7 : 1),
            pierce: 99, life: 60, isSacredOrb: true, isHomingSword: true, color: '#ffd54f'
          });
        }
        if (isMainEvo) {
          slashes.push({
            x: player.x, y: player.y, angle: fireAngle, radius: 145,
            isFullCircle: true, color: 'rgba(255, 213, 79, 0.28)',
            dmg: player.baseDamage * 1.1, knockback: 25, life: 10, maxLife: 10
          });
        }
      } else if (player.weaponId === 'twinlance') {
        playSE('slash');
        for (let i = 0; i < count; i++) {
          const a = fireAngle + (i - (count - 1) / 2) * 0.18;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 14 * spdMult, vy: Math.sin(a) * 14 * spdMult,
            radius: 12, dmg: player.baseDamage * (isMainEvo ? 1.6 : 1),
            pierce: 99, life: 55, isLance: true, angle: a, color: i % 2 === 0 ? '#00e5ff' : '#d500f9'
          });
        }
        if (isMainEvo) {
          slashes.push({
            x: player.x, y: player.y, angle: fireAngle, radius: 130,
            isFullCircle: true, color: 'rgba(0, 229, 255, 0.28)',
            dmg: player.baseDamage * 0.9, knockback: 22, life: 10, maxLife: 10
          });
        }
      } else if (player.weaponId === 'voidgloves') {
        playSE('slash');
        const isUlt = player.ultActiveTimer > 0;
        slashes.push({
          x: player.x, y: player.y, angle: fireAngle,
          radius: (isUlt ? 175 : (isMainEvo ? 140 : 105)) + player.extraProjectiles * 10,
          color: isUlt ? 'rgba(255, 213, 79, 0.5)' : 'rgba(255, 23, 68, 0.42)',
          dmg: player.baseDamage * (isUlt ? 1.8 : (isMainEvo ? 1.5 : 1)), knockback: 26, life: 10, maxLife: 10
        });
        bullets.push({
          x: player.x, y: player.y, vx: Math.cos(fireAngle) * 12, vy: Math.sin(fireAngle) * 12,
          radius: isUlt ? 38 : (isMainEvo ? 32 : 22), dmg: player.baseDamage * 0.85, pierce: 99, life: 32, isWave: true, angle: fireAngle, color: isUlt ? '#ffd54f' : '#ff1744'
        });
      } else if (player.weaponId === 'kunai') {
        playSE('shoot');
        for (let i = 0; i < count; i++) {
          const a = fireAngle + (i - (count - 1) / 2) * 0.1;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 10 * spdMult, vy: Math.sin(a) * 10 * spdMult,
            radius: isMainEvo ? 8 : 6, dmg: player.baseDamage * (isMainEvo ? 1.4 : 1),
            pierce: isMainEvo ? 3 : 1, life: 55, isKunai: true, color: isMainEvo ? '#00e5ff' : '#cfd8dc'
          });
        }
      } else if (player.weaponId === 'katana') {
        playSE('slash');
        [fireAngle, fireAngle + Math.PI].forEach(dir => {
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
        const isUlt = player.ultActiveTimer > 0;
        const pellets = (isUlt ? 8 : (isMainEvo ? 7 : 4)) + player.extraProjectiles;
        for (let i = 0; i < pellets; i++) {
          const a = fireAngle + (i - (pellets - 1) / 2) * 0.11;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 12 * spdMult, vy: Math.sin(a) * 12 * spdMult,
            radius: 5, dmg: player.baseDamage * (isUlt ? 1.5 : (isMainEvo ? 1.3 : 1)),
            pierce: (isUlt || isMainEvo) ? 2 : 1, life: 38, color: isUlt ? '#00e5ff' : (isMainEvo ? '#ff5252' : '#ffd54f')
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
        const dist = target ? Math.min(200, Math.hypot(target.x - player.x, target.y - player.y)) : 130;
        const bx = Math.max(-ARENA_HALF + 45, Math.min(ARENA_HALF - 45, player.x + Math.cos(fireAngle) * dist));
        const by = Math.max(-ARENA_HALF + 45, Math.min(ARENA_HALF - 45, player.y + Math.sin(fireAngle) * dist));
        blackHoles.push({
          x: bx, y: by,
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
  if (player.boomerangLv > 0) {
    player.boomerangTimer++;
    const cd = evoState.boomerang ? 45 : Math.max(55, 115 - player.boomerangLv * 10);
    if (player.boomerangTimer >= cd) {
      player.boomerangTimer = 0;
      const num = evoState.boomerang ? 3 : Math.min(3, Math.ceil(player.boomerangLv / 2));
      for (let i = 0; i < num; i++) {
        const a = player.aimAngle + (Math.PI * 2 / num) * i;
        bullets.push({
          x: player.x, y: player.y, vx: Math.cos(a) * 8, vy: Math.sin(a) * 8,
          radius: evoState.boomerang ? 16 : 12,
          dmg: evoState.boomerang ? 48 : (20 + player.boomerangLv * 8),
          pierce: 99, life: 95, maxLife: 95, isBoomerang: true,
          isEmoji: true, emoji: evoState.boomerang ? '🔯' : '🪃'
        });
      }
    }
  }

  if (player.brickLv > 0) {
    player.brickTimer++;
    const cd = evoState.brick ? 55 : Math.max(60, 120 - player.brickLv * 10);
    if (player.brickTimer >= cd) {
      player.brickTimer = 0;
      if (evoState.brick) {
        for (let i = 0; i < 8; i++) {
          const a = (Math.PI * 2 / 8) * i;
          bullets.push({
            x: player.x, y: player.y, vx: Math.cos(a) * 8, vy: Math.sin(a) * 8,
            radius: 16, dmg: 65, pierce: 99, life: 60, isEmoji: true, emoji: '🏋️'
          });
        }
      } else {
        const count = Math.min(4, player.brickLv);
        for (let i = 0; i < count; i++) {
          bullets.push({
            x: player.x + (i - (count - 1) / 2) * 28, y: player.y - 20,
            vx: (Math.random() - 0.5) * 3, vy: -9,
            radius: 13, dmg: 26 + player.brickLv * 10, pierce: 4, life: 75,
            isBrick: true, isEmoji: true, emoji: '🧱'
          });
        }
      }
    }
  }

  for (let i = blackHoles.length - 1; i >= 0; i--) {
    const bh = blackHoles[i];
    bh.life--;
    for (const e of enemies) {
      const d = Math.hypot(bh.x - e.x, bh.y - e.y);
      if (d < bh.radius * 1.5) {
        if (!e.isBoss && d > 8) {
          const pullA = Math.atan2(bh.y - e.y, bh.x - e.x);
          e.x += Math.cos(pullA) * 2.4; e.y += Math.sin(pullA) * 2.4;
        }
        if (bh.life % 20 === 0 && d < bh.radius + e.radius) damageEnemy(e, bh.dmg * 0.5);
      }
    }
    if (bh.life <= 0) {
      playSE('boom');
      cameraShake = 14;
      spawnParticles(bh.x, bh.y, '#e040fb', 30, 8);
      hitCratesAt(bh.x, bh.y, bh.radius, bh.dmg * 2);
      for (const e of enemies) {
        if (Math.hypot(bh.x - e.x, bh.y - e.y) < bh.radius + e.radius) damageEnemy(e, bh.dmg * 1.8);
      }
      blackHoles.splice(i, 1);
    }
  }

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

  for (const sb of soccerBalls) {
    const bSpd = sb.isEvo ? 9.5 : 6.5;
    sb.x += sb.vx; sb.y += sb.vy;

    const wallLimit = ARENA_HALF - sb.radius;
    if (sb.x < -wallLimit) { sb.x = -wallLimit; sb.vx = Math.abs(sb.vx); }
    if (sb.x > wallLimit) { sb.x = wallLimit; sb.vx = -Math.abs(sb.vx); }
    if (sb.y < -wallLimit) { sb.y = -wallLimit; sb.vy = Math.abs(sb.vy); }
    if (sb.y > wallLimit) { sb.y = wallLimit; sb.vy = -Math.abs(sb.vy); }

    const sDmg = sb.isEvo ? 48 : (18 + player.soccerLv * 7);
    hitCratesAt(sb.x, sb.y, sb.radius, sDmg);
    for (const e of enemies) {
      if (Math.hypot(sb.x - e.x, sb.y - e.y) < sb.radius + e.radius && e.hitFlash === 0) {
        damageEnemy(e, sDmg);
        const bounceA = Math.atan2(sb.y - e.y, sb.x - e.x) + (Math.random() - 0.5) * 0.6;
        sb.vx = Math.cos(bounceA) * bSpd; sb.vy = Math.sin(bounceA) * bSpd;
        break;
      }
    }
  }

  if (player.forceLv > 0 && frameCount % 22 === 0) {
    const fRadius = evoState.forceField ? 125 : (65 + player.forceLv * 10);
    const fDmg = evoState.forceField ? 24 : (6 + player.forceLv * 3);
    hitCratesAt(player.x, player.y, fRadius, fDmg);
    for (const e of enemies) {
      if (Math.hypot(e.x - player.x, e.y - player.y) < fRadius + e.radius) {
        damageEnemy(e, fDmg, evoState.forceField);
      }
    }
  }

  if (player.molotovLv > 0) {
    player.molotovTimer++;
    const cd = evoState.molotov ? 65 : Math.max(70, 140 - player.molotovLv * 12);
    if (player.molotovTimer >= cd) {
      player.molotovTimer = 0;
      const bottles = evoState.molotov ? 4 : Math.min(4, Math.ceil(player.molotovLv / 2) + 1);
      for (let b = 0; b < bottles; b++) {
        const a = (Math.PI * 2 / bottles) * b + Math.random() * 0.5;
        const dist = 55 + Math.random() * 60;
        const fx = Math.max(-ARENA_HALF + 40, Math.min(ARENA_HALF - 40, player.x + Math.cos(a) * dist));
        const fy = Math.max(-ARENA_HALF + 40, Math.min(ARENA_HALF - 40, player.y + Math.sin(a) * dist));
        fireZones.push({
          x: fx, y: fy,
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

  for (const d of drills) {
    if (d.isEvo && enemies.length > 0 && frameCount % 25 === 0) {
      const target = enemies[Math.floor(Math.random() * enemies.length)];
      const a = Math.atan2(target.y - d.y, target.x - d.x);
      d.vx = Math.cos(a) * 8.5 * spdMult; d.vy = Math.sin(a) * 8.5 * spdMult;
    }
    d.x += d.vx; d.y += d.vy;

    const wallLimit = ARENA_HALF - d.radius;
    if (d.x < -wallLimit) { d.x = -wallLimit; d.vx = Math.abs(d.vx); }
    if (d.x > wallLimit) { d.x = wallLimit; d.vx = -Math.abs(d.vx); }
    if (d.y < -wallLimit) { d.y = -wallLimit; d.vy = Math.abs(d.vy); }
    if (d.y > wallLimit) { d.y = wallLimit; d.vy = -Math.abs(d.vy); }

    const dDmg = d.isEvo ? 42 : (14 + player.drillLv * 6);
    hitCratesAt(d.x, d.y, d.radius, dDmg);
    for (const e of enemies) {
      if (Math.hypot(d.x - e.x, d.y - e.y) < d.radius + e.radius && e.hitFlash === 0) damageEnemy(e, dDmg);
    }
  }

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
          spawnParticles(target.x, target.y, '#00e5ff', 10, 6);
          slashes.push({ x: target.x, y: target.y, isLightning: true, life: 10, maxLife: 10 });
          playSE('hit');
        }
      }
    }
  }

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
          e.x += Math.cos(pushAngle) * push; e.y += Math.sin(pushAngle) * push;
        }
      }
    }
  }

  for (let i = slashes.length - 1; i >= 0; i--) {
    const sl = slashes[i];
    if (sl.life === sl.maxLife && !sl.isLightning && !sl.isShockwave) {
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
            e.x += Math.cos(angleToE) * kb; e.y += Math.sin(angleToE) * kb;
          }
        }
      }
    }
    sl.life--;
    if (sl.life <= 0) slashes.splice(i, 1);
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    if (b.isBrick) b.vy += 0.35;
    else if (b.isBoomerang && b.life < b.maxLife * 0.55) {
      const a = Math.atan2(player.y - b.y, player.x - b.x);
      b.vx = Math.cos(a) * 10; b.vy = Math.sin(a) * 10;
    } else if (b.isHomingSword && enemies.length > 0 && frameCount % 8 === 0) {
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
          damageEnemy(e, b.dmg, b.applyFrost);
          b.pierce--;
          if (b.pierce <= 0) { bullets.splice(i, 1); break; }
        }
      }
    }
  }

  for (const c of crates) { if (c.hitFlash > 0) c.hitFlash--; }

  let activeBoss = null;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (e.isBoss) activeBoss = e;
    if (e.hitFlash > 0) e.hitFlash--;
    if (e.slowTimer > 0 && modId !== 'frost_world') e.slowTimer--;

    const slowFactor = (e.slowTimer > 0 || modId === 'frost_world') ? 0.55 : 1.0;
    const distToPlayer = Math.hypot(player.x - e.x, player.y - e.y);
    const angle = Math.atan2(player.y - e.y, player.x - e.x);

    if (e.kind === 'ninja' || e.kind === 'assassin') {
      e.warpTimer++;
      const cd = e.kind === 'assassin' ? 95 : 115;
      if (e.warpTimer >= cd && distToPlayer > 85) {
        e.warpTimer = 0;
        spawnParticles(e.x, e.y, e.kind === 'assassin' ? '#00e5ff' : '#ce93d8', 10, 4);
        const warpA = Math.random() * Math.PI * 2;
        e.x = Math.max(-ARENA_HALF + 20, Math.min(ARENA_HALF - 20, player.x + Math.cos(warpA) * 70));
        e.y = Math.max(-ARENA_HALF + 20, Math.min(ARENA_HALF - 20, player.y + Math.sin(warpA) * 70));
        spawnParticles(e.x, e.y, e.kind === 'assassin' ? '#00e5ff' : '#ce93d8', 10, 4);
        addFloatingText(e.x, e.y - 18, e.kind === 'assassin' ? '瞬殺!!' : 'シュン！', e.kind === 'assassin' ? '#00e5ff' : '#ce93d8');
      }
    }

    if (e.kind === 'laserBot') {
      e.chargeTimer++;
      if (e.chargeTimer < 80) e.aimAngle = angle;
      else if (e.chargeTimer === 95) {
        playSE('boom');
        cameraShake = 8;
        for (let step = 1; step <= 8; step++) {
          enemyBullets.push({
            x: e.x + Math.cos(e.aimAngle) * step * 35,
            y: e.y + Math.sin(e.aimAngle) * step * 35,
            vx: Math.cos(e.aimAngle) * 10, vy: Math.sin(e.aimAngle) * 10,
            radius: 8, dmg: Math.floor(20 * e.atkMult), life: 22
          });
        }
        e.chargeTimer = 0;
      }
    }

    if (e.kind === 'necro' || e.kind === 'warlock') {
      e.shootTimer++;
      const cd = e.kind === 'warlock' ? 120 : 150;
      if (e.shootTimer >= cd) {
        e.shootTimer = 0;
        const spread = e.kind === 'warlock' ? 2 : 1;
        for (let s = -spread; s <= spread; s++) {
          enemyBullets.push({
            x: e.x, y: e.y,
            vx: Math.cos(angle + s * 0.22) * 5.0, vy: Math.sin(angle + s * 0.22) * 5.0,
            radius: 7, dmg: Math.floor(18 * e.atkMult), life: 120
          });
        }
        if (enemies.length < 120) {
          const sInfo = getStageInfo(selectedStage, activeStageTheme);
          enemies.push({
            x: e.x + (Math.random() - 0.5) * 30, y: e.y + (Math.random() - 0.5) * 30,
            kind: e.kind === 'warlock' ? 'assassin' : 'normal', isBoss: false, isElite: false,
            radius: 14, speed: 2.1 + sInfo.spdBonus,
            hp: Math.floor(75 * sInfo.hpMult), maxHp: Math.floor(75 * sInfo.hpMult),
            atkMult: sInfo.atkMult, knockbackResist: 0.7,
            shootTimer: 0, fuseTimer: 0, warpTimer: 0, chargeTimer: 0, aimAngle: 0, hitFlash: 0, slowTimer: 0
          });
        }
      }
    }

    if (e.kind === 'bomber') {
      if (distToPlayer < 65 || e.fuseTimer > 0) {
        e.fuseTimer++;
        if (e.fuseTimer >= 32) {
          playSE('boom');
          cameraShake = 12;
          spawnParticles(e.x, e.y, '#ff1744', 24, 7);
          slashes.push({ x: e.x, y: e.y, radius: 80, isShockwave: true, life: 12, maxLife: 12 });
          if (distToPlayer < 80 && player.invulnTimer <= 0) {
            const bDmg = Math.floor(32 * e.atkMult * player.armorMult);
            player.hp -= bDmg;
            addFloatingText(player.x, player.y - 24, 'BOOM -' + bDmg, '#ff1744');
            if (player.hp <= 0) handlePlayerDeath();
          }
          enemies.splice(i, 1);
          continue;
        }
      }
    }

    if (e.isBoss) {
      e.dashTimer++;
      e.skillTimer++;
      const spd = ((e.dashTimer % 140 > 100) ? e.speed * 2.4 : e.speed) * slowFactor;
      e.x += Math.cos(angle) * spd; e.y += Math.sin(angle) * spd;

      if (e.skillTimer >= 135) {
        e.skillTimer = 0;
        playSE('boom');
        cameraShake = 10;
        const warnCount = e.isFinalBoss ? 3 : 2;
        for (let w = 0; w < warnCount; w++) {
          const offsetX = w === 0 ? 0 : (Math.random() - 0.5) * 180;
          const offsetY = w === 0 ? 0 : (Math.random() - 0.5) * 180;
          bossWarnings.push({
            x: Math.max(-ARENA_HALF + 60, Math.min(ARENA_HALF - 60, player.x + offsetX)),
            y: Math.max(-ARENA_HALF + 60, Math.min(ARENA_HALF - 60, player.y + offsetY)),
            radius: e.isFinalBoss ? 95 : 80,
            dmg: Math.floor((e.isFinalBoss ? 42 : 30) * e.atkMult),
            timer: 55, maxTimer: 55
          });
        }
        if (e.isFinalBoss) {
          for (let k = 0; k < 14; k++) {
            const a = (Math.PI * 2 / 14) * k + frameCount * 0.05;
            enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 4.8, vy: Math.sin(a) * 4.8, radius: 7, dmg: Math.floor(22 * e.atkMult), life: 150 });
          }
        }
      }

      e.shootTimer++;
      if (e.shootTimer >= 80) {
        e.shootTimer = 0;
        const shots = e.isFinalBoss ? 7 : 5;
        for (let s = 0; s < shots; s++) {
          const a = angle + (s - (shots - 1) / 2) * 0.22;
          enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(a) * 5.0, vy: Math.sin(a) * 5.0, radius: 7, dmg: Math.floor(20 * e.atkMult), life: 140 });
        }
      }
    } else if (e.kind === 'spitter' || e.kind === 'laserBot' || e.kind === 'necro' || e.kind === 'warlock') {
      if (distToPlayer > 180) { e.x += Math.cos(angle) * e.speed * slowFactor; e.y += Math.sin(angle) * e.speed * slowFactor; }
      if (e.kind === 'spitter') {
        e.shootTimer++;
        if (e.shootTimer >= 115 && distToPlayer < 350) {
          e.shootTimer = 0;
          enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(angle) * 4.6, vy: Math.sin(angle) * 4.6, radius: 6, dmg: Math.floor(18 * e.atkMult), life: 120 });
        }
      }
    } else {
      e.x += Math.cos(angle) * e.speed * slowFactor; e.y += Math.sin(angle) * e.speed * slowFactor;
    }

    const wallEnemyPos = ARENA_HALF - e.radius;
    if (e.x < -wallEnemyPos) e.x = -wallEnemyPos;
    if (e.x > wallEnemyPos) e.x = wallEnemyPos;
    if (e.y < -wallEnemyPos) e.y = -wallEnemyPos;
    if (e.y > wallEnemyPos) e.y = wallEnemyPos;

    for (let j = i - 1; j >= 0; j--) {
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
      player.x += (dxP / distP) * overlap * 0.65; player.y += (dyP / distP) * overlap * 0.65;
      e.x -= (dxP / distP) * overlap * 0.35; e.y -= (dyP / distP) * overlap * 0.35;

      if (player.invulnTimer <= 0) {
        const baseTouch = e.isBoss ? 1.6 : (e.isElite ? 1.3 : (e.kind === 'titan' ? 1.2 : (e.kind === 'shield' ? 0.95 : 0.7)));
        const touchDmg = baseTouch * e.atkMult * player.armorMult;
        player.hp -= touchDmg;
        if (player.hp <= 0) handlePlayerDeath();
      }
    }
  }

  if (activeBoss) {
    document.getElementById('boss-hud').style.display = 'block';
    document.getElementById('boss-hp-bar').style.width = Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100) + '%';
  } else {
    document.getElementById('boss-hud').style.display = 'none';
    bossArena = false;
  }

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const eb = enemyBullets[i];
    eb.x += eb.vx; eb.y += eb.vy; eb.life--;
    if (eb.x < -ARENA_HALF + eb.radius || eb.x > ARENA_HALF - eb.radius) eb.vx *= -1;
    if (eb.y < -ARENA_HALF + eb.radius || eb.y > ARENA_HALF - eb.radius) eb.vy *= -1;
    if (eb.life <= 0) { enemyBullets.splice(i, 1); continue; }
    if (Math.hypot(player.x - eb.x, player.y - eb.y) < player.radius + eb.radius) {
      if (player.invulnTimer <= 0) {
        const dmg = Math.floor((eb.dmg || 18) * player.armorMult);
        player.hp -= dmg;
        cameraShake = 7;
        addFloatingText(player.x, player.y - 20, '-' + dmg, '#ff5252');
        if (player.hp <= 0) handlePlayerDeath();
      }
      enemyBullets.splice(i, 1);
    }
  }

  const gemMult = modId === 'diamond_rush' ? 2 : 1;
  for (let i = enemies.length - 1; i >= 0; i--) {
    if (enemies[i].hp <= 0) {
      const e = enemies[i];
      killCount++;
      comboCount++;
      comboTimer = 110;
      enemies.splice(i, 1);

      spawnParticles(e.x, e.y, e.isBoss ? '#ffd54f' : (e.isElite ? '#ff9100' : '#69f0ae'), e.isBoss ? 50 : (e.isElite ? 25 : 10), e.isBoss ? 10 : 5);

      if (player.ultCharge < 100) {
        player.ultCharge = Math.min(100, player.ultCharge + (e.isElite ? 25 : 2.5));
        updateUltUI();
      }

      if (e.isFinalBoss) {
        bossArena = false;
        cameraShake = 22;
        screenFlash = 18;
        triggerStageClear();
        return;
      } else if (e.isBoss) {
        bossArena = false;
        cameraShake = 18;
        screenFlash = 14;
        playSE('boom');
        items.push({ x: e.x, y: e.y, type: 'chest', radius: 22 });
        items.push({ x: e.x + 20, y: e.y, type: 'diamond', radius: 16, amount: 60 * gemMult });
        addFloatingText(e.x, e.y - 20, 'TREASURE & 💎!', '#ffd54f', true);
      } else if (e.isElite) {
        playSE('levelup');
        gems.push({ x: e.x, y: e.y, value: 25, isBig: true });
        items.push({ x: e.x + 12, y: e.y, type: 'coin', radius: 14 });
        items.push({ x: e.x - 14, y: e.y, type: 'diamond', radius: 15, amount: 25 * gemMult });
        addFloatingText(e.x, e.y - 20, 'ELITE 💎 DROP!', '#00e5ff', true);
      } else {
        const isStrong = ['shield', 'laserBot', 'necro', 'titan', 'assassin', 'warlock'].includes(e.kind);
        gems.push({ x: e.x, y: e.y, value: isStrong ? 14 : 4, isBig: isStrong });
        if (Math.random() < 0.16) items.push({ x: e.x + 8, y: e.y, type: 'coin', radius: 12 });
        const dropProb = (isStrong ? 0.22 : 0.08) * gemMult;
        if (Math.random() < dropProb) {
          items.push({ x: e.x - 8, y: e.y, type: 'diamond', radius: 14, amount: (isStrong ? 14 : 6) * gemMult });
        }
      }
    }
  }

  const coinMult = 1 + skillState.oilBond * 0.3;
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    const dist = Math.hypot(player.x - it.x, player.y - it.y);
    if ((it.type === 'coin' || it.type === 'diamond') && dist < player.magnetRange) {
      const a = Math.atan2(player.y - it.y, player.x - it.x);
      it.x += Math.cos(a) * 9.5; it.y += Math.sin(a) * 9.5;
    }

    if (dist < player.radius + it.radius) {
      if (it.type === 'chest') {
        items.splice(i, 1);
        startChestRoulette();
        return;
      } else if (it.type === 'diamond') {
        playSE('gem');
        const gemGain = it.amount || (8 + Math.floor(selectedStage * 1.0));
        battleGems += gemGain;
        addFloatingText(player.x, player.y - 26, '+' + gemGain + '💎', '#00e5ff', true);
      } else if (it.type === 'coin') {
        playSE('gem');
        const gain = Math.floor((15 + selectedStage * 4) * coinMult);
        battleCoins += gain;
        addFloatingText(player.x, player.y - 24, '+' + gain + '🪙', '#ffe57f');
      } else if (it.type === 'bomb') {
        screenFlash = 14; cameraShake = 18; playSE('boom');
        addFloatingText(player.x, player.y - 30, 'MEGA BOOM!!', '#ff5252', true);
        for (const e of enemies) {
          if (!e.isBoss && Math.hypot(e.x - player.x, e.y - player.y) < 480) e.hp = 0;
        }
      } else if (it.type === 'magnet') {
        playSE('gem');
        addFloatingText(player.x, player.y - 30, 'MAGNET!', '#40c4ff', true);
        for (const g of gems) g.magnetized = true;
      } else if (it.type === 'meat') {
        playSE('gem');
        const healAmt = Math.floor(player.maxHp * 0.32 * player.healMult);
        player.hp = Math.min(player.maxHp, player.hp + healAmt);
        addFloatingText(player.x, player.y - 30, '+' + healAmt + ' HP', '#69f0ae');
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
      player.xp += g.value * player.xpMult;
      gems.splice(i, 1);
      playSE('gem');
      if (player.xp >= player.nextXp) {
        player.xp -= player.nextXp;
        player.lv++;
        player.nextXp = Math.floor(player.nextXp * 1.18);
        openSkillModal('LEVEL UP！スキル選択');
      }
    }
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    floatingTexts[i].y -= 0.8;
    floatingTexts[i].life--;
    if (floatingTexts[i].life <= 0) floatingTexts.splice(i, 1);
  }

  document.getElementById('xp-bar').style.width = Math.min(100, (player.xp / player.nextXp) * 100) + '%';
  document.getElementById('lv-text').innerText = 'LV.' + player.lv;
  document.getElementById('kill-text').innerText = '💀 ' + killCount;
  document.getElementById('battle-coin-text').innerText = '🪙 ' + battleCoins + ' / 💎 ' + battleGems;
  const min = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const sec = String(elapsedSec % 60).padStart(2, '0');
  document.getElementById('time-text').innerText = min + ':' + sec + ' / 03:00';
}

function handlePlayerDeath() {
  if (isGameOver) return;
  if (player.hasRevive) {
    player.hasRevive = false;
    player.hp = player.maxHp;
    player.invulnTimer = 90;
    screenFlash = 16;
    cameraShake = 18;
    playSE('levelup');
    spawnParticles(player.x, player.y, '#ffd54f', 40, 9);
    addFloatingText(player.x, player.y - 30, '✨ REVIVE!! ✨', '#ffd54f', true);
    for (const e of enemies) {
      if (!e.isBoss && Math.hypot(e.x - player.x, e.y - player.y) < 320) e.hp = 0;
    }
    return;
  }
  triggerGameOver();
}

function triggerStageClear() {
  isGameOver = true;
  playSE('levelup');
  const clearedStage = selectedStage;
  const baseGem = gameMode === 'bossRush' ? 1000 : (gameMode === 'hyper' ? 800 : (500 + clearedStage * 200));
  const gemReward = baseGem + battleGems;
  const coinReward = 300 + clearedStage * 200 + battleCoins;
  saveData.gems += gemReward;
  saveData.coins += coinReward;
  if (gameMode === 'normal' && clearedStage === saveData.maxStage && saveData.maxStage < MAX_STAGE_LIMIT) {
    saveData.maxStage++;
    selectedStage = saveData.maxStage;
  }
  saveGame();

  const title = gameMode === 'normal' ? 'STAGE ' + clearedStage + ' CLEAR!' : 'CHALLENGE CLEAR!';
  document.getElementById('result-title').innerText = title;
  document.getElementById('result-title').style.color = '#ffd54f';
  document.getElementById('result-detail').innerHTML = '撃破数: ' + killCount + '体<br>報酬: <span style="color:#84ffff;">💎+' + gemReward + '</span> (拾得💎' + battleGems + ') / <span style="color:#ffe57f;">🪙+' + coinReward + '</span>';
  document.getElementById('result-modal').style.display = 'flex';
}

function triggerGameOver() {
  isGameOver = true;
  playSE('boom');
  const gemBonus = Math.floor(killCount * 2.0) + battleGems;
  saveData.gems += gemBonus;
  saveData.coins += battleCoins;
  saveGame();

  document.getElementById('result-title').innerText = 'GAME OVER';
  document.getElementById('result-title').style.color = '#ff5252';
  document.getElementById('result-detail').innerHTML = '生存時間: ' + document.getElementById('time-text').innerText.split(' ')[0] + ' / 撃破数: ' + killCount + '体<br>獲得: <span style="color:#84ffff;">💎+' + gemBonus + '</span> (拾得💎' + battleGems + ') / <span style="color:#ffe57f;">🪙+' + battleCoins + '</span>';
  document.getElementById('result-modal').style.display = 'flex';
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

updateLobbyUI();
loop();

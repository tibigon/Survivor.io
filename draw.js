// 描画処理専用ファイル（正方形アリーナ＋カッコいい武器・エフェクトイラスト＋新強敵描画）

// 武器ごとのカッコいいイラスト描画
function drawWeaponArt(targetCtx, facingDir, weaponId, isEvoMain) {
  targetCtx.save();
  targetCtx.translate(facingDir * 8, 4);
  targetCtx.rotate(facingDir === 1 ? -0.45 : Math.PI + 0.45);

  if (weaponId === 'twinlance') {
    // SS級・星滅の双槍（光の槍＆闇の槍の装飾付き）
    targetCtx.shadowColor = '#00e5ff'; targetCtx.shadowBlur = 8;
    targetCtx.strokeStyle = '#e0f7fa'; targetCtx.lineWidth = 3;
    targetCtx.beginPath(); targetCtx.moveTo(-14, 0); targetCtx.lineTo(24, 0); targetCtx.stroke();
    targetCtx.fillStyle = '#00e5ff';
    targetCtx.beginPath(); targetCtx.moveTo(32, 0); targetCtx.lineTo(20, -5); targetCtx.lineTo(20, 5); targetCtx.closePath(); targetCtx.fill();
    targetCtx.fillStyle = '#d500f9';
    targetCtx.beginPath(); targetCtx.moveTo(-22, 0); targetCtx.lineTo(-12, -4); targetCtx.lineTo(-12, 4); targetCtx.closePath(); targetCtx.fill();
  } else if (weaponId === 'lightchaser') {
    // S級・ライトチェイサー（黄金の柄＋輝く光の刃）
    targetCtx.shadowColor = isEvoMain ? '#ffd54f' : '#ff1744'; targetCtx.shadowBlur = 10;
    targetCtx.fillStyle = '#ffd54f';
    targetCtx.fillRect(-4, -5, 4, 10); // ツバ
    targetCtx.fillStyle = isEvoMain ? '#fff59d' : '#ff8a80';
    targetCtx.beginPath(); targetCtx.moveTo(0, -3); targetCtx.lineTo(26, 0); targetCtx.lineTo(0, 3); targetCtx.closePath(); targetCtx.fill();
  } else if (weaponId === 'chaos') {
    // S級・混沌の剣（紫黒の魔剣）
    targetCtx.shadowColor = '#e040fb'; targetCtx.shadowBlur = 8;
    targetCtx.fillStyle = '#4a148c';
    targetCtx.beginPath(); targetCtx.moveTo(0, -4); targetCtx.lineTo(25, -2); targetCtx.lineTo(29, 0); targetCtx.lineTo(25, 2); targetCtx.lineTo(0, 4); targetCtx.closePath(); targetCtx.fill();
    targetCtx.strokeStyle = '#ea80fc'; targetCtx.lineWidth = 1.5; targetCtx.stroke();
  } else if (weaponId === 'katana') {
    // カタナ（反りのある日本刀＋金ツバ）
    targetCtx.fillStyle = '#ffb300';
    targetCtx.fillRect(-2, -4, 3, 8);
    targetCtx.strokeStyle = isEvoMain ? '#ff1744' : '#eceff1'; targetCtx.lineWidth = 3;
    targetCtx.beginPath(); targetCtx.moveTo(1, 0); targetCtx.quadraticCurveTo(14, -3, 26, -5); targetCtx.stroke();
  } else if (weaponId === 'kunai') {
    // クナイ（リング付き忍者クナイ）
    targetCtx.strokeStyle = '#b0bec5'; targetCtx.lineWidth = 2;
    targetCtx.beginPath(); targetCtx.arc(-5, 0, 3, 0, Math.PI * 2); targetCtx.stroke();
    targetCtx.fillStyle = isEvoMain ? '#00e5ff' : '#cfd8dc';
    targetCtx.beginPath(); targetCtx.moveTo(-1, 0); targetCtx.lineTo(6, -4); targetCtx.lineTo(18, 0); targetCtx.lineTo(6, 4); targetCtx.closePath(); targetCtx.fill();
  } else if (weaponId === 'voidgloves') {
    // S級・破壊者の手甲（エネルギーナックル）
    targetCtx.shadowColor = '#ff1744'; targetCtx.shadowBlur = 8;
    targetCtx.fillStyle = '#d50000'; targetCtx.strokeStyle = '#ffd54f'; targetCtx.lineWidth = 1.5;
    targetCtx.beginPath(); targetCtx.roundRect(-2, -6, 14, 12, 4); targetCtx.fill(); targetCtx.stroke();
  } else if (weaponId === 'bat') {
    // 野球バット（トゲ付きルシール）
    targetCtx.fillStyle = isEvoMain ? '#b71c1c' : '#8d6e63';
    targetCtx.beginPath(); targetCtx.moveTo(-2, -2); targetCtx.lineTo(22, -4); targetCtx.lineTo(22, 4); targetCtx.lineTo(-2, 2); targetCtx.closePath(); targetCtx.fill();
    if (isEvoMain) {
      targetCtx.strokeStyle = '#e0e0e0'; targetCtx.lineWidth = 1.5;
      targetCtx.beginPath(); targetCtx.moveTo(10, -4); targetCtx.lineTo(18, 4); targetCtx.moveTo(18, -4); targetCtx.lineTo(10, 4); targetCtx.stroke();
    }
  } else {
    // 銃器・破壊の力
    targetCtx.rotate(facingDir === 1 ? 0.45 : -Math.PI - 0.45);
    targetCtx.fillStyle = weaponId === 'voidpower' ? '#4a148c' : '#37474f';
    targetCtx.fillRect(facingDir === 1 ? -2 : -18, -3, 20, 6);
    if (weaponId === 'voidpower') {
      targetCtx.fillStyle = '#00e5ff';
      targetCtx.beginPath(); targetCtx.arc(facingDir === 1 ? 18 : -18, 0, 4, 0, Math.PI * 2); targetCtx.fill();
    }
  }
  targetCtx.restore();
}

function renderSurvivorSprite(targetCtx, x, y, scale, bobOffset, facingDir, weaponId, isEvoMain) {
  targetCtx.save();
  targetCtx.translate(x, y);
  targetCtx.scale(scale, scale);

  targetCtx.fillStyle = 'rgba(0,0,0,0.35)';
  targetCtx.beginPath(); targetCtx.ellipse(0, 16, 15, 7, 0, 0, Math.PI * 2); targetCtx.fill();

  targetCtx.translate(0, -bobOffset);

  const surv = SURVIVORS[saveData.selectedSurvivor] || SURVIVORS.common;

  targetCtx.fillStyle = surv.bodyColor || '#1e88e5';
  targetCtx.strokeStyle = '#000'; targetCtx.lineWidth = 2;
  targetCtx.beginPath(); targetCtx.roundRect(-11, -4, 22, 18, 6); targetCtx.fill(); targetCtx.stroke();

  if (surv.isPanda) {
    targetCtx.fillStyle = '#111';
    targetCtx.beginPath(); targetCtx.arc(-9, -19, 4.5, 0, Math.PI * 2); targetCtx.fill();
    targetCtx.beginPath(); targetCtx.arc(9, -19, 4.5, 0, Math.PI * 2); targetCtx.fill();

    targetCtx.fillStyle = '#fff';
    targetCtx.beginPath(); targetCtx.arc(0, -10, 11.5, 0, Math.PI * 2); targetCtx.fill(); targetCtx.stroke();

    targetCtx.fillStyle = '#111';
    targetCtx.beginPath(); targetCtx.ellipse(facingDir * 4 - 3, -9, 3, 2.2, -0.3, 0, Math.PI * 2); targetCtx.fill();
    targetCtx.beginPath(); targetCtx.ellipse(facingDir * 4 + 4, -9, 3, 2.2, 0.3, 0, Math.PI * 2); targetCtx.fill();

    targetCtx.fillStyle = '#ff1744';
    targetCtx.fillRect(-11.5, -15, 23, 3.5);
  } else {
    targetCtx.fillStyle = '#ffcc80';
    targetCtx.beginPath(); targetCtx.arc(0, -10, 11, 0, Math.PI * 2); targetCtx.fill(); targetCtx.stroke();

    targetCtx.fillStyle = (['lightchaser', 'voidpower', 'chaos', 'twinlance', 'voidgloves'].includes(weaponId) || isEvoMain) ? '#ff1744' : surv.capColor;
    targetCtx.beginPath(); targetCtx.arc(0, -12, 11.5, Math.PI, 0); targetCtx.fill(); targetCtx.stroke();
    targetCtx.fillRect(-12, -13, 24, 4);

    targetCtx.fillStyle = '#000';
    targetCtx.beginPath(); targetCtx.arc(facingDir * 4, -9, 2, 0, Math.PI * 2); targetCtx.fill();
  }

  drawWeaponArt(targetCtx, facingDir, weaponId, isEvoMain);
  targetCtx.restore();
}

let lobbyAnimTick = 0;
function drawLobbyCharacters() {
  lobbyAnimTick += 0.08;
  const bob = Math.abs(Math.sin(lobbyAnimTick)) * 2.5;
  const stats = getPlayerTotalStats();
  const weaponId = stats.weaponMaster.id;
  const petData = PETS[saveData.selectedPet] || PETS.dog;

  const lobbyCanvas = document.getElementById('lobbyCharCanvas');
  if (lobbyCanvas && lobbyCanvas.offsetParent !== null) {
    const lCtx = lobbyCanvas.getContext('2d');
    lCtx.clearRect(0, 0, lobbyCanvas.width, lobbyCanvas.height);
    renderSurvivorSprite(lCtx, 88, 62, 1.85, bob, 1, weaponId, false);
    lCtx.font = '26px sans-serif';
    lCtx.textAlign = 'center';
    lCtx.fillText(petData.icon, 36, 86 - bob * 0.8);
  }

  const equipCanvas = document.getElementById('equipCharCanvas');
  if (equipCanvas && equipCanvas.offsetParent !== null) {
    const eCtx = equipCanvas.getContext('2d');
    eCtx.clearRect(0, 0, equipCanvas.width, equipCanvas.height);
    renderSurvivorSprite(eCtx, 68, 52, 1.65, bob, 1, weaponId, false);
    eCtx.font = '22px sans-serif';
    eCtx.textAlign = 'center';
    eCtx.fillText(petData.icon, 24, 74 - bob * 0.8);
  }
}
setInterval(drawLobbyCharacters, 40);

function drawPlayer(x, y) {
  const bob = Math.abs(Math.sin(player.walkCycle)) * 3;
  renderSurvivorSprite(ctx, x, y, 1.0, bob, player.facing, player.weaponId, evoState.mainWeapon);

  ctx.font = '18px sans-serif'; ctx.textAlign = 'center';
  if (evoState.destroyer) ctx.fillText('🤖', x, y - 34);
  else {
    if (player.droneALv > 0) ctx.fillText('🛸', x - 24, y - 28);
    if (player.droneBLv > 0) ctx.fillText('🛰️', x + 24, y - 28);
  }

  if (petObj) {
    ctx.save();
    ctx.translate(petObj.x, petObj.y + Math.sin(frameCount * 0.15) * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(0, 10, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(petObj.icon, 0, 0);
    ctx.restore();
  }

  const hpW = 44;
  ctx.fillStyle = '#000'; ctx.fillRect(x - hpW/2, y + 22, hpW, 6);
  ctx.fillStyle = player.hasRevive ? '#ffd54f' : '#00e676';
  ctx.fillRect(x - hpW/2 + 1, y + 23, (hpW - 2) * Math.max(0, player.hp / player.maxHp), 4);
}

function drawEnemy(e) {
  ctx.save();
  ctx.translate(e.x, e.y);

  // レーザー砲台メカの照準警告線
  if (e.kind === 'laserBot' && e.chargeTimer > 40) {
    ctx.strokeStyle = e.chargeTimer > 85 ? 'rgba(255, 23, 68, 0.9)' : 'rgba(255, 23, 68, 0.35)';
    ctx.lineWidth = e.chargeTimer > 85 ? 8 : 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(e.aimAngle) * 420, Math.sin(e.aimAngle) * 420); ctx.stroke();
  }

  if (e.isElite) {
    ctx.strokeStyle = 'rgba(255, 215, 0, 0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, e.radius + 6 + Math.sin(frameCount * 0.2) * 2, 0, Math.PI * 2); ctx.stroke();
  }

  if (e.kind === 'bomber' && e.fuseTimer > 0) {
    ctx.fillStyle = 'rgba(255, 23, 68, 0.3)';
    ctx.beginPath(); ctx.arc(0, 0, 80, 0, Math.PI * 2); ctx.fill();
  }

  const scale = e.radius / 15;
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 13, 13, 6, 0, 0, Math.PI * 2); ctx.fill();

  let bodyColor = '#558b2f';
  let headColor = '#9ccc65';
  if (e.isElite) { bodyColor = '#ff8f00'; headColor = '#ffe082'; }
  else if (e.kind === 'ninja') { bodyColor = '#4a148c'; headColor = '#ce93d8'; }
  else if (e.kind === 'necro') { bodyColor = '#004d40'; headColor = '#80cbc4'; }
  else if (e.kind === 'laserBot') { bodyColor = '#263238'; headColor = '#ff5252'; }
  else if (e.kind === 'bomber') { bodyColor = (frameCount % 8 < 4) ? '#ff1744' : '#b71c1c'; headColor = '#ff8a80'; }
  else if (e.kind === 'shield') { bodyColor = '#37474f'; headColor = '#90a4ae'; }
  else if (e.kind === 'charger') { bodyColor = '#b71c1c'; headColor = '#ef5350'; }
  else if (e.kind === 'spitter') { bodyColor = '#00695c'; headColor = '#4db6ac'; }
  else if (e.kind === 'midBoss') { bodyColor = '#4e342e'; headColor = '#a1887f'; }
  else if (e.kind === 'finalBoss') { bodyColor = '#311b92'; headColor = '#ea80fc'; }

  ctx.fillStyle = e.hitFlash > 0 ? '#fff' : bodyColor;
  ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-10, -4, 20, 16, 5); ctx.fill(); ctx.stroke();

  const dir = player.x >= e.x ? 1 : -1;
  ctx.fillStyle = e.hitFlash > 0 ? '#fff' : headColor;
  ctx.fillRect(dir * 6, -2, dir * 10, 5);
  ctx.beginPath(); ctx.arc(0, -10, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (e.kind === 'shield') {
    ctx.fillStyle = '#cfd8dc'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 2;
    ctx.fillRect(dir * 9 - 3, -12, 6, 22);
    ctx.strokeRect(dir * 9 - 3, -12, 6, 22);
  } else if (e.kind === 'ninja') {
    // 忍者の赤いマフラー＆刀
    ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-dir * 8, -4); ctx.lineTo(-dir * 18, 2); ctx.stroke();
  } else if (e.kind === 'necro') {
    // 死霊術師の魔導杖
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(dir * 10, 10); ctx.lineTo(dir * 12, -18); ctx.stroke();
    ctx.fillStyle = '#00e5ff'; ctx.beginPath(); ctx.arc(dir * 12, -19, 3.5, 0, Math.PI * 2); ctx.fill();
  }

  if (e.isBoss) {
    ctx.fillStyle = e.isFinalBoss ? '#ff1744' : '#ffd54f';
    ctx.beginPath(); ctx.moveTo(-8, -17); ctx.lineTo(-15, -29); ctx.lineTo(-2, -19); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -17); ctx.lineTo(15, -29); ctx.lineTo(2, -19); ctx.fill();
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

function drawOffscreenIndicators() {
  const halfW = canvas.width / 2 - 26;
  const halfH = canvas.height / 2 - 40;
  const iconMap = { bomb: '💣', magnet: '🧲', chest: '🎁' };

  for (const it of items) {
    if (!iconMap[it.type]) continue;
    const dx = it.x - player.x;
    const dy = it.y - player.y;
    if (Math.abs(dx) > canvas.width / 2 || Math.abs(dy) > canvas.height / 2) {
      const angle = Math.atan2(dy, dx);
      const ix = canvas.width / 2 + Math.cos(angle) * halfW;
      const iy = canvas.height / 2 + Math.sin(angle) * halfH;

      ctx.save();
      ctx.translate(ix, iy);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.strokeStyle = it.type === 'chest' ? '#ffd54f' : '#00e5ff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(iconMap[it.type], 0, 0);
      ctx.restore();
    }
  }
}

function draw() {
  if (gameState !== 'playing') return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // コンパクト正方形アリーナ用のカメラ追従
  const camX = canvas.width / 2 - player.x * 0.75;
  const camY = canvas.height / 2 - player.y * 0.75;

  ctx.save();
  ctx.translate(camX, camY);

  const stageBgColors = ['#151b22', '#231915', '#161c26', '#21141e'];
  document.getElementById('game-container').style.background = stageBgColors[(selectedStage - 1) % stageBgColors.length];

  // 正方形アリーナの外壁背景
  ctx.fillStyle = '#090c10';
  ctx.fillRect(-ARENA_HALF - 300, -ARENA_HALF - 300, (ARENA_HALF + 300) * 2, (ARENA_HALF + 300) * 2);

  // アリーナ床＆スタイリッシュなグリッド
  ctx.fillStyle = '#1e281d';
  ctx.fillRect(-ARENA_HALF, -ARENA_HALF, ARENA_HALF * 2, ARENA_HALF * 2);

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  const gridSize = 60;
  for (let x = -ARENA_HALF; x <= ARENA_HALF; x += gridSize) {
    ctx.beginPath(); ctx.moveTo(x, -ARENA_HALF); ctx.lineTo(x, ARENA_HALF); ctx.stroke();
  }
  for (let y = -ARENA_HALF; y <= ARENA_HALF; y += gridSize) {
    ctx.beginPath(); ctx.moveTo(-ARENA_HALF, y); ctx.lineTo(ARENA_HALF, y); ctx.stroke();
  }

  // 四方の赤いレーザー境界壁（ボス戦中はさらに強く発光）
  ctx.strokeStyle = bossArena ? '#ff1744' : '#ff5252';
  ctx.lineWidth = bossArena ? 8 : 5;
  ctx.strokeRect(-ARENA_HALF, -ARENA_HALF, ARENA_HALF * 2, ARENA_HALF * 2);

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
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(frameCount * 0.25);
      ctx.fillStyle = evoState.guardian ? '#ff1744' : '#00e5ff';
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      const r = evoState.guardian ? 15 : 11;
      ctx.beginPath();
      for (let p = 0; p < 8; p++) {
        const ang = (Math.PI * 2 / 8) * p;
        const rad = p % 2 === 0 ? r : r * 0.5;
        if (p === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }

  for (const d of drills) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(Math.atan2(d.vy, d.vx));
    ctx.fillStyle = d.isEvo ? '#ff1744' : '#cfd8dc';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -7); ctx.lineTo(-6, 0); ctx.lineTo(-10, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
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
    } else if (sl.isShockwave) {
      ctx.strokeStyle = 'rgba(255, 82, 82, 0.85)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.radius * (1 - sl.life / sl.maxLife), 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.save();
      ctx.translate(sl.x, sl.y);
      ctx.rotate(sl.angle);
      ctx.fillStyle = sl.isFullCircle ? 'rgba(255, 23, 68, 0.35)' : (sl.color || 'rgba(255, 255, 255, 0.45)');
      ctx.beginPath();
      if (sl.isFullCircle) ctx.arc(0, 0, sl.radius, 0, Math.PI * 2);
      else { ctx.moveTo(0, 0); ctx.arc(0, 0, sl.radius, -1.0, 1.0); ctx.closePath(); }
      ctx.fill();
      // 斬撃の縁を白く光らせるエフェクト
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      ctx.beginPath();
      if (sl.isFullCircle) ctx.arc(0, 0, sl.radius, 0, Math.PI * 2);
      else ctx.arc(0, 0, sl.radius, -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    }
  }

  // カッコいい弾丸・クナイ・双槍・剣気波描画
  for (const b of bullets) {
    if (b.isEmoji) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(frameCount * 0.25);
      ctx.font = `${b.radius * 2}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.emoji, 0, 0);
      ctx.restore();
    } else if (b.isKunai) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx));
      ctx.fillStyle = b.color;
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-4, -4); ctx.lineTo(-10, 0); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (b.isLance) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.shadowColor = b.color; ctx.shadowBlur = 10;
      ctx.fillStyle = b.color;
      ctx.beginPath(); targetCtxLance(ctx); ctx.fill();
      ctx.restore();
    } else if (b.isWave) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.shadowColor = b.color; ctx.shadowBlur = 8;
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

  drawOffscreenIndicators();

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

function targetCtxLance(c) {
  c.moveTo(26, 0); c.lineTo(-14, -7); c.lineTo(-8, 0); c.lineTo(-14, 7); c.closePath();
}

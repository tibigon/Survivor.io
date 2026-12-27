// 描画処理専用ファイル（Ver.8.0 可変ステージ形状＆床模様＋エフェクト超強化＋全14武器イラスト）

function drawWeaponArt(targetCtx, facingDir, weaponId, isEvoMain) {
  targetCtx.save();
  targetCtx.translate(facingDir * 8, 4);
  targetCtx.rotate(facingDir === 1 ? -0.45 : Math.PI + 0.45);

  if (weaponId === 'frostscythe') {
    targetCtx.shadowColor = '#00e5ff'; targetCtx.shadowBlur = 16;
    targetCtx.strokeStyle = '#80deea'; targetCtx.lineWidth = 3;
    targetCtx.beginPath(); targetCtx.moveTo(-12, 0); targetCtx.lineTo(24, 0); targetCtx.stroke();
    targetCtx.fillStyle = isEvoMain ? '#e0f7fa' : '#00e5ff';
    targetCtx.beginPath();
    targetCtx.moveTo(22, 0);
    targetCtx.quadraticCurveTo(28, -16, 12, -22);
    targetCtx.quadraticCurveTo(20, -10, 18, 0);
    targetCtx.closePath();
    targetCtx.fill();
  } else if (weaponId === 'grimoire') {
    targetCtx.rotate(facingDir === 1 ? 0.45 : -Math.PI - 0.45);
    targetCtx.shadowColor = '#d500f9'; targetCtx.shadowBlur = 18;
    const bx = facingDir === 1 ? 6 : -20;
    targetCtx.fillStyle = '#4a148c';
    targetCtx.strokeStyle = '#ffd54f'; targetCtx.lineWidth = 2;
    targetCtx.beginPath(); targetCtx.roundRect(bx, -10, 14, 18, 3); targetCtx.fill(); targetCtx.stroke();
    targetCtx.fillStyle = '#ff1744';
    targetCtx.beginPath(); targetCtx.arc(bx + 7, -1, 3, 0, Math.PI * 2); targetCtx.fill();
  } else if (weaponId === 'amaterasu') {
    targetCtx.shadowColor = '#ffd54f'; targetCtx.shadowBlur = 18;
    targetCtx.fillStyle = '#ffd54f';
    targetCtx.fillRect(-3, -5, 4, 10);
    targetCtx.fillStyle = '#fff9c4';
    targetCtx.beginPath(); targetCtx.moveTo(1, -3); targetCtx.lineTo(26, -4); targetCtx.lineTo(33, 0); targetCtx.lineTo(26, 4); targetCtx.lineTo(1, 3); targetCtx.closePath(); targetCtx.fill();
    targetCtx.strokeStyle = '#ff6f00'; targetCtx.lineWidth = 2;
    targetCtx.beginPath(); targetCtx.arc(-8, -8, 5, 0, Math.PI * 2); targetCtx.stroke();
  } else if (weaponId === 'railgun') {
    targetCtx.rotate(facingDir === 1 ? 0.45 : -Math.PI - 0.45);
    targetCtx.shadowColor = '#00e5ff'; targetCtx.shadowBlur = 16;
    targetCtx.fillStyle = '#263238';
    targetCtx.fillRect(facingDir === 1 ? -4 : -22, -4, 26, 8);
    targetCtx.fillStyle = '#00e5ff';
    targetCtx.fillRect(facingDir === 1 ? 2 : -18, -1.5, 22, 3);
  } else if (weaponId === 'twinlance') {
    targetCtx.shadowColor = '#00e5ff'; targetCtx.shadowBlur = 16;
    targetCtx.strokeStyle = '#ffffff'; targetCtx.lineWidth = 3.5;
    targetCtx.beginPath(); targetCtx.moveTo(-14, 0); targetCtx.lineTo(24, 0); targetCtx.stroke();
    targetCtx.fillStyle = '#00e5ff';
    targetCtx.beginPath(); targetCtx.moveTo(34, 0); targetCtx.lineTo(18, -6); targetCtx.lineTo(18, 6); targetCtx.closePath(); targetCtx.fill();
    targetCtx.fillStyle = '#e040fb';
    targetCtx.beginPath(); targetCtx.moveTo(-24, 0); targetCtx.lineTo(-10, -5); targetCtx.lineTo(-10, 5); targetCtx.closePath(); targetCtx.fill();
  } else if (weaponId === 'lightchaser') {
    targetCtx.shadowColor = isEvoMain ? '#ffd54f' : '#ff1744'; targetCtx.shadowBlur = 16;
    targetCtx.fillStyle = '#ffd54f';
    targetCtx.fillRect(-4, -5, 4, 10);
    targetCtx.fillStyle = isEvoMain ? '#fff59d' : '#ff8a80';
    targetCtx.beginPath(); targetCtx.moveTo(0, -3.5); targetCtx.lineTo(28, 0); targetCtx.lineTo(0, 3.5); targetCtx.closePath(); targetCtx.fill();
  } else if (weaponId === 'chaos') {
    targetCtx.shadowColor = '#e040fb'; targetCtx.shadowBlur = 16;
    targetCtx.fillStyle = '#6a1b9a';
    targetCtx.beginPath(); targetCtx.moveTo(0, -4.5); targetCtx.lineTo(26, -2.5); targetCtx.lineTo(31, 0); targetCtx.lineTo(26, 2.5); targetCtx.lineTo(0, 4.5); targetCtx.closePath(); targetCtx.fill();
    targetCtx.strokeStyle = '#ea80fc'; targetCtx.lineWidth = 2; targetCtx.stroke();
  } else if (weaponId === 'katana') {
    targetCtx.fillStyle = '#ffb300';
    targetCtx.fillRect(-2, -4, 3, 8);
    targetCtx.strokeStyle = isEvoMain ? '#ff1744' : '#ffffff'; targetCtx.lineWidth = 3.5;
    targetCtx.beginPath(); targetCtx.moveTo(1, 0); targetCtx.quadraticCurveTo(14, -3, 27, -5); targetCtx.stroke();
  } else if (weaponId === 'kunai') {
    targetCtx.strokeStyle = '#b0bec5'; targetCtx.lineWidth = 2;
    targetCtx.beginPath(); targetCtx.arc(-5, 0, 3, 0, Math.PI * 2); targetCtx.stroke();
    targetCtx.fillStyle = isEvoMain ? '#00e5ff' : '#eceff1';
    targetCtx.beginPath(); targetCtx.moveTo(-1, 0); targetCtx.lineTo(6, -4); targetCtx.lineTo(19, 0); targetCtx.lineTo(6, 4); targetCtx.closePath(); targetCtx.fill();
  } else if (weaponId === 'voidgloves') {
    targetCtx.shadowColor = '#ff1744'; targetCtx.shadowBlur = 16;
    targetCtx.fillStyle = '#ff1744'; targetCtx.strokeStyle = '#ffd54f'; targetCtx.lineWidth = 2;
    targetCtx.beginPath(); targetCtx.roundRect(-2, -6, 15, 13, 4); targetCtx.fill(); targetCtx.stroke();
  } else if (weaponId === 'bat') {
    targetCtx.fillStyle = isEvoMain ? '#d50000' : '#8d6e63';
    targetCtx.beginPath(); targetCtx.moveTo(-2, -2); targetCtx.lineTo(23, -4.5); targetCtx.lineTo(23, 4.5); targetCtx.lineTo(-2, 2); targetCtx.closePath(); targetCtx.fill();
    if (isEvoMain) {
      targetCtx.strokeStyle = '#fff'; targetCtx.lineWidth = 1.5;
      targetCtx.beginPath(); targetCtx.moveTo(10, -4); targetCtx.lineTo(18, 4); targetCtx.moveTo(18, -4); targetCtx.lineTo(10, 4); targetCtx.stroke();
    }
  } else {
    targetCtx.rotate(facingDir === 1 ? 0.45 : -Math.PI - 0.45);
    targetCtx.fillStyle = weaponId === 'voidpower' ? '#4a148c' : '#37474f';
    targetCtx.fillRect(facingDir === 1 ? -2 : -18, -3, 20, 6);
    if (weaponId === 'voidpower') {
      targetCtx.fillStyle = '#00e5ff';
      targetCtx.beginPath(); targetCtx.arc(facingDir === 1 ? 18 : -18, 0, 4.5, 0, Math.PI * 2); targetCtx.fill();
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

    targetCtx.fillStyle = (['lightchaser', 'voidpower', 'chaos', 'twinlance', 'voidgloves', 'railgun', 'amaterasu', 'frostscythe', 'grimoire'].includes(weaponId) || isEvoMain) ? '#ff1744' : surv.capColor;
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

    lCtx.fillStyle = 'rgba(0, 229, 255, 0.22)';
    lCtx.strokeStyle = '#80d8ff'; lCtx.lineWidth = 2;
    lCtx.beginPath(); lCtx.ellipse(80, 115, 58, 14, 0, 0, Math.PI * 2); lCtx.fill(); lCtx.stroke();

    renderSurvivorSprite(lCtx, 94, 84, 1.55, bob, 1, weaponId, false);
    lCtx.font = '26px sans-serif';
    lCtx.textAlign = 'center';
    lCtx.fillText(petData.icon, 42, 105 - bob * 0.8);
  }

  const equipCanvas = document.getElementById('equipCharCanvas');
  if (equipCanvas && equipCanvas.offsetParent !== null) {
    const eCtx = equipCanvas.getContext('2d');
    eCtx.clearRect(0, 0, equipCanvas.width, equipCanvas.height);

    eCtx.fillStyle = 'rgba(0, 229, 255, 0.22)';
    eCtx.strokeStyle = '#80d8ff'; eCtx.lineWidth = 1.5;
    eCtx.beginPath(); eCtx.ellipse(55, 84, 42, 10, 0, 0, Math.PI * 2); eCtx.fill(); eCtx.stroke();

    renderSurvivorSprite(eCtx, 65, 62, 1.25, bob, 1, weaponId, false);
    eCtx.font = '20px sans-serif';
    eCtx.textAlign = 'center';
    eCtx.fillText(petData.icon, 26, 76 - bob * 0.8);
  }
}
setInterval(drawLobbyCharacters, 40);

function drawPlayer(x, y) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const auraColor = evoState.mainWeapon ? 'rgba(255, 213, 79, 0.45)' : 'rgba(0, 229, 255, 0.25)';
  ctx.strokeStyle = auraColor;
  ctx.lineWidth = evoState.mainWeapon ? 3.5 : 2;
  ctx.beginPath();
  ctx.ellipse(x, y + 16, 22 + Math.sin(frameCount * 0.15) * 2, 10, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (player.ultActiveTimer > 0) {
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, 28 + Math.sin(frameCount * 0.4) * 5, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();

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
  ctx.fillStyle = '#000'; ctx.fillRect(x - hpW / 2, y + 22, hpW, 6);
  ctx.fillStyle = player.hasRevive ? '#ffd54f' : '#00e676';
  ctx.fillRect(x - hpW / 2 + 1, y + 23, (hpW - 2) * Math.max(0, player.hp / player.maxHp), 4);
}
function drawEnemy(e) {
  ctx.save();
  ctx.translate(e.x, e.y);

  if (e.kind === 'laserBot' && e.chargeTimer > 40) {
    ctx.strokeStyle = e.chargeTimer > 85 ? 'rgba(255, 23, 68, 0.95)' : 'rgba(255, 23, 68, 0.4)';
    ctx.lineWidth = e.chargeTimer > 85 ? 10 : 2.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(e.aimAngle) * 450, Math.sin(e.aimAngle) * 450); ctx.stroke();
  }

  if (e.isElite || e.kind === 'titan') {
    ctx.strokeStyle = e.kind === 'titan' ? 'rgba(255, 82, 82, 0.85)' : 'rgba(255, 215, 0, 0.95)';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, e.radius + 6 + Math.sin(frameCount * 0.2) * 2, 0, Math.PI * 2); ctx.stroke();
  }

  if (e.kind === 'bomber' && e.fuseTimer > 0) {
    ctx.fillStyle = 'rgba(255, 23, 68, 0.35)';
    ctx.beginPath(); ctx.arc(0, 0, 80, 0, Math.PI * 2); ctx.fill();
  }

  const scale = e.radius / 15;
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 13, 13, 6, 0, 0, Math.PI * 2); ctx.fill();

  let bodyColor = '#558b2f';
  let headColor = '#9ccc65';
  if (e.isElite) { bodyColor = '#ff8f00'; headColor = '#ffe082'; }
  else if (e.kind === 'titan') { bodyColor = '#37474f'; headColor = '#ff7043'; }
  else if (e.kind === 'assassin') { bodyColor = '#1a237e'; headColor = '#00e5ff'; }
  else if (e.kind === 'warlock') { bodyColor = '#4a148c'; headColor = '#ff4081'; }
  else if (e.kind === 'ninja') { bodyColor = '#4a148c'; headColor = '#ce93d8'; }
  else if (e.kind === 'necro') { bodyColor = '#004d40'; headColor = '#80cbc4'; }
  else if (e.kind === 'laserBot') { bodyColor = '#263238'; headColor = '#ff5252'; }
  else if (e.kind === 'bomber') { bodyColor = (frameCount % 8 < 4) ? '#ff1744' : '#b71c1c'; headColor = '#ff8a80'; }
  else if (e.kind === 'shield') { bodyColor = '#37474f'; headColor = '#90a4ae'; }
  else if (e.kind === 'charger') { bodyColor = '#b71c1c'; headColor = '#ef5350'; }
  else if (e.kind === 'spitter') { bodyColor = '#00695c'; headColor = '#4db6ac'; }
  else if (e.kind === 'midBoss') { bodyColor = '#4e342e'; headColor = '#a1887f'; }
  else if (e.kind === 'finalBoss') { bodyColor = '#311b92'; headColor = '#ea80fc'; }

  if (e.slowTimer > 0 && e.hitFlash <= 0) {
    bodyColor = '#00838f';
    headColor = '#84ffff';
  }

  ctx.fillStyle = e.hitFlash > 0 ? '#fff' : bodyColor;
  ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-10, -4, 20, 16, 5); ctx.fill(); ctx.stroke();

  const dir = player.x >= e.x ? 1 : -1;
  ctx.fillStyle = e.hitFlash > 0 ? '#fff' : headColor;
  ctx.fillRect(dir * 6, -2, dir * 10, 5);
  ctx.beginPath(); ctx.arc(0, -10, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (e.kind === 'shield' || e.kind === 'titan') {
    ctx.fillStyle = e.kind === 'titan' ? '#ff7043' : '#cfd8dc';
    ctx.strokeStyle = '#263238'; ctx.lineWidth = 2;
    ctx.fillRect(dir * 9 - 3, -12, 6, 22);
    ctx.strokeRect(dir * 9 - 3, -12, 6, 22);
  } else if (e.kind === 'ninja' || e.kind === 'assassin') {
    ctx.strokeStyle = e.kind === 'assassin' ? '#00e5ff' : '#ff1744'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-dir * 8, -4); ctx.lineTo(-dir * 18, 2); ctx.stroke();
  } else if (e.kind === 'necro' || e.kind === 'warlock') {
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(dir * 10, 10); ctx.lineTo(dir * 12, -18); ctx.stroke();
    ctx.fillStyle = e.kind === 'warlock' ? '#ff4081' : '#00e5ff';
    ctx.beginPath(); ctx.arc(dir * 12, -19, 3.5, 0, Math.PI * 2); ctx.fill();
  }

  if (e.isBoss || e.kind === 'titan') {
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
  if (it.type === 'diamond') {
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 21 + Math.sin(frameCount * 0.2) * 3, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = it.type === 'diamond' ? 'rgba(0, 229, 255, 0.35)' : 'rgba(255, 255, 255, 0.28)';
  ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();

  ctx.font = '22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const iconMap = { bomb: '💣', magnet: '🧲', meat: '🍖', chest: '🎁', coin: '🪙', diamond: '💎' };
  ctx.fillText(iconMap[it.type] || '✨', 0, 0);
  ctx.restore();
}

function drawOffscreenIndicators() {
  const halfW = canvas.width / 2 - 26;
  const halfH = canvas.height / 2 - 40;
  const iconMap = { bomb: '💣', magnet: '🧲', chest: '🎁', diamond: '💎' };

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
      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.strokeStyle = it.type === 'chest' ? '#ffd54f' : '#00e5ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(iconMap[it.type], 0, 0);
      ctx.restore();
    }
  }
}

function drawUltEffects() {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const ef of ultEffects) {
    const t = 1 - (ef.life / ef.maxLife);
    const alpha = Math.min(1, ef.life / 12);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(ef.x, ef.y);

    if (ef.type === 'kunai_vortex') {
      ctx.rotate(t * 14);
      ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 160 * (0.4 + t * 0.6), 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.fillStyle = 'rgba(0, 229, 255, 0.45)';
        ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(190 * (0.5 + t * 0.5), 0); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
      }
    } else if (ef.type === 'katana_cross') {
      const len = 480;
      [-0.65, 0.65].forEach(ang => {
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = 'rgba(255, 23, 68, 0.55)';
        ctx.beginPath(); ctx.moveTo(-len, 0); ctx.quadraticCurveTo(0, -48 * (1 - t * 0.5), len, 0); ctx.quadraticCurveTo(0, 48 * (1 - t * 0.5), -len, 0); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(-len * 0.9, 0); ctx.quadraticCurveTo(0, -16 * (1 - t * 0.5), len * 0.9, 0); ctx.quadraticCurveTo(0, 16 * (1 - t * 0.5), -len * 0.9, 0); ctx.fill();
        ctx.restore();
      });
    } else if (ef.type === 'shotgun_cone') {
      ctx.rotate(ef.angle || 0);
      const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 280);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      grad.addColorStop(0.5, 'rgba(255, 111, 0, 0.5)');
      grad.addColorStop(1, 'rgba(213, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 280, -0.55, 0.55); ctx.closePath(); ctx.fill();
    } else if (ef.type === 'revolver_lockon') {
      const r = 34 - t * 12;
      ctx.strokeStyle = '#ff1744'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-r - 10, 0); ctx.lineTo(r + 10, 0);
      ctx.moveTo(0, -r - 10); ctx.lineTo(0, r + 10);
      ctx.stroke();
    } else if (ef.type === 'bat_homerun') {
      ctx.rotate(t * 6);
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 15 * (1 - t * 0.5);
      ctx.beginPath(); ctx.arc(0, 0, 250 * (0.3 + t * 0.7), 0, Math.PI * 1.6); ctx.stroke();
      ctx.fillStyle = '#fff59d';
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 / 8) * i;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 270 * t, Math.sin(a) * 270 * t, 10, 0, Math.PI * 2); ctx.fill();
      }
    } else if (ef.type === 'lightchaser_sword') {
      const dropY = -280 * (1 - Math.min(1, t * 2.5));
      ctx.translate(0, dropY);
      ctx.fillStyle = 'rgba(255, 213, 79, 0.5)';
      ctx.beginPath(); ctx.moveTo(0, 80); ctx.lineTo(-36, -180); ctx.lineTo(36, -180); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(0, 70); ctx.lineTo(-15, -170); ctx.lineTo(15, -170); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(-58, -185, 116, 16);
      ctx.fillRect(-10, -240, 20, 55);
    } else if (ef.type === 'void_galaxy') {
      ctx.rotate(-t * 8);
      for (let arm = 0; arm < 4; arm++) {
        ctx.rotate(Math.PI / 2);
        ctx.strokeStyle = arm % 2 === 0 ? '#e040fb' : '#00e5ff';
        ctx.lineWidth = 7;
        ctx.beginPath();
        for (let r = 10; r < 200; r += 8) {
          const ang = r * 0.04;
          if (r === 10) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
          else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        }
        ctx.stroke();
      }
    } else if (ef.type === 'chaos_blades') {
      for (let i = 0; i < 12; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 / 12) * i + t * 2);
        const dist = 40 + t * 230;
        ctx.translate(dist, 0);
        ctx.fillStyle = i % 2 === 0 ? '#ff1744' : '#d500f9';
        ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(-14, -7); ctx.lineTo(-8, 0); ctx.lineTo(-14, 7); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    } else if (ef.type === 'gloves_fist') {
      ctx.rotate(ef.angle || 0);
      const punchX = 40 + t * 150;
      ctx.translate(punchX, 0);
      ctx.fillStyle = 'rgba(255, 23, 68, 0.6)';
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-28, -32, 64, 64, 16); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(10, 0, 54, -0.9, 0.9); ctx.stroke();
    } else if (ef.type === 'railgun_orbital') {
      const w = 72 * (1 - t * 0.6);
      ctx.fillStyle = 'rgba(0, 229, 255, 0.5)';
      ctx.fillRect(-w, -450, w * 2, 500);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-w * 0.4, -450, w * 0.8, 500);
      ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, 0, w * 1.5, w * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (ef.type === 'twinlance_meteor') {
      const mx = (1 - t) * 180;
      const my = -(1 - t) * 320;
      ctx.translate(mx, my);
      ctx.rotate(2.1);
      const grad = ctx.createLinearGradient(0, 0, -240, 0);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.3, '#00e5ff');
      grad.addColorStop(1, 'rgba(213, 0, 249, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(-240, -26); ctx.lineTo(-240, 26); ctx.closePath(); ctx.fill();
    } else if (ef.type === 'amaterasu_sun') {
      ctx.rotate(t * 3);
      const rad = 230 * Math.min(1, t * 2);
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ff6f00'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, rad * 0.72, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 / 12) * i;
        ctx.fillStyle = 'rgba(255, 213, 79, 0.65)';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rad * 0.75, Math.sin(a) * rad * 0.75);
        ctx.lineTo(Math.cos(a - 0.12) * (rad + 45), Math.sin(a - 0.12) * (rad + 45));
        ctx.lineTo(Math.cos(a) * (rad + 75), Math.sin(a) * (rad + 75));
        ctx.lineTo(Math.cos(a + 0.12) * (rad + 45), Math.sin(a + 0.12) * (rad + 45));
        ctx.closePath(); ctx.fill();
      }
    } else if (ef.type === 'frost_cocytus') {
      ctx.rotate(t * 2.5);
      const rad = 265 * Math.min(1, t * 2.2);
      ctx.strokeStyle = '#84ffff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.fillStyle = 'rgba(0, 229, 255, 0.45)';
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(rad, 0); ctx.lineTo(0, 16); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(rad * 0.5, 0); ctx.lineTo(rad * 0.75, -28); ctx.moveTo(rad * 0.5, 0); ctx.lineTo(rad * 0.75, 28); ctx.stroke();
      }
    } else if (ef.type === 'grimoire_apocalypse') {
      ctx.rotate(-t * 2);
      const rad = 250 * Math.min(1, t * 2);
      ctx.strokeStyle = '#ea80fc'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
      for (let tri = 0; tri < 2; tri++) {
        ctx.rotate(tri * (Math.PI / 3));
        ctx.beginPath();
        for (let p = 0; p < 3; p++) {
          const a = (Math.PI * 2 / 3) * p;
          if (p === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath(); ctx.stroke();
      }
    }

    ctx.restore();
  }

  ctx.restore();
}

function drawUltCutin() {
  if (!ultCutin || ultCutin.timer <= 0) return;
  const progress = 1 - (ultCutin.timer / ultCutin.maxTimer);
  const alpha = ultCutin.timer < 12 ? ultCutin.timer / 12 : Math.min(1, (ultCutin.maxTimer - ultCutin.timer) / 6);

  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.fillStyle = 'rgba(10, 15, 30, 0.85)';
  ctx.beginPath();
  ctx.moveTo(0, 290); ctx.lineTo(canvas.width, 240);
  ctx.lineTo(canvas.width, 410); ctx.lineTo(0, 460);
  ctx.closePath(); ctx.fill();

  ctx.strokeStyle = ultCutin.color || '#ffd54f';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const yOff = 250 + i * 12;
    ctx.beginPath(); ctx.moveTo(0, yOff + 40); ctx.lineTo(canvas.width, yOff - 10); ctx.stroke();
  }

  const slideX = (1 - Math.min(1, progress * 3)) * 120;
  ctx.font = '68px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ultCutin.icon, 95 - slideX, 365);

  ctx.textAlign = 'left';
  ctx.font = '900 13px sans-serif';
  ctx.fillStyle = '#00e5ff';
  ctx.fillText('ULTIMATE SKILL ACTIVATED!!', 148 + slideX, 330);

  ctx.font = '900 22px sans-serif';
  ctx.fillStyle = '#000';
  ctx.fillText(ultCutin.name, 150 + slideX, 368);
  ctx.fillStyle = ultCutin.color || '#ffd54f';
  ctx.fillText(ultCutin.name, 148 + slideX, 366);

  ctx.restore();
}

function draw() {
  if (gameState !== 'playing') return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const shakeX = cameraShake > 0 ? (Math.random() - 0.5) * cameraShake * 2.2 : 0;
  const shakeY = cameraShake > 0 ? (Math.random() - 0.5) * cameraShake * 2.2 : 0;

  const camX = canvas.width / 2 - player.x * 0.85 + shakeX;
  const camY = canvas.height / 2 - player.y * 0.85 + shakeY;

  ctx.save();
  ctx.translate(camX, camY);

  const sInfo = getStageInfo(selectedStage, activeStageTheme);
  document.getElementById('game-container').style.background = sInfo.theme.bgColor;

  const halfW = (typeof arenaHalfW !== 'undefined') ? arenaHalfW : 450;
  const halfH = (typeof arenaHalfH !== 'undefined') ? arenaHalfH : 450;
  const pat = (typeof activeStageLayout !== 'undefined' && activeStageLayout) ? activeStageLayout.pattern : 'grid';

  ctx.fillStyle = '#070a0e';
  ctx.fillRect(-halfW - 400, -halfH - 400, (halfW + 400) * 2, (halfH + 400) * 2);

  ctx.fillStyle = sInfo.theme.floorColor;
  ctx.fillRect(-halfW, -halfH, halfW * 2, halfH * 2);

  ctx.save();
  ctx.beginPath();
  ctx.rect(-halfW, -halfH, halfW * 2, halfH * 2);
  ctx.clip();

  if (pat === 'hex') {
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.14)';
    ctx.lineWidth = 2;
    const r = 45;
    for (let y = -halfH; y <= halfH + r; y += r * 1.5) {
      for (let x = -halfW; x <= halfW + r; x += r * 1.732) {
        const cx = x + (Math.round(y / (r * 1.5)) % 2 === 0 ? 0 : r * 0.866);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const px = cx + Math.cos(a) * r;
          const py = y + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
  } else if (pat === 'temple') {
    ctx.strokeStyle = 'rgba(255, 213, 79, 0.15)';
    ctx.lineWidth = 2;
    for (let x = -halfW; x <= halfW; x += 80) {
      ctx.beginPath(); ctx.moveTo(x, -halfH); ctx.lineTo(x, halfH); ctx.stroke();
    }
    for (let y = -halfH; y <= halfH; y += 80) {
      ctx.beginPath(); ctx.moveTo(-halfW, y); ctx.lineTo(halfW, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 213, 79, 0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 140, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 95, 0, Math.PI * 2); ctx.stroke();
  } else if (pat === 'lava') {
    ctx.strokeStyle = 'rgba(255, 87, 34, 0.28)';
    ctx.lineWidth = 3;
    for (let y = -halfH; y <= halfH; y += 110) {
      ctx.beginPath();
      ctx.moveTo(-halfW, y);
      ctx.lineTo(-halfW * 0.3, y + 25);
      ctx.lineTo(halfW * 0.2, y - 20);
      ctx.lineTo(halfW, y + 15);
      ctx.stroke();
    }
  } else if (pat === 'ice') {
    ctx.strokeStyle = 'rgba(132, 255, 255, 0.18)';
    ctx.lineWidth = 2;
    for (let x = -halfW; x <= halfW; x += 90) {
      for (let y = -halfH; y <= halfH; y += 90) {
        ctx.beginPath();
        ctx.moveTo(x, y - 35); ctx.lineTo(x + 35, y);
        ctx.lineTo(x, y + 35); ctx.lineTo(x - 35, y);
        ctx.closePath(); ctx.stroke();
      }
    }
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    for (let x = -halfW; x <= halfW; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, -halfH); ctx.lineTo(x, halfH); ctx.stroke();
    }
    for (let y = -halfH; y <= halfH; y += 60) {
      ctx.beginPath(); ctx.moveTo(-halfW, y); ctx.lineTo(halfW, y); ctx.stroke();
    }
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  [[-halfW + 30, -halfH + 30], [halfW - 30, -halfH + 30], [-halfW + 30, halfH - 30], [halfW - 30, halfH - 30]].forEach(([px, py]) => {
    ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();

  ctx.save();
  ctx.shadowColor = bossArena ? '#ff1744' : '#00e5ff';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = bossArena ? '#ff1744' : '#00e5ff';
  ctx.lineWidth = bossArena ? 8 : 5;
  ctx.strokeRect(-halfW, -halfH, halfW * 2, halfH * 2);
  ctx.restore();

  for (const w of bossWarnings) {
    const progress = 1 - (w.timer / w.maxTimer);
    ctx.save();
    ctx.fillStyle = 'rgba(255, 23, 68, 0.22)';
    ctx.beginPath(); ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 23, 68, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 23, 68, 0.35)';
    ctx.beginPath(); ctx.arc(w.x, w.y, w.radius * progress, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  if (player.forceLv > 0) {
    const fRadius = evoState.forceField ? 125 : (65 + player.forceLv * 10);
    ctx.fillStyle = evoState.forceField ? 'rgba(170, 0, 255, 0.22)' : 'rgba(0, 230, 118, 0.18)';
    ctx.beginPath(); ctx.arc(player.x, player.y, fRadius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = evoState.forceField ? '#e040fb' : '#00e676'; ctx.lineWidth = 2.5; ctx.stroke();
  }

  for (const fz of fireZones) {
    ctx.fillStyle = fz.isEvo ? 'rgba(0, 229, 255, 0.32)' : 'rgba(255, 87, 34, 0.32)';
    ctx.beginPath(); ctx.arc(fz.x, fz.y, fz.radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = fz.isEvo ? '#00e5ff' : '#ff6f00'; ctx.lineWidth = 2.5; ctx.stroke();
  }

  for (const bh of blackHoles) {
    ctx.fillStyle = bh.isEvo ? 'rgba(49, 27, 146, 0.78)' : 'rgba(18, 18, 28, 0.8)';
    ctx.beginPath(); ctx.arc(bh.x, bh.y, bh.radius, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = bh.isEvo ? '#ff1744' : '#b388ff'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.arc(bh.x, bh.y, bh.radius * 0.35, 0, Math.PI * 2); ctx.fill();
  }

  for (const g of gems) {
    ctx.fillStyle = g.isBig ? '#ffea00' : '#00e676';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5;
    const s = g.isBig ? 8 : 6;
    ctx.beginPath();
    ctx.moveTo(g.x, g.y - s); ctx.lineTo(g.x + s * 0.8, g.y);
    ctx.lineTo(g.x, g.y + s); ctx.lineTo(g.x - s * 0.8, g.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  for (const c of crates) drawCrate(c);
  for (const it of items) drawFieldItem(it);

  enemies.sort((a, b) => a.y - b.y);
  for (const e of enemies) drawEnemy(e);

  drawPlayer(player.x, player.y);
  drawUltEffects();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  if (player.guardianCount > 0) {
    const orbitRadius = evoState.guardian ? 80 : 66;
    for (let g = 0; g < player.guardianCount; g++) {
      const a = player.guardianAngle + (Math.PI * 2 / player.guardianCount) * g;
      const gx = player.x + Math.cos(a) * orbitRadius;
      const gy = player.y + Math.sin(a) * orbitRadius;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(frameCount * 0.3);
      ctx.fillStyle = evoState.guardian ? '#ff1744' : '#00e5ff';
      const r = evoState.guardian ? 16 : 12;
      ctx.beginPath();
      for (let p = 0; p < 8; p++) {
        const ang = (Math.PI * 2 / 8) * p;
        const rad = p % 2 === 0 ? r : r * 0.45;
        if (p === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  for (const d of drills) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(Math.atan2(d.vy, d.vx));
    ctx.fillStyle = d.isEvo ? 'rgba(255, 23, 68, 0.5)' : 'rgba(0, 229, 255, 0.4)';
    ctx.beginPath(); ctx.moveTo(-6, -5); ctx.lineTo(-36, 0); ctx.lineTo(-6, 5); ctx.closePath(); ctx.fill();

    ctx.fillStyle = d.isEvo ? '#ff5252' : '#80d8ff';
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -7); ctx.lineTo(-6, 0); ctx.lineTo(-10, 7); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  for (const sb of soccerBalls) {
    ctx.fillStyle = sb.isEvo ? '#d500f9' : '#80d8ff';
    ctx.beginPath(); ctx.arc(sb.x, sb.y, sb.radius + 2, 0, Math.PI * 2); ctx.fill();
  }

  for (const sl of slashes) {
    if (sl.isLightning) {
      ctx.strokeStyle = evoState.lightning ? '#00e5ff' : '#ffea00'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(sl.x - 12, sl.y - 190); ctx.lineTo(sl.x + 10, sl.y - 95); ctx.lineTo(sl.x, sl.y); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sl.x - 12, sl.y - 190); ctx.lineTo(sl.x + 10, sl.y - 95); ctx.lineTo(sl.x, sl.y); ctx.stroke();
    } else if (sl.isShockwave) {
      ctx.strokeStyle = 'rgba(255, 82, 82, 0.9)'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.radius * (1 - sl.life / sl.maxLife), 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 213, 79, 0.7)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.radius * (1 - sl.life / sl.maxLife) * 0.75, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.save();
      ctx.translate(sl.x, sl.y);
      ctx.rotate(sl.angle);
      ctx.fillStyle = sl.isFullCircle ? 'rgba(255, 23, 68, 0.45)' : (sl.color || 'rgba(128, 216, 255, 0.5)');
      ctx.beginPath();
      if (sl.isFullCircle) ctx.arc(0, 0, sl.radius, 0, Math.PI * 2);
      else { ctx.moveTo(0, 0); ctx.arc(0, 0, sl.radius, -1.0, 1.0); ctx.closePath(); }
      ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath();
      if (sl.isFullCircle) ctx.arc(0, 0, sl.radius, 0, Math.PI * 2);
      else ctx.arc(0, 0, sl.radius, -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    }
  }

  for (const b of bullets) {
    if (b.isEmoji) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.translate(b.x, b.y);
      ctx.rotate(frameCount * 0.25);
      ctx.font = (b.radius * 2) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.emoji, 0, 0);
      ctx.restore();
    } else if (b.isFrostScythe) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(frameCount * 0.42);
      ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, 0, b.radius, -1.2, 1.2); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, b.radius - 3, -1.0, 1.0); ctx.stroke();
      ctx.restore();
    } else if (b.isGrimoireOrb) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(-frameCount * 0.3);
      ctx.fillStyle = '#d500f9';
      ctx.beginPath(); ctx.arc(0, 0, b.radius, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, b.radius + 3, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    } else if (b.isBeam) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.fillStyle = b.color;
      ctx.fillRect(-36, -b.radius, 72, b.radius * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-32, -b.radius * 0.45, 64, b.radius * 0.9);
      ctx.restore();
    } else if (b.isSacredOrb) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(frameCount * 0.35);
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, b.radius, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff9c4';
      ctx.beginPath(); ctx.arc(0, 0, b.radius * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (b.isKunai) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx));
      ctx.fillStyle = b.color;
      ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-24, -3); ctx.lineTo(-24, 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-4, -4); ctx.lineTo(-10, 0); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if (b.isLance) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.fillStyle = b.color;
      ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(-45, -6); ctx.lineTo(-45, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); targetCtxLance(ctx); ctx.fill();
      ctx.restore();
    } else if (b.isWave) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.strokeStyle = b.color; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(-8, 0, b.radius, -1.1, 1.1); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(-6, 0, b.radius - 2, -0.9, 0.9); ctx.stroke();
      ctx.restore();
    } else {
      ctx.strokeStyle = b.color; ctx.lineWidth = b.radius * 1.6;
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - b.vx * 2.5, b.y - b.vy * 2.5); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.radius * 0.8, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();

  for (const eb of enemyBullets) {
    ctx.fillStyle = '#e040fb'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  ctx.textAlign = 'center';
  for (const ft of floatingTexts) {
    ctx.font = ft.isCrit ? '900 21px sans-serif' : 'bold 15px sans-serif';
    ctx.fillStyle = '#000'; ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
    ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y);
  }

  ctx.restore();

  if (comboCount >= 5 && comboTimer > 0) {
    ctx.save();
    const scale = Math.min(1.4, 1 + (comboCount / 150));
    ctx.translate(canvas.width - 75, 92);
    ctx.scale(scale, scale);
    ctx.font = '900 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000'; ctx.fillText(comboCount + ' COMBO!', 2, 2);
    ctx.fillStyle = comboCount >= 50 ? '#ff1744' : '#ffd54f';
    ctx.fillText(comboCount + ' COMBO!', 0, 0);
    ctx.restore();
  }

  drawOffscreenIndicators();
  drawUltCutin();

  if (screenFlash > 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, ' + (screenFlash * 0.09) + ')';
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

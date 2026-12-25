// 描画処理専用ファイル（キャラ見た目完全維持・ロビーサイズ調整・新強敵＆ボス警告サークル描画）

function drawWeaponArt(targetCtx, facingDir, weaponId, isEvoMain) {
  targetCtx.save();
  targetCtx.translate(facingDir * 8, 4);
  targetCtx.rotate(facingDir === 1 ? -0.45 : Math.PI + 0.45);

  if (weaponId === 'twinlance') {
    targetCtx.shadowColor = '#00e5ff'; targetCtx.shadowBlur = 14;
    targetCtx.strokeStyle = '#ffffff'; targetCtx.lineWidth = 3.5;
    targetCtx.beginPath(); targetCtx.moveTo(-14, 0); targetCtx.lineTo(24, 0); targetCtx.stroke();
    targetCtx.fillStyle = '#00e5ff';
    targetCtx.beginPath(); targetCtx.moveTo(34, 0); targetCtx.lineTo(18, -6); targetCtx.lineTo(18, 6); targetCtx.closePath(); targetCtx.fill();
    targetCtx.fillStyle = '#e040fb';
    targetCtx.beginPath(); targetCtx.moveTo(-24, 0); targetCtx.lineTo(-10, -5); targetCtx.lineTo(-10, 5); targetCtx.closePath(); targetCtx.fill();
  } else if (weaponId === 'lightchaser') {
    targetCtx.shadowColor = isEvoMain ? '#ffd54f' : '#ff1744'; targetCtx.shadowBlur = 14;
    targetCtx.fillStyle = '#ffd54f';
    targetCtx.fillRect(-4, -5, 4, 10);
    targetCtx.fillStyle = isEvoMain ? '#fff59d' : '#ff8a80';
    targetCtx.beginPath(); targetCtx.moveTo(0, -3.5); targetCtx.lineTo(28, 0); targetCtx.lineTo(0, 3.5); targetCtx.closePath(); targetCtx.fill();
  } else if (weaponId === 'chaos') {
    targetCtx.shadowColor = '#e040fb'; targetCtx.shadowBlur = 14;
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
    targetCtx.shadowColor = '#ff1744'; targetCtx.shadowBlur = 14;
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
  const bob = Math.abs(Math.sin(lobbyAnimTick)) * 2.0;
  const stats = getPlayerTotalStats();
  const weaponId = stats.weaponMaster.id;
  const petData = PETS[saveData.selectedPet] || PETS.dog;

  const lobbyCanvas = document.getElementById('lobbyCharCanvas');
  if (lobbyCanvas && lobbyCanvas.offsetParent !== null) {
    const lCtx = lobbyCanvas.getContext('2d');
    lCtx.clearRect(0, 0, lobbyCanvas.width, lobbyCanvas.height);

    // 光る立体ステージ台座
    lCtx.fillStyle = 'rgba(0, 229, 255, 0.25)';
    lCtx.strokeStyle = '#80d8ff'; lCtx.lineWidth = 2;
    lCtx.beginPath(); lCtx.ellipse(80, 96, 54, 12, 0, 0, Math.PI * 2); lCtx.fill(); lCtx.stroke();

    // ロビー画面のキャラクターサイズをスッキリ適正化（1.85 -> 1.25）
    renderSurvivorSprite(lCtx, 88, 72, 1.25, bob, 1, weaponId, false);
    lCtx.font = '20px sans-serif';
    lCtx.textAlign = 'center';
    lCtx.fillText(petData.icon, 46, 90 - bob * 0.7);
  }

  const equipCanvas = document.getElementById('equipCharCanvas');
  if (equipCanvas && equipCanvas.offsetParent !== null) {
    const eCtx = equipCanvas.getContext('2d');
    eCtx.clearRect(0, 0, equipCanvas.width, equipCanvas.height);

    // 装備画面用の立体台座
    eCtx.fillStyle = 'rgba(0, 229, 255, 0.25)';
    eCtx.strokeStyle = '#80d8ff'; eCtx.lineWidth = 1.5;
    eCtx.beginPath(); eCtx.ellipse(60, 82, 42, 1

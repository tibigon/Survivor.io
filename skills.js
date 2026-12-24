// スキル・イボルブ・レベルアップ画面・宝箱ルーレット・ポーズ画面専用ファイル

const SKILL_DEFS = {
  mainWeapon: { id: 'mainWeapon', cat: 'weapon', title: 'メイン武器強化', maxLv: 5, icon: '⚔️', pairIcon: () => GEAR_MASTER[player.weaponId].evoPair, desc: '装備武器の威力と攻撃数がアップ！',
    apply: () => { player.damageMult += 0.25; if (skillState.mainWeapon % 2 === 0) player.extraProjectiles += 1; } },
  droneA: { id: 'droneA', cat: 'weapon', title: 'タイプAドローン', maxLv: 5, icon: '🛸', pairIcon: '🛰️', desc: '白ミサイルを連射（タイプB★5と合体で破壊者に進化）',
    apply: () => { player.droneALv += 1; } },
  droneB: { id: 'droneB', cat: 'weapon', title: 'タイプBドローン', maxLv: 5, icon: '🛰️', pairIcon: '🛸', desc: '黒ミサイルを連射（タイプA★5と合体で破壊者に進化）',
    apply: () => { player.droneBLv += 1; } },
  boomerang: { id: 'boomerang', cat: 'weapon', title: 'ブーメラン', maxLv: 5, icon: '🪃', pairIcon: '🧲', desc: '敵を貫通して手元に戻る（★5＋磁石で磁力ダーツ進化）',
    apply: () => { player.boomerangLv += 1; } },
  brick: { id: 'brick', cat: 'weapon', title: 'レンガ', maxLv: 5, icon: '🧱', pairIcon: '❤️', desc: '頭上に投げて落下ダメージ（★5＋フィットネスでダンベル進化）',
    apply: () => { player.brickLv += 1; } },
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
    apply: () => { player.maxHp += 35; player.hp = Math.min(player.maxHp, player.hp + 50 * player.healMult); } },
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
  const wp = GEAR_MASTER[player.weaponId];
  if (skillState.mainWeapon >= 5 && skillState[wp.evoPair] >= 1 && !evoState.mainWeapon) {
    evos.push({
      id: 'evo_main', cat: 'evo', title: `【EVO】${wp.evoName}`, icon: wp.evoIcon,
      desc: `${wp.name}が赤星覚醒！次元が違う超火力へ進化！`,
      apply: () => { evoState.mainWeapon = true; player.attackCooldown = Math.max(7, Math.floor(player.attackCooldown * 0.55)); player.damageMult += 0.4; }
    });
  }
  if (skillState.droneA >= 5 && skillState.droneB >= 5 && !evoState.destroyer) {
    evos.push({
      id: 'evo_destroyer', cat: 'evo', title: '【合体EVO】破壊者', icon: '🤖',
      desc: 'AとBが合体！ミサイルの雨を降らせる最強ドローンへ進化！',
      apply: () => { evoState.destroyer = true; skillState.droneB = 0; player.droneBLv = 0; }
    });
  }
  if (skillState.boomerang >= 5 && skillState.magnet >= 1 && !evoState.boomerang) {
    evos.push({
      id: 'evo_boomerang', cat: 'evo', title: '【EVO】磁力ダーツ', icon: '🔯',
      desc: '周囲を高速回転しながら広がる巨大手裏剣へ進化！',
      apply: () => { evoState.boomerang = true; }
    });
  }
  if (skillState.brick >= 5 && skillState.heart >= 1 && !evoState.brick) {
    evos.push({
      id: 'evo_brick', cat: 'evo', title: '【EVO】1トンダンベル', icon: '🏋️',
      desc: '8方向へ巨大な鉄アレイを飛ばしてすべてを粉砕！',
      apply: () => { evoState.brick = true; }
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

  const weighted = [...available].sort((a, b) => {
    const scoreA = (skillState[a.id] > 0 ? 0.55 : 0) + Math.random();
    const scoreB = (skillState[b.id] > 0 ? 0.55 : 0) + Math.random();
    return scoreB - scoreA;
  });

  while (choices.length < 3 && weighted.length > 0) choices.push(weighted.shift());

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
  const spinIcons = ['⚔️', '🤖', '🪃', '🧱', '⚽', '🟢', '🥏', '⚡'];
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

function openPauseModal() {
  isPaused = true;
  const wGrid = document.getElementById('pause-weapons');
  const pGrid = document.getElementById('pause-passives');
  wGrid.innerHTML = ''; pGrid.innerHTML = '';

  const wp = GEAR_MASTER[player.weaponId];
  const weaponKeys = ['mainWeapon', 'droneA', 'droneB', 'boomerang', 'brick', 'soccer', 'forceField', 'guardian', 'lightning', 'molotov', 'drill'];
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
    ・🪃ブーメラン ＋ 🧲磁石 → <b>🔯磁力ダーツ</b> ／ 🧱レンガ ＋ ❤️HP → <b>🏋️ダンベル</b><br>
    ・⚽サッカー ＋ 👟靴 → <b>🔮量子ボール</b> ／ 🟢結界 ＋ ❤️HP → <b>🟣死神の領域</b><br>
    ・🥏円盤 ＋ 🔋弾倉 → <b>🔥ディフェンサー</b> ／ ⚡落雷 ＋ 🧲磁石 → <b>🌩️サンダー</b>
  `;
  document.getElementById('pause-modal').style.display = 'flex';
}

function closePauseModal() {
  document.getElementById('pause-modal').style.display = 'none';
  isPaused = false;
}

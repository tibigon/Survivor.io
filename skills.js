// スキル選択・進化・宝箱ルーレット・一時停止管理（元の星マークUI復元＋フリーズ防止）

const SKILL_POOL = [
  { id: 'mainWeapon', type: 'active', name: 'メイン武器強化', icon: '⚔️', maxLv: 5, desc: '装備中のメイン武器の攻撃力・発射数UP' },

  { id: 'guardian', type: 'active', name: 'ガーディアン', icon: '🌀', maxLv: 5, evoName: 'ディフェンダー', evoIcon: '🔴', evoPair: 'exoBracer', desc: '周囲を回転する刃（強化外骨骼で赤進化）' },
  { id: 'lightning', type: 'active', name: '雷発生器', icon: '⚡', maxLv: 5, evoName: '狂雷バッテリー', evoIcon: '🌩️', evoPair: 'rapid', desc: 'ランダムな敵に落雷（エネルギーキューブで進化）' },
  { id: 'molotov', type: 'active', name: '火炎瓶', icon: '🔥', maxLv: 5, evoName: '青い炎の海', evoIcon: '💠', evoPair: 'oilBond', desc: '地面に炎の海を展開（成金オイルで青炎進化）' },
  { id: 'drill', type: 'active', name: 'ドリルショット', icon: '🔩', maxLv: 5, evoName: 'ホイッスルアロー', evoIcon: '🚀', evoPair: 'ammoThruster', desc: '壁を反射する高速ドリル（弾薬推進器で追尾進化）' },
  { id: 'droneA', type: 'active', name: 'ドローンA型', icon: '🛸', maxLv: 5, evoName: '破壊者(合体)', evoIcon: '🤖', evoPair: 'droneB', desc: '自動追尾ミサイル（B型と合体で破壊者進化！）' },
  { id: 'droneB', type: 'active', name: 'ドローンB型', icon: '🛰️', maxLv: 5, evoName: '破壊者(合体)', evoIcon: '🤖', evoPair: 'droneA', desc: '自動追尾ミサイル（A型と合体で破壊者進化！）' },
  { id: 'boomerang', type: 'active', name: 'ブーメラン', icon: '🪃', maxLv: 5, evoName: '磁力ダーツ', evoIcon: '🔯', evoPair: 'magnet', desc: '戻ってくる刃（強力マグネットで巨大化進化）' },
  { id: 'brick', type: 'active', name: 'レンガ', icon: '🧱', maxLv: 5, evoName: '1トン鉄アレイ', evoIcon: '🏋️', evoPair: 'heart', desc: '頭上に投げて落下攻撃（フィットネスガイドで進化）' },
  { id: 'soccer', type: 'active', name: 'サッカーボール', icon: '⚽', maxLv: 5, evoName: '量子ボール', evoIcon: '🟣', evoPair: 'sportShoes', desc: '画面内を高速バウンド（スニーカーで分裂進化）' },
  { id: 'forceField', type: 'active', name: 'フォースフィールド', icon: '🟢', maxLv: 5, evoName: '圧制の領域', evoIcon: '🟣', evoPair: 'roninArmor', desc: '周囲の敵に持続ダメージ＆鈍足（浪人の鎧で進化）' },

  { id: 'rapid', type: 'passive', name: 'エネルギーキューブ', icon: '🧊', maxLv: 5, desc: '全武器の攻撃クールダウン短縮' },
  { id: 'might', type: 'passive', name: '強力銃弾', icon: '💥', maxLv: 5, desc: '全攻撃のダメージ +15%' },
  { id: 'heart', type: 'passive', name: 'フィットネスガイド', icon: '❤️', maxLv: 5, desc: '最大HP +25% ＆ 即時回復' },
  { id: 'xpScroll', type: 'passive', name: '王の巻物', icon: '📜', maxLv: 5, desc: '獲得経験値 +15%' },
  { id: 'oilBond', type: 'passive', name: '成金オイル', icon: '💰', maxLv: 5, desc: '獲得コイン +30%' },
  { id: 'ammoThruster', type: 'passive', name: '弾薬推進器', icon: '🚀', maxLv: 5, desc: '弾丸の飛行速度 +15%' },
  { id: 'magnet', type: 'passive', name: '強力マグネット', icon: '🧲', maxLv: 5, desc: 'アイテム回収範囲 +35%' },
  { id: 'roninArmor', type: 'passive', name: '浪人の鎧', icon: '🛡️', maxLv: 5, desc: '被ダメージ -10%' },
  { id: 'exoBracer', type: 'passive', name: '強化外骨骼', icon: '🦾', maxLv: 5, desc: '攻撃の持続時間・効果範囲 +15%' },
  { id: 'sportShoes', type: 'passive', name: 'スニーカー', icon: '👟', maxLv: 5, desc: '移動速度 +10%' }
];

function getMainWeaponMeta() {
  if (typeof GEAR_MASTER !== 'undefined' && player && player.weaponId && GEAR_MASTER[player.weaponId]) {
    return GEAR_MASTER[player.weaponId];
  }
  return { id: 'kunai', name: 'クナイ', icon: '🗡️', evoName: '幽霊手裏剣', evoIcon: '💠', evoPair: 'xpScroll' };
}

function getPairIcon(pairId) {
  const found = SKILL_POOL.find(s => s.id === pairId);
  return found ? found.icon : '✨';
}

function renderStars(nextLv, isEvo) {
  if (isEvo) {
    return '<span style="color:#ff1744; font-size:12px; letter-spacing:1px;">★★★★★</span>';
  }
  let s = '';
  for (let i = 1; i <= 5; i++) {
    s += i <= nextLv ? '<span style="color:#ffd54f;">★</span>' : '<span style="color:#546e7a;">☆</span>';
  }
  return '<span style="font-size:12px; letter-spacing:1px;">' + s + '</span>';
}

function getAvailableSkillChoices(count = 3) {
  const candidates = [];
  const mainMeta = getMainWeaponMeta();

  SKILL_POOL.forEach(sk => {
    const curLv = skillState[sk.id] || 0;

    if (sk.id === 'mainWeapon') {
      if (!evoState.mainWeapon) {
        const pairLv = skillState[mainMeta.evoPair] || 0;
        if (curLv >= 5 && pairLv >= 1) {
          candidates.push({
            ...sk,
            name: mainMeta.evoName || '究極武器',
            icon: mainMeta.evoIcon || '🌟',
            desc: '【究極進化】限界突破した真の力を解放！',
            nextLv: 6,
            isEvo: true
          });
        } else if (curLv < 5) {
          candidates.push({
            ...sk,
            name: mainMeta.name,
            icon: mainMeta.icon || '⚔️',
            pairIcon: getPairIcon(mainMeta.evoPair),
            nextLv: curLv + 1,
            isEvo: false
          });
        }
      }
      return;
    }

    const evoKey = (sk.id === 'droneA' || sk.id === 'droneB') ? 'destroyer' : sk.id;
    if (sk.type === 'active' && !evoState[evoKey]) {
      const pairLv = skillState[sk.evoPair] || 0;
      const canEvo = (sk.id === 'droneA' || sk.id === 'droneB')
        ? ((skillState.droneA || 0) >= 5 && (skillState.droneB || 0) >= 5)
        : (curLv >= 5 && pairLv >= 1);

      if (canEvo) {
        candidates.push({
          ...sk,
          name: sk.evoName,
          icon: sk.evoIcon,
          desc: '【赤進化】条件達成！超強力な進化武器へ覚醒！',
          nextLv: 6,
          isEvo: true
        });
        return;
      }
    }

    if (curLv < sk.maxLv) {
      candidates.push({
        ...sk,
        pairIcon: sk.evoPair ? getPairIcon(sk.evoPair) : null,
        nextLv: curLv + 1,
        isEvo: false
      });
    }
  });

  if (candidates.length === 0) {
    return [
      { id: 'bonus_meat', name: '特上ステーキ', icon: '🍖', desc: 'HPを50%回復する', nextLv: 1, isEvo: false },
      { id: 'bonus_gold', name: '黄金の財宝', icon: '🪙', desc: 'バトルコイン +200 ＆ 💎 +20 獲得', nextLv: 1, isEvo: false }
    ];
  }

  candidates.sort(() => Math.random() - 0.5);
  candidates.sort((a, b) => (b.isEvo ? 1 : 0) - (a.isEvo ? 1 : 0));
  return candidates.slice(0, count);
}

function applySkillChoice(choice) {
  playSE('levelup');
  const id = choice.id;

  if (id === 'bonus_meat') {
    player.hp = Math.min(player.maxHp, player.hp + Math.floor(player.maxHp * 0.5));
    return;
  }
  if (id === 'bonus_gold') {
    battleCoins += 200;
    battleGems += 20;
    return;
  }

  if (choice.isEvo) {
    if (id === 'mainWeapon') {
      evoState.mainWeapon = true;
      player.baseDamage = Math.floor(player.baseDamage * 1.45);
      player.attackCooldown = Math.max(8, Math.floor(player.attackCooldown * 0.8));
    } else if (id === 'droneA' || id === 'droneB') {
      evoState.destroyer = true;
    } else {
      evoState[id] = true;
    }
    return;
  }

  skillState[id] = (skillState[id] || 0) + 1;
  const lv = skillState[id];

  if (id === 'mainWeapon') {
    player.baseDamage = Math.floor(player.baseDamage * 1.18);
    if (lv === 3 || lv === 5) player.extraProjectiles++;
  } else if (id === 'guardian') {
    player.guardianCount = Math.min(6, lv + 1);
  } else if (id === 'lightning') {
    player.lightningLv = lv;
  } else if (id === 'molotov') {
    player.molotovLv = lv;
  } else if (id === 'drill') {
    player.drillLv = lv;
    spawnDrill();
  } else if (id === 'droneA') {
    player.droneALv = lv;
  } else if (id === 'droneB') {
    player.droneBLv = lv;
  } else if (id === 'boomerang') {
    player.boomerangLv = lv;
  } else if (id === 'brick') {
    player.brickLv = lv;
  } else if (id === 'soccer') {
    player.soccerLv = lv;
    spawnSoccerBall();
  } else if (id === 'forceField') {
    player.forceLv = lv;
  } else if (id === 'rapid') {
    player.attackCooldown = Math.max(8, Math.floor(player.attackCooldown * 0.88));
  } else if (id === 'might') {
    player.damageMult *= 1.15;
  } else if (id === 'heart') {
    const bonusHp = Math.floor(player.maxHp * 0.25);
    player.maxHp += bonusHp;
    player.hp = Math.min(player.maxHp, player.hp + bonusHp + Math.floor(player.maxHp * 0.15));
  } else if (id === 'xpScroll') {
    player.xpMult += 0.15;
  } else if (id === 'magnet') {
    player.magnetRange = Math.floor(player.magnetRange * 1.35);
  } else if (id === 'roninArmor') {
    player.armorMult *= 0.9;
  } else if (id === 'exoBracer') {
    player.durationMult += 0.15;
  } else if (id === 'sportShoes') {
    player.speed *= 1.1;
  }
}

function openSkillModal(titleText = 'LEVEL UP！') {
  try {
    const modal = document.getElementById('skill-modal');
    const titleEl = document.getElementById('modal-title');
    const cardsEl = document.getElementById('skill-cards');

    if (!modal || !cardsEl) {
      isPaused = false;
      return;
    }

    const choices = getAvailableSkillChoices(3);
    if (!choices || choices.length === 0) {
      isPaused = false;
      return;
    }

    isPaused = true;
    if (titleEl) titleEl.innerText = titleText;
    cardsEl.innerHTML = '';

    choices.forEach(ch => {
      const card = document.createElement('div');
      card.className = 'skill-card' + (ch.isEvo ? ' evo-card' : '');
      const starsHtml = renderStars(ch.nextLv, ch.isEvo);
      const evoBadge = ch.isEvo
        ? '<span style="background:#ff1744;color:#fff;font-size:10px;padding:1px 5px;border-radius:4px;margin-left:4px;">EVOLVE</span>'
        : (ch.pairIcon ? '<span style="font-size:10px;color:#90caf9;margin-left:6px;">進化:' + ch.pairIcon + '</span>' : '');

      card.innerHTML =
        '<div class="skill-icon">' + ch.icon + '</div>' +
        '<div class="skill-info" style="flex:1;">' +
        '<h3>' + ch.name + evoBadge + '</h3>' +
        '<div>' + starsHtml + '</div>' +
        '<p style="margin-top:2px;">' + ch.desc + '</p>' +
        '</div>';
      card.onclick = () => {
        applySkillChoice(ch);
        modal.style.display = 'none';
        isPaused = false;
      };
      cardsEl.appendChild(card);
    });

    modal.style.zIndex = '9999';
    modal.style.display = 'flex';
  } catch (err) {
    console.error('レベルアップ処理エラー:', err);
    isPaused = false;
  }
}

function startChestRoulette() {
  try {
    const modal = document.getElementById('chest-modal');
    const disp = document.getElementById('roulette-display');
    const desc = document.getElementById('roulette-desc');
    if (!modal || !disp || !desc) {
      isPaused = false;
      return;
    }

    isPaused = true;
    modal.style.zIndex = '9999';
    modal.style.display = 'flex';
    const choices = getAvailableSkillChoices(1);
    const reward = choices[0];

    const icons = ['⚔️', '🌀', '⚡', '🔥', '🚀', '🤖', '💎', '🌟'];
    let ticks = 0;
    const spin = setInterval(() => {
      ticks++;
      playSE('hit');
      disp.innerText = icons[ticks % icons.length];
      if (ticks >= 14) {
        clearInterval(spin);
        disp.innerText = reward.icon;
        desc.innerHTML = '<b style="color:#ffd54f;">' + reward.name + '</b><br>' + reward.desc;
        applySkillChoice(reward);
        setTimeout(() => {
          modal.style.display = 'none';
          isPaused = false;
        }, 1100);
      }
    }, 75);
  } catch (err) {
    console.error('宝箱ルーレットエラー:', err);
    isPaused = false;
  }
}

function togglePause() {
  if (gameState !== 'playing' || isGameOver) return;
  isPaused = !isPaused;
  const modal = document.getElementById('pause-modal');
  const listEl = document.getElementById('current-skills-list');
  if (!modal) {
    isPaused = false;
    return;
  }

  if (isPaused) {
    if (listEl) {
      const activeList = [];
      SKILL_POOL.forEach(sk => {
        const lv = skillState[sk.id] || 0;
        if (lv > 0) {
          activeList.push(sk.icon + ' ' + sk.name + ' Lv.' + lv);
        }
      });
      listEl.innerHTML = '<div style="font-size:12px; color:#cfd8dc; margin:8px 0; line-height:1.6;">' +
        (activeList.length > 0 ? activeList.join(' / ') : 'スキル未取得') + '</div>';
    }
    modal.style.zIndex = '9999';
    modal.style.display = 'flex';
  } else {
    modal.style.display = 'none';
  }
}

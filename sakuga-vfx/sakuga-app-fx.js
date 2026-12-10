// Sakuga App FX: Tactile anime micro-interactions across OmniLex using window.SakugaFX.
// Fires only on user actions (zero idle animations) and automatically respects prefers-reduced-motion.
(() => {
  'use strict';

  function getFx() {
    const fx = window.SakugaFX;
    if (!fx || fx.calm) return null;
    return fx;
  }

  function navPop(el) {
    const fx = getFx();
    if (!fx || !el) return;
    const c = fx.at(el, 0.92, 0.5);
    fx.ticks(c.x - 4, c.y, { n: 3, r: 6, len: 12, dir: 0, fan: 0.45, life: 0.36 });
    fx.lines(c.x - c.w * 0.2, c.y, { n: 3, dir: Math.PI, len: 24, spread: 10, life: 0.24 });
  }

  function cardEnter(el) {
    const fx = getFx();
    if (!fx || !el) return;
    const c = fx.at(el, 0.9, 0.14);
    fx.ticks(c.x, c.y, { n: 3, r: 8, len: 14, dir: -0.75, fan: 0.42, life: 0.4 });
    fx.lines(c.x - 18, c.y + 8, { n: 3, dir: 2.6, len: 28, spread: 10, life: 0.25 });
  }

  function cardFlip(el) {
    const fx = getFx();
    if (!fx || !el) return;
    const c = fx.at(el);
    fx.puff(c.x - 10, c.y + 8, { n: 3, size: 7, vx: -16, vy: -10, life: 0.45 });
    fx.lines(c.x, c.y, { n: 4, dir: -0.4, len: 30, spread: 12, life: 0.26 });
    fx.kira(c.x + 12, c.y - 14, { r: 8, life: 0.5 });
  }

  function bookmarkToggle(el, willBeMastered) {
    const fx = getFx();
    if (!fx || !el) return;
    const c = fx.at(el);
    if (!willBeMastered) {
      fx.puff(c.x, c.y, { n: 3, size: 6, life: 0.38 });
      return;
    }
    fx.slash(c.x + 4, c.y, { len: 74, ang: -0.45, thick: 10, life: 0.36 });
    fx.ticks(c.x + 12, c.y - 12, { n: 3, r: 8, len: 13, dir: -0.8, fan: 0.45, life: 0.42 });
    fx.later(120, () => fx.kira(c.x + 16, c.y - 16, { r: 10, life: 0.55 }));
    const sfxY = c.y < 100 ? c.y + 38 : c.y - 36;
    fx.sfx('pon', c.x + 14, sfxY, { size: 76, rot: -0.1, life: 0.72, ...fx.hollow() });
  }

  function soundPulse(el, withWord = false) {
    const fx = getFx();
    if (!fx || !el) return;
    const c = fx.at(el);
    fx.ring(c.x, c.y, { rx: Math.min(28, c.w * 0.42 + 6), ry: Math.min(18, c.h * 0.25 + 4), life: 0.38, w: 3 });
    fx.ticks(c.x + c.w * 0.32, c.y - c.h * 0.28, { n: 3, r: 6, len: 11, dir: -0.75, fan: 0.45, life: 0.35 });
    if (withWord) {
      const sfxY = c.y < 95 ? c.y + 42 : c.y - 40;
      fx.sfx('kachi', c.x + 16, sfxY, { size: 76, rot: -0.08, life: 0.65, ...fx.hollow() });
    }
  }

  function formulaHighlight(el) {
    const fx = getFx();
    if (!fx || !el) return;
    const c = fx.at(el, 0.94, 0.25);
    fx.ticks(c.x, c.y, { n: 3, r: 6, len: 12, dir: -0.85, fan: 0.4, life: 0.36 });
    fx.kira(c.x - 8, c.y, { r: 8, life: 0.48 });
  }

  function gameHit(arenaEl, streak = 1, isCrit = false, skillLevel = 1) {
    const fx = getFx();
    if (!fx || !arenaEl) return;
    const c = fx.at(arenaEl, 0.72, 0.46);
    const sfxY = c.y < 105 ? c.y + 44 : c.y - 44;
    fx.kira(c.x, c.y - 16, { r: 12 + skillLevel * 1.5, life: 0.52 });
    fx.ticks(c.x, c.y, { n: 5 + Math.min(4, skillLevel - 1), r: 22, len: 18, dir: -0.9, fan: 0.6, life: 0.42 });
    fx.slash(c.x, c.y, { len: 74 + skillLevel * 8, ang: -0.42, thick: 10 + skillLevel, life: 0.34 });
    if (skillLevel >= 2) {
      fx.slash(c.x, c.y, { len: 70 + skillLevel * 7, ang: 0.48, thick: 9 + skillLevel, life: 0.34 });
    }
    if (skillLevel >= 4) {
      fx.later(80, () => fx.kira(c.x - 36, c.y - 30, { r: 13, life: 0.55 }));
      fx.later(140, () => fx.kira(c.x + 34, c.y + 18, { r: 12, life: 0.55 }));
    }
    if (skillLevel >= 5) {
      fx.ring(c.x, c.y, { rx: 64, ry: 64, life: 0.46, w: 5 });
    }
    if (isCrit || streak >= 2 || skillLevel >= 2) {
      fx.burst(c.x, c.y, { r: 54 + skillLevel * 6, spikes: 11 + skillLevel, life: 0.36 });
      fx.shards(c.x, c.y, { n: 7 + skillLevel * 2, speed: 220 + skillLevel * 15, size: 7, life: 0.65, arc: Math.PI * 1.5, grav: 280 });
      fx.puff(c.x, c.y + 8, { n: 4, size: 9, vx: -28, vy: -18, life: 0.44 });
      fx.sfx(skillLevel >= 4 || streak >= 3 ? 'zuza' : 'don', c.x - 10, sfxY, {
        size: skillLevel >= 5 ? 128 : isCrit ? 112 : 96,
        rot: -0.08,
        life: 0.78,
      });
    }
  }

  function gameSkillUp(arenaEl) {
    const fx = getFx();
    if (!fx || !arenaEl) return;
    const c = fx.at(arenaEl, 0.16, 0.44);
    fx.ring(c.x, c.y, { rx: 36, ry: 36, life: 0.46, w: 4 });
    fx.kira(c.x - 22, c.y - 26, { r: 12, life: 0.62 });
    fx.later(90, () => fx.kira(c.x + 26, c.y - 18, { r: 13, life: 0.62 }));
    fx.sfx('pon', c.x + 24, Math.max(88, c.y - 44), { size: 88, rot: -0.06, life: 0.72, ...fx.hollow() });
  }

  function gameBossIntro(arenaEl) {
    const fx = getFx();
    if (!fx || !arenaEl) return;
    const c = fx.at(arenaEl, 0.80, 0.34);
    fx.ticks(c.x, c.y + 16, { n: 4, r: 24, len: 16, dir: -1.1, fan: 0.6, life: 0.48 });
    fx.sfx('gogo', c.x - 16, Math.max(96, c.y), { size: 112, rot: -0.06, life: 1.05 });
  }

  function gameFreeze(arenaEl) {
    const fx = getFx();
    if (!fx || !arenaEl) return;
    const c = fx.at(arenaEl, 0.65, 0.50);
    const sfxY = Math.max(96, c.y - 44);
    fx.shards(c.x, c.y, { n: 9, speed: 190, size: 7, life: 0.62, arc: Math.PI * 1.6, grav: 220 });
    fx.kira(c.x - 18, c.y - 22, { r: 14, life: 0.65 });
    fx.later(90, () => fx.kira(c.x + 22, c.y + 10, { r: 10, life: 0.55 }));
    fx.sfx('kachi', c.x, sfxY, { size: 92, rot: -0.08, life: 0.75, ...fx.hollow() });
  }

  function gameHint(targetEl) {
    const fx = getFx();
    if (!fx || !targetEl) return;
    const c = fx.at(targetEl, 0.5, 0.25);
    const sfxY = Math.max(92, c.y - 34);
    fx.kira(c.x, c.y, { r: 11, life: 0.55 });
    fx.sfx('pon', c.x + 18, sfxY, { size: 78, rot: -0.08, life: 0.65, ...fx.hollow() });
  }

  function gameShieldBlock(arenaEl) {
    const fx = getFx();
    if (!fx || !arenaEl) return;
    const c = fx.at(arenaEl, 0.16, 0.54);
    const sfxY = Math.max(96, c.y - 42);
    fx.ring(c.x + 12, c.y, { rx: 38, ry: 48, life: 0.44, w: 4 });
    fx.ticks(c.x + 22, c.y - 12, { n: 5, r: 22, len: 16, dir: -0.5, fan: 0.7, life: 0.44 });
    fx.sfx('pon', c.x + 28, sfxY, { size: 96, rot: -0.06, life: 0.75, ...fx.hollow() });
  }

  function gameEnemyHit(arenaEl) {
    const fx = getFx();
    if (!fx || !arenaEl) return;
    const c = fx.at(arenaEl, 0.16, 0.54);
    const sfxY = Math.max(96, c.y - 48);
    fx.burst(c.x + 10, c.y, { r: 54, spikes: 11, life: 0.36 });
    fx.lines(c.x + 26, c.y, { n: 5, dir: Math.PI, len: 46, spread: 24, life: 0.3 });
    fx.sfx('don', c.x + 36, sfxY, { size: 116, rot: -0.1, life: 0.85 });
  }

  function gameDefeat(heroEl) {
    const fx = getFx();
    if (!fx || !heroEl) return;
    const c = fx.at(heroEl, 0.5, 0.42);
    fx.puff(c.x - 16, c.y + 10, { n: 5, size: 10, vx: -34, vy: -18, life: 0.62 });
    fx.lines(c.x, c.y, { n: 6, dir: 2.8, len: 44, spread: 26, life: 0.34 });
  }

  function gameVictory(heroEl) {
    const fx = getFx();
    if (!fx || !heroEl) return;
    const c = fx.at(heroEl, 0.5, 0.35);
    fx.burst(c.x, c.y, { r: 78, spikes: 15, life: 0.44 });
    fx.shards(c.x, c.y, { n: 12, speed: 250, size: 8, life: 0.9, arc: Math.PI * 2, grav: 280 });
    fx.kira(c.x - 90, c.y - 24, { r: 13, life: 0.75 });
    fx.later(120, () => fx.kira(c.x + 95, c.y - 20, { r: 12, life: 0.7 }));
    fx.later(220, () => fx.kira(c.x + 12, c.y - 50, { r: 15, life: 0.75 }));
    const sfxY = c.y < 120 ? c.y + 52 : c.y - 54;
    fx.sfx('don', c.x + 10, sfxY, { size: 144, rot: -0.1, life: 0.95 });
  }

  // Lightweight event delegation across all views
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || !t.closest) return;

    const nav = t.closest('.nav-main-item, .stat-item[data-grammar-view], .struct-nav-item');
    if (nav) {
      navPop(nav);
      return;
    }

    const flipBtn = t.closest('.toggle-detail-btn');
    if (flipBtn) {
      cardFlip(flipBtn);
      return;
    }

    const bookmarkBtn = t.closest('.bookmark-btn');
    if (bookmarkBtn) {
      const willBeMastered = !bookmarkBtn.classList.contains('bookmarked');
      bookmarkToggle(bookmarkBtn, willBeMastered);
      return;
    }

    const speakBtn = t.closest(
      '.btn-tts-speaker, .review-tts-btn, #target-cloud-listen-btn, #game-listen-btn, #game-listen-prompt-btn'
    );
    if (speakBtn) {
      soundPulse(speakBtn, false);
      return;
    }

    const ipaCard = t.closest('.ipa-card');
    if (ipaCard) {
      soundPulse(ipaCard, true);
      return;
    }

    const tenseForm = t.closest('.tense-form');
    if (tenseForm) {
      formulaHighlight(tenseForm);
      return;
    }

    const topicCard = t.closest('.topic-card');
    if (topicCard && !t.closest('.action-btn')) {
      cardEnter(topicCard);
      return;
    }

    const videoCard = t.closest('.video-card');
    if (videoCard) {
      cardEnter(videoCard);
      return;
    }

    const quickCard = t.closest('.quick-card');
    if (quickCard) {
      cardEnter(quickCard);
    }
  });

  window.SakugaAppFX = {
    navPop,
    cardEnter,
    cardFlip,
    bookmarkToggle,
    soundPulse,
    formulaHighlight,
    gameHit,
    gameSkillUp,
    gameBossIntro,
    gameFreeze,
    gameHint,
    gameShieldBlock,
    gameEnemyHit,
    gameDefeat,
    gameVictory,
  };
})();

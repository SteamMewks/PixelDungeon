    (async function () {
      const canvas = document.getElementById('game-canvas');
      const ctx = canvas.getContext('2d');
      const miniCanvas = document.getElementById('minimap-canvas');
      const miniCtx = miniCanvas.getContext('2d');

      const hpFill = document.getElementById('hp-fill');
      const hpText = document.getElementById('hp-text');
      const mpFlamesEl = document.getElementById('mp-flames');
      const townBtn = document.getElementById('town-btn');
      const townOverlay = document.getElementById('town-overlay');
      const townGold = document.getElementById('town-gold');
      const townSellList = document.getElementById('town-sell-list');
      const sellAllBtn = document.getElementById('sell-all-btn');
      const shopHpOwned = document.getElementById('shop-hp-owned');
      const shopMpOwned = document.getElementById('shop-mp-owned');
      const buyHpBtn = document.getElementById('buy-hp-btn');
      const buyMpBtn = document.getElementById('buy-mp-btn');
      const shopFireOwned = document.getElementById('shop-fire-owned');
      const shopThunderOwned = document.getElementById('shop-thunder-owned');
      const shopBlizzardOwned = document.getElementById('shop-blizzard-owned');
      const buyFireBtn = document.getElementById('buy-fire-btn');
      const buyThunderBtn = document.getElementById('buy-thunder-btn');
      const buyBlizzardBtn = document.getElementById('buy-blizzard-btn');
      const shopHealOwned = document.getElementById('shop-heal-owned');
      const shopQuickOwned = document.getElementById('shop-quick-owned');
      const shopSlowOwned = document.getElementById('shop-slow-owned');
      const buyHealBtn = document.getElementById('buy-heal-btn');
      const buyQuickBtn = document.getElementById('buy-quick-btn');
      const buySlowBtn = document.getElementById('buy-slow-btn');
      const townDeathNotice = document.getElementById('town-death-notice');
      const townCurWeapon = document.getElementById('town-cur-weapon');
      const buySwordBtn = document.getElementById('buy-sword-btn');
      const buyAxeBtn = document.getElementById('buy-axe-btn');
      const buyBowBtn = document.getElementById('buy-bow-btn');
      const buyStaffBtn = document.getElementById('buy-staff-btn');
      const magicTargetBanner = document.getElementById('magic-target-banner');
      const magicTargetText = document.getElementById('magic-target-text');
      const magicCancelBtn = document.getElementById('magic-cancel-btn');
      const departBtn = document.getElementById('depart-btn');
      const deckOpenBtn = document.getElementById('deck-open-btn');
      const reloadBtn = document.getElementById('reload-btn');
      const useCardBtn = document.getElementById('use-card-btn');
      const useCardSub = document.getElementById('use-card-sub');
      const useOverlay = document.getElementById('use-overlay');
      const useCloseBtn = document.getElementById('use-close-btn');
      const useModalList = document.getElementById('use-modal-list');
      const devOpenBtn = document.getElementById('dev-open-btn');
      const devCloseBtn = document.getElementById('dev-close-btn');
      const devOverlay = document.getElementById('dev-overlay');
      const devStatsBox = document.getElementById('dev-stats-box');
      const devLogBox = document.getElementById('dev-log-box');
      const devHealBtn = document.getElementById('dev-heal-btn');
      const devGoldBtn = document.getElementById('dev-gold-btn');
      const devLvBtn = document.getElementById('dev-lv-btn');
      const devCardPicker = document.getElementById('dev-card-picker');
      const devNoAtkBtn = document.getElementById('dev-noatk-btn');
      const devBestiaryBtn = document.getElementById('dev-bestiary-btn');
      const bestiaryOverlay = document.getElementById('bestiary-overlay');
      const bestiaryCloseBtn = document.getElementById('bestiary-close-btn');
      const bestiaryTabs = document.getElementById('bestiary-tabs');
      const bestiaryDetail = document.getElementById('bestiary-detail');
      const devClearLogBtn = document.getElementById('dev-clear-log-btn');
      let devEnemyNoAttack = false;

      const devLogs = [];
      function devLog(msg) {
        const ts = new Date().toTimeString().slice(0, 8);
        devLogs.push(`[${ts}] ${msg}`);
        if (devLogs.length > 80) devLogs.shift();
        if (devOverlay.classList.contains('active')) {
          devLogBox.textContent = devLogs.join('\n');
          devLogBox.scrollTop = devLogBox.scrollHeight;
        }
      }
      window.addEventListener('error', (ev) => {
        devLog(`ERROR: ${ev.message}`);
      });
      const deckOverlay = document.getElementById('deck-overlay');
      const deckCloseBtn = document.getElementById('deck-close-btn');
      const deckModalGrid = document.getElementById('deck-modal-grid');
      const deckCountEl = document.getElementById('deck-count');
      const quickDeckBar = document.getElementById('quick-deck-bar');
      const expFill = document.getElementById('exp-fill');
      const lvCircle = document.getElementById('lv-circle');
      const menuOpenBtn = document.getElementById('menu-open-btn');
      const menuCloseBtn = document.getElementById('menu-close-btn');
      const menuOverlay = document.getElementById('menu-overlay');
      const statusOpenBtn = document.getElementById('status-open-btn');
      const statusCloseBtn = document.getElementById('status-close-btn');
      const statusOverlay = document.getElementById('status-overlay');
      const statusModalGrid = document.getElementById('status-modal-grid');
      const muteBtn = document.getElementById('mute-btn');
      const muteStateLabel = document.getElementById('mute-state-label');
      const minimapBox = document.getElementById('minimap-box');
      const statusEffectsBar = document.getElementById('status-effects-bar');
      const modalOverlay = document.getElementById('modal-overlay');
      const deathSummary = document.getElementById('death-summary');
      const respawnBtn = document.getElementById('respawn-btn');

      // 8-bit Web Audio Synthesizer
      let audioCtx = null;
      let isMuted = false;

      function ensureAudio() {
        if (!audioCtx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) audioCtx = new AudioCtx();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
      }

      function playTone(freq, endFreq, duration, type, gainVal) {
        if (isMuted || !audioCtx) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type || 'square';
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
        }
        gain.gain.setValueAtTime(gainVal || 0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + duration);
      }

      function sfxStance() { playTone(260, 340, 0.06, 'triangle', 0.05); }
      function sfxSwing() { playTone(520, 140, 0.11, 'sawtooth', 0.08); }
      function sfxHit() { playTone(160, 65, 0.09, 'square', 0.1); }
      function sfxHurt() { playTone(180, 75, 0.14, 'sawtooth', 0.09); }
      function sfxKill() {
        playTone(440, 660, 0.09, 'square', 0.08);
        setTimeout(() => playTone(660, 880, 0.14, 'square', 0.08), 70);
      }
      function sfxLevelUp() {
        [523, 659, 784, 1046].forEach((f, i) => {
          setTimeout(() => playTone(f, f, 0.14, 'square', 0.09), i * 85);
        });
      }
      function sfxHeal() {
        playTone(400, 820, 0.18, 'sine', 0.09);
      }
      function sfxPickup() {
        playTone(587, 880, 0.11, 'sine', 0.08);
      }
      function sfxSummon() {
        [392, 523, 659].forEach((f, i) => setTimeout(() => playTone(f, f * 1.15, 0.12, 'triangle', 0.08), i * 65));
      }

      muteBtn.addEventListener('click', () => {
        ensureAudio();
        isMuted = !isMuted;
        muteBtn.firstElementChild.innerHTML = uiIcon(isMuted ? 'mute' : 'sound') + ' サウンド';
        muteStateLabel.textContent = isMuted ? 'OFF' : 'ON';
        muteStateLabel.style.color = isMuted ? '#f87171' : '#4ade80';
      });

      function shadeHex(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const r = Math.min(255, Math.max(0, ((num >> 16) & 0xff) + Math.round(2.55 * percent)));
        const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + Math.round(2.55 * percent)));
        const b = Math.min(255, Math.max(0, (num & 0xff) + Math.round(2.55 * percent)));
        return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
      }

      function makeSprite(gridData, palette, scale) {
        const h = gridData.length;
        const w = gridData[0].length;
        const off = document.createElement('canvas');
        off.width = Math.round(w * scale);
        off.height = Math.round(h * scale);
        const octx = off.getContext('2d');
        octx.imageSmoothingEnabled = false;
        for (let y = 0; y < h; y++) {
          const row = gridData[y];
          for (let x = 0; x < w; x++) {
            const ch = row[x];
            if (ch !== '.' && palette[ch]) {
              octx.fillStyle = palette[ch];
              octx.fillRect(Math.floor(x * scale), Math.floor(y * scale), Math.ceil(scale), Math.ceil(scale));
            }
          }
        }
        return off;
      }

      // Protagonist: Female Adventurer (Embedded 3x4 RPG Maker-style Sprite Sheet, 64x64 per frame)
      const HERO_SHEET_DATA_URI = "data:image/png;base64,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";
      const charConfig = { job: 'adventurer', jobColor: '#2d5a7b' };
      const ELEMENT_NAMES = { metal: '金', fire: '炎', ice: '氷', thunder: '雷', light: '光', dark: '闇' };
      const WEAPONS = {
        dagger: {
          id: 'dagger',
          appearanceId: 'dagger',
          attackMotion: 'thrust',
          acquisition: 'starter',
          element: 'metal',
          name: '短剣',
          icon: '🗡️',
          range: 50,
          halfAngle: Math.PI / 6,
          singleTargetOnly: true,
          nonTargetMult: 0,
          stanceTime: 0.10,
          swingTime: 0.12,
          recoverTime: 0.08,
          cooldownTime: 0.45
        },
        sword: {
          id: 'sword',
          attackMotion: 'slash',
          acquisition: 'shop',
          element: 'metal',
          name: '剣',
          icon: '⚔️',
          halfAngle: Math.PI / 4,
          singleTargetOnly: false,
          nonTargetMult: 0.5,
          atkMult: 1.0,
          stanceTime: 0.14,
          swingTime: 0.16,
          recoverTime: 0.10,
          cooldownTime: 0.60
        },
        axe: {
          id: 'axe',
          appearanceId: 'axe',
          attackMotion: 'hew',
          acquisition: 'shop',
          element: 'metal',
          name: '斧',
          icon: '🪓',
          range: 65,
          halfAngle: Math.PI / 6,
          singleTargetOnly: true,
          nonTargetMult: 0,
          atkMult: 1.65,
          stanceTime: 0.22,
          swingTime: 0.20,
          recoverTime: 0.18,
          cooldownTime: 0.90
        },
        bow: {
          id: 'bow',
          appearanceId: 'bow',
          attackMotion: 'shoot',
          acquisition: 'shop',
          element: 'metal',
          name: '弓',
          icon: '🏹',
          range: 200,
          halfAngle: Math.PI / 8,
          singleTargetOnly: true,
          isRanged: true,
          nonTargetMult: 0,
          atkMult: 1.0,
          stanceTime: 0.16,
          swingTime: 0.14,
          recoverTime: 0.12,
          cooldownTime: 0.78
        },
        staff: {
          id: 'staff',
          appearanceId: 'staff',
          attackMotion: 'staffSweep',
          acquisition: 'shop',
          element: 'metal',
          name: '杖',
          icon: '🪄',
          range: 75,
          halfAngle: Math.PI / 4,
          singleTargetOnly: false,
          nonTargetMult: 0.5,
          magicBoost: 1.4,
          atkMult: 1.0,
          stanceTime: 0.14,
          swingTime: 0.16,
          recoverTime: 0.10,
          cooldownTime: 0.60
        }
      };
      const SWORD_FAMILIES = {
        sword: { label: 'バランス型', range: 94, attackMotion: 'slash' },
        longsword: { label: '射程型', range: 122, attackMotion: 'longSlash', atkMult: 1.12,
          stanceTime: 0.21, swingTime: 0.22, recoverTime: 0.17, cooldownTime: 0.73 },
        shortsword: { label: '取り回し型', range: 67, attackMotion: 'snap', atkMult: 0.79,
          stanceTime: 0.08, swingTime: 0.11, recoverTime: 0.07, cooldownTime: 0.46 }
      };
      const standardSword = WEAPONS.sword;
      for (const [family, stats] of Object.entries(SWORD_FAMILIES)) {
        for (const [element, elementName] of Object.entries(ELEMENT_NAMES)) {
          const basic = family === 'sword' && element === 'metal';
          const id = basic ? 'sword' : family + '_' + element;
          WEAPONS[id] = { ...standardSword, ...stats, id, family, element, gripId: family, bladeStyleId: family,
            name: stats.label + '剣・' + elementName, acquisition: basic ? 'shop' : 'dungeon' };
        }
      }
      const dungeonSwords = Object.values(WEAPONS).filter(w => w.acquisition === 'dungeon');
      function dungeonSword() {
        return dungeonSwords[Math.floor(Math.random() * dungeonSwords.length)].id;
      }


      const ADVENTURER_JOB = {
        id: 'adventurer',
        label: '冒険者',
        weaponName: '短剣',
        hp: 110,
        atk: 18,
        speed: 235,
        range: 50,
        crit: 0.18,
        stanceTime: 0.10,
        swingTime: 0.12,
        recoverTime: 0.08,
        cooldownTime: 0.45
      };

      const ENEMY_GRAY_PAL = { k: '#090d16', d: '#52525b', m: '#71717a', g: '#a1a1aa', l: '#d4d4d8', w: '#ffffff' };

      const SLIME_GRID = [
        '.......kkkkkk.......',
        '.....kkddddddkk.....',
        '....kdggggggggdk....',
        '...kdgllggggggddk...',
        '..kdgllwgggggggddk..',
        '..kdglgggggggggddk..',
        '.kdggggdggggdgggddk.',
        '.kdggggkggggkgggddk.',
        '.kggggggggggggggddk.',
        'kdggggggggggggggdddk',
        'kdggggddggggddggdddk',
        'kdddddddddddddddddk.',
        '.kkddddddddddkk.....',
        '...kkkkkkkkkk.......'
      ];

      const GOBLIN_GRID = [
        '......kkkkkkkk......',
        '....kkddddddddkk....',
        'kkk.kdggggggggdk.kkk',
        'kdgkkdgwgggwggdkkdgk',
        '.kkk.kdgggggggdk.kk.',
        '.....kddkllkddk.....',
        '....kkmmmmmmmmkk....',
        '...kddkmmmmmmkddk...',
        '..kdggkmmdddmkgddk..',
        '..kdggkmmmmmmkgddk..',
        '..kddk.kmmmmk.kddk..',
        '...kk..kddddk..kk...',
        '......kddkkddk......',
        '......kdg..gdk......',
        '......kdd..ddk......',
        '.....kkdd..ddkk.....',
        '.....kkkk..kkkk.....'
      ];

      const SKELETON_GRID = [
        '......kkkkkkkk......',
        '.....kddddddddk.....',
        '....kdllllllllldk...',
        '....kdlwwllllwwdk...',
        '....klkkllllkkwlk...',
        '....klkwllllwkllk...',
        '....kdlllkkllldk....',
        '.....kdlkllkldk.....',
        '......kkkkkkkk......',
        '...kkkddddddddkkk...',
        '..kmmkllkddkllkmmk..',
        '..kmmkllllllllkmmk..',
        '.km.lkllkddkllkl.mk.',
        '.k..k..kddddk..k..k.',
        '....k..kllllk..k....',
        '.......kd..dk.......',
        '......kdl..ldk......',
        '......kdl..ldk......',
        '.....kkdl..ldkk.....',
        '.....kkkk..kkkk.....'
      ];

      const ORC_GRID = [
        '.......kkkkkkkk.......',
        '.....kkddddddddkk.....',
        '....kdkggggggggkdk....',
        '....kdggwggggwggdk....',
        '...kkdggggggggggdkk...',
        '...kdkglkmmmmklgkdk...',
        '..kkddddddddddddddkk..',
        '.kmmmlmmmmmmmmmmlmmmk.',
        '.kmmmkggkmmmmkggkmmmk.',
        'kdgmmkggkmmmmkggkmmgdk',
        'kdgmmkddkmmmmkddkmmgdk',
        '.kkddk.kddddddk.kddkk.',
        '..kllk.kmmmmmmk.......',
        '..kll..kddkkddk.......',
        '.......kdg..gdk.......',
        '......kddg..gddk......',
        '......kddd..dddk......',
        '.....kkddd..dddkk.....',
        '.....kkkkk..kkkkk.....'
      ];

      const SPRITES = {
        heroSheet: null,
        slime: makeSprite(SLIME_GRID, ENEMY_GRAY_PAL, 2.6),
        goblin: makeSprite(GOBLIN_GRID, ENEMY_GRAY_PAL, 2.6),
        skeleton: makeSprite(SKELETON_GRID, ENEMY_GRAY_PAL, 2.7),
        orc: makeSprite(ORC_GRID, ENEMY_GRAY_PAL, 2.8)
      };

      const TINTED_SPRITE_CACHE = {};
      function getTintedSprite(spriteKey, tintHex) {
        const base = SPRITES[spriteKey] || SPRITES.slime;
        if (!tintHex) return base;
        const cacheKey = `${spriteKey}_${tintHex}`;
        if (TINTED_SPRITE_CACHE[cacheKey]) return TINTED_SPRITE_CACHE[cacheKey];

        const n = parseInt(tintHex.replace('#', ''), 16);
        const tr = (n >> 16) & 255;
        const tg = (n >> 8) & 255;
        const tb = n & 255;

        const off = document.createElement('canvas');
        off.width = base.width;
        off.height = base.height;
        const octx = off.getContext('2d');
        octx.drawImage(base, 0, 0);
        const imgData = octx.getImageData(0, 0, off.width, off.height);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 128) continue;
          if (d[i] <= 24 && d[i + 1] <= 24 && d[i + 2] <= 28) continue;
          d[i] = Math.min(255, (d[i] * tr) >> 8);
          d[i + 1] = Math.min(255, (d[i + 1] * tg) >> 8);
          d[i + 2] = Math.min(255, (d[i + 2] * tb) >> 8);
        }
        octx.putImageData(imgData, 0, 0);
        TINTED_SPRITE_CACHE[cacheKey] = off;
        return off;
      }

      function initHeroSprites() {
        const img = new Image();
        img.src = HERO_SHEET_DATA_URI;
        SPRITES.heroSheet = img;

      }

      // Procedural Dungeon Map (up to 16 rooms)
      const TILE = 64;

      // Pixel-Art Map Chips (16x16 native pixel art scaled crisp to 64x64)
      function makeChip(w, h, fn) {
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d');
        octx.imageSmoothingEnabled = false;
        fn(octx, w, h);
        return off;
      }

      // Embed PNGs from assets/pixel-art/png here for standalone HTML distribution.
      const MAP_CHIP_DATA_URIS = {
        stoneFloor: '{{PNG:stone-floor}}'
      };

      const MAP_CHIPS = {
        roomFloors: [],
        corridorFloors: [],
        wallFront: null,
        wallFrontMoss: null,
        wallTop: null,
        torch: null
      };

      function initMapChips() {
        // 4 Room Stone Floor variations (16x16 pixel art)
        const floorPal = {
          base: '#2b3344',
          mid:  '#313a4d',
          hi:   '#3b465c',
          seam: '#1e2433',
          moss: '#2f5941',
          mossHi: '#427857'
        };
        for (let v = 0; v < 4; v++) {
          MAP_CHIPS.roomFloors.push(makeChip(16, 16, (c) => {
            c.fillStyle = floorPal.base;
            c.fillRect(0, 0, 16, 16);
            // Cobblestone blocks
            const stones = [
              [0, 0, 8, 8], [8, 0, 8, 8],
              [0, 8, 8, 8], [8, 8, 8, 8]
            ];
            stones.forEach(([sx, sy, sw, sh], idx) => {
              c.fillStyle = ((idx + v) % 2 === 0) ? floorPal.mid : floorPal.base;
              c.fillRect(sx + 1, sy + 1, sw - 2, sh - 2);
              c.fillStyle = floorPal.hi;
              c.fillRect(sx + 1, sy + 1, sw - 3, 1);
              c.fillStyle = floorPal.seam;
              c.fillRect(sx, sy + sh - 1, sw, 1);
              c.fillRect(sx + sw - 1, sy, 1, sh);
            });
            // Natural pixel details per variant
            if (v === 1) {
              // Tiny crack
              c.fillStyle = floorPal.seam;
              c.fillRect(4, 3, 2, 1); c.fillRect(5, 4, 2, 1); c.fillRect(11, 11, 2, 1);
            } else if (v === 2) {
              // Subtle moss tuft
              c.fillStyle = floorPal.moss;
              c.fillRect(2, 12, 3, 2); c.fillRect(10, 2, 2, 2);
              c.fillStyle = floorPal.mossHi;
              c.fillRect(3, 12, 1, 1);
            } else if (v === 3) {
              // Pebbles
              c.fillStyle = floorPal.hi;
              c.fillRect(3, 5, 1, 1); c.fillRect(12, 10, 2, 1);
              c.fillStyle = floorPal.seam;
              c.fillRect(12, 11, 2, 1);
            }
          }));
        }

        // Keep the generated floor until the replacement PNG loads at its native size.
        const stoneFloor = new Image();
        stoneFloor.onload = () => {
          if (stoneFloor.naturalWidth === 16 && stoneFloor.naturalHeight === 16) {
            MAP_CHIPS.roomFloors[0] = stoneFloor;
          }
        };
        stoneFloor.src = MAP_CHIP_DATA_URIS.stoneFloor;

        // 2 Corridor Floor variations (16x16 darker rough flagstone)
        for (let v = 0; v < 2; v++) {
          MAP_CHIPS.corridorFloors.push(makeChip(16, 16, (c) => {
            c.fillStyle = '#222836';
            c.fillRect(0, 0, 16, 16);
            c.fillStyle = '#272f40';
            c.fillRect(1, 1, 6, 6); c.fillRect(9, 1, 6, 6);
            c.fillRect(0, 9, 4, 6); c.fillRect(5, 9, 7, 6); c.fillRect(13, 9, 3, 6);
            c.fillStyle = '#30394d';
            c.fillRect(1, 1, 4, 1); c.fillRect(5, 9, 5, 1);
            c.fillStyle = '#181d28';
            c.fillRect(0, 7, 16, 1); c.fillRect(0, 15, 16, 1);
            if (v === 1) {
              c.fillStyle = '#2c4f3b';
              c.fillRect(11, 12, 2, 2);
            }
          }));
        }

        // Wall Front (16x16 2.5D brick masonry face)
        const makeWallFront = (withMoss) => makeChip(16, 16, (c) => {
          c.fillStyle = '#384357';
          c.fillRect(0, 0, 16, 16);
          // Top cap bevel
          c.fillStyle = '#64748b';
          c.fillRect(0, 0, 16, 3);
          c.fillStyle = '#7c8ea6';
          c.fillRect(0, 0, 16, 1);
          c.fillStyle = '#1e2636';
          c.fillRect(0, 3, 16, 1);
          // Brick courses
          c.fillStyle = '#475569';
          c.fillRect(1, 5, 6, 4); c.fillRect(8, 5, 7, 4);
          c.fillRect(0, 10, 3, 4); c.fillRect(4, 10, 7, 4); c.fillRect(12, 10, 4, 4);
          c.fillStyle = '#56667d';
          c.fillRect(1, 5, 5, 1); c.fillRect(8, 5, 6, 1);
          c.fillRect(4, 10, 6, 1);
          // Mortar & base shadow
          c.fillStyle = '#1e2533';
          c.fillRect(0, 9, 16, 1);
          c.fillRect(0, 14, 16, 2);
          if (withMoss) {
            c.fillStyle = '#2d5c40';
            c.fillRect(2, 2, 3, 3); c.fillRect(3, 5, 2, 2);
            c.fillRect(11, 11, 3, 3);
            c.fillStyle = '#43825c';
            c.fillRect(2, 2, 2, 1); c.fillRect(12, 11, 1, 1);
          }
        });
        MAP_CHIPS.wallFront = makeWallFront(false);
        MAP_CHIPS.wallFrontMoss = makeWallFront(true);

        // Wall Top (dark void cap with subtle stone rim)
        MAP_CHIPS.wallTop = makeChip(16, 16, (c) => {
          c.fillStyle = '#131824';
          c.fillRect(0, 0, 16, 16);
        });
      }
      const MAP_COLS = 64;
      const MAP_ROWS = 48;
      const WORLD_W = MAP_COLS * TILE;
      const WORLD_H = MAP_ROWS * TILE;
      const MAX_ROOMS = 16;

      let grid = [];
      let rooms = [];
      let torches = [];
      let lockedRoom = null;

      function isBarrierTile(c, r) {
        if (!lockedRoom) return false;
        return lockedRoom.barriers.some(b => b.c === c && b.r === r);
      }

      function isWalkableTile(c, r) {
        if (c < 1 || r < 1 || c >= MAP_COLS - 1 || r >= MAP_ROWS - 1) return false;
        if (isBarrierTile(c, r)) return false;
        return grid[r][c] > 0;
      }

      function lockRoomWithBarrier(roomIndex) {
        const rm = rooms[roomIndex];
        if (!rm) return;
        const barriers = [];
        const seen = new Set();
        const addIfDoor = (c, r) => {
          if (c < 1 || r < 1 || c >= MAP_COLS - 1 || r >= MAP_ROWS - 1) return;
          const key = `${c},${r}`;
          if (seen.has(key)) return;
          if (grid[r][c] > 0) {
            seen.add(key);
            barriers.push({ c, r });
          }
        };
        for (let c = rm.x; c < rm.x + rm.w; c++) {
          addIfDoor(c, rm.y - 1);
          addIfDoor(c, rm.y + rm.h);
        }
        for (let r = rm.y; r < rm.y + rm.h; r++) {
          addIfDoor(rm.x - 1, r);
          addIfDoor(rm.x + rm.w, r);
        }
        lockedRoom = { roomIndex, room: rm, barriers };
        player.movePath = [];
        player.moveGoal = null;
        // Nudge player inside room if standing on a doorway barrier tile
        const pc = Math.floor(player.x / TILE);
        const pr = Math.floor(player.y / TILE);
        if (isBarrierTile(pc, pr)) {
          const toCenterAng = Math.atan2((rm.cy + 0.5) * TILE - player.y, (rm.cx + 0.5) * TILE - player.x);
          player.x += Math.cos(toCenterAng) * TILE * 0.85;
          player.y += Math.sin(toCenterAng) * TILE * 0.85;
        }
        for (const b of barriers) {
          addParticles((b.c + 0.5) * TILE, (b.r + 0.5) * TILE, '#e879f9', 6);
        }
      }

      function carveCorridor(x1, y1, x2, y2) {
        let cx = x1;
        let cy = y1;
        const horizFirst = Math.random() < 0.5;
        if (horizFirst) {
          while (cx !== x2) {
            if (grid[cy][cx] === 0) grid[cy][cx] = 2;
            if (cy + 1 < MAP_ROWS - 1 && grid[cy + 1][cx] === 0) grid[cy + 1][cx] = 2;
            cx += cx < x2 ? 1 : -1;
          }
          while (cy !== y2) {
            if (grid[cy][cx] === 0) grid[cy][cx] = 2;
            if (cx + 1 < MAP_COLS - 1 && grid[cy][cx + 1] === 0) grid[cy][cx + 1] = 2;
            cy += cy < y2 ? 1 : -1;
          }
        } else {
          while (cy !== y2) {
            if (grid[cy][cx] === 0) grid[cy][cx] = 2;
            if (cx + 1 < MAP_COLS - 1 && grid[cy][cx + 1] === 0) grid[cy][cx + 1] = 2;
            cy += cy < y2 ? 1 : -1;
          }
          while (cx !== x2) {
            if (grid[cy][cx] === 0) grid[cy][cx] = 2;
            if (cy + 1 < MAP_ROWS - 1 && grid[cy + 1][cx] === 0) grid[cy + 1][cx] = 2;
            cx += cx < x2 ? 1 : -1;
          }
        }
      }

      const player = {
        x: 0,
        y: 0,
        r: 18,
        speed: 235,
        hp: 110,
        maxHp: 110,
        mp: 5,
        maxMp: 5,
        deck: [],
        hand: [],
        atk: 18,
        critChance: 0.18,
        stanceTime: 0.13,
        swingTime: 0.16,
        recoverTime: 0.08,
        cooldownTime: 0.12,
        lv: 1,
        exp: 0,
        nextExp: 30,
        name: '冒険者',
        weaponType: 'dagger',
        ownedWeapons: { dagger: true, sword: false, axe: false, bow: false, staff: false },
        gold: 0,
        facing: 1,
        dir: 'down',
        aimAngle: 0,
        animTime: 0,
        isMoving: false,
        movePath: [],
        moveGoal: null,
        atkState: 'idle',
        atkTimer: 0,
        atkRange: 82,
        atkCooldown: 0,
        targetId: null,
        hitApplied: false,
        hurtFlash: 0,
        hurtAngle: 0,
        quickTimer: 0,
        potionCd: 0,
        potionPoisonTimer: 0,
        healCd: 0,
        healMaxCd: 6.0,
        dead: false
      };

      const MAX_ALLIES = 3;
      const SAINT_CONVERT_RATE = 1.0; // テスト用 100%
      let nextAllyId = 1;
      const allies = [];

      function createAlly(typeKey, x, y, isRising) {
        const key = (typeKey && ENEMY_TYPES[typeKey]) ? typeKey : 'slime';
        const orig = ENEMY_TYPES[key];
        const hp90 = Math.max(1, Math.round(orig.hp * 0.9));
        const atk90 = Math.max(1, Math.round(orig.atk * 0.9));
        const spd90 = Math.max(40, Math.round(orig.speed * 0.9));
        allies.push({
          id: nextAllyId++,
          typeKey: key,
          sprite: orig.sprite,
          tint: '#38bdf8',
          name: '蒼' + orig.name,
          x,
          y,
          r: orig.r,
          hp: hp90,
          maxHp: hp90,
          atk: atk90,
          speed: spd90,
          facing: 1,
          atkCd: 0,
          hitFlash: 0,
          hurtAngle: 0,
          vx: 0,
          vy: 0,
          hopTime: Math.random() * 3,
          risingTimer: isRising ? 0.75 : 0,
          atkState: 'idle',
          atkTimer: 0,
          aimAngle: 0,
          targetId: null,
          hitApplied: false
        });
      }

      function syncSaintCompanion() {
        if (charConfig.job === 'saint') {
          if (allies.length === 0 && player.x > 0) {
            createAlly('slime', player.x - 32, player.y + 12, false);
          }
        } else {
          allies.length = 0;
        }
      }

      function getCurrentJob() {
        return ADVENTURER_JOB;
      }

      function applyJobStats(resetHp) {
        const job = getCurrentJob();
        const lvBonusHp = (player.lv - 1) * 22;
        const lvBonusAtk = (player.lv - 1) * 5;
        player.maxHp = job.hp + lvBonusHp;
        player.maxMp = 5;
        if (resetHp) {
          player.hp = player.maxHp;
          player.mp = player.maxMp;
        } else {
          player.hp = Math.min(player.hp, player.maxHp);
          player.mp = Math.min(player.mp, player.maxMp);
        }
        const wp = WEAPONS[player.weaponType] || WEAPONS.dagger;
        player.atk = job.atk + lvBonusAtk;
        player.speed = job.speed;
        player.atkRange = wp.range;
        player.critChance = job.crit;
        player.stanceTime = wp.stanceTime;
        player.swingTime = wp.swingTime;
        player.recoverTime = wp.recoverTime;
        player.cooldownTime = wp.cooldownTime;
        syncSaintCompanion();
        player.name = job.label;
      }

      let nextEnemyId = 1;
      const enemies = [];
      const ENEMY_TYPES = {
        slime: { name: 'スライム', sprite: 'slime', tint: '#4ade80', hp: 42, atk: 7, speed: 68, exp: 12, gold: 8, r: 16, aggro: 220 },
        blueSlime: { name: 'ブルースライム', sprite: 'slime', tint: '#60a5fa', hp: 68, atk: 11, speed: 78, exp: 20, gold: 14, r: 17, aggro: 240 },
        goblin: { name: 'ゴブリン', sprite: 'goblin', tint: '#84cc16', hp: 95, atk: 15, speed: 95, exp: 32, gold: 24, r: 18, aggro: 270 },
        skeleton: { name: 'スケルトン', sprite: 'skeleton', tint: '#e2e8f0', hp: 135, atk: 20, speed: 105, exp: 48, gold: 38, r: 18, aggro: 290 },
        orc: { name: 'オーク', sprite: 'orc', tint: '#a3e635', hp: 210, atk: 24, speed: 78, exp: 75, gold: 55, r: 21, aggro: 300 }
      };

      const GEM_TYPES = [
        { id: 'ruby', name: 'ルビー', icon: '♦️', color: '#f43f5e', value: 22 },
        { id: 'sapphire', name: 'サファイア', icon: '🔷', color: '#3b82f6', value: 28 },
        { id: 'emerald', name: 'エメラルド', icon: '❇️', color: '#10b981', value: 35 },
        { id: 'diamond', name: 'ダイヤ', icon: '💎', color: '#e0f2fe', value: 55 }
      ];
      const ENEMY_CARD_COSTS = { slime: 1, blueSlime: 2, goblin: 2, skeleton: 3 };
      const droppedItems = [];
      let nextCardId = 1;
      const MAX_DECK = 30;
      const MAX_HAND = 3;

      function totalCardCount() {
        return player.deck.length + player.hand.length;
      }

      function shuffleArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
      }

      function drawToHand() {
        while (player.hand.length < MAX_HAND) {
          const idx = player.deck.findIndex(c => c.kind === 'magic');
          if (idx === -1) break;
          const [card] = player.deck.splice(idx, 1);
          player.hand.push(card);
        }
      }

      function addCardToDeck(card) {
        if (totalCardCount() >= MAX_DECK) return false;
        player.deck.push(card);
        if (card.kind !== 'gem') {
          drawToHand();
        }
        renderDeckUI();
        return true;
      }

      const MAGIC_SPELLS = {
        fire: { spellKey: 'fire', name: 'ファイア', icon: '🔥', mpCost: 1, price: 45, radius: 50, color: '#f97316' },
        thunder: { spellKey: 'thunder', name: 'サンダー', icon: '⚡', mpCost: 2, price: 55, range: 120, width: 22, color: '#facc15' },
        blizzard: { spellKey: 'blizzard', name: 'ブリザード', icon: '❄️', mpCost: 2, price: 55, range: 100, halfAngle: Math.PI / 12, color: '#38bdf8' },
        heal: { spellKey: 'heal', name: 'ヒール', icon: '💚', mpCost: 1, price: 45, radius: 36, color: '#4ade80' },
        quick: { spellKey: 'quick', name: 'クイック', icon: '💨', mpCost: 1, price: 45, radius: 36, color: '#22d3ee' },
        slow: { spellKey: 'slow', name: 'スロウ', icon: '⏳', mpCost: 1, price: 45, radius: 42, color: '#a855f7' }
      };
      const MAGIC_KEYS = Object.keys(MAGIC_SPELLS);
      let selectedHandUid = null;
      let magicTargeting = null;
      let potionTargeting = null;
      const activeCasts = [];
      const magicEffects = [];
      const projectiles = [];

      function cancelMagicTargeting() {
        magicTargeting = null;
        potionTargeting = null;
        magicTargetBanner.classList.remove('active');
        renderDeckUI();
      }
      magicCancelBtn.addEventListener('click', () => {
        ensureAudio();
        cancelMagicTargeting();
      });

      function makeMagicCard(spellKey) {
        const sp = MAGIC_SPELLS[spellKey];
        return { uid: nextCardId++, kind: 'magic', spellKey: sp.spellKey, name: sp.name, icon: sp.icon, mpCost: sp.mpCost };
      }

      function initStarterDeck() {
        player.deck = [];
        player.hand = [];
        addCardToDeck(makeMagicCard('fire'));
        addCardToDeck(makeMagicCard('thunder'));
        addCardToDeck(makeMagicCard('blizzard'));
        addCardToDeck({ uid: nextCardId++, kind: 'hp_pot', name: 'HPポーション', icon: '🧪', mpCost: 0 });
        addCardToDeck({ uid: nextCardId++, kind: 'hp_pot', name: 'HPポーション', icon: '🧪', mpCost: 0 });
        addCardToDeck({ uid: nextCardId++, kind: 'mp_pot', name: 'マナポーション', icon: '🔥', mpCost: 0 });
      }

      function spawnDrop(x, y, kind, payload) {
        const ang = Math.random() * Math.PI * 2;
        const dist = 10 + Math.random() * 14;
        droppedItems.push({
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist,
          kind,
          payload,
          bobTime: Math.random() * 4,
          life: 45
        });
      }

      function useHandCard(cardUid) {
        ensureAudio();
        if (player.dead || townOverlay.classList.contains('active')) return;
        const idx = player.hand.findIndex(c => c.uid === cardUid);
        if (idx === -1) return;
        const card = player.hand[idx];

        if (card.kind === 'hp_pot') {
          if (player.hp >= player.maxHp) {
            addPopup(player.x, player.y - 28, 'HP満タン', '#86efac', 12);
            return;
          }
          const healAmt = Math.round(player.maxHp * 0.45);
          player.hp = Math.min(player.maxHp, player.hp + healAmt);
          player.hand.splice(idx, 1);
          sfxHeal();
          addPopup(player.x, player.y - 28, `+${healAmt} HP`, '#4ade80', 15);
          addParticles(player.x, player.y, '#4ade80', 12);
          allies.forEach(al => {
            if (al.hp > 0 && al.hp < al.maxHp) {
              const alHeal = Math.round(al.maxHp * 0.4);
              al.hp = Math.min(al.maxHp, al.hp + alHeal);
              addPopup(al.x, al.y - 22, `+${alHeal}`, '#4ade80', 13);
            }
          });
        } else if (card.kind === 'mp_pot') {
          if (player.mp >= player.maxMp) {
            addPopup(player.x, player.y - 28, 'MP満タン', '#7dd3fc', 12);
            return;
          }
          player.mp = player.maxMp;
          player.hand.splice(idx, 1);
          sfxHeal();
          addPopup(player.x, player.y - 28, 'MP全回復！', '#38bdf8', 15);
          addParticles(player.x, player.y, '#38bdf8', 14);
        } else if (card.kind === 'enemy_card') {
          if (allies.length >= MAX_ALLIES) {
            addPopup(player.x, player.y - 30, `味方は最大${MAX_ALLIES}体まで`, '#fca5a5', 13);
            return;
          }
          if (player.mp < card.mpCost) {
            addPopup(player.x, player.y - 30, '青い炎(MP)が足りない！', '#38bdf8', 13);
            return;
          }
          player.mp -= card.mpCost;
          player.hand.splice(idx, 1);
          const sx = player.x + (Math.random() - 0.5) * 32;
          const sy = player.y + 18;
          createAlly(card.enemyKey, sx, sy, true);
          sfxSummon();
          addParticles(sx, sy, '#38bdf8', 18);
          addPopup(sx, sy - 28, `${card.name}召喚！`, '#7dd3fc', 14);
        } else if (card.kind === 'weapon') {
          const nextWp = WEAPONS[card.weaponKey];
          if (!nextWp) return;
          if (player.weaponType === card.weaponKey) {
            addPopup(player.x, player.y - 28, `${nextWp.name}は装備中`, '#fde047', 13);
            return;
          }
          const prevWp = WEAPONS[player.weaponType] || WEAPONS.dagger;
          player.weaponType = card.weaponKey;
          player.ownedWeapons[card.weaponKey] = true;
          applyJobStats(false);
          // Swap: replace the used weapon card in hand with the previously equipped weapon card
          const swappedCard = {
            uid: nextCardId++,
            kind: 'weapon',
            weaponKey: prevWp.id,
            name: prevWp.name,
            icon: prevWp.icon,
            mpCost: 0
          };
          player.hand.splice(idx, 1, swappedCard);
          selectedHandUid = swappedCard.uid;
          sfxPickup();
          addPopup(player.x, player.y - 28, `${nextWp.name}に持ち替え！`, '#fde047', 14);
          addParticles(player.x, player.y, '#fde047', 12);
          renderDeckUI();
          updateHud();
          return;
        } else if (card.kind === 'magic') {
          if (magicTargeting && magicTargeting.card.uid === card.uid) {
            cancelMagicTargeting();
            return;
          }
          if (player.mp < card.mpCost) {
            addPopup(player.x, player.y - 30, '青い炎(MP)が足りない！', '#38bdf8', 13);
            return;
          }
          pointerHold.active = false;
          magicTargeting = { card, previewX: player.x, previewY: player.y };
          magicTargetText.innerHTML = `${uiIcon('target')} 【${card.name}】発動地点をタップ（時間停止中）`;
          magicTargetBanner.classList.add('active');
          renderDeckUI();
          return;
        }

        selectedHandUid = null;
        drawToHand();
        renderDeckUI();
        updateHud();
      }

      function reloadHand() {
        ensureAudio();
        cancelMagicTargeting();
        if (player.dead || townOverlay.classList.contains('active')) return;
        if (player.mp < 1) {
          addPopup(player.x, player.y - 28, 'リロードには青い炎1必要', '#38bdf8', 13);
          return;
        }
        player.mp -= 1;
        while (player.hand.length > 0) {
          player.deck.push(player.hand.pop());
        }
        shuffleArray(player.deck);
        drawToHand();
        sfxPickup();
        addPopup(player.x, player.y - 28, '手札リロード！', '#93c5fd', 14);
        renderDeckUI();
        updateHud();
      }

      // Pivot is the hand contact point in master pixels. Angles align the art to the aim.
      const WEAPON_ART = {
        dagger: { src: '{{PNG:weapon-dagger-master}}', angle: Math.PI / 4, ...JSON.parse('{{BLADE:dagger}}') },
        axe: { src: '{{PNG:weapon-axe-master}}', angle: Math.PI / 4, ...JSON.parse('{{BLADE:axe}}') },
        staff: { src: '{{PNG:weapon-staff-master}}', angle: Math.PI / 4, ...JSON.parse('{{BLADE:staff}}') },
        bow: { src: '{{PNG:weapon-bow-master}}', angle: Math.PI / 4, pivot: [19, 9] },
      };

      for (const art of Object.values(WEAPON_ART)) {
        if (art.rects) art.radius = Math.max(...art.rects.map(([l,t,r,b]) =>
          Math.hypot(Math.max(Math.abs(l-art.pivot[0]), Math.abs(r-art.pivot[0])),
                     Math.max(Math.abs(t-art.pivot[1]), Math.abs(b-art.pivot[1])))));
      }

      // Reserved cool ramp on blades, bowstring and staff crystal (shadow, body, highlight).
      const ELEMENT_PALETTES = {
        ice: { 0x64738a: [79,143,186], 0xa4bbc6: [154,224,248], 0xdef1e9: [230,255,255] },
        thunder: { 0x64738a: [170,117,51], 0xa4bbc6: [246,202,62], 0xdef1e9: [255,248,161] },
        light: { 0x64738a: [194,166,116], 0xa4bbc6: [249,234,183], 0xdef1e9: [255,255,245] },
        dark: { 0x64738a: [55,52,92], 0xa4bbc6: [129,98,167], 0xdef1e9: [207,175,228] },
        fire: { 0x64738a: [170, 58, 47], 0xa4bbc6: [246, 134, 59], 0xdef1e9: [255, 221, 133] }
      };
      const MOTIONS = {
        slash:     { start: -0.86, end: 0.86, grip: 9, extension: 4 },
        longSlash: { start: -1.12, end: 0.94, grip: 8, extension: 5 },
        snap:      { start: -0.28, end: 0.38, grip: 7, extension: 10 },
        thrust:    { start: 0, end: 0, grip: 10, extension: 16 },
        hew:       { start: -0.7, end: 0.62, grip: 15, extension: 18 },
        staffSweep:{ start: -0.85, end: 0.85, grip: 18, extension: 20 },
        shoot:     { start: 0, end: 0, grip: 15, extension: 2 }
      };
      async function loadPart(src) {
        const image = new Image();
        image.src = src;
        await image.decode();
        return image;
      }
      const gripParts = {};
      const bladeStyles = {};
      async function loadSwordStyle(id, pivot, limits, gripURL, rootURL, middleURL, tipURL) {
        const [grip, root, middle, tip] = await Promise.all(
          [gripURL, rootURL, middleURL, tipURL].map(loadPart));
        gripParts[id] = { image: grip, pivot };
        bladeStyles[id] = { root, middle, tip, limits };
      }
      await Promise.all([
        loadSwordStyle('sword', JSON.parse('{{GRIP:sword}}'), [65, 155],
          '{{PNG:weapon-sword-grip}}', '{{PNG:weapon-sword-root}}', '{{PNG:weapon-sword-middle}}', '{{PNG:weapon-sword-tip}}'),
        loadSwordStyle('longsword', JSON.parse('{{GRIP:longsword}}'), [85, 180],
          '{{PNG:weapon-longsword-grip}}', '{{PNG:weapon-longsword-root}}', '{{PNG:weapon-longsword-middle}}', '{{PNG:weapon-longsword-tip}}'),
        loadSwordStyle('shortsword', JSON.parse('{{GRIP:shortsword}}'), [53, 105],
          '{{PNG:weapon-shortsword-grip}}', '{{PNG:weapon-shortsword-root}}', '{{PNG:weapon-shortsword-middle}}', '{{PNG:weapon-shortsword-tip}}'),
      ]);
      const swordShapes = new Map();

      // Horizontal opaque runs with identical limits in adjacent rows form one rectangle.
      function bladeRectangles(pixels, width, height) {
        const rects = [];
        let previous = new Map();
        for (let y = 0; y < height; y++) {
          const current = new Map();
          let x = 0;
          while (x < width) {
            if (!pixels[4 * (y * width + x) + 3]) { x++; continue; }
            const left = x++;
            while (x < width && pixels[4 * (y * width + x) + 3]) x++;
            const key = left + ':' + x;
            let rect = previous.get(key);
            if (rect) rect[3] = y + 1;
            else { rect = [left, y, x, y + 1]; rects.push(rect); }
            current.set(key, rect);
          }
          previous = current;
        }
        return rects;
      }

      function weaponArt(w) {
        if (!w.bladeStyleId) return WEAPON_ART[w.appearanceId];
        const grip = gripParts[w.gripId], style = bladeStyles[w.bladeStyleId];
        const motion = MOTIONS[w.attackMotion];
        const gripWidth = grip.image.width;
        const tipX = Math.round(w.range - motion.grip - motion.extension + grip.pivot[0]);
        const middleWidth = tipX - gripWidth - style.root.width - style.tip.width;
        if (!Number.isFinite(w.range) || w.range < style.limits[0] || w.range > style.limits[1] || middleWidth < 1)
          throw new RangeError('Invalid sword range: ' + w.id + ' (' + w.range + ')');
        const key = [w.gripId, w.bladeStyleId, middleWidth].join(':');
        if (swordShapes.has(key)) return swordShapes.get(key);

        const image = document.createElement('canvas');
        const height = Math.max(grip.image.height, style.root.height, style.middle.height, style.tip.height);
        image.width = tipX;
        image.height = height;
        const axis = Math.floor(height / 2);
        const offsetY = part => axis - Math.floor(part.height / 2);
        const pivot = [grip.pivot[0], grip.pivot[1] + offsetY(grip.image)];
        const paint = image.getContext('2d');
        paint.imageSmoothingEnabled = false;
        paint.drawImage(style.root, gripWidth, offsetY(style.root));
        const tipStart = tipX - style.tip.width;
        for (let x = gripWidth + style.root.width; x < tipStart; x += style.middle.width) {
          const width = Math.min(style.middle.width, tipStart - x);
          paint.drawImage(style.middle, 0, 0, width, style.middle.height,
            x, offsetY(style.middle), width, style.middle.height);
        }
        paint.drawImage(style.tip, tipStart, offsetY(style.tip));
        const rects = bladeRectangles(paint.getImageData(0, 0, tipX, height).data, tipX, height);
        paint.drawImage(grip.image, 0, offsetY(grip.image));
        const radius = Math.max(...rects.map(([l,t,r,b]) => Math.hypot(
          Math.max(Math.abs(l-pivot[0]), Math.abs(r-pivot[0])),
          Math.max(Math.abs(t-pivot[1]), Math.abs(b-pivot[1])))));
        const art = { key, image, rects, radius, pivot, angle: 0, gripWidth };
        swordShapes.set(key, art);
        return art;
      }
      const weaponImages = new Map();

      function weaponImage(weapon) {
        const art = weaponArt(weapon);
        const key = (art.key || weapon.appearanceId) + ':' + weapon.element;
        if (weaponImages.has(key)) return weaponImages.get(key);
        const image = art.image || new Image();
        const entry = { key, image, url: art.src };
        weaponImages.set(key, entry);
        const palette = ELEMENT_PALETTES[weapon.element];
        function applyPalette() {
          const surface = document.createElement('canvas');
          surface.width = image.width;
          surface.height = image.height;
          const paint = surface.getContext('2d');
          paint.drawImage(image, 0, 0);
          const pixels = paint.getImageData(0, 0, surface.width, surface.height);
          const bytes = pixels.data;
          for (let i = 0; i < bytes.length; i += 4) {
            const rgb = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
            if (bytes[i + 3] && palette[rgb]) bytes.set(palette[rgb], i);
          }
          paint.putImageData(pixels, 0, 0);
          entry.image = surface;
          entry.url = surface.toDataURL();
        }
        if (art.image) {
          if (palette) applyPalette();
          else entry.url = image.toDataURL();
        } else {
          if (palette) image.onload = () => {
            applyPalette();
            for (const icon of document.querySelectorAll('img[data-weapon-art]')) {
              if (icon.dataset.weaponArt === key) icon.src = entry.url;
            }
          };
          image.src = art.src;
        }
        return entry;
      }

      function weaponIcon(weapon) {
        const size = 24;
        const entry = weaponImage(weapon);
        return `<img class="pixel-icon" data-weapon-art="${entry.key}" src="${entry.url}" style="width:${size}px;height:${size}px" alt="">`;
      }

      const UI_ICON_URLS = {
        hp_pot: '{{PNG:item-hp-potion-24}}',
        mp_pot: '{{PNG:item-mp-potion-24}}',
        blue_flame: '{{PNG:resource-blue-flame-24}}',
        fire: '{{PNG:spell-fire-24}}',
        ruby: '{{PNG:gem-ruby-24}}',
        sapphire: '{{PNG:gem-sapphire-24}}',
        emerald: '{{PNG:gem-emerald-24}}',
        diamond: '{{PNG:gem-diamond-24}}',
        thunder: '{{PNG:spell-thunder-24}}',
        blizzard: '{{PNG:spell-blizzard-24}}',
        heal: '{{PNG:spell-heal-24}}',
        quick: '{{PNG:spell-quick-24}}',
        slow: '{{PNG:spell-slow-24}}',
        poison: '{{PNG:status-poison-24}}',
        reload: '{{PNG:action-reload-24}}',
        use: '{{PNG:action-use-24}}',
        menu: '{{PNG:action-menu-24}}',
        town: '{{PNG:action-town-24}}',
        deck: '{{PNG:action-deck-24}}',
        status: '{{PNG:action-status-24}}',
        shop: '{{PNG:action-shop-24}}',
        sound: '{{PNG:action-sound-24}}',
        mute: '{{PNG:action-mute-24}}',
        target: '{{PNG:action-target-24}}',
        close: '{{PNG:action-close-24}}',
        bestiary: '{{PNG:action-bestiary-24}}',
        fallen: '{{PNG:action-fallen-24}}',
        coin: '{{PNG:action-coin-24}}'
      };
      function uiIcon(kind, fallback = '') {
        if (WEAPONS[kind]) return weaponIcon(WEAPONS[kind]);
        const url = UI_ICON_URLS[kind];
        return url ? `<img class="pixel-icon" src="${url}" alt="" aria-hidden="true">` : fallback;
      }
      function cardIcon(card) {
        if (card.kind === 'gem') return uiIcon(GEM_TYPES.find(gem => gem.name === card.name)?.id || 'diamond');
        return uiIcon(card.weaponKey || card.spellKey || card.kind, uiIcon('deck'));
      }

      for (const slot of document.querySelectorAll('[data-weapon-icon]')) {
        slot.outerHTML = weaponIcon(WEAPONS[slot.dataset.weaponIcon]);
      }
      for (const label of document.querySelectorAll('[data-weapon-range]')) {
        label.textContent = WEAPONS[label.dataset.weaponRange].range;
      }
      const enemyStatusImages = {};
      for (const key of ['slow', 'blizzard']) {
        const image = new Image();
        image.src = UI_ICON_URLS[key];
        enemyStatusImages[key] = image;
      }
      const blueFlameIcon = uiIcon('blue_flame');

      function renderDeckUI() {
        deckCountEl.textContent = `${totalCardCount()}/${MAX_DECK}`;
        quickDeckBar.innerHTML = '';



        for (let i = 0; i < MAX_HAND; i++) {
          const card = player.hand[i];
          if (!card) {
            const slot = document.createElement('div');
            slot.className = 'quick-card empty-slot';
            slot.innerHTML = '<span>空枠</span>';
            quickDeckBar.appendChild(slot);
          } else {
            const btn = document.createElement('button');
            btn.type = 'button';
            let cls = 'quick-card';
            let costHtml = '';
            if (card.kind === 'hp_pot') {
              cls += ' hp-card';
              costHtml = '<span class="quick-card-cost" style="color:#86efac;">消費: なし</span>';
            } else if (card.kind === 'mp_pot') {
              cls += ' mp-card';
              costHtml = '<span class="quick-card-cost" style="color:#7dd3fc;">MP全快</span>';
            } else if (card.kind === 'weapon') {
              cls += ' weapon-card';
              costHtml = '<span class="quick-card-cost" style="color:#fde047;">武器入替</span>';
            } else if (card.kind === 'magic') {
              cls += ` magic-${card.spellKey}`;
              if (magicTargeting && magicTargeting.card.uid === card.uid) cls += ' targeting-selected';
              costHtml = `<span class="quick-card-cost">${blueFlameIcon} ${card.mpCost} ・ 詠唱2秒</span>`;
            } else {
              costHtml = `<span class="quick-card-cost">${blueFlameIcon} ${card.mpCost}</span>`;
            }
            btn.className = cls;
            btn.innerHTML = `<span style="font-size:17px;">${cardIcon(card)}</span><span>${card.name}</span>${costHtml}`;
            btn.addEventListener('click', () => useHandCard(card.uid));
            quickDeckBar.appendChild(btn);
          }
        }

        const usableCount = [...player.hand, ...player.deck].filter(c => c.kind === 'hp_pot' || c.kind === 'mp_pot' || c.kind === 'weapon' || c.kind === 'enemy_card').length;
        useCardBtn.disabled = false;
        useCardSub.textContent = `${usableCount}件`;

        if (deckOverlay.classList.contains('active')) {
          openDeckModal();
        }
      }

      function openDeckModal() {
        deckModalGrid.innerHTML = '';
        const allCards = [...player.hand, ...player.deck];
        if (allCards.length === 0) {
          deckModalGrid.innerHTML = '<p style="grid-column:1/-1; color:#9ca3af; font-size:12px;">カードがありません。</p>';
        } else {
          allCards.forEach(card => {
            const inHand = player.hand.includes(card);
            const el = document.createElement('div');
            el.className = 'deck-item ' + (card.kind === 'enemy_card' ? 'enemy' : card.kind);
            const badge = inHand ? '<div style="font-size:9px; color:#fde047;">[手札]</div>' : '';
            if (card.kind === 'gem') {
              el.innerHTML = `
                <div style="font-size:18px;">${cardIcon(card)}</div>
                <div style="font-weight:700; color:#fbcfe8; margin:2px 0;">${card.name}</div>
                <div style="color:#fcd34d;">売却値: ${card.value} G</div>
              `;
            } else if (card.kind === 'hp_pot' || card.kind === 'mp_pot') {
              el.style.cursor = 'pointer';
              el.innerHTML = `
                <div style="font-size:18px;">${cardIcon(card)}</div>
                <div style="font-weight:700; color:#e0f2fe; margin:2px 0;">${card.name}</div>
                <div style="color:#4ade80; font-weight:700;">[タップで使用]</div>
              `;
              el.addEventListener('click', () => {
                ensureAudio();
                const dIdx = player.deck.findIndex(c => c.uid === card.uid);
                if (dIdx === -1) return;
                if (card.kind === 'hp_pot') {
                  if (player.hp >= player.maxHp) {
                    addPopup(player.x, player.y - 28, 'HP満タン', '#86efac', 12);
                    return;
                  }
                  const healAmt = Math.round(player.maxHp * 0.45);
                  player.hp = Math.min(player.maxHp, player.hp + healAmt);
                  player.deck.splice(dIdx, 1);
                  sfxHeal();
                  addPopup(player.x, player.y - 28, `+${healAmt} HP`, '#4ade80', 15);
                  addParticles(player.x, player.y, '#4ade80', 12);
                } else {
                  if (player.mp >= player.maxMp) {
                    addPopup(player.x, player.y - 28, 'MP満タン', '#7dd3fc', 12);
                    return;
                  }
                  player.mp = player.maxMp;
                  player.deck.splice(dIdx, 1);
                  sfxHeal();
                  addPopup(player.x, player.y - 28, 'MP全回復！', '#38bdf8', 15);
                  addParticles(player.x, player.y, '#38bdf8', 14);
                }
                renderDeckUI();
                updateHud();
                openDeckModal();
              });
            } else {
              el.innerHTML = `
                ${badge}
                <div style="font-size:18px;">${cardIcon(card)}</div>
                <div style="font-weight:700; color:#e0f2fe; margin:2px 0;">${card.name}</div>
                <div style="color:#93c5fd;">${card.kind === 'weapon' ? '装備入替' : ((card.kind === 'enemy_card' || card.kind === 'magic') ? blueFlameIcon + card.mpCost : '消耗品')}</div>
              `;
            }
            deckModalGrid.appendChild(el);
          });
        }
        deckOverlay.classList.add('active');
      }

      function renderTownUI() {
        townGold.innerHTML = `${uiIcon('coin')} G: ${player.gold}`;
        const allCards = [...player.hand, ...player.deck];
        const hpCount = allCards.filter(c => c.kind === 'hp_pot').length;
        const mpCount = allCards.filter(c => c.kind === 'mp_pot').length;
        const fireCount = allCards.filter(c => c.kind === 'magic' && c.spellKey === 'fire').length;
        const thunderCount = allCards.filter(c => c.kind === 'magic' && c.spellKey === 'thunder').length;
        const blizzardCount = allCards.filter(c => c.kind === 'magic' && c.spellKey === 'blizzard').length;
        shopHpOwned.textContent = `所持: ${hpCount}`;
        shopMpOwned.textContent = `所持: ${mpCount}`;
        shopFireOwned.textContent = `所持: ${fireCount}`;
        shopThunderOwned.textContent = `所持: ${thunderCount}`;
        shopBlizzardOwned.textContent = `所持: ${blizzardCount}`;
        buyHpBtn.disabled = player.gold < 30 || totalCardCount() >= MAX_DECK;
        buyMpBtn.disabled = player.gold < 25 || totalCardCount() >= MAX_DECK;
        const healCount = allCards.filter(c => c.kind === 'magic' && c.spellKey === 'heal').length;
        const quickCount = allCards.filter(c => c.kind === 'magic' && c.spellKey === 'quick').length;
        const slowCount = allCards.filter(c => c.kind === 'magic' && c.spellKey === 'slow').length;
        shopHealOwned.textContent = `所持: ${healCount}`;
        shopQuickOwned.textContent = `所持: ${quickCount}`;
        shopSlowOwned.textContent = `所持: ${slowCount}`;
        buyFireBtn.disabled = player.gold < 45 || totalCardCount() >= MAX_DECK;
        buyThunderBtn.disabled = player.gold < 55 || totalCardCount() >= MAX_DECK;
        buyBlizzardBtn.disabled = player.gold < 55 || totalCardCount() >= MAX_DECK;
        buyHealBtn.disabled = player.gold < 45 || totalCardCount() >= MAX_DECK;
        buyQuickBtn.disabled = player.gold < 45 || totalCardCount() >= MAX_DECK;
        buySlowBtn.disabled = player.gold < 45 || totalCardCount() >= MAX_DECK;
        const curWp = WEAPONS[player.weaponType] || WEAPONS.dagger;
        townCurWeapon.innerHTML = `${uiIcon(curWp.id)} ${curWp.name}`;
        buySwordBtn.disabled = player.gold < 60 || totalCardCount() >= MAX_DECK;
        buyAxeBtn.disabled = player.gold < 85 || totalCardCount() >= MAX_DECK;
        buyBowBtn.disabled = player.gold < 85 || totalCardCount() >= MAX_DECK;
        buyStaffBtn.disabled = player.gold < 90 || totalCardCount() >= MAX_DECK;

        const gems = player.deck.filter(c => c.kind === 'gem');
        sellAllBtn.disabled = gems.length === 0;
        townSellList.innerHTML = '';
        if (gems.length === 0) {
          townSellList.innerHTML = '<div style="font-size:12px; color:#6b7280;">売却できる宝石カードがありません。</div>';
        } else {
          gems.forEach(gem => {
            const row = document.createElement('div');
            row.className = 'shop-row';
            row.innerHTML = `<span>${cardIcon(gem)} ${gem.name}（${gem.value} G）</span><button type="button" class="small-btn sell-btn">売却</button>`;
            row.querySelector('button').addEventListener('click', () => {
              const i = player.deck.findIndex(c => c.uid === gem.uid);
              if (i !== -1) {
                player.deck.splice(i, 1);
                player.gold += gem.value;
                sfxPickup();
                renderTownUI();
                renderDeckUI();
                updateHud();
              }
            });
            townSellList.appendChild(row);
          });
        }
      }

      const magicCircles = [];

      function spawnEnemyAt(x, y, forcedType, popAngle, roomIndex) {
        const keys = ['slime', 'slime', 'blueSlime', 'goblin', 'skeleton', 'orc'];
        const typeKey = forcedType || keys[Math.floor(Math.random() * keys.length)];
        const base = ENEMY_TYPES[typeKey];
        const ang = popAngle !== undefined ? popAngle : Math.random() * Math.PI * 2;
        const dist = 26 + Math.random() * 24;
        enemies.push({
          id: nextEnemyId++,
          typeKey,
          name: base.name,
          sprite: base.sprite,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist,
          r: base.r,
          hp: base.hp,
          maxHp: base.hp,
          atk: base.atk,
          speed: base.speed,
          exp: base.exp,
          gold: base.gold,
          aggro: base.aggro,
          facing: 1,
          atkCd: 0.4,
          hitFlash: 0,
          hurtAngle: 0,
          popTimer: 0.35,
          wanderAngle: Math.random() * Math.PI * 2,
          wanderTimer: 1 + Math.random() * 2
        });
      }

      function spawnEnemyInRoom(room, forcedType) {
        const keys = ['slime', 'slime', 'blueSlime', 'goblin', 'skeleton'];
        const typeKey = forcedType || keys[Math.floor(Math.random() * keys.length)];
        const base = ENEMY_TYPES[typeKey];
        const col = room.x + 1 + Math.floor(Math.random() * Math.max(1, room.w - 2));
        const row = room.y + 1 + Math.floor(Math.random() * Math.max(1, room.h - 2));
        const x = (col + 0.5) * TILE;
        const y = (row + 0.5) * TILE;
        enemies.push({
          id: nextEnemyId++,
          typeKey,
          name: base.name,
          sprite: base.sprite,
          x,
          y,
          r: base.r,
          hp: base.hp,
          maxHp: base.hp,
          atk: base.atk,
          speed: base.speed,
          exp: base.exp,
          gold: base.gold,
          aggro: base.aggro,
          facing: 1,
          atkCd: 0,
          hitFlash: 0,
          hurtAngle: 0,
          wanderAngle: Math.random() * Math.PI * 2,
          wanderTimer: 1 + Math.random() * 2
        });
      }

      const popups = [];
      const particles = [];

      function addPopup(x, y, text, color, size) {
        popups.push({ x, y, text, color, size: size || 15, life: 0.75, maxLife: 0.75 });
      }

      function addParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 40 + Math.random() * 110;
          particles.push({
            x, y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            color,
            size: 3 + Math.floor(Math.random() * 3),
            life: 0.35 + Math.random() * 0.25,
            maxLife: 0.6
          });
        }
      }

      function generateDungeon() {
        grid = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(0));
        rooms = [];
        torches = [];
        enemies.length = 0;
        droppedItems.length = 0;
        magicCircles.length = 0;
        lockedRoom = null;
        projectiles.length = 0;
        popups.length = 0;
        particles.length = 0;
        player.targetId = null;
        player.movePath = [];
        player.moveGoal = null;
        player.atkState = 'idle';

        const ROOM_TIERS = [
          { sizeType: 'small', minW: 4, maxW: 5, minH: 4, maxH: 5 },
          { sizeType: 'medium', minW: 7, maxW: 8, minH: 6, maxH: 7 },
          { sizeType: 'large', minW: 10, maxW: 12, minH: 8, maxH: 10 }
        ];
        const attempts = 180;
        for (let i = 0; i < attempts && rooms.length < MAX_ROOMS; i++) {
          const tierRoll = i === 0 ? 1 : Math.random();
          const tier = tierRoll < 0.35 ? ROOM_TIERS[0] : (tierRoll < 0.78 ? ROOM_TIERS[1] : ROOM_TIERS[2]);
          const w = tier.minW + Math.floor(Math.random() * (tier.maxW - tier.minW + 1));
          const h = tier.minH + Math.floor(Math.random() * (tier.maxH - tier.minH + 1));
          const x = 2 + Math.floor(Math.random() * (MAP_COLS - w - 4));
          const y = 2 + Math.floor(Math.random() * (MAP_ROWS - h - 4));

          let overlaps = false;
          for (const rm of rooms) {
            if (x <= rm.x + rm.w + 1 && x + w + 1 >= rm.x && y <= rm.y + rm.h + 1 && y + h + 1 >= rm.y) {
              overlaps = true;
              break;
            }
          }
          if (!overlaps) {
            const cx = Math.floor(x + w / 2);
            const cy = Math.floor(y + h / 2);
            const newRoom = { x, y, w, h, cx, cy };
            for (let ry = y; ry < y + h; ry++) {
              for (let rx = x; rx < x + w; rx++) {
                grid[ry][rx] = 1;
              }
            }
            if (rooms.length > 0) {
              let best = rooms[0];
              let bestDist = Infinity;
              for (const rm of rooms) {
                const d = Math.hypot(rm.cx - cx, rm.cy - cy);
                if (d < bestDist) {
                  bestDist = d;
                  best = rm;
                }
              }
              carveCorridor(best.cx, best.cy, cx, cy);
            }
            rooms.push(newRoom);
            torches.push({ x: (x + 0.5) * TILE, y: (y + 0.35) * TILE });
            if (w >= 7) {
              torches.push({ x: (x + w - 0.5) * TILE, y: (y + 0.35) * TILE });
            }
          }
        }

        const start = rooms[0];
        player.x = (start.cx + 0.5) * TILE;
        player.y = (start.cy + 0.5) * TILE;
        allies.length = 0;
        syncSaintCompanion();
        allies.length = 0;
        player.mp = player.maxMp;

        for (let i = 1; i < rooms.length; i++) {
          const rm = rooms[i];
          const count = 1 + Math.floor(Math.random() * 3); // 1〜3体
          magicCircles.push({
            x: (rm.cx + 0.5) * TILE,
            y: (rm.cy + 0.5) * TILE,
            roomIndex: i,
            count,
            state: 'dormant', // 'dormant' | 'expanding' | 'done'
            timer: 0,
            rot: Math.random() * Math.PI * 2
          });
        }

        // Pre-spawn Equipment (Sword/Dagger) & Cards on dungeon floor
        if (rooms.length > 1) {
          const equipRoomIdx = Math.min(rooms.length - 1, 1 + Math.floor(Math.random() * Math.min(3, rooms.length - 1)));
          const erm = rooms[equipRoomIdx];
          spawnDrop((erm.cx + 0.5) * TILE + 26, (erm.cy + 0.5) * TILE - 18, 'equip', { weaponKey: dungeonSword() });

          for (let rIdx = 1; rIdx < rooms.length; rIdx++) {
            if (Math.random() < 0.28) {
              const crm = rooms[rIdx];
              const ox = (Math.random() - 0.5) * (crm.w * TILE * 0.45);
              const oy = (Math.random() - 0.5) * (crm.h * TILE * 0.45);
              const roll = Math.random();
              if (roll < 0.20) {
                const wkList = ['sword', 'axe', 'bow', 'staff', 'dagger'];
                const wk = wkList[Math.floor(Math.random() * wkList.length)];
                spawnDrop((crm.cx + 0.5) * TILE + ox, (crm.cy + 0.5) * TILE + oy, 'equip', { weaponKey: wk === 'sword' ? dungeonSword() : wk });
              } else if (roll < 0.65) {
                const sk = MAGIC_KEYS[Math.floor(Math.random() * MAGIC_KEYS.length)];
                spawnDrop((crm.cx + 0.5) * TILE + ox, (crm.cy + 0.5) * TILE + oy, 'magic', { spellKey: sk });
              } else if (roll < 0.85) {
                spawnDrop((crm.cx + 0.5) * TILE + ox, (crm.cy + 0.5) * TILE + oy, 'hp_pot', { name: 'HPポーション' });
              } else {
                spawnDrop((crm.cx + 0.5) * TILE + ox, (crm.cy + 0.5) * TILE + oy, 'mp_pot', { name: 'MPポーション' });
              }
            }
          }
        }

        camera.x = Math.max(0, Math.min(Math.max(0, WORLD_W - camera.viewW), player.x - camera.viewW / 2));
        camera.y = Math.max(0, Math.min(Math.max(0, WORLD_H - camera.viewH), player.y - camera.viewH / 2));
        updateHud();
      }

      function findPath(sx, sy, gx, gy) {
        const sc = Math.floor(sx / TILE);
        const sr = Math.floor(sy / TILE);
        let gc = Math.floor(gx / TILE);
        let gr = Math.floor(gy / TILE);

        if (!isWalkableTile(gc, gr)) {
          let found = false;
          let bestD = Infinity;
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
              const nc = gc + dc;
              const nr = gr + dr;
              if (isWalkableTile(nc, nr)) {
                const d = Math.hypot(dc, dr);
                if (d < bestD) {
                  bestD = d;
                  gc = nc;
                  gr = nr;
                  found = true;
                }
              }
            }
          }
          if (!found) return [];
        }

        if (sc === gc && sr === gr) {
          return [{ x: gx, y: gy }];
        }

        const total = MAP_COLS * MAP_ROWS;
        const visited = new Uint8Array(total);
        const parent = new Int32Array(total).fill(-1);
        const queue = [];
        const startIdx = sr * MAP_COLS + sc;
        const goalIdx = gr * MAP_COLS + gc;
        visited[startIdx] = 1;
        queue.push(startIdx);

        const dirs = [
          [1, 0], [-1, 0], [0, 1], [0, -1],
          [1, 1], [1, -1], [-1, 1], [-1, -1]
        ];

        let head = 0;
        let reached = false;
        while (head < queue.length) {
          const cur = queue[head++];
          if (cur === goalIdx) {
            reached = true;
            break;
          }
          const cc = cur % MAP_COLS;
          const cr = Math.floor(cur / MAP_COLS);
          for (const [dc, dr] of dirs) {
            const nc = cc + dc;
            const nr = cr + dr;
            if (!isWalkableTile(nc, nr)) continue;
            if (dc !== 0 && dr !== 0) {
              if (!isWalkableTile(cc + dc, cr) || !isWalkableTile(cc, cr + dr)) continue;
            }
            const nIdx = nr * MAP_COLS + nc;
            if (!visited[nIdx]) {
              visited[nIdx] = 1;
              parent[nIdx] = cur;
              queue.push(nIdx);
            }
          }
        }

        if (!reached) return [];

        const path = [];
        let cur = goalIdx;
        while (cur !== -1 && cur !== startIdx) {
          const cc = cur % MAP_COLS;
          const cr = Math.floor(cur / MAP_COLS);
          path.push({ x: (cc + 0.5) * TILE, y: (cr + 0.5) * TILE });
          cur = parent[cur];
        }
        path.reverse();
        if (path.length > 0 && isWalkableTile(Math.floor(gx / TILE), Math.floor(gy / TILE))) {
          path[path.length - 1] = { x: gx, y: gy };
        }
        return path;
      }

      const keys = {};
      window.addEventListener('keydown', (e) => {
        keys[e.key.toLowerCase()] = true;
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) {
          e.preventDefault();
        }
      });
      window.addEventListener('keyup', (e) => {
        keys[e.key.toLowerCase()] = false;
      });

      const camera = { x: 0, y: 0, w: 800, h: 600, viewW: 800, viewH: 600, zoom: 1, shake: 0 };

      function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.parentElement.clientWidth;
        const h = canvas.parentElement.clientHeight;
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
        camera.w = w;
        camera.h = h;
        // Ensure a Medium room (~8x7 tiles + walls) fits completely in view
        camera.zoom = Math.max(0.42, Math.min(1.0, w / (9.5 * TILE), h / (8.5 * TILE)));
        camera.viewW = w / camera.zoom;
        camera.viewH = h / camera.zoom;
      }
      window.addEventListener('resize', resizeCanvas);

      const pointerHold = { active: false, pointerId: null, clientX: 0, clientY: 0, holdTime: 0 };

      canvas.addEventListener('pointerdown', (e) => {
        ensureAudio();
        if (player.dead || townOverlay.classList.contains('active') || deckOverlay.classList.contains('active') || menuOverlay.classList.contains('active') || statusOverlay.classList.contains('active') || useOverlay.classList.contains('active') || devOverlay.classList.contains('active') || bestiaryOverlay.classList.contains('active')) return;
        const rect = canvas.getBoundingClientRect();
        const wx = (e.clientX - rect.left) / camera.zoom + camera.x;
        const wy = (e.clientY - rect.top) / camera.zoom + camera.y;

        if (potionTargeting) {
          const pCard = potionTargeting.card;
          let bestUnit = player;
          let bestD = Math.hypot(player.x - wx, player.y - wy);
          for (const al of allies) {
            const d = Math.hypot(al.x - wx, al.y - wy);
            if (d < bestD) { bestD = d; bestUnit = al; }
          }
          const dIdx = player.deck.findIndex(c => c.uid === pCard.uid);
          if (dIdx !== -1) {
            if (pCard.kind === 'hp_pot') {
              if (bestUnit.hp >= bestUnit.maxHp) {
                addPopup(bestUnit.x, bestUnit.y - 28, 'HP満タン', '#86efac', 13);
              } else {
                const isPoisoned = (bestUnit.potionPoisonTimer || 0) > 0;
                const pct = isPoisoned ? 0.10 : 0.30;
                const healAmt = Math.max(1, Math.round(bestUnit.maxHp * pct));
                bestUnit.hp = Math.min(bestUnit.maxHp, bestUnit.hp + healAmt);
                player.deck.splice(dIdx, 1);
                sfxHeal();
                addPopup(bestUnit.x, bestUnit.y - 28, `+${healAmt} HP${isPoisoned ? ' (中毒)' : ''}`, '#4ade80', 15);
                addParticles(bestUnit.x, bestUnit.y, '#4ade80', 14);
                if (player.potionCd > 0) {
                  bestUnit.potionPoisonTimer = 20.0;
                  addPopup(bestUnit.x, bestUnit.y - 46, 'ポーション中毒！', '#c084fc', 14);
                  addParticles(bestUnit.x, bestUnit.y, '#a855f7', 14);
                }
                player.potionCd = 5.0;
              }
            } else if (pCard.kind === 'mp_pot') {
              if (bestUnit !== player) {
                addPopup(bestUnit.x, bestUnit.y - 28, 'MPは冒険者のみ', '#7dd3fc', 13);
              } else if (player.mp >= player.maxMp) {
                addPopup(player.x, player.y - 28, 'MP満タン', '#7dd3fc', 13);
              } else {
                player.mp = Math.min(player.maxMp, player.mp + 2);
                player.deck.splice(dIdx, 1);
                sfxHeal();
                addPopup(player.x, player.y - 28, 'MP +2回復！', '#38bdf8', 15);
                addParticles(player.x, player.y, '#38bdf8', 14);
                if (player.potionCd > 0) {
                  player.potionPoisonTimer = 60.0;
                  addPopup(player.x, player.y - 46, 'ポーション中毒！', '#c084fc', 14);
                  addParticles(player.x, player.y, '#a855f7', 14);
                }
                player.potionCd = 5.0;
              }
            }
          }
          cancelMagicTargeting();
          renderDeckUI();
          updateHud();
          return;
        }

        if (magicTargeting) {
          const card = magicTargeting.card;
          const idx = player.hand.findIndex(c => c.uid === card.uid);
          if (idx !== -1 && player.mp >= card.mpCost) {
            player.mp -= card.mpCost;
            player.hand.splice(idx, 1);
            activeCasts.push({
              spellKey: card.spellKey,
              name: card.name,
              tx: wx,
              ty: wy,
              timer: 2.0,
              maxTimer: 2.0
            });
            sfxSummon();
            addPopup(player.x, player.y - 32, `${card.name} 詠唱開始！`, '#fde047', 14);
            drawToHand();
          }
          cancelMagicTargeting();
          updateHud();
          return;
        }

        let tapped = null;
        let bestDist = 48;
        if (lockedRoom) {
          const mc = magicCircles.find(m => m.roomIndex === lockedRoom.roomIndex);
          const stillExpanding = mc && mc.state === 'expanding';
          const hasRoomEnemy = enemies.some(en => en.roomIndex === lockedRoom.roomIndex);
          if (!stillExpanding && !hasRoomEnemy) {
            for (const b of lockedRoom.barriers) {
              addParticles((b.c + 0.5) * TILE, (b.r + 0.5) * TILE, '#38bdf8', 8);
            }
            addPopup(player.x, player.y - 36, 'バリア解除！', '#38bdf8', 15);
            sfxPickup();
            lockedRoom = null;
          }
        }

        for (const en of enemies) {
          const d = Math.hypot(en.x - wx, en.y - wy);
          if (d < bestDist) {
            bestDist = d;
            tapped = en;
          }
        }

        if (tapped) {
          pointerHold.active = false;
          player.targetId = tapped.id;
          player.moveGoal = null;
          const dist = Math.hypot(tapped.x - player.x, tapped.y - player.y);
          if (dist <= player.atkRange) {
            player.movePath = [];
            tryStartAttack(tapped);
          } else {
            player.movePath = findPath(player.x, player.y, tapped.x, tapped.y);
          }
          addParticles(tapped.x, tapped.y, '#f87171', 5);
        } else {
          player.targetId = null;
          pointerHold.active = true;
          pointerHold.pointerId = e.pointerId;
          pointerHold.clientX = e.clientX;
          pointerHold.clientY = e.clientY;
          pointerHold.holdTime = 0;
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}

          const path = findPath(player.x, player.y, wx, wy);
          if (path.length > 0) {
            player.movePath = path;
            player.moveGoal = path[path.length - 1];
            addParticles(player.moveGoal.x, player.moveGoal.y, '#38bdf8', 4);
          }
        }
      });

      canvas.addEventListener('pointermove', (e) => {
        if (magicTargeting || potionTargeting) {
          const rect = canvas.getBoundingClientRect();
          const tgt = magicTargeting || potionTargeting;
          tgt.previewX = (e.clientX - rect.left) / camera.zoom + camera.x;
          tgt.previewY = (e.clientY - rect.top) / camera.zoom + camera.y;
          return;
        }
        if (pointerHold.active && e.pointerId === pointerHold.pointerId) {
          pointerHold.clientX = e.clientX;
          pointerHold.clientY = e.clientY;
        }
      });

      function releasePointerHold(e) {
        if (pointerHold.active && e.pointerId === pointerHold.pointerId) {
          pointerHold.active = false;
          pointerHold.pointerId = null;
        }
      }
      canvas.addEventListener('pointerup', releasePointerHold);
      canvas.addEventListener('pointercancel', releasePointerHold);

      // Offset is the distance from actor centre to hand; angle is relative to aim.
      function weaponPose(w, phase, t) {
        const m = MOTIONS[w.attackMotion], art = weaponArt(w);
        let angle, grip;
        if (phase === 'stance') {
          angle = m.start * t;
          grip = m.grip;
        } else if (phase === 'swing') {
          angle = m.start + (m.end - m.start) * t;
          grip = m.grip + m.extension * Math.sin(Math.PI * t);
        } else {
          angle = m.end * (1 - t);
          grip = m.grip;
        }
        angle += player.aimAngle;
        return { x: player.x + grip * Math.cos(angle), y: player.y + (w.bladeStyleId ? 0 : 6) + grip * Math.sin(angle),
          angle: angle + art.angle };
      }
      function bladeTouches(art, pose, enemy) {
        const dx = enemy.x - pose.x, dy = enemy.y - pose.y;
        const c = Math.cos(pose.angle), s = Math.sin(pose.angle);
        const x = art.pivot[0] + dx*c + dy*s;
        const y = art.pivot[1] - dx*s + dy*c;
        return art.rects.some(([left, top, right, bottom]) => {
          const gapX = Math.max(left-x, 0, x-right), gapY = Math.max(top-y, 0, y-bottom);
          return gapX*gapX + gapY*gapY <= enemy.r*enemy.r;
        });
      }
      const swingVictims = new Set();
      let swingWeapon;
      function sweepBlade(w, from, to) {
        const art = weaponArt(w), motion = MOTIONS[w.attackMotion];
        const radius = art.radius + motion.grip + motion.extension;
        const steps = Math.max(1, Math.ceil((to-from) * (radius*Math.abs(motion.end-motion.start) + Math.PI*motion.extension)));
        const candidates = enemies.filter(en => !swingVictims.has(en.id) &&
          (!w.singleTargetOnly || en.id === player.targetId) &&
          Math.hypot(en.x-player.x, en.y-player.y-(w.bladeStyleId ? 0 : 6)) <= radius + en.r);
        if (!candidates.length) return;
        for (let i=0; i<=steps; i++) {
          const pose = weaponPose(w, 'swing', from + (to-from)*i/steps);
          for (const en of candidates) {
            if (swingVictims.has(en.id) || !bladeTouches(art, pose, en)) continue;
            swingVictims.add(en.id);
            const primary = en.id === player.targetId;
            const crit = Math.random() < player.critChance;
            const mult = (primary ? 1 : w.nonTargetMult) * (w.atkMult || 1);
            const dmg = Math.max(1, Math.round(player.atk * (crit ? 1.5 : 0.9 + Math.random()*0.25) * mult));
            en.hp -= dmg;
            en.hitFlash = 0.22;
            en.hurtAngle = Math.atan2(en.y-player.y, en.x-player.x);
            addPopup(en.x, en.y-24, crit ? dmg+'!' : String(dmg), crit ? '#facc15' : primary ? '#ffffff' : '#cbd5e1', crit ? 18 : 15);
            addParticles(en.x,en.y,'#fca5a5',7);
            sfxHit();
            camera.shake = 4.5;
            if (en.hp <= 0) handleEnemyDefeated(en, enemies.indexOf(en));
          }
        }
      }

      function tryStartAttack(enemy) {
        if (player.atkState !== 'idle' || player.atkCooldown > 0 || player.dead) return;
        const dist = Math.hypot(enemy.x - player.x, enemy.y - player.y);
        if (dist <= player.atkRange) {
          player.aimAngle = Math.atan2(enemy.y - player.y, enemy.x - player.x);
          player.facing = Math.cos(player.aimAngle) >= 0 ? 1 : -1;
          swingWeapon = WEAPONS[player.weaponType];
          swingVictims.clear();
          player.atkState = 'stance';
          player.atkTimer = player.stanceTime;
          player.hitApplied = false;
          sfxStance();
        }
      }

      function useDeckItemCard(cardUid) {
        ensureAudio();
        if (player.dead || townOverlay.classList.contains('active')) return;
        let idx = player.deck.findIndex(c => c.uid === cardUid);
        let fromHand = false;
        let card = null;
        if (idx !== -1) {
          card = player.deck[idx];
        } else {
          idx = player.hand.findIndex(c => c.uid === cardUid);
          if (idx !== -1) {
            card = player.hand[idx];
            fromHand = true;
          }
        }
        if (!card) return;
        const list = fromHand ? player.hand : player.deck;

        if (card.kind === 'hp_pot' || card.kind === 'mp_pot') {
          useOverlay.classList.remove('active');
          pointerHold.active = false;
          potionTargeting = { card, previewX: player.x, previewY: player.y };
          magicTargetText.innerHTML = `${uiIcon('target')} 【${card.name}】対象をタップ（時間停止中）`;
          magicTargetBanner.classList.add('active');
          return;
        } else if (card.kind === 'weapon') {
          const nextWp = WEAPONS[card.weaponKey];
          if (!nextWp) return;
          if (player.weaponType === card.weaponKey) {
            addPopup(player.x, player.y - 28, `${nextWp.name}は装備中`, '#fde047', 13);
            return;
          }
          const prevWp = WEAPONS[player.weaponType] || WEAPONS.dagger;
          player.weaponType = card.weaponKey;
          player.ownedWeapons[card.weaponKey] = true;
          applyJobStats(false);
          list.splice(idx, 1, {
            uid: nextCardId++,
            kind: 'weapon',
            weaponKey: prevWp.id,
            name: prevWp.name,
            icon: prevWp.icon,
            mpCost: 0
          });
          sfxPickup();
          addPopup(player.x, player.y - 28, `${nextWp.name}に持ち替え！`, '#fde047', 14);
          addParticles(player.x, player.y, '#fde047', 12);
        } else if (card.kind === 'enemy_card') {
          if (allies.length >= MAX_ALLIES) {
            addPopup(player.x, player.y - 30, `味方は最大${MAX_ALLIES}体まで`, '#fca5a5', 13);
            return;
          }
          if (player.mp < card.mpCost) {
            addPopup(player.x, player.y - 30, '青い炎(MP)が足りない！', '#38bdf8', 13);
            return;
          }
          player.mp -= card.mpCost;
          list.splice(idx, 1);
          const sx = player.x + (Math.random() - 0.5) * 32;
          const sy = player.y + 18;
          createAlly(card.enemyKey, sx, sy, true);
          sfxSummon();
          addParticles(sx, sy, '#38bdf8', 18);
          addPopup(sx, sy - 28, `${card.name}召喚！`, '#7dd3fc', 14);
        }

        useOverlay.classList.remove('active');
        drawToHand();
        renderDeckUI();
        updateHud();
      }

      function openUseModal() {
        useModalList.innerHTML = '';
        const usable = [...player.hand, ...player.deck].filter(
          c => c.kind === 'hp_pot' || c.kind === 'mp_pot' || c.kind === 'weapon' || c.kind === 'enemy_card'
        );
        if (usable.length === 0) {
          useModalList.innerHTML = '<p style="grid-column:1/-1; color:#9ca3af; font-size:12px;">使えるポーション・武器・味方カードがありません。</p>';
        } else {
          usable.forEach(card => {
            const el = document.createElement('div');
            el.className = 'deck-item ' + (card.kind === 'enemy_card' ? 'enemy' : card.kind);
            el.style.cursor = 'pointer';
            const sub = card.kind === 'weapon'
              ? (player.weaponType === card.weaponKey ? '装備中' : '装備入替')
              : (card.kind === 'enemy_card' ? `召喚 ${blueFlameIcon}${card.mpCost}` : ((card.kind === 'hp_pot' || card.kind === 'mp_pot') && player.potionCd > 0 ? `${uiIcon('slow')}CD中(${player.potionCd.toFixed(1)}s)` : 'タップで使用'));
            el.innerHTML = `
              <div style="font-size:18px;">${cardIcon(card)}</div>
              <div style="font-weight:700; color:#e0f2fe; margin:2px 0;">${card.name}</div>
              <div style="color:#fcd34d; font-weight:700;">${sub}</div>
            `;
            el.addEventListener('click', () => useDeckItemCard(card.uid));
            useModalList.appendChild(el);
          });
        }
        useOverlay.classList.add('active');
      }

      reloadBtn.addEventListener('click', reloadHand);
      useCardBtn.addEventListener('click', () => {
        ensureAudio();
        if (player.dead || townOverlay.classList.contains('active')) return;
        cancelMagicTargeting();
        openUseModal();
      });
      useCloseBtn.addEventListener('click', () => {
        useOverlay.classList.remove('active');
      });

      function renderDevConsole() {
        const wp = WEAPONS[player.weaponType] || WEAPONS.dagger;
        devStatsBox.textContent =
          `POS: (${Math.round(player.x)}, ${Math.round(player.y)}) | ZOOM: ${camera.zoom.toFixed(2)}\n` +
          `LV: ${player.lv} | HP: ${Math.ceil(player.hp)}/${player.maxHp} | MP: ${player.mp}/${player.maxMp} | G: ${player.gold}\n` +
          `WEAPON: ${wp.name} (${wp.range}px) | ENEMIES: ${enemies.length} | ALLIES: ${allies.length} | CARDS: ${totalCardCount()}/${MAX_DECK}`;
        devLogBox.textContent = devLogs.length ? devLogs.join('\n') : '(ログなし)';
        devLogBox.scrollTop = devLogBox.scrollHeight;
      }

      devOpenBtn.addEventListener('click', () => {
        ensureAudio();
        cancelMagicTargeting();
        renderDevConsole();
        devOverlay.classList.add('active');
      });
      devCloseBtn.addEventListener('click', () => {
        devOverlay.classList.remove('active');
      });
      devHealBtn.addEventListener('click', () => {
        player.hp = player.maxHp;
        player.mp = player.maxMp;
        player.potionCd = 0;
        player.potionPoisonTimer = 0;
        devLog('HP/MPを全快しました');
        updateHud();
        renderDevConsole();
      });
      devGoldBtn.addEventListener('click', () => {
        player.gold += 100;
        devLog('+100 G を追加しました');
        renderDevConsole();
      });
      devLvBtn.addEventListener('click', () => {
        gainExp(player.nextExp - player.exp);
        devLog(`レベルアップ -> Lv.${player.lv}`);
        updateHud();
        renderDevConsole();
      });
      const DEV_CARD_CATALOG = [
        { label: 'ファイア', make: () => makeMagicCard('fire') },
        { label: '⚡ サンダー', make: () => makeMagicCard('thunder') },
        { label: '❄️ ブリザード', make: () => makeMagicCard('blizzard') },
        { label: '💚 ヒール', make: () => makeMagicCard('heal') },
        { label: '💨 クイック', make: () => makeMagicCard('quick') },
        { label: '⏳ スロウ', make: () => makeMagicCard('slow') },
        ...Object.values(WEAPONS).filter(w => w.family).map(w => ({
          label: w.name, weapon: w, make: () => ({ uid: nextCardId++, kind: 'weapon', weaponKey: w.id, name: w.name, icon: w.icon, mpCost: 0 })
        })),
        { label: '🗡️ 短剣', weapon: WEAPONS.dagger, make: () => ({ uid: nextCardId++, kind: 'weapon', weaponKey: 'dagger', name: '短剣', icon: '🗡️', mpCost: 0 }) },
        { label: '🪓 斧', weapon: WEAPONS.axe, make: () => ({ uid: nextCardId++, kind: 'weapon', weaponKey: 'axe', name: '斧', icon: '🪓', mpCost: 0 }) },
        { label: '🏹 弓', weapon: WEAPONS.bow, make: () => ({ uid: nextCardId++, kind: 'weapon', weaponKey: 'bow', name: '弓', icon: '🏹', mpCost: 0 }) },
        { label: '🪄 杖', weapon: WEAPONS.staff, make: () => ({ uid: nextCardId++, kind: 'weapon', weaponKey: 'staff', name: '杖', icon: '🪄', mpCost: 0 }) },
        { label: 'HPポーション', make: () => ({ uid: nextCardId++, kind: 'hp_pot', name: 'HPポーション', icon: '🧪', mpCost: 0 }) },
        { label: 'マナポーション', make: () => ({ uid: nextCardId++, kind: 'mp_pot', name: 'マナポーション', icon: '🔥', mpCost: 0 }) },
        { label: '🃏 スライム', make: () => ({ uid: nextCardId++, kind: 'enemy_card', enemyKey: 'slime', name: 'スライム', icon: '🃏', mpCost: 1 }) },
        { label: '🃏 ブルースライム', make: () => ({ uid: nextCardId++, kind: 'enemy_card', enemyKey: 'blueSlime', name: 'ブルースライム', icon: '🃏', mpCost: 1 }) },
        { label: '🃏 ゴブリン', make: () => ({ uid: nextCardId++, kind: 'enemy_card', enemyKey: 'goblin', name: 'ゴブリン', icon: '🃏', mpCost: 2 }) },
        { label: '🃏 スケルトン', make: () => ({ uid: nextCardId++, kind: 'enemy_card', enemyKey: 'skeleton', name: 'スケルトン', icon: '🃏', mpCost: 3 }) },
        { label: '🃏 オーク', make: () => ({ uid: nextCardId++, kind: 'enemy_card', enemyKey: 'orc', name: 'オーク', icon: '🃏', mpCost: 3 }) },
        { label: '💎 ルビー', make: () => ({ uid: nextCardId++, kind: 'gem', name: 'ルビー', icon: '💎', value: 22 }) },
        { label: '💠 サファイア', make: () => ({ uid: nextCardId++, kind: 'gem', name: 'サファイア', icon: '💠', value: 28 }) },
        { label: '✳️ エメラルド', make: () => ({ uid: nextCardId++, kind: 'gem', name: 'エメラルド', icon: '✳️', value: 36 }) },
        { label: '🔷 ダイヤ', make: () => ({ uid: nextCardId++, kind: 'gem', name: 'ダイヤ', icon: '🔷', value: 55 }) }
      ];
      DEV_CARD_CATALOG.forEach(entry => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'small-btn';
        b.style.background = '#1e293b';
        b.style.border = '1px solid #475569';
        if (entry.weapon) b.innerHTML = weaponIcon(entry.weapon) + ' ' + entry.label;
        else b.textContent = entry.label;
        b.addEventListener('click', () => {
          const card = entry.make();
          if (addCardToDeck(card)) {
            devLog(`${card.name} を取得しました (${totalCardCount()}/${MAX_DECK})`);
          } else {
            devLog('デッキ満杯(30枚)のため取得できません');
          }
          renderDeckUI();
          updateHud();
          renderDevConsole();
        });
        devCardPicker.appendChild(b);
      });
      devNoAtkBtn.addEventListener('click', () => {
        devEnemyNoAttack = !devEnemyNoAttack;
        devNoAtkBtn.textContent = devEnemyNoAttack ? '🕊️ 敵: 攻撃しない' : '🕊️ 敵: 攻撃する';
        devNoAtkBtn.style.background = devEnemyNoAttack ? '#059669' : '#334155';
        devLog(`敵の挙動: ${devEnemyNoAttack ? '攻撃しない' : '通常（攻撃する）'}`);
        renderDevConsole();
      });
      const BESTIARY_SPECIES = [
        {
          spriteKey: 'slime',
          title: 'スライム',
          stats: 'HP 42 / ATK 7 / SPD 68 (青: HP 68 / ATK 11)',
          variants: [
            { label: 'ベース(白灰)', hex: null },
            { label: '緑(通常)', hex: '#4ade80' },
            { label: '青(上位)', hex: '#60a5fa' },
            { label: '蒼(味方)', hex: '#38bdf8' },
            { label: '紅(変異)', hex: '#ef4444' },
            { label: '紫(毒)', hex: '#c084fc' }
          ]
        },
        {
          spriteKey: 'goblin',
          title: 'ゴブリン',
          stats: 'HP 95 / ATK 15 / SPD 95 / EXP 32',
          variants: [
            { label: 'ベース(白灰)', hex: null },
            { label: '緑(通常)', hex: '#84cc16' },
            { label: '蒼(味方)', hex: '#38bdf8' },
            { label: '紅(狂戦士)', hex: '#f87171' },
            { label: '金(上位)', hex: '#facc15' },
            { label: '灰(影)', hex: '#94a3b8' }
          ]
        },
        {
          spriteKey: 'skeleton',
          title: 'スケルトン',
          stats: 'HP 135 / ATK 20 / SPD 105 / EXP 48',
          variants: [
            { label: 'ベース(白灰)', hex: null },
            { label: '骨(通常)', hex: '#e2e8f0' },
            { label: '蒼(味方)', hex: '#38bdf8' },
            { label: '紅(血骨)', hex: '#fca5a5' },
            { label: '紫(呪骨)', hex: '#c084fc' },
            { label: '金(黄金)', hex: '#fde047' }
          ]
        },
        {
          spriteKey: 'orc',
          title: 'オーク',
          stats: 'HP 210 / ATK 24 / SPD 78 / EXP 75 (中型)',
          variants: [
            { label: 'ベース(白灰)', hex: null },
            { label: '緑(通常)', hex: '#a3e635' },
            { label: '蒼(味方)', hex: '#38bdf8' },
            { label: '茶(荒くれ)', hex: '#d97706' },
            { label: '紅(酋長)', hex: '#ef4444' },
            { label: '灰(重装)', hex: '#94a3b8' }
          ]
        }
      ];
      let bestiaryIdx = 0;

      function renderBestiary() {
        bestiaryTabs.innerHTML = '';
        BESTIARY_SPECIES.forEach((sp, i) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'small-btn';
          b.style.background = i === bestiaryIdx ? '#7c3aed' : '#1e293b';
          b.style.border = '1px solid #475569';
          b.textContent = sp.title;
          b.addEventListener('click', () => {
            bestiaryIdx = i;
            renderBestiary();
          });
          bestiaryTabs.appendChild(b);
        });

        const sp = BESTIARY_SPECIES[bestiaryIdx];
        bestiaryDetail.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; gap:8px; flex-wrap:wrap;">
            <strong style="color:#facc15; font-size:15px;">${sp.title}</strong>
            <span style="font-size:11px; color:#94a3b8;">${sp.stats}</span>
          </div>
          <div style="font-size:11px; color:#cbd5e1; margin-bottom:8px;">基礎グラフィック & カラーバリエーション（乗算）</div>
          <div id="bestiary-variants-grid" style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px; margin-bottom:10px;"></div>
          <div style="display:flex; align-items:center; gap:8px; border-top:1px solid #334155; padding-top:8px;">
            <span style="font-size:11px; color:#94a3b8;">任意カラー乗算テスト:</span>
            <input type="color" id="bestiary-custom-color" value="#f97316" style="width:32px; height:24px; border:1px solid #475569; background:transparent; cursor:pointer;" />
            <canvas id="bestiary-custom-canvas" width="56" height="56" style="width:56px; height:56px; background:#161b28; border:1px solid #334155; border-radius:6px; image-rendering:pixelated;"></canvas>
          </div>
        `;

        const gridEl = document.getElementById('bestiary-variants-grid');
        sp.variants.forEach(v => {
          const card = document.createElement('div');
          card.style.cssText = 'background:#161b28; border:1px solid #334155; border-radius:8px; padding:6px; display:flex; flex-direction:column; align-items:center; gap:4px;';
          const cv = document.createElement('canvas');
          cv.width = 64; cv.height = 64;
          cv.style.cssText = 'width:64px; height:64px; image-rendering:pixelated;';
          const cctx = cv.getContext('2d');
          cctx.imageSmoothingEnabled = false;
          const spr = v.hex ? getTintedSprite(sp.spriteKey, v.hex) : SPRITES[sp.spriteKey];
          if (spr) {
            const dx = Math.round((64 - spr.width) / 2);
            const dy = Math.round((64 - spr.height) / 2);
            cctx.drawImage(spr, dx, dy);
          }
          const lbl = document.createElement('span');
          lbl.style.cssText = 'font-size:10px; color:#e2e8f0; font-weight:700;';
          lbl.textContent = v.label;
          card.appendChild(cv);
          card.appendChild(lbl);
          gridEl.appendChild(card);
        });

        const customColor = document.getElementById('bestiary-custom-color');
        const customCv = document.getElementById('bestiary-custom-canvas');
        const customCtx = customCv.getContext('2d');
        customCtx.imageSmoothingEnabled = false;
        function drawCustom() {
          customCtx.clearRect(0, 0, 56, 56);
          const spr = getTintedSprite(sp.spriteKey, customColor.value);
          if (spr) customCtx.drawImage(spr, Math.round((56 - spr.width) / 2), Math.round((56 - spr.height) / 2));
        }
        drawCustom();
        customColor.addEventListener('input', drawCustom);
      }

      devBestiaryBtn.addEventListener('click', () => {
        ensureAudio();
        devOverlay.classList.remove('active');
        renderBestiary();
        bestiaryOverlay.classList.add('active');
      });
      bestiaryCloseBtn.addEventListener('click', () => {
        bestiaryOverlay.classList.remove('active');
        devOverlay.classList.add('active');
      });

      devClearLogBtn.addEventListener('click', () => {
        devLogs.length = 0;
        renderDevConsole();
      });

      function renderStatusUI() {
        const wp = WEAPONS[player.weaponType] || WEAPONS.dagger;
        const items = [
          { label: '名前', val: player.name },
          { label: 'レベル', val: `Lv.${player.lv}` },
          { label: '装備武器', val: `${uiIcon(wp.id)} ${wp.name}` },
          { label: '攻撃力', val: `${player.atk}` },
          { label: 'HP', val: `${Math.ceil(player.hp)} / ${player.maxHp}` },
          { label: '青い炎 (MP)', val: `${player.mp} / ${player.maxMp}` },
          { label: '所持ゴールド', val: `${player.gold} G` },
          { label: '経験値 / デッキ', val: `${player.exp}/${player.nextExp} ・ ${totalCardCount()}/${MAX_DECK}` }
        ];
        let htmlStr = items.map(it =>
          `<div class="status-stat-box"><span class="status-stat-label">${it.label}</span><span class="status-stat-val">${it.val}</span></div>`
        ).join('');
        const wpButtons = [
          { key: 'dagger', sub: '/0.75s' },
          { key: 'sword', sub: '・標準斬撃/1.0s' },
          { key: 'axe', sub: '・単体/1.5s' },
          { key: 'bow', sub: '・遠距離/1.2s' },
          { key: 'staff', sub: '・魔法+40%/1.0s' }
        ].concat(dungeonSwords.filter(w => player.ownedWeapons[w.id]).map(w => ({ key: w.id, sub: '' }))).map(b => {
          const wObj = WEAPONS[b.key];
          const owned = player.ownedWeapons[b.key];
          const active = player.weaponType === b.key;
          return `<button type="button" class="small-btn dev-wp-switch" data-wkey="${b.key}" ${owned ? '' : 'disabled'} style="background:${active ? '#2563eb' : '#1e293b'}; border:1px solid #475569; padding:5px 8px;">${uiIcon(b.key)} ${wObj.name} ${owned ? `(${wObj.range}px${b.sub})` : '(未所持)'}</button>`;
        }).join('');
        htmlStr += `<div style="grid-column:1/-1; margin-top:4px; border-top:1px solid #334155; padding-top:8px;">
          <div class="status-stat-label" style="margin-bottom:6px;">武器切り替え（${wp.magicBoost ? '魔法威力 +40% 発動中' : 'マップ・カードで入手'}）</div>
          <div style="display:flex; flex-wrap:wrap; gap:6px;">${wpButtons}</div>
        </div>`;
        statusModalGrid.innerHTML = htmlStr;
        statusModalGrid.querySelectorAll('.dev-wp-switch').forEach(btn => {
          btn.addEventListener('click', () => {
            const wk = btn.getAttribute('data-wkey');
            if (wk && player.ownedWeapons[wk]) {
              player.weaponType = wk;
              applyJobStats(false);
              renderStatusUI();
            }
          });
        });
      }

      menuOpenBtn.addEventListener('click', () => {
        ensureAudio();
        cancelMagicTargeting();
        menuOverlay.classList.add('active');
      });
      menuCloseBtn.addEventListener('click', () => {
        menuOverlay.classList.remove('active');
      });

      statusOpenBtn.addEventListener('click', () => {
        ensureAudio();
        menuOverlay.classList.remove('active');
        renderStatusUI();
        statusOverlay.classList.add('active');
      });
      statusCloseBtn.addEventListener('click', () => {
        statusOverlay.classList.remove('active');
      });

      townBtn.addEventListener('click', () => {
        ensureAudio();
        menuOverlay.classList.remove('active');
        if (player.dead) return;
        cancelMagicTargeting();
        lockedRoom = null;
        activeCasts.length = 0;
        magicEffects.length = 0;
        projectiles.length = 0;
        allies.length = 0;
        player.hp = player.maxHp;
        player.mp = player.maxMp;
        player.targetId = null;
        player.movePath = [];
        player.moveGoal = null;
        townDeathNotice.style.display = 'none';
        renderTownUI();
        updateHud();
        townOverlay.classList.add('active');
      });

      sellAllBtn.addEventListener('click', () => {
        ensureAudio();
        let gained = 0;
        for (let i = player.deck.length - 1; i >= 0; i--) {
          if (player.deck[i].kind === 'gem') {
            gained += player.deck[i].value;
            player.deck.splice(i, 1);
          }
        }
        if (gained > 0) {
          player.gold += gained;
          sfxPickup();
          renderTownUI();
          renderDeckUI();
          updateHud();
        }
      });

      buyHpBtn.addEventListener('click', () => {
        ensureAudio();
        if (player.gold < 30 || totalCardCount() >= MAX_DECK) return;
        player.gold -= 30;
        addCardToDeck({ uid: nextCardId++, kind: 'hp_pot', name: 'HPポーション', icon: '🧪', mpCost: 0 });
        sfxPickup();
        renderTownUI();
        updateHud();
      });

      buyMpBtn.addEventListener('click', () => {
        ensureAudio();
        if (player.gold < 25 || totalCardCount() >= MAX_DECK) return;
        player.gold -= 25;
        addCardToDeck({ uid: nextCardId++, kind: 'mp_pot', name: 'マナポーション', icon: '🔥', mpCost: 0 });
        sfxPickup();
        renderTownUI();
        updateHud();
      });

      function buyMagicCard(spellKey) {
        ensureAudio();
        const sp = MAGIC_SPELLS[spellKey];
        if (!sp || player.gold < sp.price || totalCardCount() >= MAX_DECK) return;
        player.gold -= sp.price;
        addCardToDeck(makeMagicCard(spellKey));
        sfxPickup();
        renderTownUI();
        updateHud();
      }
      buyFireBtn.addEventListener('click', () => buyMagicCard('fire'));
      buyThunderBtn.addEventListener('click', () => buyMagicCard('thunder'));
      buyBlizzardBtn.addEventListener('click', () => buyMagicCard('blizzard'));
      buyHealBtn.addEventListener('click', () => buyMagicCard('heal'));
      buyQuickBtn.addEventListener('click', () => buyMagicCard('quick'));
      buySlowBtn.addEventListener('click', () => buyMagicCard('slow'));
      function buyWeaponCard(weaponKey, price) {
        ensureAudio();
        const wp = WEAPONS[weaponKey];
        if (!wp || wp.acquisition !== 'shop' || player.gold < price || totalCardCount() >= MAX_DECK) return;
        player.gold -= price;
        addCardToDeck({ uid: nextCardId++, kind: 'weapon', weaponKey: wp.id, name: wp.name, icon: wp.icon, mpCost: 0 });
        sfxPickup();
        renderTownUI();
        renderDeckUI();
        updateHud();
      }
      buySwordBtn.addEventListener('click', () => buyWeaponCard('sword', 60));
      buyAxeBtn.addEventListener('click', () => buyWeaponCard('axe', 85));
      buyBowBtn.addEventListener('click', () => buyWeaponCard('bow', 85));
      buyStaffBtn.addEventListener('click', () => buyWeaponCard('staff', 90));

      departBtn.addEventListener('click', () => {
        ensureAudio();
        townOverlay.classList.remove('active');
        generateDungeon();
        addParticles(player.x, player.y, '#60a5fa', 14);
      });

      deckOpenBtn.addEventListener('click', () => {
        ensureAudio();
        menuOverlay.classList.remove('active');
        openDeckModal();
      });
      deckCloseBtn.addEventListener('click', () => {
        deckOverlay.classList.remove('active');
      });

      respawnBtn.addEventListener('click', () => {
        ensureAudio();
        // Lose all deck/hand cards and all acquired equipment on death
        player.deck = [];
        player.hand = [];
        player.weaponType = 'dagger';
        player.ownedWeapons = { dagger: true, sword: false, axe: false, bow: false, staff: false };
        applyJobStats(true);

        allies.length = 0;
        player.dead = false;
        player.targetId = null;
        player.movePath = [];
        player.moveGoal = null;
        player.atkState = 'idle';
        player.hurtFlash = 0;
        player.quickTimer = 0;
        player.potionCd = 0;
        player.potionPoisonTimer = 0;
        cancelMagicTargeting();
        lockedRoom = null;
        activeCasts.length = 0;
        magicEffects.length = 0;
        projectiles.length = 0;

        modalOverlay.classList.remove('active');
        townDeathNotice.style.display = 'block';
        renderTownUI();
        renderDeckUI();
        updateHud();
        townOverlay.classList.add('active');
      });

      function updateHud() {
        lvCircle.textContent = `${player.lv}`;
        hpFill.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
        hpText.textContent = `HP ${Math.ceil(player.hp)}/${player.maxHp}`;
        expFill.style.width = `${Math.min(100, (player.exp / player.nextExp) * 100)}%`;

        if (mpFlamesEl.childElementCount !== player.maxMp) {
          mpFlamesEl.innerHTML = '';
          for (let i = 0; i < player.maxMp; i++) {
            const sp = document.createElement('span');
            sp.className = 'mp-flame';
            sp.innerHTML = blueFlameIcon;
            mpFlamesEl.appendChild(sp);
          }
        }
        for (let i = 0; i < player.maxMp; i++) {
          const el = mpFlamesEl.children[i];
          el.className = 'mp-flame ' + (i < player.mp ? 'active' : 'empty');
        }

        reloadBtn.disabled = player.mp < 1 || (player.deck.filter(c => c.kind === 'magic').length === 0 && player.hand.length === 0);

        const effects = [];
        if (player.quickTimer > 0) {
          effects.push({ icon: uiIcon('quick'), cls: 'buff', color: '#22d3ee', rem: player.quickTimer, max: 60.0 });
        }
        if (player.potionCd > 0) {
          effects.push({ icon: uiIcon('hp_pot'), cls: 'debuff', color: '#f59e0b', rem: player.potionCd, max: 5.0 });
        }
        if (player.potionPoisonTimer > 0) {
          effects.push({ icon: uiIcon('poison'), cls: 'debuff', color: '#a855f7', rem: player.potionPoisonTimer, max: 20.0 });
        }

        statusEffectsBar.innerHTML = effects.map(ef => {
          const elapsedFrac = Math.max(0, Math.min(1, 1 - ef.rem / ef.max));
          const deg = Math.round((1 - elapsedFrac) * 360);
          return `<div class="effect-sq ${ef.cls}" style="border-color:${ef.color};">
            <span style="position:relative; z-index:1;">${ef.icon}</span>
            <div class="effect-sq-sweep" style="background:conic-gradient(from 0deg, transparent 0deg ${deg}deg, rgba(255,255,255,0.68) ${deg}deg 360deg);"></div>
          </div>`;
        }).join('');
      }

      function resolveWallCollisions(entity) {
        const minC = Math.max(0, Math.floor((entity.x - entity.r - 4) / TILE));
        const maxC = Math.min(MAP_COLS - 1, Math.floor((entity.x + entity.r + 4) / TILE));
        const minR = Math.max(0, Math.floor((entity.y - entity.r - 4) / TILE));
        const maxR = Math.min(MAP_ROWS - 1, Math.floor((entity.y + entity.r + 4) / TILE));

        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            if (!isWalkableTile(c, r)) {
              const rx = c * TILE;
              const ry = r * TILE;
              const closestX = Math.max(rx, Math.min(entity.x, rx + TILE));
              const closestY = Math.max(ry, Math.min(entity.y, ry + TILE));
              const dx = entity.x - closestX;
              const dy = entity.y - closestY;
              const distSq = dx * dx + dy * dy;
              if (distSq < entity.r * entity.r && distSq > 0.0001) {
                const dist = Math.sqrt(distSq);
                const push = entity.r - dist;
                entity.x += (dx / dist) * push;
                entity.y += (dy / dist) * push;
              }
            }
          }
        }
      }

      function handleEnemyDefeated(en, idx) {
        player.gold += en.gold;
        sfxKill();
        addParticles(en.x, en.y, '#fde047', 14);
        addPopup(en.x, en.y - 36, `+${en.exp} EXP`, '#38bdf8', 13);
        gainExp(en.exp);
        if (player.targetId === en.id) player.targetId = null;
        enemies.splice(idx, 1);

        // Drop Potions, Gem Cards & Magic Cards
        const roll = Math.random();
        if (roll < 0.40) {
          const gem = GEM_TYPES[Math.floor(Math.random() * GEM_TYPES.length)];
          spawnDrop(en.x, en.y, 'gem', gem);
        } else if (roll < 0.62) {
          spawnDrop(en.x, en.y, 'hp_pot', { name: 'HPポーション' });
        } else if (roll < 0.78) {
          spawnDrop(en.x, en.y, 'mp_pot', { name: 'MPポーション' });
        } else if (roll < 0.96) {
          const sk = MAGIC_KEYS[Math.floor(Math.random() * MAGIC_KEYS.length)];
          spawnDrop(en.x, en.y, 'magic', { spellKey: sk });
        }
        // Rare Enemy Card Drop (~22%)
        if (Math.random() < 0.22) {
          spawnDrop(en.x, en.y, 'enemy_card', {
            enemyKey: en.typeKey,
            name: en.name,
            mpCost: ENEMY_CARD_COSTS[en.typeKey] || 15
          });
        }

        if (charConfig.job === 'saint' && allies.length < MAX_ALLIES && Math.random() < SAINT_CONVERT_RATE) {
          createAlly(en.typeKey, en.x, en.y, true);
          addParticles(en.x, en.y, '#38bdf8', 18);
          addPopup(en.x, en.y - 52, '味方になった！', '#7dd3fc', 13);
        }


      }

      function gainExp(amount) {
        player.exp += amount;
        while (player.exp >= player.nextExp) {
          player.exp -= player.nextExp;
          player.lv += 1;
          player.nextExp = Math.round(player.nextExp * 1.45);
          applyJobStats(true);
          sfxLevelUp();
          addPopup(player.x, player.y - 38, 'LEVEL UP!', '#fde047', 18);
          addParticles(player.x, player.y, '#fde047', 20);
        }
      }

      let pathRefreshTimer = 0;

      function executeMagicSpell(cast) {
        const sp = MAGIC_SPELLS[cast.spellKey];
        if (!sp) return;
        const wp = WEAPONS[player.weaponType];
        const magicBoost = (wp && wp.magicBoost) ? wp.magicBoost : 1.0;
        if (cast.spellKey === 'fire') {
          const r = sp.radius;
          const dmg = Math.round((player.atk * 2.4 + player.lv * 4) * magicBoost);
          let hit = 0;
          for (let i = enemies.length - 1; i >= 0; i--) {
            const en = enemies[i];
            if (Math.hypot(en.x - cast.tx, en.y - cast.ty) <= r + en.r) {
              hit++;
              en.hp -= dmg;
              en.hitFlash = 0.25;
              en.hurtAngle = Math.atan2(en.y - cast.ty, en.x - cast.tx);
              addPopup(en.x, en.y - 24, `${dmg}`, '#fb923c', 17);
              addParticles(en.x, en.y, '#f97316', 10);
              if (en.hp <= 0) handleEnemyDefeated(en, i);
            }
          }
          magicEffects.push({ spellKey: 'fire', x: cast.tx, y: cast.ty, radius: r, life: 0.65, maxLife: 0.65 });
          addParticles(cast.tx, cast.ty, '#f97316', 28);
          addParticles(cast.tx, cast.ty, '#fde047', 14);
          camera.shake = 7;
          sfxHit();
          if (hit === 0) addPopup(cast.tx, cast.ty - 16, 'ファイア！', '#fb923c', 14);
        } else if (cast.spellKey === 'thunder') {
          const ang = (Math.hypot(cast.tx - player.x, cast.ty - player.y) < 1) ? (player.aimAngle || 0) : Math.atan2(cast.ty - player.y, cast.tx - player.x);
          const len = sp.range;
          const halfW = sp.width;
          const ux = Math.cos(ang);
          const uy = Math.sin(ang);
          const dmg = Math.round((player.atk * 2.8 + player.lv * 5) * magicBoost);
          let hit = 0;
          for (let i = enemies.length - 1; i >= 0; i--) {
            const en = enemies[i];
            const dx = en.x - player.x;
            const dy = en.y - player.y;
            const proj = dx * ux + dy * uy;
            if (proj >= -10 && proj <= len + en.r) {
              const perp = Math.abs(dx * (-uy) + dy * ux);
              if (perp <= halfW + en.r) {
                hit++;
                en.hp -= dmg;
                en.hitFlash = 0.25;
                en.hurtAngle = ang;
                addPopup(en.x, en.y - 24, `${dmg}!`, '#fde047', 18);
                addParticles(en.x, en.y, '#facc15', 12);
                if (en.hp <= 0) handleEnemyDefeated(en, i);
              }
            }
          }
          const ex = player.x + ux * len;
          const ey = player.y + uy * len;
          magicEffects.push({ spellKey: 'thunder', sx: player.x, sy: player.y, ex, ey, life: 0.45, maxLife: 0.45 });
          addParticles(ex, ey, '#facc15', 20);
          camera.shake = 8;
          sfxHit();
          if (hit === 0) addPopup(ex, ey - 16, 'サンダー！', '#fde047', 14);
        } else if (cast.spellKey === 'blizzard') {
          const ang = (Math.hypot(cast.tx - player.x, cast.ty - player.y) < 1) ? (player.aimAngle || 0) : Math.atan2(cast.ty - player.y, cast.tx - player.x);
          const range = sp.range;
          const halfAng = sp.halfAngle;
          const dmg = Math.round((player.atk * 2.5 + player.lv * 4) * magicBoost);
          let hit = 0;
          for (let i = enemies.length - 1; i >= 0; i--) {
            const en = enemies[i];
            const dx = en.x - player.x;
            const dy = en.y - player.y;
            const dist = Math.hypot(dx, dy);
            if (dist <= range + en.r) {
              let diff = Math.atan2(dy, dx) - ang;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              if (Math.abs(diff) <= halfAng) {
                hit++;
                en.hp -= dmg;
                en.hitFlash = 0.25;
                en.slowTimer = 2.5;
                en.hurtAngle = Math.atan2(dy, dx);
                addPopup(en.x, en.y - 24, `${dmg}`, '#7dd3fc', 17);
                addParticles(en.x, en.y, '#bae6fd', 10);
                if (en.hp <= 0) handleEnemyDefeated(en, i);
              }
            }
          }
          magicEffects.push({ spellKey: 'blizzard', x: player.x, y: player.y, ang, range, halfAngle: halfAng, life: 0.65, maxLife: 0.65 });
          for (let k = 0; k < 22; k++) {
            const ca = ang + (Math.random() - 0.5) * halfAng * 2;
            const cd = 25 + Math.random() * (range - 25);
            addParticles(player.x + Math.cos(ca) * cd, player.y + Math.sin(ca) * cd, '#bae6fd', 1);
          }
          camera.shake = 5;
          sfxHit();
          if (hit === 0) addPopup(player.x + Math.cos(ang) * 90, player.y + Math.sin(ang) * 90, 'ブリザード！', '#7dd3fc', 14);
        } else if (cast.spellKey === 'heal') {
          let bestUnit = player;
          let bestD = Math.hypot(player.x - cast.tx, player.y - cast.ty);
          for (const al of allies) {
            const d = Math.hypot(al.x - cast.tx, al.y - cast.ty);
            if (d < bestD) { bestD = d; bestUnit = al; }
          }
          const healAmt = Math.round((bestUnit.maxHp * 0.55) * magicBoost);
          bestUnit.hp = Math.min(bestUnit.maxHp, bestUnit.hp + healAmt);
          sfxHeal();
          addPopup(bestUnit.x, bestUnit.y - 28, `+${healAmt} HP`, '#4ade80', 16);
          addParticles(bestUnit.x, bestUnit.y, '#4ade80', 16);
          magicEffects.push({ spellKey: 'heal', x: bestUnit.x, y: bestUnit.y, radius: sp.radius, life: 0.55, maxLife: 0.55 });
        } else if (cast.spellKey === 'quick') {
          let bestUnit = player;
          let bestD = Math.hypot(player.x - cast.tx, player.y - cast.ty);
          for (const al of allies) {
            const d = Math.hypot(al.x - cast.tx, al.y - cast.ty);
            if (d < bestD) { bestD = d; bestUnit = al; }
          }
          bestUnit.quickTimer = 60.0;
          sfxHeal();
          addPopup(bestUnit.x, bestUnit.y - 28, 'クイック (速度-0.2s)', '#22d3ee', 14);
          addParticles(bestUnit.x, bestUnit.y, '#22d3ee', 16);
          magicEffects.push({ spellKey: 'quick', x: bestUnit.x, y: bestUnit.y, radius: sp.radius, life: 0.55, maxLife: 0.55 });
        } else if (cast.spellKey === 'slow') {
          let bestEn = null;
          let bestD = 90;
          for (const en of enemies) {
            const d = Math.hypot(en.x - cast.tx, en.y - cast.ty);
            if (d < bestD) { bestD = d; bestEn = en; }
          }
          if (bestEn) {
            bestEn.slowAtkTimer = 60.0;
            addPopup(bestEn.x, bestEn.y - 28, 'スロウ (速度+0.2s)', '#c084fc', 14);
            addParticles(bestEn.x, bestEn.y, '#a855f7', 16);
            magicEffects.push({ spellKey: 'slow', x: bestEn.x, y: bestEn.y, radius: sp.radius, life: 0.55, maxLife: 0.55 });
          } else {
            addPopup(cast.tx, cast.ty - 16, '対象なし', '#c084fc', 13);
          }
          sfxHit();
        }
      }

      function updateArrows(dt) {
        for (let pi = projectiles.length - 1; pi >= 0; pi--) {
          const pr = projectiles[pi];
          const speed = Math.hypot(pr.vx, pr.vy);
          const step = Math.min(pr.maxDistance-pr.distance, speed*dt);
          const ux = pr.vx/speed, uy = pr.vy/speed;
          let stop = step, wall = false, hit = null;
          // Examine cells along the capped segment, including its endpoint.
          for (let j=1, n=Math.max(1,Math.ceil(step)); j<=n; j++) {
            const d = step*j/n;
            if (!isWalkableTile(Math.floor((pr.x+ux*d)/TILE), Math.floor((pr.y+uy*d)/TILE))) {
              stop = d; wall = true; break;
            }
          }
          for (const en of enemies) {
            const dx=en.x-pr.x, dy=en.y-pr.y;
            const along=dx*ux+dy*uy, across=dx*uy-dy*ux;
            const square=(en.r+12)**2-across**2;
            if (square<0) continue;
            const half=Math.sqrt(square), contact=Math.max(0,along-half);
            if (along+half>=0 && contact<=stop) { stop=contact; hit=en; }
          }
          pr.distance = Math.min(pr.maxDistance, pr.distance+stop);
          pr.x = pr.startX + ux*pr.distance;
          pr.y = pr.startY + uy*pr.distance;
          if (hit) {
              const en = hit, ei = enemies.indexOf(en);
              en.hp -= pr.dmg;
              en.hitFlash = 0.22;
              en.hurtAngle = pr.ang;
              sfxHit();
              addPopup(en.x, en.y - 24, pr.isCrit ? `${pr.dmg}!` : `${pr.dmg}`, pr.isCrit ? '#facc15' : '#ffffff', pr.isCrit ? 18 : 15);
              addParticles(en.x, en.y, '#fde047', 8);
              if (en.hp <= 0) handleEnemyDefeated(en, ei);
          } else if (wall || pr.distance >= pr.maxDistance) {
            addParticles(pr.x, pr.y, '#e2e8f0', 4);
          }
          if (hit || wall || pr.distance >= pr.maxDistance) projectiles.splice(pi, 1);
        }
      }

      function update(dt) {
        if (player.dead || townOverlay.classList.contains('active') || deckOverlay.classList.contains('active') || menuOverlay.classList.contains('active') || statusOverlay.classList.contains('active') || useOverlay.classList.contains('active') || devOverlay.classList.contains('active') || bestiaryOverlay.classList.contains('active') || magicTargeting || potionTargeting) return;


        if (player.healCd > 0) player.healCd = Math.max(0, player.healCd - dt);
        if (player.atkCooldown > 0) player.atkCooldown = Math.max(0, player.atkCooldown - dt);
        if (player.hurtFlash > 0) player.hurtFlash = Math.max(0, player.hurtFlash - dt);
        if (player.quickTimer > 0) player.quickTimer = Math.max(0, player.quickTimer - dt);
        if (player.potionCd > 0) player.potionCd = Math.max(0, player.potionCd - dt);
        if (player.potionPoisonTimer > 0) player.potionPoisonTimer = Math.max(0, player.potionPoisonTimer - dt);
        if (camera.shake > 0) camera.shake = Math.max(0, camera.shake - dt * 28);

        let mx = 0;
        let my = 0;
        if (keys['w'] || keys['arrowup']) my -= 1;
        if (keys['s'] || keys['arrowdown']) my += 1;
        if (keys['a'] || keys['arrowleft']) mx -= 1;
        if (keys['d'] || keys['arrowright']) mx += 1;

        function updateDirFromVec(vx, vy) {
          if (Math.abs(vx) > Math.abs(vy)) {
            player.dir = vx >= 0 ? 'right' : 'left';
          } else {
            player.dir = vy >= 0 ? 'down' : 'up';
          }
        }

        const manualMoving = mx !== 0 || my !== 0;
        let holdMoving = false;
        if (manualMoving) {
          pointerHold.active = false;
          const len = Math.hypot(mx, my);
          mx /= len; my /= len;
          player.movePath = [];
          player.moveGoal = null;
          if (player.atkState === 'idle') {
            player.x += mx * player.speed * dt;
            player.y += my * player.speed * dt;
            if (Math.abs(mx) > 0.05) player.facing = mx >= 0 ? 1 : -1;
            updateDirFromVec(mx, my);
            player.isMoving = true;
          }
        } else if (pointerHold.active && player.atkState === 'idle') {
          pointerHold.holdTime += dt;
          const rect = canvas.getBoundingClientRect();
          const wx = (pointerHold.clientX - rect.left) / camera.zoom + camera.x;
          const wy = (pointerHold.clientY - rect.top) / camera.zoom + camera.y;
          const dx = wx - player.x;
          const dy = wy - player.y;
          const dist = Math.hypot(dx, dy);
          if (pointerHold.holdTime > 0.12) {
            player.movePath = [];
            player.moveGoal = null;
            holdMoving = true;
            if (dist > 10) {
              const vx = dx / dist;
              const vy = dy / dist;
              player.x += vx * player.speed * dt;
              player.y += vy * player.speed * dt;
              if (Math.abs(vx) > 0.05) player.facing = vx >= 0 ? 1 : -1;
              updateDirFromVec(vx, vy);
              player.isMoving = true;
            } else {
              player.isMoving = false;
            }
          } else {
            player.isMoving = false;
          }
        } else {
          player.isMoving = false;
        }

        let target = player.targetId ? enemies.find(en => en.id === player.targetId) : null;
        if (player.targetId && !target) {
          player.targetId = null;
          player.movePath = [];
        }

        if (target && !manualMoving && player.atkState === 'idle') {
          const distToTarget = Math.hypot(target.x - player.x, target.y - player.y);
          if (distToTarget <= Math.max(18, player.atkRange - 4)) {
            player.movePath = [];
            player.isMoving = false;
            tryStartAttack(target);
          } else {
            pathRefreshTimer -= dt;
            if (pathRefreshTimer <= 0 || player.movePath.length === 0) {
              pathRefreshTimer = 0.25;
              player.movePath = findPath(player.x, player.y, target.x, target.y);
            }
          }
        }

        if (!manualMoving && !holdMoving && player.atkState === 'idle' && player.movePath.length > 0) {
          const wp = player.movePath[0];
          const dx = wp.x - player.x;
          const dy = wp.y - player.y;
          const dist = Math.hypot(dx, dy);
          const step = player.speed * dt;
          if (dist <= step + 2) {
            player.x = wp.x;
            player.y = wp.y;
            player.movePath.shift();
            if (player.movePath.length === 0) {
              player.moveGoal = null;
            }
          } else {
            player.x += (dx / dist) * step;
            player.y += (dy / dist) * step;
            if (Math.abs(dx) > 1) player.facing = dx >= 0 ? 1 : -1;
            updateDirFromVec(dx, dy);
            player.isMoving = true;
          }
        }

        if (player.atkState === 'stance') {
          player.atkTimer -= dt;
          if (player.atkTimer <= 0) {
            player.atkState = 'swing';
            player.atkTimer = swingWeapon.swingTime;
            sfxSwing();
          }
        } else if (player.atkState === 'swing') {
          const wp = swingWeapon || WEAPONS[player.weaponType];
          const previous = Math.max(0, 1 - player.atkTimer / wp.swingTime);
          player.atkTimer -= dt;
          if (!wp.isRanged) sweepBlade(wp, previous, Math.min(1, 1 - player.atkTimer / wp.swingTime));
          if (wp.isRanged && !player.hitApplied && player.atkTimer <= wp.swingTime * 0.68) {
            player.hitApplied = true;
            const isCrit = Math.random() < player.critChance;
            const dmg = Math.max(1, Math.round(player.atk * (wp.atkMult || 1.0) * (isCrit ? 1.5 : (0.9 + Math.random() * 0.25))));
            const spd = 560;
            const startX = player.x + Math.cos(player.aimAngle) * 16;
            const startY = player.y + Math.sin(player.aimAngle) * 16;
            projectiles.push({
              x: startX, y: startY, startX, startY,
              vx: Math.cos(player.aimAngle) * spd,
              vy: Math.sin(player.aimAngle) * spd,
              ang: player.aimAngle,
              dmg,
              isCrit,
              distance: 0, maxDistance: wp.range
            });
          }
          if (player.atkTimer <= 0) {
            player.atkState = 'recover';
            player.atkTimer = wp.recoverTime;
            player.atkCooldown = Math.max(0.05, wp.cooldownTime - (player.quickTimer > 0 ? 0.2 : 0));
          }
        } else if (player.atkState === 'recover') {
          player.atkTimer -= dt;
          if (player.atkTimer <= 0) {
            player.atkState = 'idle';
          }
        }

        player.animTime += player.isMoving ? dt * 6.5 : dt * 2.2;
        resolveWallCollisions(player);

        for (let ci = activeCasts.length - 1; ci >= 0; ci--) {
          const c = activeCasts[ci];
          c.timer -= dt;
          const sp = MAGIC_SPELLS[c.spellKey];
          if (Math.random() < 0.45) {
            addParticles(player.x + (Math.random() - 0.5) * 28, player.y + (Math.random() - 0.5) * 20, sp ? sp.color : '#fde047', 1);
          }
          if (c.timer <= 0) {
            activeCasts.splice(ci, 1);
            executeMagicSpell(c);
          }
        }
        for (let mi = magicEffects.length - 1; mi >= 0; mi--) {
          magicEffects[mi].life -= dt;
          if (magicEffects[mi].life <= 0) magicEffects.splice(mi, 1);
        }
        updateArrows(dt);

        // Update Allies (Independent HP, fixed stats, rising resurrection animation)
        for (let ai = allies.length - 1; ai >= 0; ai--) {
          const al = allies[ai];
          al.hopTime += dt;
          if (al.hitFlash > 0) al.hitFlash = Math.max(0, al.hitFlash - dt);
          if (al.atkCd > 0) al.atkCd = Math.max(0, al.atkCd - dt);
          if (al.quickTimer > 0) al.quickTimer = Math.max(0, al.quickTimer - dt);
          if (al.potionPoisonTimer > 0) al.potionPoisonTimer = Math.max(0, al.potionPoisonTimer - dt);

          if (al.risingTimer > 0) {
            al.risingTimer = Math.max(0, al.risingTimer - dt);
            if (Math.random() < 0.45) {
              addParticles(al.x + (Math.random() - 0.5) * 20, al.y + (Math.random() - 0.5) * 14, '#7dd3fc', 1);
            }
            continue;
          }



          const distToPlayer = Math.hypot(player.x - al.x, player.y - al.y);
          if (distToPlayer > 340) {
            al.x = player.x - 28 + (ai % 3) * 18;
            al.y = player.y + 12;
          }

          let allyTarget = null;
          let bestEnDist = 230;
          if (player.targetId) {
            const pt = enemies.find(e => e.id === player.targetId);
            if (pt && Math.hypot(pt.x - player.x, pt.y - player.y) < 280) {
              allyTarget = pt;
            }
          }
          if (!allyTarget) {
            for (const en of enemies) {
              const d = Math.hypot(en.x - al.x, en.y - al.y);
              if (d < bestEnDist) {
                bestEnDist = d;
                allyTarget = en;
              }
            }
          }

          if (allyTarget) {
            const dx = allyTarget.x - al.x;
            const dy = allyTarget.y - al.y;
            const dist = Math.hypot(dx, dy);
            if (Math.abs(dx) > 1) al.facing = dx >= 0 ? 1 : -1;
            if (al.atkState === 'stance') {
              al.atkTimer -= dt;
              if (al.atkTimer <= 0) {
                al.atkState = 'lunge';
                al.atkTimer = 0.14;
                al.hitApplied = false;
                sfxSwing();
              }
            } else if (al.atkState === 'lunge') {
              al.atkTimer -= dt;
              if (!al.hitApplied && al.atkTimer <= 0.09) {
                al.hitApplied = true;
                const allyDmg = Math.round(al.atk * (0.9 + Math.random() * 0.25));
                allyTarget.hp -= allyDmg;
                allyTarget.hitFlash = 0.22;
                allyTarget.hurtAngle = Math.atan2(dy, dx);
                sfxHit();
                addPopup(allyTarget.x, allyTarget.y - 24, `${allyDmg}`, '#7dd3fc', 15);
                addParticles(allyTarget.x, allyTarget.y, '#7dd3fc', 7);
                if (allyTarget.hp <= 0) {
                  const idx = enemies.indexOf(allyTarget);
                  if (idx !== -1) {
                    handleEnemyDefeated(allyTarget, idx);
                  }
                }
              }
              if (al.atkTimer <= 0) {
                al.atkState = 'recover';
                al.atkTimer = 0.09;
                al.atkCd = Math.max(0.2, 0.72 - (al.quickTimer > 0 ? 0.2 : 0));
              }
            } else if (al.atkState === 'recover') {
              al.atkTimer -= dt;
              if (al.atkTimer <= 0) al.atkState = 'idle';
            } else if (dist > al.r + allyTarget.r + 8) {
              al.x += (dx / dist) * al.speed * dt;
              al.y += (dy / dist) * al.speed * dt;
            } else if (al.atkCd <= 0) {
              al.aimAngle = Math.atan2(dy, dx);
              al.atkState = 'stance';
              al.atkTimer = 0.12;
            }
          } else {
            al.atkState = 'idle';
            const angleOffset = (ai * 1.1) + 2.2;
            const followX = player.x + Math.cos(angleOffset) * 34;
            const followY = player.y + Math.sin(angleOffset) * 26;
            const dx = followX - al.x;
            const dy = followY - al.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 14) {
              const followSpd = Math.max(al.speed, 195);
              al.x += (dx / dist) * followSpd * dt;
              al.y += (dy / dist) * followSpd * dt;
              if (Math.abs(dx) > 1) al.facing = dx >= 0 ? 1 : -1;
            }
          }
          resolveWallCollisions(al);
        }

        // Update Room Magic Circles (expand when player approaches, pop out 1~3 enemies)
        for (const mc of magicCircles) {
          mc.rot += dt * (mc.state === 'expanding' ? 4.5 : 0.6);
          if (mc.state === 'dormant') {
            if (Math.hypot(player.x - mc.x, player.y - mc.y) < 175) {
              mc.state = 'expanding';
              mc.timer = 0.72;
              lockRoomWithBarrier(mc.roomIndex);
              sfxSummon();
              addPopup(mc.x, mc.y - 34, '魔方陣展開！部屋封鎖！', '#e879f9', 14);
            }
          } else if (mc.state === 'expanding') {
            mc.timer -= dt;
            if (Math.random() < 0.55) {
              addParticles(mc.x + (Math.random() - 0.5) * 44, mc.y + (Math.random() - 0.5) * 28, '#c084fc', 1);
            }
            if (mc.timer <= 0) {
              mc.state = 'done';
              addParticles(mc.x, mc.y, '#e879f9', 22);
              for (let k = 0; k < mc.count; k++) {
                const ang = (Math.PI * 2 * k) / mc.count + Math.random() * 0.4;
                spawnEnemyAt(mc.x, mc.y, mc.roomIndex <= 2 ? 'slime' : null, ang, mc.roomIndex);
              }
            }
          }
        }

        for (const en of enemies) {
          if (en.popTimer > 0) en.popTimer = Math.max(0, en.popTimer - dt);
          if (en.hitFlash > 0) en.hitFlash = Math.max(0, en.hitFlash - dt);
          if (en.atkCd > 0) en.atkCd = Math.max(0, en.atkCd - dt);
          if (en.slowTimer > 0) en.slowTimer = Math.max(0, en.slowTimer - dt);
          if (en.slowAtkTimer > 0) en.slowAtkTimer = Math.max(0, en.slowAtkTimer - dt);
          const enSpd = en.slowTimer > 0 ? en.speed * 0.55 : en.speed;



          let targetEntity = player;
          let isAllyTarget = false;
          let bestDist = Math.hypot(player.x - en.x, player.y - en.y);
          for (const al of allies) {
            if (al.risingTimer > 0) continue;
            const ad = Math.hypot(al.x - en.x, al.y - en.y);
            if (ad < bestDist) {
              bestDist = ad;
              targetEntity = al;
              isAllyTarget = true;
            }
          }

          const dx = targetEntity.x - en.x;
          const dy = targetEntity.y - en.y;
          const dist = bestDist;

          if (dist < en.aggro) {
            if (dist > en.r + targetEntity.r + 6) {
              en.x += (dx / dist) * enSpd * dt;
              en.y += (dy / dist) * enSpd * dt;
              en.facing = dx >= 0 ? 1 : -1;
            } else if (!devEnemyNoAttack && en.atkCd <= 0) {
              en.atkCd = 1.15 + (en.slowAtkTimer > 0 ? 0.2 : 0);
              const hitAng = Math.atan2(dy, dx);
              if (isAllyTarget) {
                targetEntity.hp -= en.atk;
                targetEntity.hitFlash = 0.22;
                targetEntity.hurtAngle = hitAng;
                sfxHurt();
                addPopup(targetEntity.x, targetEntity.y - 22, `-${en.atk}`, '#fca5a5', 14);
                if (targetEntity.hp <= 0) {
                  addParticles(targetEntity.x, targetEntity.y, '#38bdf8', 12);
                  const deadIdx = allies.indexOf(targetEntity);
                  if (deadIdx !== -1) allies.splice(deadIdx, 1);
                }
              } else {
                player.hp = Math.max(0, player.hp - en.atk);
                player.hurtFlash = 0.22;
                player.hurtAngle = hitAng;
                sfxHurt();
                camera.shake = 5;
                addPopup(player.x, player.y - 26, `-${en.atk}`, '#f87171', 15);
                if (player.hp <= 0) {
                  player.dead = true;
                  deathSummary.textContent = `デッキと装備を全て失い、町へ放り出された… (Lv.${player.lv} / ${player.gold} G)`;
                  modalOverlay.classList.add('active');
                }
              }
            }
          } else {
            en.wanderTimer -= dt;
            if (en.wanderTimer <= 0) {
              en.wanderTimer = 1.5 + Math.random() * 2.5;
              en.wanderAngle = Math.random() * Math.PI * 2;
            }
            const wx = Math.cos(en.wanderAngle) * (enSpd * 0.35) * dt;
            const wy = Math.sin(en.wanderAngle) * (enSpd * 0.35) * dt;
            en.x += wx;
            en.y += wy;
            if (Math.abs(wx) > 0.05) en.facing = wx >= 0 ? 1 : -1;
          }

          resolveWallCollisions(en);
        }

        for (let i = droppedItems.length - 1; i >= 0; i--) {
          const d = droppedItems[i];
          d.bobTime += dt;
          d.life -= dt;
          if (d.life <= 0) {
            droppedItems.splice(i, 1);
            continue;
          }
          if (Math.hypot(d.x - player.x, d.y - player.y) < 34) {
            if (d.kind === 'equip') {
              if (totalCardCount() >= MAX_DECK) {
                addPopup(d.x, d.y - 18, 'デッキ満杯(30枚)', '#fca5a5', 12);
                continue;
              }
              const wk = d.payload.weaponKey || 'sword';
              const wp = WEAPONS[wk];
              if (wp) {
                addCardToDeck({
                  uid: nextCardId++,
                  kind: 'weapon',
                  weaponKey: wp.id,
                  name: wp.name,
                  icon: wp.icon,
                  mpCost: 0
                });
                sfxPickup();
                addPopup(d.x, d.y - 20, `+${wp.name}カード!`, '#fde047', 14);
                addParticles(d.x, d.y, '#fde047', 14);
              }
              droppedItems.splice(i, 1);
              continue;
            }
            if (totalCardCount() >= MAX_DECK) {
              addPopup(d.x, d.y - 18, 'デッキ満杯(30枚)', '#fca5a5', 12);
              continue;
            }
            sfxPickup();
            if (d.kind === 'hp_pot') {
              addCardToDeck({ uid: nextCardId++, kind: 'hp_pot', name: 'HPポーション', icon: '🧪', mpCost: 0 });
              addPopup(d.x, d.y - 18, '+HPポーション', '#4ade80', 13);
              addParticles(d.x, d.y, '#4ade80', 8);
            } else if (d.kind === 'mp_pot') {
              addCardToDeck({ uid: nextCardId++, kind: 'mp_pot', name: 'マナポーション', icon: '🔥', mpCost: 0 });
              addPopup(d.x, d.y - 18, '+マナポーション', '#38bdf8', 13);
              addParticles(d.x, d.y, '#38bdf8', 8);
            } else if (d.kind === 'gem') {
              addCardToDeck({
                uid: nextCardId++,
                kind: 'gem',
                name: d.payload.name,
                icon: d.payload.icon,
                value: d.payload.value
              });
              addPopup(d.x, d.y - 18, `+${d.payload.name}`, '#f472b6', 13);
              addParticles(d.x, d.y, '#f472b6', 10);
            } else if (d.kind === 'enemy_card') {
              addCardToDeck({
                uid: nextCardId++,
                kind: 'enemy_card',
                enemyKey: d.payload.enemyKey,
                name: d.payload.name,
                icon: '🃏',
                mpCost: d.payload.mpCost
              });
              addPopup(d.x, d.y - 22, `+${d.payload.name}カード!`, '#38bdf8', 15);
              addParticles(d.x, d.y, '#38bdf8', 16);
            } else if (d.kind === 'magic') {
              const mc = makeMagicCard(d.payload.spellKey);
              addCardToDeck(mc);
              addPopup(d.x, d.y - 20, `+${mc.name}カード!`, MAGIC_SPELLS[d.payload.spellKey].color, 14);
              addParticles(d.x, d.y, MAGIC_SPELLS[d.payload.spellKey].color, 14);
            }
            droppedItems.splice(i, 1);
          }
        }

        for (let i = popups.length - 1; i >= 0; i--) {
          const p = popups[i];
          p.y -= 28 * dt;
          p.life -= dt;
          if (p.life <= 0) popups.splice(i, 1);
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.life -= dt;
          if (pt.life <= 0) particles.splice(i, 1);
        }

        const targetCamX = Math.max(0, Math.min(Math.max(0, WORLD_W - camera.viewW), player.x - camera.viewW / 2));
        const targetCamY = Math.max(0, Math.min(Math.max(0, WORLD_H - camera.viewH), player.y - camera.viewH / 2));
        camera.x += (targetCamX - camera.x) * Math.min(1, dt * 10);
        camera.y += (targetCamY - camera.y) * Math.min(1, dt * 10);

        updateHud();
      }

      function drawDungeonMap() {
        const startCol = Math.max(0, Math.floor(camera.x / TILE));
        const endCol = Math.min(MAP_COLS - 1, Math.ceil((camera.x + camera.viewW) / TILE));
        const startRow = Math.max(0, Math.floor(camera.y / TILE));
        const endRow = Math.min(MAP_ROWS - 1, Math.ceil((camera.y + camera.viewH) / TILE));

        for (let r = startRow; r <= endRow; r++) {
          for (let c = startCol; c <= endCol; c++) {
            const tx = c * TILE;
            const ty = r * TILE;
            const val = grid[r][c];
            const hash = (r * 73 + c * 31) & 255;

            if (val > 0) {
              // Draw pixel-art floor chip
              const chip = val === 1
                ? MAP_CHIPS.roomFloors[hash % MAP_CHIPS.roomFloors.length]
                : MAP_CHIPS.corridorFloors[hash % MAP_CHIPS.corridorFloors.length];
              if (chip) {
                ctx.drawImage(chip, tx, ty, TILE, TILE);
              }
              // Wall cast shadow onto floor tile below a wall
              if (r - 1 >= 0 && grid[r - 1][c] === 0) {
                ctx.fillStyle = 'rgba(8, 10, 18, 0.36)';
                ctx.fillRect(tx, ty, TILE, 14);
                ctx.fillStyle = 'rgba(8, 10, 18, 0.16)';
                ctx.fillRect(tx, ty + 14, TILE, 8);
              }
              // Side wall subtle shadow
              if (c - 1 >= 0 && grid[r][c - 1] === 0) {
                ctx.fillStyle = 'rgba(8, 10, 18, 0.22)';
                ctx.fillRect(tx, ty, 8, TILE);
              }
            } else {
              const downFloor = (r + 1 < MAP_ROWS && grid[r + 1][c] > 0);
              const upFloor = (r - 1 >= 0 && grid[r - 1][c] > 0);
              const rightFloor = (c + 1 < MAP_COLS && grid[r][c + 1] > 0);
              const leftFloor = (c - 1 >= 0 && grid[r][c - 1] > 0);

              if (downFloor) {
                const wChip = (hash % 5 === 0) ? MAP_CHIPS.wallFrontMoss : MAP_CHIPS.wallFront;
                if (wChip) ctx.drawImage(wChip, tx, ty, TILE, TILE);
              } else if (upFloor || rightFloor || leftFloor ||
                         (r + 1 < MAP_ROWS && c + 1 < MAP_COLS && grid[r + 1][c + 1] > 0) ||
                         (r + 1 < MAP_ROWS && c - 1 >= 0 && grid[r + 1][c - 1] > 0)) {
                if (MAP_CHIPS.wallTop) ctx.drawImage(MAP_CHIPS.wallTop, tx, ty, TILE, TILE);
                ctx.fillStyle = '#334155';
                if (upFloor) ctx.fillRect(tx, ty, TILE, 6);
                if (leftFloor) ctx.fillRect(tx, ty, 6, TILE);
                if (rightFloor) ctx.fillRect(tx + TILE - 6, ty, 6, TILE);
                ctx.fillStyle = '#475569';
                if (upFloor) ctx.fillRect(tx, ty, TILE, 2);
                if (leftFloor) ctx.fillRect(tx, ty, 2, TILE);
                if (rightFloor) ctx.fillRect(tx + TILE - 2, ty, 2, TILE);
              }
            }
          }
        }

        // Pixel-art wall torches
        const tFlicker = Math.sin(performance.now() * 0.012) * 3;
        for (const tc of torches) {
          if (tc.x < camera.x - 40 || tc.x > camera.x + camera.viewW + 40 || tc.y < camera.y - 40 || tc.y > camera.y + camera.viewH + 40) continue;
          ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
          ctx.beginPath();
          ctx.arc(tc.x, tc.y, 34 + tFlicker, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#422719';
          ctx.fillRect(Math.round(tc.x - 3), Math.round(tc.y - 2), 6, 12);
          ctx.fillStyle = '#8c5a3c';
          ctx.fillRect(Math.round(tc.x - 2), Math.round(tc.y - 2), 4, 10);
          ctx.fillStyle = '#ea580c';
          ctx.fillRect(Math.round(tc.x - 4), Math.round(tc.y - 10), 8, 8);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(Math.round(tc.x - 2), Math.round(tc.y - 8), 4, 5);
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(Math.round(tc.x - 1), Math.round(tc.y - 6), 2, 2);
        }

        if (player.moveGoal) {
          const pulse = 10 + Math.sin(performance.now() * 0.01) * 3;
          ctx.save();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.strokeRect(
            Math.round(player.moveGoal.x - pulse),
            Math.round(player.moveGoal.y - pulse),
            pulse * 2,
            pulse * 2
          );
          ctx.restore();
        }
      }

      function drawPlayer() {
        if (!SPRITES.heroSheet || !SPRITES.heroSheet.complete) return;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(player.x, player.y + 28, 15, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // 3x4 RPG Maker sheet row order: Down=0, Left=1, Right=2, Up=3
        const dirMap = { down: 0, left: 1, right: 2, up: 3 };
        let activeDir = player.dir;
        if (player.atkState !== 'idle') {
          const ax = Math.cos(player.aimAngle), ay = Math.sin(player.aimAngle);
          activeDir = Math.abs(ax) > Math.abs(ay) ? (ax >= 0 ? 'right' : 'left') : (ay >= 0 ? 'down' : 'up');
        }
        const row = dirMap[activeDir] !== undefined ? dirMap[activeDir] : 0;

        // 3-column walk cycle [0, 1, 2, 1]; standing frame 1 when idle
        const walkSeq = [0, 1, 2, 1];
        let col = player.isMoving ? walkSeq[Math.floor(player.animTime * 1.4) % 4] : 1;
        let lungeDist = 0;
        if (player.atkState === 'stance') {
          const t = 1 - (player.atkTimer / player.stanceTime);
          lungeDist = -4 * t;
          col = 0;
        } else if (player.atkState === 'swing') {
          const p = 1 - (player.atkTimer / player.swingTime);
          lungeDist = -4 + 14 * Math.min(1, p * 1.4);
          col = 2;
        } else if (player.atkState === 'recover') {
          const r = player.atkTimer / player.recoverTime;
          lungeDist = 10 * r;
          col = 1;
        }

        const lxOff = Math.round(Math.cos(player.aimAngle) * lungeDist);
        const lyOff = Math.round(Math.sin(player.aimAngle) * lungeDist);
        const hurtPull = player.hurtFlash > 0 ? Math.sin((player.hurtFlash / 0.22) * Math.PI) * 5 : 0;
        const hxOff = Math.round(Math.cos(player.hurtAngle) * hurtPull);
        const hyOff = Math.round(Math.sin(player.hurtAngle) * hurtPull);

        const cellSize = 64;
        ctx.save();
        ctx.translate(Math.round(player.x + lxOff + hxOff), Math.round(player.y + lyOff + hyOff));
        if (player.hurtFlash > 0 && Math.floor(player.hurtFlash * 35) % 2 === 0) {
          ctx.filter = 'sepia(1) hue-rotate(-50deg) saturate(6) brightness(1.1)';
        }
        ctx.drawImage(SPRITES.heroSheet, col * cellSize, row * cellSize, cellSize, cellSize, -32, -34, 64, 64);
        ctx.restore();

        if (player.atkState === 'stance' || player.atkState === 'swing' || player.atkState === 'recover') {
          const wp = swingWeapon || WEAPONS[player.weaponType];
          const duration = player.atkState === 'stance' ? wp.stanceTime : player.atkState === 'swing' ? wp.swingTime : wp.recoverTime;
          const progress = Math.max(0, Math.min(1, 1-player.atkTimer/duration));
          const pose = weaponPose(wp, player.atkState, progress);
          const art = weaponArt(wp);
          const sprite = weaponImage(wp).image;
          if (art.gripWidth && player.atkState === 'swing') {
            for (const lag of [0.08, 0.04]) {
              if (progress < lag) continue;
              const past = weaponPose(wp, 'swing', progress - lag);
              const width = sprite.width - art.gripWidth;
              ctx.save();
              ctx.translate(past.x, past.y);
              ctx.rotate(past.angle);
              ctx.globalAlpha *= lag === 0.08 ? 0.10 : 0.18;
              ctx.drawImage(sprite, art.gripWidth, 0, width, sprite.height,
                art.gripWidth-art.pivot[0], -art.pivot[1], width, sprite.height);
              ctx.restore();
            }
          }
          ctx.save();
          ctx.translate(pose.x, pose.y);
          ctx.rotate(pose.angle);
          if (sprite.width) ctx.drawImage(sprite, -art.pivot[0], -art.pivot[1]);
          ctx.restore();
        }
      }

      function drawAlly(al) {
        const sp = getTintedSprite(al.sprite, al.tint || '#38bdf8');
        if (!sp) return;
        const isRising = al.risingTimer > 0;
        const riseProg = isRising ? (1 - al.risingTimer / 0.75) : 1;
        const hop = isRising ? 0 : Math.abs(Math.sin(al.hopTime * 6)) * 4;

        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath();
        ctx.ellipse(al.x, al.y + 14, al.r * 0.85, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        if (isRising) {
          ctx.save();
          ctx.fillStyle = `rgba(56, 189, 248, ${0.45 * (1 - riseProg * 0.4)})`;
          ctx.beginPath();
          ctx.arc(al.x, al.y, 18 + Math.sin(performance.now() * 0.02) * 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        let lungeDist = 0;
        if (!isRising) {
          if (al.atkState === 'stance') {
            lungeDist = -4 * (1 - al.atkTimer / 0.12);
          } else if (al.atkState === 'lunge') {
            const p = 1 - al.atkTimer / 0.14;
            lungeDist = -4 + 16 * Math.min(1, p * 1.4);
          } else if (al.atkState === 'recover') {
            lungeDist = 12 * (al.atkTimer / 0.09);
          }
        }
        const ax = al.x + Math.cos(al.aimAngle) * lungeDist;
        const ay = al.y + Math.sin(al.aimAngle) * lungeDist;

        ctx.save();
        const aPull = (!isRising && al.hitFlash > 0) ? Math.sin((al.hitFlash / 0.22) * Math.PI) * 5 : 0;
        const ahx = Math.round(Math.cos(al.hurtAngle || 0) * aPull);
        const ahy = Math.round(Math.sin(al.hurtAngle || 0) * aPull);
        ctx.translate(Math.round(ax + ahx), Math.round(ay + ahy - hop + (1 - riseProg) * 10));
        if (isRising) {
          ctx.rotate((1 - riseProg) * 1.1);
          ctx.filter = 'brightness(1.9) saturate(1.4)';
          ctx.globalAlpha = 0.45 + 0.55 * riseProg;
        } else if (al.hitFlash > 0 && Math.floor(al.hitFlash * 35) % 2 === 0) {
          ctx.filter = 'sepia(1) hue-rotate(-50deg) saturate(6) brightness(1.1)';
        }
        ctx.scale(al.facing, 1);
        ctx.drawImage(sp, -sp.width / 2, -sp.height / 2);
        ctx.restore();



        if (!isRising) {
          const bw = 34;
          const bh = 4;
          const bx = Math.round(al.x - bw / 2);
          const by = Math.round(al.y - sp.height / 2 - 9);
          ctx.fillStyle = '#0c1e3e';
          ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(bx, by, Math.max(0, Math.round(bw * (al.hp / al.maxHp))), bh);
        }
      }

      function drawEnemy(en) {
        if (player.targetId === en.id) {
          ctx.save();
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.ellipse(en.x, en.y + 16, en.r + 7, (en.r + 7) * 0.45, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.beginPath();
        ctx.ellipse(en.x, en.y + 15, en.r * 0.85, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        const sp = getTintedSprite(en.sprite, en.tint);
        ctx.save();
        const ePull = en.hitFlash > 0 ? Math.sin((en.hitFlash / 0.22) * Math.PI) * 6 : 0;
        const ehx = Math.round(Math.cos(en.hurtAngle || 0) * ePull);
        const ehy = Math.round(Math.sin(en.hurtAngle || 0) * ePull);
        const popY = en.popTimer > 0 ? Math.sin((en.popTimer / 0.35) * Math.PI) * 26 : 0;
        ctx.translate(Math.round(en.x + ehx), Math.round(en.y + ehy - popY));
        ctx.scale(en.facing, 1);
        if (en.hitFlash > 0 && Math.floor(en.hitFlash * 35) % 2 === 0) {
          ctx.filter = 'sepia(1) hue-rotate(-50deg) saturate(6) brightness(1.1)';
        }
        ctx.drawImage(sp, -sp.width / 2, -sp.height / 2);
        ctx.restore();

        const bw = 36;
        const bh = 5;
        const bx = Math.round(en.x - bw / 2);
        const by = Math.round(en.y - sp.height / 2 - 10);
        ctx.fillStyle = '#111827';
        ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(bx, by, Math.max(0, Math.round(bw * (en.hp / en.maxHp))), bh);

        const enStatuses = [];
        if (en.slowAtkTimer > 0) enStatuses.push({ icon: 'slow', color: '#a855f7', rem: en.slowAtkTimer });
        if (en.slowTimer > 0) enStatuses.push({ icon: 'blizzard', color: '#38bdf8', rem: en.slowTimer });
        if (enStatuses.length > 0) {
          const sq = 13;
          const gap = 3;
          const totalW = enStatuses.length * sq + (enStatuses.length - 1) * gap;
          let sx = Math.round(en.x - totalW / 2);
          const sy = by - sq - 3;
          ctx.save();
          ctx.font = '9px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (const st of enStatuses) {
            const visible = st.rem > 5.0 || Math.floor(st.rem * 6) % 2 === 0;
            if (visible) {
              ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
              ctx.fillRect(sx, sy, sq, sq);
              ctx.strokeStyle = st.color;
              ctx.lineWidth = 1.5;
              ctx.strokeRect(sx + 0.5, sy + 0.5, sq - 1, sq - 1);
              const image = enemyStatusImages[st.icon];
              if (image.naturalWidth) ctx.drawImage(image, sx + 1, sy + 1, sq - 2, sq - 2);
            }
            sx += sq + gap;
          }
          ctx.restore();
        }
      }

      let minimapFull = false;
      minimapBox.addEventListener('click', (e) => {
        e.stopPropagation();
        ensureAudio();
        minimapFull = !minimapFull;
      });

      function drawMinimap() {
        const mw = miniCanvas.width;
        const mh = miniCanvas.height;
        miniCtx.fillStyle = '#090b12';
        miniCtx.fillRect(0, 0, mw, mh);

        let viewC0 = 0;
        let viewR0 = 0;
        let viewCols = MAP_COLS;
        let viewRows = MAP_ROWS;

        if (!minimapFull) {
          const pc = Math.floor(player.x / TILE);
          const pr = Math.floor(player.y / TILE);
          const curRoom = rooms.find(rm => pc >= rm.x && pc < rm.x + rm.w && pr >= rm.y && pr < rm.y + rm.h);
          if (curRoom) {
            const pad = 2;
            const aspect = mw / mh;
            viewRows = curRoom.h + pad * 2;
            viewCols = curRoom.w + pad * 2;
            if (viewCols / viewRows < aspect) {
              viewCols = Math.ceil(viewRows * aspect);
            } else {
              viewRows = Math.ceil(viewCols / aspect);
            }
            viewC0 = curRoom.cx - viewCols / 2;
            viewR0 = curRoom.cy - viewRows / 2;
          } else {
            viewCols = 14;
            viewRows = Math.round(14 * (mh / mw));
            viewC0 = player.x / TILE - viewCols / 2;
            viewR0 = player.y / TILE - viewRows / 2;
          }
          viewC0 = Math.max(0, Math.min(MAP_COLS - viewCols, viewC0));
          viewR0 = Math.max(0, Math.min(MAP_ROWS - viewRows, viewR0));
        }

        const cw = mw / viewCols;
        const ch = mh / viewRows;
        const rStart = Math.max(0, Math.floor(viewR0));
        const rEnd = Math.min(MAP_ROWS - 1, Math.ceil(viewR0 + viewRows));
        const cStart = Math.max(0, Math.floor(viewC0));
        const cEnd = Math.min(MAP_COLS - 1, Math.ceil(viewC0 + viewCols));

        for (let r = rStart; r <= rEnd; r++) {
          for (let c = cStart; c <= cEnd; c++) {
            if (grid[r][c] > 0) {
              miniCtx.fillStyle = grid[r][c] === 1 ? '#3b4861' : '#263042';
              miniCtx.fillRect((c - viewC0) * cw, (r - viewR0) * ch, Math.ceil(cw), Math.ceil(ch));
            }
          }
        }

        const dot = minimapFull ? 2.5 : 4;
        const halfDot = dot / 2;
        const pDot = minimapFull ? 4 : 6;
        const halfPDot = pDot / 2;

        miniCtx.fillStyle = '#a855f7';
        for (const mc of magicCircles) {
          if (mc.state !== 'done') {
            miniCtx.fillRect((mc.x / TILE - viewC0) * cw - halfDot, (mc.y / TILE - viewR0) * ch - halfDot, dot, dot);
          }
        }
        miniCtx.fillStyle = '#ef4444';
        for (const en of enemies) {
          miniCtx.fillRect((en.x / TILE - viewC0) * cw - halfDot, (en.y / TILE - viewR0) * ch - halfDot, dot, dot);
        }
        miniCtx.fillStyle = '#7dd3fc';
        for (const al of allies) {
          miniCtx.fillRect((al.x / TILE - viewC0) * cw - halfDot, (al.y / TILE - viewR0) * ch - halfDot, dot, dot);
        }
        miniCtx.fillStyle = '#38bdf8';
        miniCtx.fillRect((player.x / TILE - viewC0) * cw - halfPDot, (player.y / TILE - viewR0) * ch - halfPDot, pDot, pDot);
      }

      function render() {
        ctx.clearRect(0, 0, camera.w, camera.h);

        const shakeX = camera.shake > 0 ? (Math.random() - 0.5) * camera.shake : 0;
        const shakeY = camera.shake > 0 ? (Math.random() - 0.5) * camera.shake : 0;

        ctx.save();
        ctx.scale(camera.zoom, camera.zoom);
        ctx.translate(Math.round(-camera.x + shakeX), Math.round(-camera.y + shakeY));

        drawDungeonMap();

        // Render Room Lockdown Barriers
        if (lockedRoom) {
          const pulse = 0.55 + 0.35 * Math.sin(performance.now() * 0.008);
          for (const b of lockedRoom.barriers) {
            const bx = b.c * TILE;
            const by = b.r * TILE;
            ctx.save();
            ctx.fillStyle = `rgba(168, 85, 247, ${0.28 * pulse})`;
            ctx.fillRect(bx, by, TILE, TILE);
            ctx.strokeStyle = `rgba(232, 121, 249, ${0.9 * pulse})`;
            ctx.lineWidth = 3;
            ctx.strokeRect(bx + 2, by + 2, TILE - 4, TILE - 4);
            ctx.strokeStyle = `rgba(240, 171, 252, ${0.75 * pulse})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bx + 6, by + 6);
            ctx.lineTo(bx + TILE - 6, by + TILE - 6);
            ctx.moveTo(bx + TILE - 6, by + 6);
            ctx.lineTo(bx + 6, by + TILE - 6);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Render Room Magic Circles
        for (const mc of magicCircles) {
          if (mc.x < camera.x - 80 || mc.x > camera.x + camera.viewW + 80 || mc.y < camera.y - 80 || mc.y > camera.y + camera.viewH + 80) continue;
          const isExp = mc.state === 'expanding';
          const isDone = mc.state === 'done';
          const prog = isExp ? (1 - mc.timer / 0.72) : 1;
          const rad = isDone ? 24 : (isExp ? 22 + prog * 24 : 22);
          ctx.save();
          ctx.translate(mc.x, mc.y);
          ctx.scale(1, 0.75);
          ctx.rotate(mc.rot);
          ctx.globalAlpha = isDone ? 0.25 : (isExp ? 0.95 : 0.65);
          ctx.strokeStyle = isExp ? '#e879f9' : '#a855f7';
          ctx.lineWidth = isExp ? 3 : 2;
          ctx.beginPath();
          ctx.arc(0, 0, rad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, rad * 0.68, 0, Math.PI * 2);
          ctx.stroke();
          // 6-pointed star runes
          for (let t = 0; t < 2; t++) {
            ctx.beginPath();
            for (let k = 0; k < 3; k++) {
              const a = (Math.PI * 2 * k) / 3 + t * (Math.PI / 3);
              const px = Math.cos(a) * rad * 0.92;
              const py = Math.sin(a) * rad * 0.92;
              if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
          }
          if (isExp) {
            ctx.fillStyle = 'rgba(216, 180, 254, 0.28)';
            ctx.beginPath();
            ctx.arc(0, 0, rad, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Render dropped items on floor
        for (const d of droppedItems) {
          const dy = Math.sin(d.bobTime * 5) * 3;
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 8, 9, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          if (d.kind === 'hp_pot' || d.kind === 'mp_pot') {
            ctx.fillStyle = '#111827';
            ctx.fillRect(Math.round(d.x - 6), Math.round(d.y - 8 + dy), 12, 14);
            ctx.fillStyle = d.kind === 'hp_pot' ? '#ef4444' : '#6366f1';
            ctx.fillRect(Math.round(d.x - 4), Math.round(d.y - 4 + dy), 8, 8);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(Math.round(d.x - 2), Math.round(d.y - 9 + dy), 4, 3);
          } else if (d.kind === 'gem') {
            ctx.fillStyle = '#111827';
            ctx.fillRect(Math.round(d.x - 7), Math.round(d.y - 7 + dy), 14, 14);
            ctx.fillStyle = d.payload.color;
            ctx.fillRect(Math.round(d.x - 5), Math.round(d.y - 5 + dy), 10, 10);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.round(d.x - 3), Math.round(d.y - 3 + dy), 3, 3);
          } else if (d.kind === 'enemy_card') {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.beginPath();
            ctx.arc(d.x, d.y + dy, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0c4a6e';
            ctx.fillRect(Math.round(d.x - 7), Math.round(d.y - 10 + dy), 14, 18);
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(Math.round(d.x - 5), Math.round(d.y - 8 + dy), 10, 14);
            ctx.fillStyle = '#e0f2fe';
            ctx.fillRect(Math.round(d.x - 3), Math.round(d.y - 5 + dy), 6, 6);
          } else if (d.kind === 'magic') {
            const spCol = MAGIC_SPELLS[d.payload.spellKey] ? MAGIC_SPELLS[d.payload.spellKey].color : '#f59e0b';
            ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
            ctx.beginPath();
            ctx.arc(d.x, d.y + dy, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#1e1b4b';
            ctx.fillRect(Math.round(d.x - 7), Math.round(d.y - 10 + dy), 14, 18);
            ctx.fillStyle = spCol;
            ctx.fillRect(Math.round(d.x - 5), Math.round(d.y - 8 + dy), 10, 14);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.round(d.x - 2), Math.round(d.y - 4 + dy), 4, 6);
          } else if (d.kind === 'equip') {
            const weapon = WEAPONS[d.payload.weaponKey] || WEAPONS.sword;
            const sprite = weaponImage(weapon).image;
            if (sprite.width) {
              const scale = 24 / Math.max(sprite.width, sprite.height);
              const w = sprite.width * scale, h = sprite.height * scale;
              ctx.drawImage(sprite, d.x - w / 2, d.y + dy - h / 2, w, h);
            }
          }
        }

        // Render Active Magic Chants (2s countdown)
        for (const c of activeCasts) {
          const sp = MAGIC_SPELLS[c.spellKey];
          if (!sp) continue;
          const prog = Math.max(0, Math.min(1, 1 - (c.timer / (c.maxTimer || 2.0))));
          ctx.save();
          // Rotating & expanding magic circle under player's feet
          ctx.save();
          ctx.translate(player.x, player.y + 16);
          ctx.scale(1, 0.72);
          ctx.rotate(prog * Math.PI * 3.5);
          const pRad = 14 + prog * 26;
          ctx.globalAlpha = 0.24 + prog * 0.22;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(0, 0, pRad, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.92;
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, pRad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, pRad * 0.68, 0, Math.PI * 2);
          ctx.stroke();
          for (let t = 0; t < 2; t++) {
            ctx.beginPath();
            for (let k = 0; k < 3; k++) {
              const a = (Math.PI * 2 * k) / 3 + t * (Math.PI / 3);
              const rx = Math.cos(a) * pRad * 0.92;
              const ry = Math.sin(a) * pRad * 0.92;
              if (k === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
            }
            ctx.closePath();
            ctx.stroke();
          }
          ctx.restore();
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = 2.5;

          if (c.spellKey === 'fire' || c.spellKey === 'heal' || c.spellKey === 'quick' || c.spellKey === 'slow') {
            ctx.globalAlpha = 0.22;
            ctx.fillStyle = sp.color;
            ctx.beginPath();
            ctx.arc(c.tx, c.ty, sp.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 0.9;
            ctx.beginPath();
            ctx.arc(c.tx, c.ty, sp.radius, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
            ctx.stroke();
          } else if (c.spellKey === 'thunder') {
            const ang = Math.atan2(c.ty - player.y, c.tx - player.x);
            ctx.save();
            ctx.translate(player.x, player.y);
            ctx.rotate(ang);
            ctx.globalAlpha = 0.2;
            ctx.fillStyle = sp.color;
            ctx.fillRect(0, -sp.width, sp.range, sp.width * 2);
            ctx.globalAlpha = 0.85;
            ctx.strokeRect(0, -sp.width, sp.range * prog, sp.width * 2);
            ctx.restore();
          } else if (c.spellKey === 'blizzard') {
            const ang = Math.atan2(c.ty - player.y, c.tx - player.x);
            ctx.globalAlpha = 0.22;
            ctx.fillStyle = sp.color;
            ctx.beginPath();
            ctx.moveTo(player.x, player.y);
            ctx.arc(player.x, player.y, sp.range, ang - sp.halfAngle, ang + sp.halfAngle);
            ctx.closePath();
            ctx.fill();
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.moveTo(player.x, player.y);
            ctx.arc(player.x, player.y, Math.max(1, sp.range * prog), ang - sp.halfAngle, ang + sp.halfAngle);
            ctx.closePath();
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#000';
          ctx.fillText(`${c.timer.toFixed(1)}s`, c.tx + 1, c.ty + 5);
          ctx.fillStyle = '#fef08a';
          ctx.fillText(`${c.timer.toFixed(1)}s`, c.tx, c.ty + 4);
          ctx.restore();
        }

        // Render Potion Targeting Preview (Time Stopped)
        if (potionTargeting) {
          let bestUnit = player;
          let bestD = Math.hypot(player.x - potionTargeting.previewX, player.y - potionTargeting.previewY);
          for (const al of allies) {
            const d = Math.hypot(al.x - potionTargeting.previewX, al.y - potionTargeting.previewY);
            if (d < bestD) { bestD = d; bestUnit = al; }
          }
          const col = potionTargeting.card.kind === 'hp_pot' ? '#4ade80' : '#38bdf8';
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = col;
          ctx.fillStyle = col;
          ctx.lineWidth = 2.5;
          ctx.globalAlpha = 0.22;
          ctx.beginPath();
          ctx.arc(bestUnit.x, bestUnit.y + 4, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 0.92;
          ctx.beginPath();
          ctx.arc(bestUnit.x, bestUnit.y + 4, 28, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Render Magic Targeting Preview (Time Stopped)
        if (magicTargeting) {
          const sp = MAGIC_SPELLS[magicTargeting.card.spellKey];
          if (sp) {
          const px = magicTargeting.previewX;
          const py = magicTargeting.previewY;
          ctx.save();
          ctx.setLineDash([6, 4]);
          ctx.strokeStyle = sp.color;
          ctx.fillStyle = sp.color;
          ctx.lineWidth = 2.5;
          if (sp.spellKey === 'fire' || sp.spellKey === 'heal' || sp.spellKey === 'quick' || sp.spellKey === 'slow') {
            ctx.globalAlpha = 0.22;
            ctx.beginPath();
            ctx.arc(px, py, sp.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 0.9;
            ctx.beginPath();
            ctx.arc(px, py, sp.radius, 0, Math.PI * 2);
            ctx.stroke();
          } else if (sp.spellKey === 'thunder') {
            const ang = Math.atan2(py - player.y, px - player.x);
            ctx.save();
            ctx.translate(player.x, player.y);
            ctx.rotate(ang);
            ctx.globalAlpha = 0.2;
            ctx.fillRect(0, -sp.width, sp.range, sp.width * 2);
            ctx.globalAlpha = 0.9;
            ctx.strokeRect(0, -sp.width, sp.range, sp.width * 2);
            ctx.restore();
          } else if (sp.spellKey === 'blizzard') {
            const ang = Math.atan2(py - player.y, px - player.x);
            ctx.globalAlpha = 0.22;
            ctx.beginPath();
            ctx.moveTo(player.x, player.y);
            ctx.arc(player.x, player.y, sp.range, ang - sp.halfAngle, ang + sp.halfAngle);
            ctx.closePath();
            ctx.fill();
            ctx.globalAlpha = 0.9;
            ctx.beginPath();
            ctx.moveTo(player.x, player.y);
            ctx.arc(player.x, player.y, sp.range, ang - sp.halfAngle, ang + sp.halfAngle);
            ctx.closePath();
            ctx.stroke();
          }
          ctx.restore();
          }
        }

        const renderList = [];
        for (const en of enemies) renderList.push({ y: en.y, draw: () => drawEnemy(en) });
        for (const al of allies) {
          renderList.push({ y: al.y, draw: () => drawAlly(al) });
        }
        renderList.push({ y: player.y, draw: drawPlayer });
        renderList.sort((a, b) => a.y - b.y);
        for (const item of renderList) item.draw();

        // Render Magic Spell Impact Effects
        for (const fx of magicEffects) {
          const alpha = Math.max(0, fx.life / fx.maxLife);
          ctx.save();
          if (fx.spellKey === 'fire' || fx.spellKey === 'heal' || fx.spellKey === 'quick' || fx.spellKey === 'slow') {
            const fxCol = MAGIC_SPELLS[fx.spellKey] ? MAGIC_SPELLS[fx.spellKey].color : '#ea580c';
            ctx.globalAlpha = alpha * 0.45;
            ctx.fillStyle = fxCol;
            ctx.beginPath();
            ctx.arc(fx.x, fx.y, fx.radius * (0.7 + 0.3 * (1 - alpha)), 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = alpha * 0.9;
            ctx.strokeStyle = fx.spellKey === 'fire' ? '#fde047' : fxCol;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(fx.x, fx.y, fx.radius * (0.4 + 0.6 * (1 - alpha)), 0, Math.PI * 2);
            ctx.stroke();
          } else if (false) {
            ctx.globalAlpha = alpha * 0.55;
            ctx.fillStyle = '#ea580c';
            ctx.beginPath();
            ctx.arc(fx.x, fx.y, fx.radius * (0.7 + 0.3 * (1 - alpha)), 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = alpha * 0.9;
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(fx.x, fx.y, fx.radius * (0.4 + 0.6 * (1 - alpha)), 0, Math.PI * 2);
            ctx.stroke();
          } else if (fx.spellKey === 'thunder') {
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 8;
            ctx.beginPath();
            ctx.moveTo(fx.sx, fx.sy);
            const segs = 9;
            for (let s = 1; s < segs; s++) {
              const t = s / segs;
              const jx = fx.sx + (fx.ex - fx.sx) * t + (Math.random() - 0.5) * 26;
              const jy = fx.sy + (fx.ey - fx.sy) * t + (Math.random() - 0.5) * 26;
              ctx.lineTo(jx, jy);
            }
            ctx.lineTo(fx.ex, fx.ey);
            ctx.stroke();
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.stroke();
          } else if (fx.spellKey === 'blizzard') {
            ctx.globalAlpha = alpha * 0.45;
            ctx.fillStyle = '#bae6fd';
            ctx.beginPath();
            ctx.moveTo(fx.x, fx.y);
            ctx.arc(fx.x, fx.y, fx.range, fx.ang - fx.halfAngle, fx.ang + fx.halfAngle);
            ctx.closePath();
            ctx.fill();
            ctx.globalAlpha = alpha * 0.9;
            ctx.strokeStyle = '#e0f2fe';
            ctx.lineWidth = 3;
            ctx.stroke();
          }
          ctx.restore();
        }

        for (const pr of projectiles) {
          ctx.save();
          ctx.translate(pr.x, pr.y);
          ctx.rotate(pr.ang);
          ctx.fillStyle = '#92400e';
          ctx.fillRect(-10, -1.5, 16, 3);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(5, -2.5, 6, 5);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(-12, -3, 4, 6);
          ctx.restore();
        }

        for (const pt of particles) {
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
        }
        ctx.globalAlpha = 1;

        ctx.textAlign = 'center';
        for (const p of popups) {
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.font = `bold ${p.size}px monospace`;
          ctx.fillStyle = '#000000';
          ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
        }
        ctx.globalAlpha = 1;

        ctx.restore();
        drawMinimap();
      }

      let lastTime = 0;
      let rafId = null;
      function loop(ts) {
        if (!lastTime) lastTime = ts;
        const dt = Math.min(0.05, Math.max(0, (ts - lastTime) / 1000));
        lastTime = ts;
        try {
          update(dt);
          render();
        } catch (err) {
          if (typeof devLog === 'function') devLog('ERR: ' + err.message);
        } finally {
          rafId = requestAnimationFrame(loop);
        }
      }

      window.onload = function () {
        window.onload = null;
        initMapChips();
        resizeCanvas();
        initHeroSprites();
        applyJobStats(true);
        initStarterDeck();
        generateDungeon();
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(loop);
      };
      if (document.readyState === 'complete') window.onload();
    })();

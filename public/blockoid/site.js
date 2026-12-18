/* Blockoid Web Suite — GSAP 3 + ScrollTrigger motion, dropping pixel-block pile background,
   and smooth animated Q&A accordions. Progressively enhanced (in-app WebView safe). */
(function () {
  "use strict";

  var reduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined";

  if (hasGsap && typeof window.ScrollTrigger !== "undefined") {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  /* ── GSAP Dropping Pixel-Block Pile Background ─────────────────────── */
  var dropLayer = document.getElementById("bg-drop-layer");
  var pileLayer = document.getElementById("bg-pile-layer");

  if (hasGsap && !reduced && dropLayer && pileLayer) {
    var gsap = window.gsap;
    var skins = [
      "assets/blocks/blocks_classic.png",
      "assets/blocks/blocks_candy.png",
      "assets/blocks/blocks_gem.png",
      "assets/blocks/blocks_neon.png",
      "assets/blocks/blocks_jelly.png",
      "assets/blocks/blocks_gold.png",
    ];
    var TILE = 36;
    var MAX_STACK = 4;
    var cols = 1;
    var colHeights = [];
    var pileBlocks = [];
    var spawnTimer = null;
    var clearingRow = false;
    var clearQueued = false;
    var generation = 0;

    var clearPile = function () {
      generation++;
      clearingRow = false;
      clearQueued = false;
      Array.prototype.slice.call(dropLayer.children).forEach(function (child) {
        gsap.killTweensOf(child);
        if (child.parentNode) child.parentNode.removeChild(child);
      });
      pileBlocks.forEach(function (entry) {
        gsap.killTweensOf(entry.el);
        if (entry.el.parentNode) entry.el.parentNode.removeChild(entry.el);
      });
      pileBlocks = [];
    };

    var initColumns = function () {
      clearPile();
      cols = Math.max(6, Math.ceil(window.innerWidth / TILE));
      colHeights = new Array(cols).fill(0);
    };

    var spawnSparks = function (x, y) {
      for (var s = 0; s < 4; s++) {
        var sp = document.createElement("span");
        sp.className = "bg-spark";
        dropLayer.appendChild(sp);
        var angle = -Math.PI * (0.15 + Math.random() * 0.7);
        var dist = 22 + Math.random() * 34;
        gsap.fromTo(
          sp,
          { x: x + TILE * 0.4, y: y + TILE * 0.3, scale: 1, opacity: 0.95 },
          {
            x: x + TILE * 0.4 + Math.cos(angle) * dist,
            y: y + TILE * 0.3 + Math.sin(angle) * dist + 18,
            scale: 0,
            opacity: 0,
            duration: 0.48,
            ease: "power2.out",
            onComplete: function () {
              if (this.targets()[0].parentNode) {
                this.targets()[0].parentNode.removeChild(this.targets()[0]);
              }
            },
          }
        );
      }
    };

    var clearBottomRow = function () {
      clearQueued = false;
      if (clearingRow) return;
      var bottomRow = pileBlocks.filter(function (b) {
        return b.row === 0;
      });
      if (bottomRow.length === 0) return;
      clearingRow = true;

      // Pop bottom row out with a Blockoid line-clear sweep
      bottomRow.forEach(function (b, idx) {
        gsap.to(b.el, {
          scale: 1.25,
          opacity: 0,
          duration: 0.24,
          delay: idx * 0.018,
          ease: "back.in(2)",
          onStart: function () {
            if (idx % 3 === 0) spawnSparks(b.x, window.innerHeight - TILE);
          },
          onComplete: function () {
            if (b.el.parentNode) b.el.parentNode.removeChild(b.el);
          },
        });
      });

      // Drop remaining stacked blocks down by one row
      pileBlocks = pileBlocks.filter(function (b) {
        return b.row > 0;
      });
      for (var c = 0; c < cols; c++) {
        if (colHeights[c] > 0) colHeights[c]--;
      }
      pileBlocks.forEach(function (b) {
        b.row--;
        b.y = window.innerHeight - (b.row + 1) * TILE;
        gsap.to(b.el, {
          y: b.y,
          duration: 0.28,
          delay: 0.16,
          ease: "bounce.out",
        });
      });

      gsap.delayedCall(0.45, function () {
        clearingRow = false;
      });
    };

    var dropOneBlock = function () {
      if (document.hidden || clearingRow) return;
      // Pick a column below MAX_STACK, favouring lower columns so a neat pile builds up
      var candidates = [];
      for (var c = 0; c < cols; c++) {
        if (colHeights[c] < MAX_STACK) candidates.push(c);
      }
      if (candidates.length === 0) {
        clearBottomRow();
        return;
      }

      var gen = generation;
      var col = candidates[Math.floor(Math.random() * candidates.length)];
      var reservedRow = colHeights[col];
      colHeights[col]++;

      var el = document.createElement("span");
      el.className = "bg-block";
      var skin = skins[Math.floor(Math.random() * skins.length)];
      var colorIdx = Math.floor(Math.random() * 8);
      el.style.backgroundImage = "url('" + skin + "')";
      el.style.backgroundPosition = (colorIdx * 14.285714) + "% 0%";
      dropLayer.appendChild(el);

      var x = col * TILE;
      var landY = window.innerHeight - (reservedRow + 1) * TILE;
      var startRot = (Math.random() - 0.5) * 28;
      var dropDur = 0.85 + Math.random() * 0.45;

      gsap.set(el, { x: x, y: -TILE - 20, rotation: startRot, opacity: 0.82 });
      gsap.to(el, {
        y: landY,
        rotation: 0,
        duration: dropDur,
        ease: "power2.in",
        onComplete: function () {
          if (gen !== generation) {
            if (el.parentNode) el.parentNode.removeChild(el);
            return;
          }
          // Compute exact settled row in case a line clear happened mid-drop
          var settledRow = 0;
          for (var p = 0; p < pileBlocks.length; p++) {
            if (pileBlocks[p].col === col && pileBlocks[p].row >= settledRow) {
              settledRow = pileBlocks[p].row + 1;
            }
          }
          var exactY = window.innerHeight - (settledRow + 1) * TILE;
          if (el.parentNode) {
            pileLayer.appendChild(el);
            el.classList.add("settled");
          }
          var entry = { el: el, col: col, row: settledRow, x: x, y: exactY };
          pileBlocks.push(entry);
          if (colHeights[col] < settledRow + 1) colHeights[col] = settledRow + 1;

          gsap.fromTo(
            el,
            { y: exactY, scaleX: 1.26, scaleY: 0.74, transformOrigin: "50% 100%" },
            { y: exactY, scaleX: 1, scaleY: 1, duration: 0.3, ease: "elastic.out(1, 0.45)" }
          );

          // If >= 78% of the bottom row is settled, trigger a crisp line clear!
          var row0Cols = {};
          var row0Count = 0;
          for (var k = 0; k < pileBlocks.length; k++) {
            if (pileBlocks[k].row === 0 && !row0Cols[pileBlocks[k].col]) {
              row0Cols[pileBlocks[k].col] = true;
              row0Count++;
            }
          }
          if (!clearQueued && !clearingRow && row0Count >= Math.ceil(cols * 0.78)) {
            clearQueued = true;
            gsap.delayedCall(0.55, clearBottomRow);
          }
        },
      });
    };

    initColumns();
    // Seed a handful of initial drops right away so the background feels alive immediately
    for (var init = 0; init < 7; init++) {
      gsap.delayedCall(init * 0.22, dropOneBlock);
    }
    spawnTimer = setInterval(dropOneBlock, 520);

    var resizeDebounce = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeDebounce);
      resizeDebounce = setTimeout(initColumns, 220);
    });
  }

  /* ── GSAP Page, Hero, Card & Ribbon Animations ─────────────────────── */
  if (hasGsap && !reduced) {
    var g = window.gsap;

    var hero = document.querySelector(".hero");
    if (hero) {
      var tl = g.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-icon", { scale: 0.5, rotation: -14, opacity: 0, duration: 0.46, ease: "back.out(2)" })
        .from(".hero-logo", { y: -22, opacity: 0, duration: 0.5 }, "-=0.28")
        .from(".hero-tagline", { y: 14, opacity: 0, duration: 0.4 }, "-=0.28")
        .from(".hero-sub", { y: 12, opacity: 0, duration: 0.38 }, "-=0.25")
        .from(".hero .btns .btn", { y: 12, opacity: 0, stagger: 0.06, duration: 0.34 }, "-=0.18")
        .from(".hero-phone", { y: 30, rotation: -8, opacity: 0, duration: 0.6, ease: "back.out(1.4)" }, "-=0.42");

      g.to(".hero-logo", {
        y: -5,
        duration: 0.72,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: 0.65,
      });

      g.to(".hero-phone", {
        y: -7,
        rotation: -1.8,
        duration: 2.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: 0.85,
      });

      g.utils.toArray(".hero-floaters .floater").forEach(function (el, i) {
        g.to(el, {
          y: i % 2 === 0 ? -16 : 16,
          rotation: i % 2 === 0 ? 10 : -10,
          duration: 2.3 + (i % 4) * 0.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: i * 0.16,
        });
      });
    }

    // Gentle twinkle on gold ribbon stars
    g.utils.toArray(".ribbon-star").forEach(function (star, i) {
      g.to(star, {
        scale: 1.18,
        rotation: i % 2 === 0 ? 10 : -10,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: i * 0.25,
      });
    });

    // Panel scroll reveals
    g.utils.toArray("[data-reveal]").forEach(function (panel) {
      g.from(panel, {
        y: 28,
        opacity: 0,
        duration: 0.5,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: panel,
          start: "top 88%",
          once: true,
        },
      });
    });

    // Seven Ways to Play bento cards stagger + hover lift
    if (document.querySelector(".modes-bento")) {
      var modeCards = g.utils.toArray(".modes-bento .mode-card");
      g.from(modeCards, {
        y: 22,
        opacity: 0,
        duration: 0.44,
        stagger: 0.06,
        ease: "back.out(1.3)",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".modes-bento",
          start: "top 86%",
          once: true,
        },
      });
      modeCards.forEach(function (card) {
        var tile = card.querySelector(".mode-tile");
        card.addEventListener("mouseenter", function () {
          g.to(card, { y: -4, duration: 0.18, ease: "power2.out", overwrite: "auto" });
          if (tile) g.to(tile, { rotation: -6, scale: 1.08, duration: 0.22, ease: "back.out(2)", overwrite: "auto" });
        });
        card.addEventListener("mouseleave", function () {
          g.to(card, { y: 0, duration: 0.22, ease: "power2.out", overwrite: "auto" });
          if (tile) g.to(tile, { rotation: 0, scale: 1, duration: 0.22, ease: "power2.out", overwrite: "auto" });
        });
      });
    }

    // Perks strip entrance
    if (document.querySelector(".mode-perks")) {
      g.from(".mode-perks .perk", {
        y: 16,
        opacity: 0,
        duration: 0.38,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".mode-perks",
          start: "top 90%",
          once: true,
        },
      });
    }

    // FAQ items scroll entrance
    if (document.querySelector(".faq-list")) {
      g.from(".faq-list .faq-item", {
        y: 18,
        opacity: 0,
        duration: 0.4,
        stagger: 0.07,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: ".faq-list",
          start: "top 88%",
          once: true,
        },
      });
    }
  }

  /* ── Interactive Mini Blockoid Sandbox ("Try It Right Here") ───────── */
  var demoBoardEl = document.getElementById("demo-board");
  var demoTrayEl = document.getElementById("demo-tray");
  var demoFxEl = document.getElementById("demo-fx-layer");
  var demoScoreEl = document.getElementById("demo-score");
  var demoLinesEl = document.getElementById("demo-lines");
  var demoComboEl = document.getElementById("demo-combo");
  var demoResetBtn = document.getElementById("demo-reset");
  var demoBanner = document.getElementById("demo-banner");
  var demoBannerTitle = document.getElementById("demo-banner-title");
  var demoBannerBtn = document.getElementById("demo-banner-btn");
  var demoTipEl = document.getElementById("demo-tip");

  if (demoBoardEl && demoTrayEl) {
    var DEMO_N = 6;
    var DEMO_SKINS = [
      "assets/blocks/blocks_classic.png",
      "assets/blocks/blocks_candy.png",
      "assets/blocks/blocks_gem.png",
      "assets/blocks/blocks_neon.png",
      "assets/blocks/blocks_jelly.png",
      "assets/blocks/blocks_gold.png",
    ];
    var DEMO_SHAPES = [
      [[0, 0]],
      [[0, 0], [0, 1]],
      [[0, 0], [1, 0]],
      [[0, 0], [0, 1], [0, 2]],
      [[0, 0], [1, 0], [2, 0]],
      [[0, 0], [0, 1], [1, 0], [1, 1]],
      [[0, 0], [1, 0], [1, 1]],
      [[0, 1], [1, 0], [1, 1]],
      [[0, 0], [0, 1], [0, 2], [1, 1]],
      [[0, 0], [0, 1], [0, 2], [0, 3]],
    ];

    var grid = [];
    var cells = [];
    var tray = [];
    var selectedSlot = -1;
    var score = 0;
    var linesCleared = 0;
    var combo = 0;
    var dragState = null;

    var makeStyle = function () {
      return {
        skin: DEMO_SKINS[Math.floor(Math.random() * DEMO_SKINS.length)],
        colorIdx: Math.floor(Math.random() * 8),
      };
    };

    var applyBlockStyle = function (el, st) {
      el.style.backgroundImage = "url('" + st.skin + "')";
      el.style.backgroundPosition = st.colorIdx * 14.285714 + "% 0%";
    };

    var pieceBounds = function (shape) {
      var maxR = 0;
      var maxC = 0;
      for (var i = 0; i < shape.length; i++) {
        if (shape[i][0] > maxR) maxR = shape[i][0];
        if (shape[i][1] > maxC) maxC = shape[i][1];
      }
      return { rows: maxR + 1, cols: maxC + 1 };
    };

    var canPlace = function (shape, r0, c0) {
      for (var i = 0; i < shape.length; i++) {
        var r = r0 + shape[i][0];
        var c = c0 + shape[i][1];
        if (r < 0 || r >= DEMO_N || c < 0 || c >= DEMO_N) return false;
        if (grid[r][c]) return false;
      }
      return true;
    };

    var pieceFitsAnywhere = function (shape) {
      for (var r = 0; r < DEMO_N; r++) {
        for (var c = 0; c < DEMO_N; c++) {
          if (canPlace(shape, r, c)) return true;
        }
      }
      return false;
    };

    var renderBoard = function () {
      for (var r = 0; r < DEMO_N; r++) {
        for (var c = 0; c < DEMO_N; c++) {
          var cell = cells[r][c];
          var val = grid[r][c];
          cell.classList.remove("is-preview-ok", "is-preview-bad", "is-will-clear");
          if (val) {
            cell.classList.add("is-filled");
            applyBlockStyle(cell, val);
          } else {
            cell.classList.remove("is-filled");
            cell.style.backgroundImage = "";
          }
        }
      }
    };

    var clearPreview = function () {
      for (var r = 0; r < DEMO_N; r++) {
        for (var c = 0; c < DEMO_N; c++) {
          cells[r][c].classList.remove("is-preview-ok", "is-preview-bad", "is-will-clear");
        }
      }
    };

    var showPreview = function (shape, r0, c0) {
      clearPreview();
      if (!shape) return;
      var ok = canPlace(shape, r0, c0);
      var coords = [];
      for (var i = 0; i < shape.length; i++) {
        var r = r0 + shape[i][0];
        var c = c0 + shape[i][1];
        if (r >= 0 && r < DEMO_N && c >= 0 && c < DEMO_N) {
          cells[r][c].classList.add(ok ? "is-preview-ok" : "is-preview-bad");
          coords.push([r, c]);
        }
      }
      if (!ok) return;

      // Highlight any row or column that will clear on this drop
      var testOcc = function (rr, cc) {
        if (grid[rr][cc]) return true;
        for (var k = 0; k < coords.length; k++) {
          if (coords[k][0] === rr && coords[k][1] === cc) return true;
        }
        return false;
      };
      for (var rr = 0; rr < DEMO_N; rr++) {
        var rowFull = true;
        for (var cc = 0; cc < DEMO_N; cc++) {
          if (!testOcc(rr, cc)) { rowFull = false; break; }
        }
        if (rowFull) {
          for (var cc2 = 0; cc2 < DEMO_N; cc2++) cells[rr][cc2].classList.add("is-will-clear");
        }
      }
      for (var cc3 = 0; cc3 < DEMO_N; cc3++) {
        var colFull = true;
        for (var rr3 = 0; rr3 < DEMO_N; rr3++) {
          if (!testOcc(rr3, cc3)) { colFull = false; break; }
        }
        if (colFull) {
          for (var rr4 = 0; rr4 < DEMO_N; rr4++) cells[rr4][cc3].classList.add("is-will-clear");
        }
      }
    };

    var spawnDemoPop = function (text) {
      if (!demoFxEl) return;
      var pop = document.createElement("div");
      pop.className = "demo-pop";
      pop.textContent = text;
      demoFxEl.appendChild(pop);
      if (hasGsap && !reduced) {
        window.gsap.fromTo(
          pop,
          { y: 12, scale: 0.7, opacity: 0 },
          {
            y: -36,
            scale: 1.08,
            opacity: 1,
            duration: 0.35,
            ease: "back.out(2)",
            onComplete: function () {
              window.gsap.to(pop, {
                y: -62,
                opacity: 0,
                duration: 0.38,
                delay: 0.16,
                ease: "power2.in",
                onComplete: function () {
                  if (pop.parentNode) pop.parentNode.removeChild(pop);
                },
              });
            },
          }
        );
      } else {
        setTimeout(function () { if (pop.parentNode) pop.parentNode.removeChild(pop); }, 700);
      }
    };

    var spawnCellSparks = function (cellEl) {
      if (!demoFxEl || !hasGsap || reduced) return;
      var boardRect = demoFxEl.getBoundingClientRect();
      var cellRect = cellEl.getBoundingClientRect();
      var cx = cellRect.left - boardRect.left + cellRect.width / 2;
      var cy = cellRect.top - boardRect.top + cellRect.height / 2;
      for (var s = 0; s < 3; s++) {
        var sp = document.createElement("span");
        sp.className = "demo-spark";
        demoFxEl.appendChild(sp);
        var ang = Math.random() * Math.PI * 2;
        var dist = 20 + Math.random() * 28;
        window.gsap.fromTo(
          sp,
          { x: cx, y: cy, scale: 1, opacity: 1 },
          {
            x: cx + Math.cos(ang) * dist,
            y: cy + Math.sin(ang) * dist,
            scale: 0,
            opacity: 0,
            duration: 0.42,
            ease: "power2.out",
            onComplete: function () {
              var el = this.targets()[0];
              if (el && el.parentNode) el.parentNode.removeChild(el);
            },
          }
        );
      }
    };

    var updateHud = function () {
      if (demoScoreEl) demoScoreEl.textContent = String(score);
      if (demoLinesEl) demoLinesEl.textContent = String(linesCleared);
      if (demoComboEl) demoComboEl.textContent = "x" + Math.max(1, combo);
    };

    var buildPieceDom = function (piece, forGhost) {
      var b = pieceBounds(piece.shape);
      var wrap = document.createElement("div");
      wrap.className = forGhost ? "demo-drag-ghost" : "demo-piece";
      wrap.style.gridTemplateColumns = "repeat(" + b.cols + ", auto)";
      var map = {};
      for (var i = 0; i < piece.shape.length; i++) {
        map[piece.shape[i][0] + "," + piece.shape[i][1]] = true;
      }
      for (var r = 0; r < b.rows; r++) {
        for (var c = 0; c < b.cols; c++) {
          var box = document.createElement("span");
          if (map[r + "," + c]) {
            box.className = "demo-piece-cell";
            applyBlockStyle(box, piece.style);
          } else {
            box.className = "demo-piece-empty";
          }
          wrap.appendChild(box);
        }
      }
      return wrap;
    };

    var checkGameOver = function () {
      var anyLeft = false;
      var anyFits = false;
      for (var i = 0; i < tray.length; i++) {
        if (!tray[i].used) {
          anyLeft = true;
          if (pieceFitsAnywhere(tray[i].shape)) anyFits = true;
        }
      }
      if (anyLeft && !anyFits && demoBanner) {
        if (demoBannerTitle) demoBannerTitle.textContent = "NICE RUN! " + score + " PTS";
        demoBanner.hidden = false;
        if (hasGsap && !reduced) {
          window.gsap.fromTo(demoBanner, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(1.6)" });
        }
      }
    };

    var renderTray = function (animateNew) {
      demoTrayEl.innerHTML = "";
      tray.forEach(function (piece, idx) {
        var slot = document.createElement("button");
        slot.type = "button";
        slot.className = "demo-slot";
        slot.setAttribute("aria-label", "Select piece " + (idx + 1));
        if (piece.used) {
          slot.classList.add("is-used");
          slot.disabled = true;
        } else {
          if (selectedSlot === idx) slot.classList.add("is-selected");
          if (!pieceFitsAnywhere(piece.shape)) slot.classList.add("is-unfit");
          slot.appendChild(buildPieceDom(piece, false));
          slot.addEventListener("pointerdown", function (e) {
            if (piece.used) return;
            e.preventDefault();
            selectedSlot = idx;
            updateSlotSelection();
            startDrag(idx, e);
          });
        }
        demoTrayEl.appendChild(slot);
      });

      if (animateNew && hasGsap && !reduced) {
        window.gsap.from(demoTrayEl.children, {
          y: 14,
          scale: 0.84,
          opacity: 0,
          duration: 0.28,
          stagger: 0.06,
          ease: "back.out(1.7)",
        });
      }
    };

    var updateSlotSelection = function () {
      Array.prototype.forEach.call(demoTrayEl.children, function (slot, idx) {
        slot.classList.toggle("is-selected", idx === selectedSlot && tray[idx] && !tray[idx].used);
      });
    };

    var dealTray = function (animateNew, guaranteeStarter) {
      tray = [];
      for (var i = 0; i < 3; i++) {
        var shape;
        if (guaranteeStarter && i === 0) {
          shape = [[0, 0], [0, 1]]; // Easy 1x2 opener to pop the pre-seeded row right away!
        } else {
          // Pick a shape that fits if possible for friendlier demo pacing
          var tries = 0;
          do {
            shape = DEMO_SHAPES[Math.floor(Math.random() * DEMO_SHAPES.length)];
            tries++;
          } while (tries < 8 && !pieceFitsAnywhere(shape));
        }
        tray.push({ shape: shape, style: makeStyle(), used: false });
      }
      selectedSlot = -1;
      renderTray(animateNew);
      checkGameOver();
    };

    var placePiece = function (slotIdx, r0, c0) {
      var piece = tray[slotIdx];
      if (!piece || piece.used || !canPlace(piece.shape, r0, c0)) return false;

      var placedCells = [];
      for (var i = 0; i < piece.shape.length; i++) {
        var r = r0 + piece.shape[i][0];
        var c = c0 + piece.shape[i][1];
        grid[r][c] = piece.style;
        placedCells.push(cells[r][c]);
      }
      piece.used = true;
      selectedSlot = -1;
      score += piece.shape.length * 10;
      renderBoard();

      if (hasGsap && !reduced) {
        window.gsap.fromTo(
          placedCells,
          { scale: 0.65 },
          { scale: 1, duration: 0.24, ease: "back.out(2.2)", clearProps: "transform" }
        );
      }

      // Check full rows & columns
      var fullRows = [];
      var fullCols = [];
      for (var rr = 0; rr < DEMO_N; rr++) {
        var rf = true;
        for (var cc = 0; cc < DEMO_N; cc++) { if (!grid[rr][cc]) { rf = false; break; } }
        if (rf) fullRows.push(rr);
      }
      for (var cc2 = 0; cc2 < DEMO_N; cc2++) {
        var cf = true;
        for (var rr2 = 0; rr2 < DEMO_N; rr2++) { if (!grid[rr2][cc2]) { cf = false; break; } }
        if (cf) fullCols.push(cc2);
      }

      var totalCleared = fullRows.length + fullCols.length;
      if (totalCleared > 0) {
        combo++;
        linesCleared += totalCleared;
        var bonus = totalCleared * 100 * combo;
        score += bonus;

        var clearedMap = {};
        var clearedEls = [];
        fullRows.forEach(function (rIdx) {
          for (var cIdx = 0; cIdx < DEMO_N; cIdx++) {
            var k = rIdx + "," + cIdx;
            if (!clearedMap[k]) {
              clearedMap[k] = true;
              clearedEls.push(cells[rIdx][cIdx]);
              grid[rIdx][cIdx] = null;
            }
          }
        });
        fullCols.forEach(function (cIdx) {
          for (var rIdx = 0; rIdx < DEMO_N; rIdx++) {
            var k = rIdx + "," + cIdx;
            if (!clearedMap[k]) {
              clearedMap[k] = true;
              clearedEls.push(cells[rIdx][cIdx]);
              grid[rIdx][cIdx] = null;
            }
          }
        });

        clearedEls.forEach(function (el, idx) {
          if (idx % 2 === 0) spawnCellSparks(el);
        });
        var label = totalCleared > 1 ? "DOUBLE CLEAR! +" + bonus : combo > 1 ? "COMBO x" + combo + "! +" + bonus : "NICE CLEAR! +" + bonus;
        spawnDemoPop(label);
        if (demoTipEl) demoTipEl.textContent = "Awesome clear! Keep chaining lines for bigger combos.";

        if (hasGsap && !reduced) {
          window.gsap.to(clearedEls, {
            scale: 1.22,
            opacity: 0,
            duration: 0.22,
            stagger: 0.015,
            ease: "back.in(2)",
            onComplete: function () {
              window.gsap.set(clearedEls, { clearProps: "scale,opacity" });
              renderBoard();
              afterTurn();
            },
          });
        } else {
          renderBoard();
          afterTurn();
        }
      } else {
        combo = 0;
        afterTurn();
      }

      updateHud();
      return true;
    };

    var afterTurn = function () {
      var allUsed = tray.every(function (p) { return p.used; });
      if (allUsed) {
        dealTray(true, false);
      } else {
        renderTray(false);
        checkGameOver();
      }
    };

    var pointerToAnchor = function (clientX, clientY, shape) {
      var rect = demoBoardEl.getBoundingClientRect();
      var pad = 4;
      var cellStep = (rect.width - pad * 2) / DEMO_N;
      var b = pieceBounds(shape);
      var relC = (clientX - rect.left - pad) / cellStep;
      var relR = (clientY - rect.top - pad) / cellStep;
      var c0 = Math.round(relC - b.cols / 2);
      var r0 = Math.round(relR - b.rows / 2);
      return { r: r0, c: c0, inside: clientX >= rect.left - 24 && clientX <= rect.right + 24 && clientY >= rect.top - 24 && clientY <= rect.bottom + 24 };
    };

    var startDrag = function (slotIdx, startEvent) {
      var piece = tray[slotIdx];
      if (!piece || piece.used) return;
      var startX = startEvent.clientX;
      var startY = startEvent.clientY;
      var moved = false;
      var ghost = null;

      var onMove = function (e) {
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        if (!moved && Math.hypot(dx, dy) > 6) {
          moved = true;
          ghost = buildPieceDom(piece, true);
          document.body.appendChild(ghost);
        }
        if (!moved || !ghost) return;
        ghost.style.left = e.clientX + "px";
        ghost.style.top = (e.clientY - 18) + "px";
        var hit = pointerToAnchor(e.clientX, e.clientY - 18, piece.shape);
        if (hit.inside) {
          showPreview(piece.shape, hit.r, hit.c);
        } else {
          clearPreview();
        }
      };

      var onUp = function (e) {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
        clearPreview();
        if (moved) {
          var hit = pointerToAnchor(e.clientX, e.clientY - 18, piece.shape);
          if (hit.inside && canPlace(piece.shape, hit.r, hit.c)) {
            placePiece(slotIdx, hit.r, hit.c);
          }
        }
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    };

    var initDemo = function () {
      score = 0;
      linesCleared = 0;
      combo = 0;
      selectedSlot = -1;
      if (demoBanner) demoBanner.hidden = true;
      if (demoTipEl) demoTipEl.textContent = "Tip: Drag a piece onto the board, or click a piece then click a square.";

      grid = [];
      for (var r = 0; r < DEMO_N; r++) {
        grid[r] = new Array(DEMO_N).fill(null);
      }

      // Pre-seed a fun starter pattern so the player can pop a line on their first move!
      var starterCoords = [
        [2, 0], [2, 1], [2, 4], [2, 5],
        [0, 3], [1, 3], [4, 3], [5, 3],
      ];
      starterCoords.forEach(function (pt) {
        grid[pt[0]][pt[1]] = makeStyle();
      });

      if (cells.length === 0) {
        demoBoardEl.innerHTML = "";
        for (var rr = 0; rr < DEMO_N; rr++) {
          cells[rr] = [];
          for (var cc = 0; cc < DEMO_N; cc++) {
            (function (row, col) {
              var cell = document.createElement("div");
              cell.className = "demo-cell";
              cell.setAttribute("role", "gridcell");
              cell.addEventListener("mouseenter", function () {
                if (selectedSlot >= 0 && tray[selectedSlot] && !tray[selectedSlot].used) {
                  showPreview(tray[selectedSlot].shape, row, col);
                }
              });
              cell.addEventListener("click", function () {
                if (selectedSlot >= 0 && tray[selectedSlot] && !tray[selectedSlot].used) {
                  if (placePiece(selectedSlot, row, col)) {
                    clearPreview();
                  }
                }
              });
              demoBoardEl.appendChild(cell);
              cells[row][col] = cell;
            })(rr, cc);
          }
        }
        demoBoardEl.addEventListener("mouseleave", clearPreview);
      }

      renderBoard();
      updateHud();
      dealTray(true, true);
    };

    if (demoResetBtn) demoResetBtn.addEventListener("click", initDemo);
    if (demoBannerBtn) demoBannerBtn.addEventListener("click", initDemo);
    initDemo();
  }

  /* ── GSAP Animated Q&A Dropdowns ───────────────────────────────────── */
  var faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (details) {
    var summary = details.querySelector("summary");
    var body = details.querySelector(".faq-body");
    var arrow = details.querySelector(".faq-arrow");
    if (!summary || !body) return;

    // Set initial chevron orientation for initially-open items
    if (arrow && details.open) {
      if (hasGsap) {
        window.gsap.set(arrow, { rotation: 90 });
      } else {
        arrow.style.transform = "rotate(90deg)";
      }
    }

    if (!hasGsap || reduced) return;
    var animating = false;

    summary.addEventListener("click", function (e) {
      e.preventDefault();
      if (animating) return;
      animating = true;

      if (details.open) {
        // Smooth close
        window.gsap.to(arrow, { rotation: 0, duration: 0.24, ease: "power2.inOut" });
        window.gsap.to(body, {
          height: 0,
          opacity: 0,
          y: -6,
          duration: 0.26,
          ease: "power2.in",
          onComplete: function () {
            details.open = false;
            window.gsap.set(body, { clearProps: "height,opacity,y" });
            animating = false;
          },
        });
      } else {
        // Smooth open
        details.open = true;
        var fullH = body.scrollHeight;
        window.gsap.to(arrow, { rotation: 90, duration: 0.28, ease: "back.out(2)" });
        window.gsap.fromTo(
          body,
          { height: 0, opacity: 0, y: -8 },
          {
            height: fullH,
            opacity: 1,
            y: 0,
            duration: 0.34,
            ease: "power2.out",
            onComplete: function () {
              window.gsap.set(body, { clearProps: "height,y" });
              animating = false;
            },
          }
        );
      }
    });
  });

  /* ── Screenshot Zoom Lightbox ──────────────────────────────────────── */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightbox-img");
  var lbCap = document.getElementById("lightbox-cap");
  var lbClose = document.getElementById("lightbox-close");
  var lbCard = lightbox ? lightbox.querySelector(".lightbox-card") : null;

  if (lightbox && lbImg && lbCap) {
    var openBox = function (src, cap) {
      lbImg.src = src;
      lbImg.alt = cap;
      lbCap.textContent = cap;
      lightbox.hidden = false;
      if (hasGsap && !reduced && lbCard) {
        window.gsap.fromTo(
          lbCard,
          { scale: 0.84, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.26, ease: "back.out(1.6)" }
        );
      }
      if (lbClose) lbClose.focus();
    };

    var closeBox = function () {
      if (hasGsap && !reduced && lbCard) {
        window.gsap.to(lbCard, {
          scale: 0.88,
          opacity: 0,
          duration: 0.16,
          ease: "power2.in",
          onComplete: function () {
            lightbox.hidden = true;
            window.gsap.set(lbCard, { clearProps: "scale,opacity" });
          },
        });
      } else {
        lightbox.hidden = true;
      }
    };

    /* ── Interactive Screenshot Arcade Carousel ──────────────────────── */
    var showcase = document.getElementById("shot-showcase");
    if (showcase) {
      var slides = Array.prototype.slice.call(showcase.querySelectorAll(".shot-slide"));
      var prevBtn = document.getElementById("shot-prev");
      var nextBtn = document.getElementById("shot-next");
      var counterEl = document.getElementById("shot-counter");
      var titleEl = document.getElementById("shot-title");
      var descEl = document.getElementById("shot-desc");
      var captionBar = document.getElementById("shot-caption-bar");
      var activeIdx = 0;
      var total = slides.length;

      var getOffsetX = function () {
        if (window.innerWidth <= 560) return 120;
        if (window.innerWidth <= 820) return 145;
        return 215;
      };

      var renderCarousel = function (newIdx, animate) {
        activeIdx = ((newIdx % total) + total) % total;
        var prevIdx = (activeIdx - 1 + total) % total;
        var nextIdx = (activeIdx + 1) % total;
        var offsetX = getOffsetX();
        var hideSide = window.innerWidth <= 560;

        slides.forEach(function (slide, idx) {
          slide.classList.remove("is-active", "is-prev", "is-next");
          var targetProps;
          if (idx === activeIdx) {
            slide.classList.add("is-active");
            slide.style.zIndex = "5";
            targetProps = { x: 0, scale: 1, rotation: 0, opacity: 1 };
          } else if (idx === prevIdx) {
            slide.classList.add("is-prev");
            slide.style.zIndex = "3";
            targetProps = {
              x: -offsetX,
              scale: 0.82,
              rotation: -4,
              opacity: hideSide ? 0 : 0.68,
            };
          } else if (idx === nextIdx) {
            slide.classList.add("is-next");
            slide.style.zIndex = "3";
            targetProps = {
              x: offsetX,
              scale: 0.82,
              rotation: 4,
              opacity: hideSide ? 0 : 0.68,
            };
          } else {
            slide.style.zIndex = "1";
            targetProps = { x: 0, scale: 0.66, rotation: 0, opacity: 0 };
          }

          if (hasGsap && !reduced && animate) {
            window.gsap.to(slide, {
              x: targetProps.x,
              scale: targetProps.scale,
              rotation: targetProps.rotation,
              opacity: targetProps.opacity,
              duration: 0.36,
              ease: "back.out(1.25)",
              overwrite: "auto",
            });
          } else if (hasGsap) {
            window.gsap.set(slide, targetProps);
          }
        });

        var cur = slides[activeIdx];
        if (counterEl) counterEl.textContent = "0" + (activeIdx + 1) + " / 0" + total;
        if (titleEl) titleEl.textContent = cur.getAttribute("data-title") || "";
        if (descEl) descEl.textContent = cur.getAttribute("data-desc") || "";
        if (hasGsap && !reduced && animate && captionBar) {
          window.gsap.fromTo(
            captionBar,
            { y: 8, opacity: 0.45 },
            { y: 0, opacity: 1, duration: 0.24, ease: "power2.out", overwrite: "auto" }
          );
        }
      };

      slides.forEach(function (slide, idx) {
        var activate = function () {
          if (idx === activeIdx) {
            var img = slide.querySelector("img");
            if (img) openBox(img.getAttribute("src"), slide.getAttribute("data-title") || img.alt);
          } else {
            renderCarousel(idx, true);
          }
        };
        slide.addEventListener("click", activate);
        slide.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activate();
          }
        });
      });

      if (prevBtn) prevBtn.addEventListener("click", function () { renderCarousel(activeIdx - 1, true); });
      if (nextBtn) nextBtn.addEventListener("click", function () { renderCarousel(activeIdx + 1, true); });

      showcase.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") renderCarousel(activeIdx - 1, true);
        if (e.key === "ArrowRight") renderCarousel(activeIdx + 1, true);
      });

      var carouselResize = null;
      window.addEventListener("resize", function () {
        clearTimeout(carouselResize);
        carouselResize = setTimeout(function () { renderCarousel(activeIdx, false); }, 140);
      });

      renderCarousel(0, false);
    }

    if (lbClose) lbClose.addEventListener("click", closeBox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeBox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !lightbox.hidden) closeBox();
    });
  }
})();

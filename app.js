(function () {
  "use strict";

  const PX_LEFT = 20;
  const PER_EVENT_WIDTH = 100;
  const MIN_ERA_WIDTH = 130;
  const PERIOD_BASE_WEIGHT = 0.8; // keeps event-free periods (e.g. シルル紀) visibly present
  const AXIS_Y = 140;
  const VB_H = AXIS_Y + 92;

  function formatYearsAgo(y) {
    if (y >= 100000000) {
      const oku = y / 100000000;
      const rounded = Math.round(oku * 100) / 100;
      return rounded + "億年前";
    } else if (y >= 10000) {
      return Math.round(y / 10000) + "万年前";
    }
    return y.toLocaleString("ja-JP") + "年前";
  }

  const byId = {};
  EVENTS.forEach((e) => (byId[e.id] = e));

  // Events that share a `group` (e.g. the 3 occurrences of 全球凍結, which look identical
  // on their cards) count as correct in any of that group's slots, not just their "own" slot.
  function groupKeyOf(id) {
    const ev = byId[id];
    return (ev && ev.group) || id;
  }

  // ---------- Group events into eras (boundary years belong to the younger/next era) ----------
  const eraOf = {};
  EVENTS.forEach((e) => {
    const era = ERAS.find((era) => e.yearsAgo <= era.startMa * 1000000 && e.yearsAgo > era.endMa * 1000000);
    eraOf[e.id] = era ? era.id : ERAS[ERAS.length - 1].id;
  });

  const eventsByEra = {};
  ERAS.forEach((era) => (eventsByEra[era.id] = []));
  EVENTS.forEach((e) => eventsByEra[eraOf[e.id]].push(e));
  ERAS.forEach((era) => eventsByEra[era.id].sort((a, b) => b.yearsAgo - a.yearsAgo)); // oldest first

  // ---------- Group events into periods (紀) within eras that have them ----------
  const periodOf = {};
  EVENTS.forEach((e) => {
    const period = PERIODS.find((p) => p.eraId === eraOf[e.id] && e.yearsAgo <= p.startMa * 1000000 && e.yearsAgo > p.endMa * 1000000);
    periodOf[e.id] = period ? period.id : null;
  });

  const eventsByPeriod = {};
  PERIODS.forEach((p) => (eventsByPeriod[p.id] = []));
  EVENTS.forEach((e) => {
    if (periodOf[e.id]) eventsByPeriod[periodOf[e.id]].push(e);
  });
  PERIODS.forEach((p) => eventsByPeriod[p.id].sort((a, b) => b.yearsAgo - a.yearsAgo));

  // ---------- Layout: era column width scales with how many events it holds ----------
  const eraLayout = [];
  let cursorX = PX_LEFT;
  ERAS.forEach((era) => {
    const events = eventsByEra[era.id];
    const width = Math.max(MIN_ERA_WIDTH, events.length * PER_EVENT_WIDTH);
    const periods = PERIODS.filter((p) => p.eraId === era.id);
    eraLayout.push({ era, x0: cursorX, width, events, periods });
    cursorX += width;
  });
  const VB_W = cursorX + PX_LEFT;

  // ---------- Sub-layout: period columns within each era, weighted by event count ----------
  const periodLayout = [];
  eraLayout.forEach((col) => {
    if (col.periods.length === 0) return;
    const weights = col.periods.map((p) => eventsByPeriod[p.id].length + PERIOD_BASE_WEIGHT);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let px = col.x0;
    col.periods.forEach((p, i) => {
      const w = (weights[i] / totalWeight) * col.width;
      periodLayout.push({ period: p, x0: px, width: w, events: eventsByPeriod[p.id] });
      px += w;
    });
  });
  const periodLayoutById = {};
  periodLayout.forEach((pl) => (periodLayoutById[pl.period.id] = pl));

  const slotPos = {};
  eraLayout.forEach((col) => {
    if (col.periods.length > 0) return; // handled per-period below
    const n = col.events.length;
    col.events.forEach((ev, i) => {
      const x = col.x0 + ((i + 0.5) / n) * col.width;
      slotPos[ev.id] = { x, y: AXIS_Y };
    });
  });
  periodLayout.forEach((pl) => {
    const n = pl.events.length;
    if (n === 0) return;
    pl.events.forEach((ev, i) => {
      const x = pl.x0 + ((i + 0.5) / n) * pl.width;
      slotPos[ev.id] = { x, y: AXIS_Y };
    });
  });

  const state = {
    locked: false,
    filled: {} // slotId(=eventId) -> placedEventId
  };

  // ---------- Build timeline SVG (era columns + axis + per-event year labels) ----------
  function buildTimelineSvg() {
    const svg = document.getElementById("timeline-svg");
    svg.setAttribute("viewBox", `0 0 ${VB_W} ${VB_H}`);
    document.querySelector(".timeline-svg-wrap").style.minWidth = VB_W + "px";

    let html = "";

    // era background columns
    eraLayout.forEach((col) => {
      html += `<rect x="${col.x0}" y="8" width="${col.width}" height="${VB_H - 16}" fill="${col.era.color}" opacity="0.55"></rect>`;
      const cx = col.x0 + col.width / 2;
      html += `<text x="${cx}" y="24" text-anchor="middle" class="era-band-label">${col.era.nameJa}</text>`;
      const rangeLabel = formatYearsAgo(col.era.startMa * 1000000) + "〜" + (col.era.endMa === 0 ? "現在" : formatYearsAgo(col.era.endMa * 1000000));
      html += `<text x="${cx}" y="38" text-anchor="middle" class="era-range-label">${rangeLabel}</text>`;
      html += `<line x1="${col.x0}" y1="8" x2="${col.x0}" y2="${VB_H - 8}" style="stroke:var(--bg)" stroke-width="2"></line>`;
    });

    // period (紀) sub-bands within eras that have them
    const PERIOD_STRIP_Y = 46, PERIOD_STRIP_H = 20;
    periodLayout.forEach((pl) => {
      html += `<rect x="${pl.x0}" y="${PERIOD_STRIP_Y}" width="${pl.width}" height="${PERIOD_STRIP_H}" fill="${pl.period.color}" opacity="0.9"></rect>`;
      html += `<line x1="${pl.x0}" y1="${PERIOD_STRIP_Y}" x2="${pl.x0}" y2="${PERIOD_STRIP_Y + PERIOD_STRIP_H}" style="stroke:var(--bg)" stroke-width="1.5"></line>`;
      html += `<text x="${pl.x0 + pl.width / 2}" y="${PERIOD_STRIP_Y + PERIOD_STRIP_H / 2 + 3.5}" text-anchor="middle" class="period-band-label">${pl.period.nameJa}</text>`;
    });

    // axis line
    html += `<line x1="${PX_LEFT}" y1="${AXIS_Y}" x2="${VB_W - PX_LEFT}" y2="${AXIS_Y}" class="axis-line"></line>`;

    // per-event year label + connector, above the axis
    EVENTS.forEach((ev) => {
      const pos = slotPos[ev.id];
      const labelY = AXIS_Y - 34;
      html += `<line x1="${pos.x}" y1="${labelY + 4}" x2="${pos.x}" y2="${AXIS_Y - 20}" class="stem-line"></line>`;
      html += `<text x="${pos.x}" y="${labelY}" text-anchor="middle" class="event-year-label">${formatYearsAgo(ev.yearsAgo)}</text>`;
    });

    svg.innerHTML = html;
  }

  // ---------- Build slot overlays ----------
  function buildSlots() {
    const wrap = document.getElementById("timeline-slots");
    wrap.innerHTML = "";
    Object.keys(slotPos).forEach((id) => {
      const pos = slotPos[id];
      const slot = document.createElement("div");
      slot.className = "slot";
      slot.dataset.slotId = id;
      slot.dataset.correctId = id; // slot id IS the correct event id
      slot.style.left = (pos.x / VB_W) * 100 + "%";
      slot.style.top = (pos.y / VB_H) * 100 + "%";
      slot.innerHTML = `<div class="slot-label" data-label-for="${id}"></div>`;
      wrap.appendChild(slot);
    });
  }

  // ---------- Build draggable cards ----------
  function shuffled(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildCards() {
    const tray = document.getElementById("tray");
    document.querySelectorAll(".event-card").forEach((c) => c.remove());
    const order = shuffled(EVENTS.map((e) => e.id));
    order.forEach((id) => {
      const ev = byId[id];
      const card = document.createElement("div");
      card.className = "event-card";
      card.dataset.eventId = id;
      card.innerHTML = `<div class="card-icon">${ev.icon}</div><div class="card-name">${ev.name}</div>`;
      tray.appendChild(card);
      makeDraggable(card);
    });
    updateTrayHint();
  }

  // ---------- Pointer-based drag & drop ----------
  function makeDraggable(card) {
    card.addEventListener("pointerdown", (e) => {
      if (state.locked) return;
      e.preventDefault();

      const startRect = card.getBoundingClientRect();
      const offsetX = e.clientX - startRect.left;
      const offsetY = e.clientY - startRect.top;
      const originSlot = card.parentElement.classList.contains("slot") ? card.parentElement : null;

      if (originSlot) {
        originSlot.classList.remove("filled", "has-card");
        delete state.filled[originSlot.dataset.slotId];
        updateSlotLabel(originSlot.dataset.slotId, null);
      }

      document.body.appendChild(card);
      card.style.position = "fixed";
      card.style.width = startRect.width + "px";
      card.style.left = startRect.left + "px";
      card.style.top = startRect.top + "px";
      card.classList.add("dragging");
      card.setPointerCapture(e.pointerId);

      let lastOverSlot = null;

      function onMove(ev) {
        card.style.left = ev.clientX - offsetX + "px";
        card.style.top = ev.clientY - offsetY + "px";
        card.style.display = "none";
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        card.style.display = "";
        const slotEl = el ? el.closest(".slot") : null;
        if (lastOverSlot && lastOverSlot !== slotEl) lastOverSlot.classList.remove("over");
        if (slotEl) slotEl.classList.add("over");
        lastOverSlot = slotEl;
      }

      function onUp(ev) {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerup", onUp);
        card.classList.remove("dragging");
        card.style.position = "";
        card.style.width = "";
        card.style.left = "";
        card.style.top = "";
        if (lastOverSlot) lastOverSlot.classList.remove("over");

        card.style.display = "none";
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        card.style.display = "";
        const slotEl = el ? el.closest(".slot") : null;

        if (slotEl) {
          dropOnSlot(card, slotEl);
        } else {
          returnToTray(card);
        }
      }

      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerup", onUp);
    });
  }

  function returnToTray(card) {
    document.getElementById("tray").appendChild(card);
    updateTrayHint();
  }

  function dropOnSlot(card, slotEl) {
    const existing = slotEl.querySelector(".event-card");
    if (existing && existing !== card) {
      returnToTray(existing);
    }
    slotEl.appendChild(card);
    slotEl.classList.add("filled", "has-card");
    state.filled[slotEl.dataset.slotId] = card.dataset.eventId;
    updateSlotLabel(slotEl.dataset.slotId, card.dataset.eventId);
    updateTrayHint();
  }

  function updateSlotLabel(slotId, placedEventId) {
    if (state.locked) return; // after check, labels are managed by checkAnswers()
    const label = document.querySelector(`.slot[data-slot-id="${slotId}"] .slot-label`);
    if (!label) return;
    if (placedEventId) {
      label.innerHTML = `<span class="placed-name">${byId[placedEventId].name}</span>`;
      label.classList.add("show");
    } else {
      label.innerHTML = "";
      label.classList.remove("show");
    }
  }

  function updateTrayHint() {
    const tray = document.getElementById("tray");
    const hint = tray.querySelector(".tray-empty-hint");
    if (hint) hint.style.display = tray.querySelectorAll(".event-card").length > 0 ? "none" : "block";
  }

  // ---------- Checking ----------
  function checkAnswers() {
    let correct = 0;
    Object.keys(slotPos).forEach((slotId) => {
      const slotEl = document.querySelector(`.slot[data-slot-id="${slotId}"]`);
      const filledId = state.filled[slotId];
      const label = slotEl.querySelector(".slot-label");
      const ev = byId[slotId];

      slotEl.classList.remove("correct", "incorrect");
      if (filledId && groupKeyOf(filledId) === groupKeyOf(slotId)) {
        slotEl.classList.add("correct");
        correct++;
        label.innerHTML = `<span class="correct-name">✓ ${ev.name}</span>`;
      } else if (filledId) {
        slotEl.classList.add("incorrect");
        const wrongEv = byId[filledId];
        label.innerHTML = `<span class="wrong-name">${wrongEv.name}</span><br><span class="correct-answer">正解: ${ev.name}</span>`;
      } else {
        slotEl.classList.add("incorrect");
        label.innerHTML = `<span class="correct-answer">未回答（正解: ${ev.name}）</span>`;
      }
      label.classList.add("show");
      slotEl.classList.add("revealed");
    });

    state.locked = true;
    document.querySelectorAll(".event-card").forEach((c) => c.classList.add("locked"));

    document.getElementById("score-display").textContent = `${correct} / ${EVENTS.length} 問正解`;
    document.getElementById("btn-check").disabled = true;
  }

  function resetQuiz() {
    state.locked = false;
    state.filled = {};
    document.querySelectorAll(".slot").forEach((slotEl) => {
      slotEl.classList.remove("filled", "correct", "incorrect", "revealed", "over", "has-card");
      const label = slotEl.querySelector(".slot-label");
      label.classList.remove("show");
      label.innerHTML = "";
    });
    document.getElementById("score-display").textContent = "";
    document.getElementById("btn-check").disabled = false;
    buildCards();
  }

  // ---------- Detail modal ----------
  function initSlotClicks() {
    document.getElementById("timeline-slots").addEventListener("click", (e) => {
      const slotEl = e.target.closest(".slot");
      if (!slotEl) return;
      if (!slotEl.classList.contains("revealed") && !slotEl.classList.contains("has-card")) return;
      openModal(slotEl.dataset.correctId);
    });
  }

  function openModal(eventId) {
    const ev = byId[eventId];
    const cat = CATEGORIES[ev.category];
    const backdrop = document.getElementById("modal-backdrop");
    const body = document.getElementById("modal-body");

    body.innerHTML = `
      <div class="modal-icon">${ev.icon}</div>
      <h3>${ev.name}</h3>
      <div class="date-line">約${formatYearsAgo(ev.yearsAgo)}</div>
      <span class="category-badge" style="background:${cat.color}">${cat.label}</span>
      <p class="desc">${ev.desc}</p>
    `;

    backdrop.classList.add("open");
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.remove("open");
  }

  function initModal() {
    document.getElementById("modal-close").addEventListener("click", closeModal);
    document.getElementById("modal-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "modal-backdrop") closeModal();
    });
  }

  // ---------- Era legend ----------
  function buildEraLegend() {
    const wrap = document.getElementById("era-legend");
    wrap.innerHTML = ERAS.map((era) => {
      const start = formatYearsAgo(era.startMa * 1000000);
      const end = era.endMa === 0 ? "現在" : formatYearsAgo(era.endMa * 1000000);
      return `<span class="era-chip"><span class="era-swatch" style="background:${era.color}"></span>${era.nameJa}（${start}〜${end}）</span>`;
    }).join("");
  }

  // ---------- Init ----------
  document.addEventListener("DOMContentLoaded", () => {
    buildTimelineSvg();
    buildSlots();
    buildCards();
    buildEraLegend();
    initSlotClicks();
    initModal();

    document.getElementById("btn-check").addEventListener("click", checkAnswers);
    document.getElementById("btn-reset").addEventListener("click", resetQuiz);
  });
})();

// ================= Mode 2: 紀の並べ替えクイズ (sequence ordering) =================
(function () {
  "use strict";

  function formatYearsAgo(y) {
    if (y >= 100000000) {
      const oku = y / 100000000;
      return Math.round(oku * 100) / 100 + "億年前";
    } else if (y >= 10000) {
      return Math.round(y / 10000) + "万年前";
    }
    return y.toLocaleString("ja-JP") + "年前";
  }

  // 先カンブリア時代（冥王代・太古代・原生代）は代の区分を出さず、1ブロック「先カンブリア時代」として扱う。
  const precambrianUnits = [
    {
      id: "precambrian",
      nameJa: "先カンブリア時代",
      startMa: ERAS.find((e) => e.id === "hadean").startMa,
      endMa: ERAS.find((e) => e.id === "proterozoic").endMa,
      color: ERAS.find((e) => e.id === "proterozoic").color,
      badgeLabel: null,
      events: [
        "地球・月の形成、最古の生命の誕生",
        "光合成生物（シアノバクテリア）の出現と大酸化イベント",
        "真核生物の出現、全球凍結が少なくとも3回起きる",
        "大型の多細胞生物（エディアカラ生物群）が出現"
      ]
    }
  ];
  const periodUnits = PERIODS.map((p) => ({
    id: p.id,
    nameJa: p.nameJa,
    startMa: p.startMa,
    endMa: p.endMa,
    color: p.color,
    badgeLabel: ERAS.find((e) => e.id === p.eraId).nameJa,
    events: p.events
  }));
  const units = precambrianUnits.concat(periodUnits); // already oldest -> youngest
  const order = units.map((u) => u.id);
  const byPid = {};
  units.forEach((u) => (byPid[u.id] = u));

  const state = {
    locked: false,
    filled: {} // slotIndex -> periodId
  };

  function shuffled(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------- Build numbered position slots (oldest = 1 ... youngest = 12) ----------
  function buildSlots() {
    const wrap = document.getElementById("seq-wrap");
    wrap.innerHTML = "";
    order.forEach((pid, i) => {
      const p = byPid[pid];
      const rangeLabel = formatYearsAgo(p.startMa * 1000000) + "〜" + (p.endMa === 0 ? "現在" : formatYearsAgo(p.endMa * 1000000));
      const slot = document.createElement("div");
      slot.className = "seq-slot";
      slot.dataset.index = i;
      slot.dataset.correctId = pid;
      slot.innerHTML = `<span class="seq-num">${i + 1}</span><span class="seq-range">${rangeLabel}</span><div class="seq-slot-label" data-label-for="${i}"></div>`;
      wrap.appendChild(slot);
    });
  }

  // ---------- Build draggable period cards ----------
  function buildCards() {
    const tray = document.getElementById("seq-tray");
    tray.querySelectorAll(".period-card").forEach((c) => c.remove());
    shuffled(order).forEach((pid) => {
      const p = byPid[pid];
      const card = document.createElement("div");
      card.className = "period-card";
      card.dataset.periodId = pid;
      card.innerHTML = `<div class="period-card-name">${p.nameJa}</div>`;
      tray.appendChild(card);
      makeDraggable(card);
    });
    updateTrayHint();
  }

  // ---------- Pointer-based drag & drop ----------
  function makeDraggable(card) {
    card.addEventListener("pointerdown", (e) => {
      if (state.locked) return;
      e.preventDefault();

      const startRect = card.getBoundingClientRect();
      const offsetX = e.clientX - startRect.left;
      const offsetY = e.clientY - startRect.top;
      const originSlot = card.parentElement.classList.contains("seq-slot") ? card.parentElement : null;

      if (originSlot) {
        originSlot.classList.remove("filled");
        delete state.filled[originSlot.dataset.index];
      }

      document.body.appendChild(card);
      card.style.position = "fixed";
      card.style.width = startRect.width + "px";
      card.style.left = startRect.left + "px";
      card.style.top = startRect.top + "px";
      card.classList.add("dragging");
      card.setPointerCapture(e.pointerId);

      let lastOverSlot = null;

      function onMove(ev) {
        card.style.left = ev.clientX - offsetX + "px";
        card.style.top = ev.clientY - offsetY + "px";
        card.style.display = "none";
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        card.style.display = "";
        const slotEl = el ? el.closest(".seq-slot") : null;
        if (lastOverSlot && lastOverSlot !== slotEl) lastOverSlot.classList.remove("over");
        if (slotEl) slotEl.classList.add("over");
        lastOverSlot = slotEl;
      }

      function onUp(ev) {
        card.removeEventListener("pointermove", onMove);
        card.removeEventListener("pointerup", onUp);
        card.classList.remove("dragging");
        card.style.position = "";
        card.style.width = "";
        card.style.left = "";
        card.style.top = "";
        if (lastOverSlot) lastOverSlot.classList.remove("over");

        card.style.display = "none";
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        card.style.display = "";
        const slotEl = el ? el.closest(".seq-slot") : null;

        if (slotEl) {
          dropOnSlot(card, slotEl);
        } else {
          returnToTray(card);
        }
      }

      card.addEventListener("pointermove", onMove);
      card.addEventListener("pointerup", onUp);
    });
  }

  function returnToTray(card) {
    document.getElementById("seq-tray").appendChild(card);
    updateTrayHint();
  }

  function dropOnSlot(card, slotEl) {
    const existing = slotEl.querySelector(".period-card");
    if (existing && existing !== card) {
      returnToTray(existing);
    }
    slotEl.appendChild(card);
    slotEl.classList.add("filled");
    state.filled[slotEl.dataset.index] = card.dataset.periodId;
    updateTrayHint();
  }

  function updateTrayHint() {
    const tray = document.getElementById("seq-tray");
    const hint = tray.querySelector(".tray-empty-hint");
    if (hint) hint.style.display = tray.querySelectorAll(".period-card").length > 0 ? "none" : "block";
  }

  // ---------- Checking ----------
  function checkAnswers() {
    let correct = 0;
    order.forEach((correctId, i) => {
      const slotEl = document.querySelector(`.seq-slot[data-index="${i}"]`);
      const filledId = state.filled[i];
      const label = slotEl.querySelector(".seq-slot-label");

      slotEl.classList.remove("correct", "incorrect");
      if (filledId === correctId) {
        slotEl.classList.add("correct");
        correct++;
        label.innerHTML = `<span class="correct-name">✓ 正解</span>`;
      } else if (filledId) {
        slotEl.classList.add("incorrect");
        label.innerHTML = `<span class="wrong-name">✕ ${byPid[filledId].nameJa}</span><br><span class="correct-answer">正解: ${byPid[correctId].nameJa}</span>`;
      } else {
        slotEl.classList.add("incorrect");
        label.innerHTML = `<span class="correct-answer">未回答（正解: ${byPid[correctId].nameJa}）</span>`;
      }
      label.classList.add("show");
      slotEl.classList.add("revealed");
    });

    state.locked = true;
    document.querySelectorAll(".period-card").forEach((c) => c.classList.add("locked"));

    document.getElementById("seq-score-display").textContent = `${correct} / ${order.length} 問正解`;
    document.getElementById("seq-btn-check").disabled = true;
  }

  function resetQuiz() {
    state.locked = false;
    state.filled = {};
    document.querySelectorAll(".seq-slot").forEach((slotEl) => {
      slotEl.classList.remove("filled", "correct", "incorrect", "revealed", "over");
      const label = slotEl.querySelector(".seq-slot-label");
      label.classList.remove("show");
      label.innerHTML = "";
    });
    document.getElementById("seq-score-display").textContent = "";
    document.getElementById("seq-btn-check").disabled = false;
    buildCards();
  }

  // ---------- Detail modal (shared modal markup with mode 1) ----------
  function initModal() {
    document.getElementById("seq-wrap").addEventListener("click", (e) => {
      const slotEl = e.target.closest(".seq-slot");
      if (!slotEl) return;
      if (!slotEl.classList.contains("revealed") && !slotEl.classList.contains("filled")) return;

      const p = byPid[slotEl.dataset.correctId];
      const backdrop = document.getElementById("modal-backdrop");
      const body = document.getElementById("modal-body");

      body.innerHTML = `
        <h3>${p.nameJa}</h3>
        <div class="date-line">約${formatYearsAgo(p.startMa * 1000000)}〜${p.endMa === 0 ? "現在" : formatYearsAgo(p.endMa * 1000000)}</div>
        ${p.badgeLabel ? `<span class="category-badge" style="background:${p.color}">${p.badgeLabel}</span>` : ""}
        <ul class="event-list">${(p.events || []).map((ev) => `<li>${ev}</li>`).join("")}</ul>
      `;

      backdrop.classList.add("open");
    });
  }

  // ---------- Init ----------
  document.addEventListener("DOMContentLoaded", () => {
    buildSlots();
    buildCards();
    initModal();

    document.getElementById("seq-btn-check").addEventListener("click", checkAnswers);
    document.getElementById("seq-btn-reset").addEventListener("click", resetQuiz);
  });
})();

// ================= Mode tab switching =================
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".mode-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".mode-tab").forEach((t) => t.classList.remove("active"));
        document.querySelectorAll(".mode-panel").forEach((p) => p.classList.remove("active"));
        tab.classList.add("active");
        document.getElementById("mode-" + tab.dataset.mode).classList.add("active");
      });
    });
  });
})();

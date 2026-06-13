const STORAGE_KEY = "desktop-pet.settings";

const DEFAULTS = {
  petWidth: 104,
  petHeight: 140,
  startX: 18,
  bottomGap: 8,
  movementSpeed: 16,
  messageInterval: 18,
  messageDuration: 8,
  sleepInterval: 160,
  sleepDuration: 10,
  bubbleScale: 1,
  bubbleXOffset: 0,
  bubbleYOffset: -18,
  zzzXOffset: 0,
  zzzYOffset: -160,
  remindersEnabled: true,
  sleepEnabled: true,
  randomReminderMode: true,
  sequentialReminderMode: false,
  reminders: [
    "drink water",
    "fix posture",
    "take a short break",
    "look away from the screen",
    "stretch your shoulders",
  ],
};

const PET_IMAGES = {
  stand1: "../assets/stand-still-1.png",
  stand2: "../assets/stand-still-2.png",
  look: "../assets/look-up.png",
  sleep: "../assets/sleep.png",
  zzz: "../assets/zzz.png",
};

const $ = (id) => document.getElementById(id);

const dom = {
  stage: $("stage"),
  petLayer: $("petLayer"),
  settingsPanel: $("settingsPanel"),
  settingsBackdrop: $("settingsBackdrop"),
  closeSettings: $("closeSettings"),
  closeSettingsFooter: $("closeSettingsFooter"),
  resetSettings: $("resetSettings"),
  saveSettings: $("saveSettings"),
  addReminder: $("addReminder"),
  remindersList: $("remindersList"),
  petWidth: $("petWidth"),
  petHeight: $("petHeight"),
  startX: $("startX"),
  bottomGap: $("bottomGap"),
  movementSpeed: $("movementSpeed"),
  messageInterval: $("messageInterval"),
  messageDuration: $("messageDuration"),
  sleepInterval: $("sleepInterval"),
  sleepDuration: $("sleepDuration"),
  bubbleScale: $("bubbleScale"),
  bubbleXOffset: $("bubbleXOffset"),
  bubbleYOffset: $("bubbleYOffset"),
  zzzXOffset: $("zzzXOffset"),
  zzzYOffset: $("zzzYOffset"),
  remindersEnabled: $("remindersEnabled"),
  sleepEnabled: $("sleepEnabled"),
  randomReminderMode: $("randomReminderMode"),
  sequentialReminderMode: $("sequentialReminderMode"),
};

const outputIds = [
  "petWidth",
  "petHeight",
  "startX",
  "bottomGap",
  "movementSpeed",
  "messageInterval",
  "messageDuration",
  "sleepInterval",
  "sleepDuration",
  "bubbleScale",
  "bubbleXOffset",
  "bubbleYOffset",
  "zzzXOffset",
  "zzzYOffset",
];

const outputs = Object.fromEntries(outputIds.map((id) => [id, $(`${id}Out`)]));

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeReminders(list) {
  const reminders = (Array.isArray(list) ? list : [])
    .map((item) => String(item || "").trim())
    .filter(Boolean);
  return reminders.length ? reminders : [...DEFAULTS.reminders];
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeReminderMode(settings) {
  const next = { ...settings };
  if (next.randomReminderMode && next.sequentialReminderMode) {
    next.sequentialReminderMode = false;
  }
  if (!next.randomReminderMode && !next.sequentialReminderMode) {
    next.randomReminderMode = true;
  }
  return next;
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULTS);
    const parsed = JSON.parse(raw);
    return normalizeReminderMode({
      ...structuredClone(DEFAULTS),
      ...parsed,
      reminders: normalizeReminders(parsed.reminders || parsed.messages),
      remindersEnabled: parsed.remindersEnabled ?? DEFAULTS.remindersEnabled,
      sleepEnabled: parsed.sleepEnabled ?? DEFAULTS.sleepEnabled,
      randomReminderMode: parsed.randomReminderMode ?? DEFAULTS.randomReminderMode,
      sequentialReminderMode: parsed.sequentialReminderMode ?? DEFAULTS.sequentialReminderMode,
    });
  } catch {
    return structuredClone(DEFAULTS);
  }
}

function saveSettings(settings) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      ...settings,
      reminders: normalizeReminders(settings.reminders),
    })
  );
}

function formatOutput(key, value) {
  if (key === "bubbleScale") return `${Number(value).toFixed(2)}x`;
  if (key === "startX") return `${Math.round(value)}%`;
  if (key === "movementSpeed") return `${Math.round(value)}px/s`;
  if (key.endsWith("Interval") || key.endsWith("Duration")) return `${Math.round(value)}s`;
  return `${Math.round(value)}px`;
}

function createReminderValue(value) {
  return String(value || "").trim();
}

function createPetMarkup() {
  const root = document.createElement("div");
  root.className = "pet";
  root.innerHTML = `
    <div class="pet__anchor">
      <div class="pet__bubble" aria-live="polite" aria-atomic="true">
        <div class="pet__bubble-text"></div>
      </div>
      <div class="pet__body">
        <div class="pet__bounce">
          <div class="pet__shell">
            <img class="pet__sprite" alt="Desktop pet" draggable="false" />
          </div>
        </div>
      </div>
      <div class="pet__zzz" aria-hidden="true">
        <img class="pet__zzz-art" alt="" aria-hidden="true" src="${PET_IMAGES.zzz}" />
        <div class="pet__zzz-stream"></div>
      </div>
    </div>
  `;
  return root;
}

class DesktopPet {
  constructor({ mount, settings, onOpenSettings }) {
    this.mount = mount;
    this.onOpenSettings = onOpenSettings;
    this.root = createPetMarkup();
    this.sprite = this.root.querySelector(".pet__sprite");
    this.bubble = this.root.querySelector(".pet__bubble");
    this.bubbleText = this.root.querySelector(".pet__bubble-text");
    this.zzz = this.root.querySelector(".pet__zzz");
    this.mount.appendChild(this.root);

    this.viewport = { width: window.innerWidth, height: window.innerHeight };
    this.position = { x: 0, y: 0 };
    this.direction = "RIGHT";
    this.frame = 0;
    this.frameAt = 0;
    this.currentAction = null;
    this.actionEndsAt = 0;
    this.nextMessageAt = Infinity;
    this.nextSleepAt = Infinity;
    this.bounceUntil = 0;
    this.isDragging = false;
    this.isPaused = false;
    this.pendingClick = false;
    this.dragOffset = { x: 0, y: 0 };
    this.lastPointer = { x: 0, y: 0 };
    this.lastTick = performance.now();
    this.raf = 0;
    this.settings = structuredClone(DEFAULTS);
    this.reminderQueue = [];
    this.reminderIndex = 0;
    this.lastReminderMessage = "";

    this.applySettings(settings, true);
    this.bindEvents();
  }

  bindEvents() {
    this.root.addEventListener("pointerdown", (event) => this.onPointerDown(event));
    window.addEventListener("pointermove", (event) => this.onPointerMove(event), { passive: true });
    window.addEventListener("pointerup", (event) => this.onPointerUp(event), { passive: true });
    window.addEventListener("resize", () => this.onResize(), { passive: true });
  }

  start() {
    const now = performance.now();
    this.position.x = clamp(
      (this.viewport.width * this.settings.startX) / 100,
      8,
      Math.max(8, this.viewport.width - this.settings.petWidth - 8)
    );
    this.position.y = this.getGroundY();
    this.frame = 0;
    this.frameAt = now + 200;
    this.refreshTimers(now, true);
    this.sprite.src = PET_IMAGES.stand1;
    this.render(true);
    this.loop(now);
  }

  onResize() {
    this.viewport.width = window.innerWidth;
    this.viewport.height = window.innerHeight;
    this.position.x = clamp(
      this.position.x,
      8,
      Math.max(8, this.viewport.width - this.settings.petWidth - 8)
    );
    if (!this.isDragging) {
      this.position.y = this.getGroundY();
    }
    this.render(true);
  }

  refreshTimers(now = performance.now(), force = false) {
    if (force || this.settings.remindersEnabled) {
      this.nextMessageAt = this.settings.remindersEnabled
        ? now + Math.max(1500, this.settings.messageInterval * 1000)
        : Infinity;
    }

    if (force || this.settings.sleepEnabled) {
      this.nextSleepAt = this.settings.sleepEnabled
        ? now + Math.max(2000, this.settings.sleepInterval * 1000)
        : Infinity;
    }
  }

  resetReminderQueue() {
    const reminders = normalizeReminders(this.settings.reminders);
    this.reminderQueue = this.settings.randomReminderMode ? shuffle(reminders) : [...reminders];
    this.reminderIndex = 0;
    this.lastReminderMessage = "";
  }

  getNextReminderMessage() {
    const reminders = normalizeReminders(this.settings.reminders);
    if (!reminders.length) return "";

    if (this.settings.randomReminderMode) {
      if (!this.reminderQueue.length) {
        this.reminderQueue = shuffle(reminders);
      }

      if (reminders.length > 1 && this.reminderQueue[0] === this.lastReminderMessage) {
        this.reminderQueue.push(this.reminderQueue.shift());
      }

      const message = this.reminderQueue.shift();
      if (!this.reminderQueue.length) {
        this.reminderQueue = shuffle(reminders);
      }
      this.lastReminderMessage = message;
      return message;
    }

    if (!this.reminderQueue.length) {
      this.reminderQueue = [...reminders];
    }

    const message = this.reminderQueue[this.reminderIndex % this.reminderQueue.length];
    this.reminderIndex = (this.reminderIndex + 1) % this.reminderQueue.length;

    if (reminders.length > 1 && message === this.lastReminderMessage) {
      const nextIndex = this.reminderIndex % this.reminderQueue.length;
      const alternate = this.reminderQueue[nextIndex];
      this.reminderIndex = (this.reminderIndex + 1) % this.reminderQueue.length;
      this.lastReminderMessage = alternate;
      return alternate;
    }

    this.lastReminderMessage = message;
    return message;
  }

  applySettings(nextSettings, initial = false) {
    this.settings = normalizeReminderMode({
      ...structuredClone(DEFAULTS),
      ...nextSettings,
      reminders: normalizeReminders(nextSettings.reminders || nextSettings.messages),
      remindersEnabled: Boolean(nextSettings.remindersEnabled),
      sleepEnabled: Boolean(nextSettings.sleepEnabled),
      randomReminderMode: Boolean(nextSettings.randomReminderMode),
      sequentialReminderMode: Boolean(nextSettings.sequentialReminderMode),
    });

    this.root.style.setProperty("--pet-width", `${this.settings.petWidth}px`);
    this.root.style.setProperty("--pet-height", `${this.settings.petHeight}px`);
    this.root.style.setProperty("--bubble-scale", `${this.settings.bubbleScale}`);
    this.root.style.setProperty("--bubble-x-offset", `${this.settings.bubbleXOffset}px`);
    this.root.style.setProperty("--bubble-y-offset", `${this.settings.bubbleYOffset}px`);
    this.root.style.setProperty("--zzz-x-offset", `${this.settings.zzzXOffset}px`);
    this.root.style.setProperty("--zzz-y-offset", `${this.settings.zzzYOffset}px`);
    const zzzSize = clamp(Math.round(this.settings.petHeight * 0.5), 60, 78);
    this.root.style.setProperty("--zzz-size", `${zzzSize}px`);
    this.root.style.setProperty("--bottom-gap", `${this.settings.bottomGap}px`);

    if (this.currentAction === "MESSAGE") {
      this.sprite.src = PET_IMAGES.look;
    } else if (this.currentAction === "SLEEPING") {
      this.sprite.src = PET_IMAGES.sleep;
    } else {
      this.sprite.src = this.frame === 0 ? PET_IMAGES.stand1 : PET_IMAGES.stand2;
    }

    this.resetReminderQueue();

    if (!initial) {
      const now = performance.now();
      this.position.x = clamp(
        this.position.x,
        8,
        Math.max(8, this.viewport.width - this.settings.petWidth - 8)
      );
      this.position.y = this.getGroundY();

      if (!this.settings.remindersEnabled && this.currentAction === "MESSAGE") {
        this.finishAction(now, false);
      } else if (!this.settings.sleepEnabled && this.currentAction === "SLEEPING") {
        this.finishAction(now, false);
      }

      this.refreshTimers(now);
      this.render(true);
    }
  }

  getFloorGap() {
    return Math.max(4, this.settings.bottomGap);
  }

  getGroundY() {
    return this.viewport.height - this.getFloorGap() - this.settings.petHeight;
  }

  getPetBounds() {
    return this.root.getBoundingClientRect();
  }

  clampToViewport(position, size, padding = 8) {
    const maxLeft = Math.max(padding, this.viewport.width - size.width - padding);
    const maxTop = Math.max(padding, this.viewport.height - size.height - padding);
    return {
      left: clamp(position.left, padding, maxLeft),
      top: clamp(position.top, padding, maxTop),
    };
  }

  getHeadBounds() {
    const rect = this.sprite.getBoundingClientRect();
    if (rect.width && rect.height) return rect;
    return this.getPetBounds();
  }

  getAttachmentPosition({
    width,
    height,
    xOffset = 0,
    yOffset = 0,
    sideGap = 12,
    anchorXRatio = 0.56,
    anchorYRatio = 0.18,
    verticalFactor = 1,
  }) {
    const petBounds = this.getPetBounds();
    const headBounds = this.getHeadBounds();
    const anchorX = headBounds.left + headBounds.width * anchorXRatio;
    const anchorY = headBounds.top + headBounds.height * anchorYRatio;

    const rightCandidate = {
      left: anchorX + sideGap + xOffset,
      top: anchorY - height * verticalFactor + yOffset,
    };
    const leftCandidate = {
      left: anchorX - sideGap - width - xOffset,
      top: anchorY - height * verticalFactor + yOffset,
    };

    const rightFits = rightCandidate.left + width <= this.viewport.width - 8;
    const leftFits = leftCandidate.left >= 8;
    let side = "right";
    let candidate = rightCandidate;

    if (!rightFits && leftFits) {
      side = "left";
      candidate = leftCandidate;
    } else if (!rightFits && !leftFits) {
      side = rightCandidate.left >= leftCandidate.left ? "right" : "left";
      candidate = side === "right" ? rightCandidate : leftCandidate;
    }

    const clamped = this.clampToViewport(candidate, { width, height });
    return {
      left: Math.round(clamped.left - petBounds.left),
      top: Math.round(clamped.top - petBounds.top),
      side,
    };
  }

  getBubblePosition() {
    const bubbleBounds = this.bubble.getBoundingClientRect();
    const bubbleWidth = bubbleBounds.width || 200;
    const bubbleHeight = bubbleBounds.height || 80;
    return this.getAttachmentPosition({
      width: bubbleWidth,
      height: bubbleHeight,
      xOffset: this.settings.bubbleXOffset,
      yOffset: this.settings.bubbleYOffset,
      verticalFactor: 1,
      anchorXRatio: 0.56,
      anchorYRatio: 0.18,
    });
  }

  getZZZPosition() {
    const zzzBounds = this.zzz.getBoundingClientRect();
    const zzzSize = zzzBounds.width || 72;
    return this.getAttachmentPosition({
      width: zzzSize,
      height: zzzSize,
      xOffset: this.settings.zzzXOffset,
      yOffset: this.settings.zzzYOffset,
      verticalFactor: 0.52,
      anchorXRatio: 0.58,
      anchorYRatio: 0.16,
    });
  }

  syncAttachedIndicators() {
    const bubblePosition = this.getBubblePosition();
    const zzzPosition = this.getZZZPosition();

    this.root.classList.toggle("pet--bubble-left", bubblePosition.side === "left");
    this.bubble.style.left = `${bubblePosition.left}px`;
    this.bubble.style.top = `${bubblePosition.top}px`;
    this.zzz.style.left = `${zzzPosition.left}px`;
    this.zzz.style.top = `${zzzPosition.top}px`;
  }

  showBubble(message) {
    this.bubbleText.textContent = message;
    this.bubble.classList.add("pet__bubble--visible");
    this.zzz.classList.remove("pet__zzz--visible");
    this.render(true);
  }

  hideBubble() {
    this.bubble.classList.remove("pet__bubble--visible");
    this.bubbleText.textContent = "";
  }

  showSleep() {
    this.zzz.classList.add("pet__zzz--visible");
    this.bubble.classList.remove("pet__bubble--visible");
    this.render(true);
  }

  hideSleep() {
    this.zzz.classList.remove("pet__zzz--visible");
  }

  startAction(type, now) {
    this.currentAction = type;
    this.actionEndsAt =
      now + (type === "MESSAGE" ? this.settings.messageDuration : this.settings.sleepDuration) * 1000;
    this.root.classList.add("pet--busy");

    if (type === "MESSAGE") {
      this.sprite.src = PET_IMAGES.look;
      this.hideSleep();
      this.showBubble(this.getNextReminderMessage());
    } else {
      this.sprite.src = PET_IMAGES.sleep;
      this.hideBubble();
      this.showSleep();
    }

    this.syncAttachedIndicators();
  }

  finishAction(now = performance.now(), scheduleNext = true) {
    const previousAction = this.currentAction;

    if (previousAction === "MESSAGE") {
      this.hideBubble();
      this.nextMessageAt = scheduleNext && this.settings.remindersEnabled
        ? now + this.settings.messageInterval * 1000
        : Infinity;
    } else if (previousAction === "SLEEPING") {
      this.hideSleep();
      this.nextSleepAt = scheduleNext && this.settings.sleepEnabled
        ? now + this.settings.sleepInterval * 1000
        : Infinity;
    }

    this.currentAction = null;
    this.actionEndsAt = 0;
    this.root.classList.remove("pet--busy");
    this.sprite.src = this.frame === 0 ? PET_IMAGES.stand1 : PET_IMAGES.stand2;
    this.frameAt = now + 200;
  }

  maybeTriggerEvents(now) {
    if (this.currentAction || this.isDragging || this.isPaused) return;

    const messageDue = this.settings.remindersEnabled && now >= this.nextMessageAt;
    const sleepDue = this.settings.sleepEnabled && now >= this.nextSleepAt;

    if (sleepDue && (!messageDue || this.nextSleepAt <= this.nextMessageAt)) {
      this.startAction("SLEEPING", now);
      return;
    }

    if (messageDue) {
      this.startAction("MESSAGE", now);
    }
  }

  onPointerDown(event) {
    this.pendingClick = true;
    this.lastPointer = { x: event.clientX, y: event.clientY };
    const rect = this.root.getBoundingClientRect();
    this.dragOffset = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
    this.root.setPointerCapture?.(event.pointerId);
  }

  onPointerMove(event) {
    if (!this.pendingClick) return;
    const dx = event.clientX - this.lastPointer.x;
    const dy = event.clientY - this.lastPointer.y;

    if (!this.isDragging && Math.hypot(dx, dy) > 8) {
      this.isDragging = true;
      this.isPaused = true;
      if (this.currentAction) {
        this.finishAction(performance.now(), true);
      } else {
        this.hideBubble();
        this.hideSleep();
      }
      this.root.classList.add("pet--dragging");
    }

    if (this.isDragging) {
      this.position.x = clamp(
        event.clientX - this.dragOffset.x,
        0,
        Math.max(0, this.viewport.width - this.settings.petWidth)
      );
      this.position.y = clamp(
        event.clientY - this.dragOffset.y,
        0,
        Math.max(0, this.viewport.height - this.settings.petHeight)
      );
      this.render(true);
    }
  }

  onPointerUp(event) {
    if (!this.pendingClick) return;
    this.pendingClick = false;

    if (this.root.hasPointerCapture?.(event.pointerId)) {
      this.root.releasePointerCapture?.(event.pointerId);
    }

    if (this.isDragging) {
      this.isDragging = false;
      this.isPaused = false;
      this.root.classList.remove("pet--dragging");
      this.position.y = this.getGroundY();
      this.render(true);
      return;
    }

    this.onOpenSettings?.();
  }

  move(now, dt) {
    if (this.currentAction || this.isDragging || this.isPaused) return;

    const step = (this.settings.movementSpeed * dt) / 1000;
    const minX = 8;
    const maxX = Math.max(minX, this.viewport.width - this.settings.petWidth - 8);

    if (this.direction === "RIGHT") {
      this.position.x += step;
      this.sprite.style.transform = "scaleX(1)";
      if (this.position.x >= maxX) {
        this.position.x = maxX;
        this.direction = "LEFT";
        this.root.classList.add("pet--bouncing");
        this.bounceUntil = now + 200;
      }
    } else {
      this.position.x -= step;
      this.sprite.style.transform = "scaleX(-1)";
      if (this.position.x <= minX) {
        this.position.x = minX;
        this.direction = "RIGHT";
        this.root.classList.add("pet--bouncing");
        this.bounceUntil = now + 200;
      }
    }

    this.position.y = this.getGroundY();
  }

  updateBounce(now) {
    if (this.bounceUntil && now >= this.bounceUntil) {
      this.bounceUntil = 0;
      this.root.classList.remove("pet--bouncing");
    }
  }

  updateSprite(now) {
    if (this.currentAction === "MESSAGE") {
      this.sprite.src = PET_IMAGES.look;
      return;
    }

    if (this.currentAction === "SLEEPING") {
      this.sprite.src = PET_IMAGES.sleep;
      return;
    }

    if (now >= this.frameAt) {
      this.frame = this.frame ? 0 : 1;
      this.sprite.src = this.frame === 0 ? PET_IMAGES.stand1 : PET_IMAGES.stand2;
      this.frameAt = now + 200;
    }
  }

  render() {
    this.root.style.setProperty("--pet-x", `${Math.round(this.position.x)}px`);
    this.root.style.setProperty("--pet-y", `${Math.round(this.position.y)}px`);

    if (
      this.bubble.classList.contains("pet__bubble--visible") ||
      this.zzz.classList.contains("pet__zzz--visible") ||
      this.currentAction
    ) {
      this.syncAttachedIndicators();
    }
  }

  loop = (now) => {
    const dt = now - this.lastTick;
    this.lastTick = now;

    this.updateBounce(now);
    this.maybeTriggerEvents(now);

    if (this.currentAction && now >= this.actionEndsAt) {
      this.finishAction(now, true);
    }

    this.updateSprite(now);
    this.move(now, dt);
    this.render();

    this.raf = requestAnimationFrame(this.loop);
  };
}

function bindSettingsPanel(initialSettings, pet) {
  let settings = normalizeReminderMode({
    ...structuredClone(DEFAULTS),
    ...initialSettings,
    reminders: normalizeReminders(initialSettings.reminders || initialSettings.messages),
  });

  const inputs = [
    "petWidth",
    "petHeight",
    "startX",
    "bottomGap",
    "movementSpeed",
    "messageInterval",
    "messageDuration",
    "sleepInterval",
    "sleepDuration",
    "bubbleScale",
    "bubbleXOffset",
    "bubbleYOffset",
    "zzzXOffset",
    "zzzYOffset",
  ];

  let reminderIdSeed = 0;

  function syncOutputs() {
    inputs.forEach((id) => {
      const input = dom[id];
      if (outputs[id]) outputs[id].textContent = formatOutput(id, input.value);
    });
  }

  function getReminderInputs() {
    return [...dom.remindersList.querySelectorAll("[data-reminder-input]")];
  }

  function readRemindersFromUI() {
    const reminders = getReminderInputs()
      .map((input) => input.value.trim())
      .filter(Boolean);
    return normalizeReminders(reminders);
  }

  function readFromInputs() {
    return normalizeReminderMode({
      ...settings,
      petWidth: Number(dom.petWidth.value),
      petHeight: Number(dom.petHeight.value),
      startX: Number(dom.startX.value),
      bottomGap: Number(dom.bottomGap.value),
      movementSpeed: Number(dom.movementSpeed.value),
      messageInterval: Number(dom.messageInterval.value),
      messageDuration: Number(dom.messageDuration.value),
      sleepInterval: Number(dom.sleepInterval.value),
      sleepDuration: Number(dom.sleepDuration.value),
      bubbleScale: Number(dom.bubbleScale.value),
      bubbleXOffset: Number(dom.bubbleXOffset.value),
      bubbleYOffset: Number(dom.bubbleYOffset.value),
      zzzXOffset: Number(dom.zzzXOffset.value),
      zzzYOffset: Number(dom.zzzYOffset.value),
      remindersEnabled: dom.remindersEnabled.checked,
      sleepEnabled: dom.sleepEnabled.checked,
      randomReminderMode: dom.randomReminderMode.checked,
      sequentialReminderMode: dom.sequentialReminderMode.checked,
      reminders: readRemindersFromUI(),
    });
  }

  function applyFromInputs() {
    settings = readFromInputs();
    pet.applySettings(settings);
    saveSettings(settings);
    syncOutputs();
  }

  function createReminderRow(value, index) {
    const row = document.createElement("div");
    row.className = "reminder-row";
    row.dataset.reminderId = `${Date.now()}-${reminderIdSeed += 1}`;
    const input = document.createElement("input");
    input.className = "reminder-row__input";
    input.type = "text";
    input.dataset.reminderInput = "true";
    input.value = createReminderValue(value);
    input.placeholder = "Enter reminder text";
    input.spellcheck = false;

    const deleteButton = document.createElement("button");
    deleteButton.className = "icon-button reminder-row__delete";
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", "Delete reminder");
    deleteButton.textContent = "×";

    row.append(input, deleteButton);

    input.addEventListener("input", () => {
      settings = readFromInputs();
      pet.applySettings(settings);
      saveSettings(settings);
      syncOutputs();
    });

    deleteButton.addEventListener("click", () => {
      const current = readRemindersFromUI();
      current.splice(index, 1);
      settings = normalizeReminderMode({
        ...settings,
        reminders: normalizeReminders(current),
      });
      renderReminderList(settings.reminders);
      pet.applySettings(settings);
      saveSettings(settings);
      syncOutputs();
    });

    return row;
  }

  function renderReminderList(reminders) {
    const list = normalizeReminders(reminders);
    dom.remindersList.innerHTML = "";
    list.forEach((reminder, index) => {
      dom.remindersList.appendChild(createReminderRow(reminder, index));
    });
  }

  function loadIntoInputs(next) {
    dom.petWidth.value = next.petWidth;
    dom.petHeight.value = next.petHeight;
    dom.startX.value = next.startX;
    dom.bottomGap.value = next.bottomGap;
    dom.movementSpeed.value = next.movementSpeed;
    dom.messageInterval.value = next.messageInterval;
    dom.messageDuration.value = next.messageDuration;
    dom.sleepInterval.value = next.sleepInterval;
    dom.sleepDuration.value = next.sleepDuration;
    dom.bubbleScale.value = next.bubbleScale;
    dom.bubbleXOffset.value = next.bubbleXOffset;
    dom.bubbleYOffset.value = next.bubbleYOffset;
    dom.zzzXOffset.value = next.zzzXOffset;
    dom.zzzYOffset.value = next.zzzYOffset;
    dom.remindersEnabled.checked = next.remindersEnabled;
    dom.sleepEnabled.checked = next.sleepEnabled;
    dom.randomReminderMode.checked = next.randomReminderMode;
    dom.sequentialReminderMode.checked = next.sequentialReminderMode;
    renderReminderList(next.reminders);
    syncOutputs();
  }

  function open() {
    dom.settingsBackdrop.classList.add("settings-backdrop--visible");
    dom.settingsPanel.classList.add("settings-panel--visible");
    dom.settingsBackdrop.setAttribute("aria-hidden", "false");
    dom.settingsPanel.setAttribute("aria-hidden", "false");
  }

  function close() {
    dom.settingsBackdrop.classList.remove("settings-backdrop--visible");
    dom.settingsPanel.classList.remove("settings-panel--visible");
    dom.settingsBackdrop.setAttribute("aria-hidden", "true");
    dom.settingsPanel.setAttribute("aria-hidden", "true");
  }

  inputs.forEach((id) => {
    dom[id].addEventListener("input", applyFromInputs);
  });

  dom.remindersEnabled.addEventListener("change", applyFromInputs);
  dom.sleepEnabled.addEventListener("change", applyFromInputs);

  dom.randomReminderMode.addEventListener("change", () => {
    if (dom.randomReminderMode.checked) {
      dom.sequentialReminderMode.checked = false;
    } else if (!dom.sequentialReminderMode.checked) {
      dom.sequentialReminderMode.checked = true;
    }
    applyFromInputs();
  });

  dom.sequentialReminderMode.addEventListener("change", () => {
    if (dom.sequentialReminderMode.checked) {
      dom.randomReminderMode.checked = false;
    } else if (!dom.randomReminderMode.checked) {
      dom.randomReminderMode.checked = true;
    }
    applyFromInputs();
  });

  dom.addReminder.addEventListener("click", () => {
    const reminders = readRemindersFromUI();
    reminders.push("new reminder");
    settings = normalizeReminderMode({
      ...settings,
      reminders,
    });
    renderReminderList(settings.reminders);
    pet.applySettings(settings);
    saveSettings(settings);
    syncOutputs();

    const inputs = getReminderInputs();
    const lastInput = inputs[inputs.length - 1];
    lastInput?.focus();
    lastInput?.select();
  });

  dom.closeSettings.addEventListener("click", close);
  dom.closeSettingsFooter.addEventListener("click", close);
  dom.settingsBackdrop.addEventListener("click", close);
  dom.saveSettings.addEventListener("click", () => {
    saveSettings(settings);
    close();
  });
  dom.resetSettings.addEventListener("click", () => {
    settings = structuredClone(DEFAULTS);
    settings = normalizeReminderMode(settings);
    loadIntoInputs(settings);
    pet.applySettings(settings);
    saveSettings(settings);
    syncOutputs();
  });

  return { open, close, loadIntoInputs };
}

let settings = loadSettings();

function initialize() {
  const pet = new DesktopPet({
    mount: dom.petLayer,
    settings,
    onOpenSettings: () => settingsUI.open(),
  });

  const settingsUI = bindSettingsPanel(settings, pet);
  settingsUI.loadIntoInputs(settings);

  dom.stage.addEventListener("dblclick", () => settingsUI.open());

  pet.start();
}

initialize();

(function () {
  "use strict";

  const calendarApi = window.AdventCalendar;
  const surprises = window.AdventSurprises || [];

  if (!calendarApi || !Array.isArray(surprises) || surprises.length !== 24) {
    // Falla de carga de scripts.
    return;
  }

  const { ADVENT_CONFIG, getUnlockedDay, getDaysUntilChristmas, getPhraseByDay, getPhraseForDate, getDayState } = calendarApi;

  ADVENT_CONFIG.adminMode = new URLSearchParams(window.location.search).get("preview") === "1";
  const STORAGE_KEY = `advent-progress-${ADVENT_CONFIG.year}`;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = loadState();

  const refs = {
    calendarGrid: document.getElementById("calendar-grid"),
    finalDaySlot: document.getElementById("final-day-slot"),
    progressText: document.getElementById("progress-text"),
    progressBar: document.getElementById("progress-bar"),
    countdownValue: document.getElementById("countdown-value"),
    dailyPhrase: document.getElementById("daily-phrase"),
    unlockStatus: document.getElementById("unlock-status"),
    audio: document.getElementById("ambient-audio"),
    modal: document.getElementById("surprise-modal"),
    modalClose: document.getElementById("modal-close"),
    modalDay: document.getElementById("modal-day"),
    modalTitle: document.getElementById("modal-title"),
    modalContent: document.getElementById("modal-content"),
    snowCanvas: document.getElementById("snow-canvas"),
    previewPanel: document.getElementById("preview-panel"),
    previewDay: document.getElementById("preview-day"),
    previewDayOutput: document.getElementById("preview-day-output"),
    previewReset: document.getElementById("preview-reset"),
    musicPanel: document.getElementById("music-panel"),
    spotifyPlayer: document.getElementById("spotify-player"),
    localPlayer: document.getElementById("local-player"),
    musicPrev: document.getElementById("music-prev"),
    musicPlay: document.getElementById("music-play"),
    musicNext: document.getElementById("music-next"),
    musicVolume: document.getElementById("music-volume")
  };

  let unlockedDay = getEffectiveUnlockedDay();
  let generatedAudioContext = null;
  let generatedAudioNodes = null;
  let localTrackIndex = 0;
  let localAudioFailed = false;

  init();

  function init() {
    configureAudio();
    renderStats();
    renderCalendar();
    bindGlobalEvents();
    bindPreviewEvents();
    startDateRefresh();
    startSnow();
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return {
          openedDays: [],
          day7Revealed: 0,
          day10Choice: null,
          day18Choice: null,
          unlockedThrough: 0
        };
      }

      const parsed = JSON.parse(raw);
      return {
        openedDays: Array.isArray(parsed.openedDays) ? parsed.openedDays : [],
        day7Revealed: Number.isInteger(parsed.day7Revealed) ? parsed.day7Revealed : 0,
        day10Choice: Number.isInteger(parsed.day10Choice) ? parsed.day10Choice : null,
        day18Choice: typeof parsed.day18Choice === "string" ? parsed.day18Choice : null,
        unlockedThrough: Number.isInteger(parsed.unlockedThrough) ? parsed.unlockedThrough : 0
      };
    } catch (error) {
      return {
        openedDays: [],
        day7Revealed: 0,
        day10Choice: null,
        day18Choice: null,
        unlockedThrough: 0
      };
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getEffectiveUnlockedDay() {
    const realUnlocked = getUnlockedDay(new Date(), ADVENT_CONFIG);

    if (!ADVENT_CONFIG.adminMode) {
      return Math.min(ADVENT_CONFIG.totalDays, realUnlocked);
    }

    return realUnlocked;
  }

  function renderStats() {
    unlockedDay = getEffectiveUnlockedDay();
    const discovered = state.openedDays.filter((day) => day <= unlockedDay).length;
    const progressPercent = Math.min(100, (discovered / ADVENT_CONFIG.totalDays) * 100);
    const countdown = getDaysUntilChristmas(new Date(), ADVENT_CONFIG);

    refs.progressText.textContent = `Has descubierto ${discovered} de ${ADVENT_CONFIG.totalDays} sorpresas`;
    refs.progressBar.style.width = `${progressPercent}%`;

    if (countdown > 0) {
      refs.countdownValue.textContent = `${countdown} dias para Navidad`;
    } else {
      refs.countdownValue.textContent = "Navidad ya esta aqui";
    }

    if (ADVENT_CONFIG.adminMode) {
      refs.dailyPhrase.textContent = getPhraseByDay(unlockedDay);
    } else {
      refs.dailyPhrase.textContent = getPhraseForDate(new Date());
    }

    if (ADVENT_CONFIG.adminMode) {
      refs.unlockStatus.textContent = `Modo admin activo: desbloqueado hasta el dia ${unlockedDay}.`;
    } else {
      refs.unlockStatus.textContent = `Hoy puedes abrir hasta el dia ${unlockedDay}.`;
    }
  }

  function renderCalendar() {
    refs.calendarGrid.innerHTML = "";
    refs.finalDaySlot.innerHTML = "";

    const openedSet = new Set(state.openedDays);

    surprises.forEach((item) => {
      const day = item.day;
      const dayState = getDayState(day, unlockedDay, openedSet);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `day-card ${dayState}`;
      card.setAttribute("role", "listitem");
      card.setAttribute("data-day", String(day));
      card.setAttribute("aria-label", getAriaLabel(day, dayState, item.title));

      const statusText = dayState === "locked"
        ? "Bloqueado"
        : dayState === "discovered"
          ? "Descubierto"
          : "Disponible";

      card.innerHTML = `
        <span class="day-number">${day}</span>
        <span class="day-state">${statusText}</span>
      `;

      if (day !== 24 && ADVENT_CONFIG.dayImages && ADVENT_CONFIG.dayImages.length >= 24) {
        applyIndividualPhoto(card, day);
      } else if (day !== 24 && ADVENT_CONFIG.mosaicImage) {
        applyMosaicSegment(card, day);
      }

      card.addEventListener("click", function () {
        handleDayClick(day, dayState, card);
      });

      if (day === 24) {
        card.classList.add("final-day");
        card.innerHTML = `
          <span class="final-number-block">
            <span class="day-number">24</span>
            <span class="day-state">${statusText}</span>
          </span>
          <span class="final-copy">
            <span class="final-eyebrow">La sorpresa principal</span>
            <strong>El ultimo dia</strong>
          </span>
          <img class="final-photo" src="${escapeAttribute(ADVENT_CONFIG.dayImages[23])}" alt="Foto del dia 24">
        `;
        refs.finalDaySlot.appendChild(card);
      } else {
        refs.calendarGrid.appendChild(card);
      }
    });
  }

  function getAriaLabel(day, dayState, title) {
    const map = {
      locked: "bloqueado",
      available: "disponible",
      discovered: "descubierto"
    };
    return `Dia ${day}: ${title}. Estado ${map[dayState] || "desconocido"}.`;
  }

  function handleDayClick(day, dayState, card) {
    if (dayState === "locked") {
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
      return;
    }

    markDiscovered(day);
    openModal(day);
  }

  function markDiscovered(day) {
    if (!state.openedDays.includes(day)) {
      state.openedDays.push(day);
      state.openedDays.sort((a, b) => a - b);
      saveState();
      renderStats();
      renderCalendar();
    }
  }

  function openModal(day) {
    const surprise = surprises.find((s) => s.day === day);
    if (!surprise) {
      return;
    }

    refs.modalDay.textContent = `Dia ${day}`;
    refs.modalTitle.textContent = surprise.title;

    const photo = ADVENT_CONFIG.dayImages && ADVENT_CONFIG.dayImages[day - 1]
      ? ADVENT_CONFIG.dayImages[day - 1]
      : "";

    refs.modalContent.innerHTML = `
      <div class="surprise-layout ${day === 24 ? "surprise-layout-final" : ""}">
        ${photo ? `
          <aside class="surprise-photo-wrap">
            <img class="surprise-photo" src="${escapeAttribute(photo)}" alt="Foto del dia ${day}">
          </aside>
        ` : ""}
        <div class="surprise-body">
          ${surprise.redeemNote ? `<p class="voucher-validity">${escapeHtml(surprise.redeemNote)}</p>` : ""}
          ${renderSurpriseHtml(surprise)}
        </div>
      </div>
    `;

    refs.modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    refs.modalClose.focus();

    bindSurpriseInteractions(surprise);
    if (day === 24) {
      launchConfetti();
    }
  }

  function closeModal() {
    refs.modal.classList.add("hidden");
    document.body.style.overflow = "";
    refs.modalContent.innerHTML = "";
  }

  function startDateRefresh() {
    window.setInterval(function () {
      const nextUnlockedDay = getEffectiveUnlockedDay();
      if (nextUnlockedDay !== unlockedDay) {
        unlockedDay = nextUnlockedDay;
        renderStats();
        renderCalendar();
      }
    }, 60000);

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) {
        unlockedDay = getEffectiveUnlockedDay();
        renderStats();
        renderCalendar();
      }
    });
  }

  function bindPreviewEvents() {
    if (!refs.previewPanel) {
      return;
    }

    if (ADVENT_CONFIG.adminMode) {
      refs.previewPanel.classList.remove("hidden");

      if (refs.previewDay) {
        refs.previewDay.value = String(ADVENT_CONFIG.adminUnlockDay);
        refs.previewDay.addEventListener("input", function () {
          const day = Number(refs.previewDay.value);
          ADVENT_CONFIG.adminUnlockDay = day;
          unlockedDay = day;

          if (refs.previewDayOutput) {
            refs.previewDayOutput.value = String(day);
            refs.previewDayOutput.textContent = String(day);
          }

          renderStats();
          renderCalendar();
        });
      }

      if (refs.previewReset) {
        refs.previewReset.addEventListener("click", function () {
          localStorage.removeItem(STORAGE_KEY);
          state.openedDays = [];
          state.day7Revealed = 0;
          state.day10Choice = null;
          state.day18Choice = null;
          state.unlockedThrough = 0;
          saveState();
          renderStats();
          renderCalendar();
        });
      }
    } else {
      refs.previewPanel.classList.add("hidden");
    }

    if (refs.previewDayOutput) {
      refs.previewDayOutput.value = String(ADVENT_CONFIG.adminUnlockDay);
      refs.previewDayOutput.textContent = String(ADVENT_CONFIG.adminUnlockDay);
    }
  }

  function applyIndividualPhoto(card, day) {
    const image = ADVENT_CONFIG.dayImages[day - 1];
    if (!image) {
      return;
    }

    card.style.backgroundImage = `linear-gradient(rgba(35, 17, 17, 0.04), rgba(35, 17, 17, 0.58)), url("${image}")`;
    card.style.backgroundSize = "cover";
    card.style.backgroundColor = "#d8c8b2";
    card.style.backgroundPosition = "center";
    card.style.backgroundRepeat = "no-repeat";
    card.classList.add("photo-piece");
  }

  function applyMosaicSegment(card, day) {
    const column = (day - 1) % 6;
    const row = Math.floor((day - 1) / 6);
    card.style.backgroundImage = `linear-gradient(rgba(35, 17, 17, 0.12), rgba(35, 17, 17, 0.42)), url("${ADVENT_CONFIG.mosaicImage}")`;
    card.style.backgroundSize = "600% 400%";
    card.style.backgroundPosition = `${column * 20}% ${row * 33.333}%`;
    card.style.backgroundRepeat = "no-repeat";
    card.classList.add("mosaic-piece");
  }

  function bindGlobalEvents() {
    refs.modalClose.addEventListener("click", closeModal);

    refs.modal.addEventListener("click", function (event) {
      const target = event.target;
      if (target && target.getAttribute("data-close-modal") === "true") {
        closeModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !refs.modal.classList.contains("hidden")) {
        closeModal();
      }
    });

    if (refs.musicVolume) {
      refs.musicVolume.addEventListener("input", function () {
        refs.audio.volume = Number(refs.musicVolume.value);
      });
    }

    if (refs.musicPrev) {
      refs.musicPrev.addEventListener("click", function () {
        playAdjacentTrack(-1);
      });
    }

    if (refs.musicNext) {
      refs.musicNext.addEventListener("click", function () {
        playAdjacentTrack(1);
      });
    }

    if (refs.musicPlay) {
      refs.musicPlay.addEventListener("click", toggleMusic);
    }
  }

  function configureAudio() {
    const spotifyUrl = ADVENT_CONFIG.audio.spotifyUrl || "";
    const embedUrl = spotifyUrl ? getSpotifyEmbedUrl(spotifyUrl) : "";
    const playlist = Array.isArray(ADVENT_CONFIG.audio.playlist) ? ADVENT_CONFIG.audio.playlist : [];
    const track = ADVENT_CONFIG.audio.ambientTrack || "";

    refs.spotifyPlayer.classList.add("hidden");
    refs.localPlayer.classList.add("hidden");
    refs.audio.addEventListener("error", function () {
      localAudioFailed = true;
    }, { once: true });

    if (spotifyUrl) {
      if (embedUrl) {
        refs.spotifyPlayer.innerHTML = `
          <iframe style="border-radius:12px" src="${embedUrl}" width="100%" height="352" frameBorder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Reproductor de Spotify"></iframe>
          <a class="spotify-open-link" href="${escapeAttribute(spotifyUrl)}" target="_blank" rel="noopener noreferrer">Abrir en Spotify para cambiar cancion</a>
        `;
        refs.spotifyPlayer.classList.remove("hidden");
      }
    } else if (playlist.length) {
      refs.localPlayer.classList.remove("hidden");
      refs.audio.volume = 0.42;
      loadLocalTrack(0);
    } else if (track) {
      refs.audio.src = track;
      refs.audio.volume = 0.42;
    } else {
      refs.audio.removeAttribute("src");
    }

    refs.audio.addEventListener("ended", function () {
      if (Array.isArray(ADVENT_CONFIG.audio.playlist) && ADVENT_CONFIG.audio.playlist.length) {
        playAdjacentTrack(1);
      }
    });

    if (spotifyUrl && embedUrl) {
    } else if (playlist.length) {
    } else {
    }
  }

  function getSpotifyEmbedUrl(url) {
    const match = url.match(/open\.spotify\.com\/(playlist|album|track)\/([a-zA-Z0-9]+)/);
    if (!match) {
      return "";
    }

    return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator`;
  }

  function loadLocalTrack(index) {
    const playlist = ADVENT_CONFIG.audio.playlist;
    if (!Array.isArray(playlist) || !playlist.length) {
      return;
    }

    localTrackIndex = (index + playlist.length) % playlist.length;
    const track = playlist[localTrackIndex];
    refs.audio.src = typeof track === "string" ? track : track.url;
    refs.audio.volume = refs.musicVolume ? Number(refs.musicVolume.value) : 0.42;
    refs.audio.load();

  }

  async function playAdjacentTrack(direction) {
    const playlist = ADVENT_CONFIG.audio.playlist;
    if (!Array.isArray(playlist) || !playlist.length) {
      return;
    }

    loadLocalTrack(localTrackIndex + direction);
    try {
      await refs.audio.play();
      if (refs.musicPlay) {
        refs.musicPlay.textContent = "Pausar";
      }
    } catch (error) {
    }
  }

  function createGeneratedAmbient() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      throw new Error("Web Audio no disponible");
    }

    generatedAudioContext = generatedAudioContext || new AudioContext();

    const context = generatedAudioContext;
    const masterGain = context.createGain();
    const lowPass = context.createBiquadFilter();
    const lfo = context.createOscillator();
    const lfoGain = context.createGain();

    masterGain.gain.value = 0.08;
    lowPass.type = "lowpass";
    lowPass.frequency.value = 620;

    lfo.type = "sine";
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 0.006;
    lfo.connect(lfoGain);
    lfoGain.connect(masterGain.gain);

    const frequencies = [110, 164.81, 220];
    frequencies.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = index === 0 ? "sine" : "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.value = index === 0 ? 0.28 : 0.1;
      oscillator.connect(gain);
      gain.connect(lowPass);
      oscillator.start();
      if (!generatedAudioNodes) {
        generatedAudioNodes = {};
      }
      generatedAudioNodes[`oscillator${index}`] = oscillator;
    });

    lfo.start();
    lowPass.connect(masterGain);
    masterGain.connect(context.destination);

    generatedAudioNodes = {
      ...(generatedAudioNodes || {}),
      masterGain,
      lowPass,
      lfo,
      lfoGain
    };

    return context;
  }

  async function toggleMusic() {
    if (ADVENT_CONFIG.audio.spotifyUrl) {
      return;
    }

    if (generatedAudioContext && generatedAudioContext.state === "running") {
      await generatedAudioContext.suspend();
      if (refs.musicPlay) {
        refs.musicPlay.textContent = "Reproducir";
      }
      return;
    }

    if (!refs.audio.paused) {
      if (Array.isArray(ADVENT_CONFIG.audio.playlist) && ADVENT_CONFIG.audio.playlist.length) {
        refs.audio.pause();
      } else if (ADVENT_CONFIG.audio.ambientTrack) {
        refs.audio.pause();
      } else if (generatedAudioNodes && generatedAudioNodes.masterGain && generatedAudioContext) {
        await generatedAudioContext.suspend();
      }

      if (refs.musicPlay) {
        refs.musicPlay.textContent = "Reproducir";
      }
      return;
    }

    try {
      if (Array.isArray(ADVENT_CONFIG.audio.playlist) && ADVENT_CONFIG.audio.playlist.length && !localAudioFailed) {
        refs.audio.volume = refs.musicVolume ? Number(refs.musicVolume.value) : 0.42;
        await refs.audio.play();
      } else if (ADVENT_CONFIG.audio.ambientTrack) {
        refs.audio.volume = refs.musicVolume ? Number(refs.musicVolume.value) : 0.42;
        await refs.audio.play();
      } else {
        const context = generatedAudioNodes ? generatedAudioContext : createGeneratedAmbient();
        await context.resume();
      }

      if (refs.musicPlay) {
        refs.musicPlay.textContent = "Pausar";
      }
    } catch (error) {
      localAudioFailed = true;
      const context = generatedAudioNodes ? generatedAudioContext : createGeneratedAmbient();
      await context.resume();
      if (refs.musicPlay) {
        refs.musicPlay.textContent = "Pausar";
      }
      console.error("No se pudo reproducir el audio:", error);
    }
  }

  function renderSurpriseHtml(item) {
    const intro = `<p>${escapeHtml(item.intro || "")}</p>`;

    if (item.memory) {
      return `${intro}
        <article class="future-letter"><p>${escapeHtml(item.memory)}</p></article>`;
    }

    switch (item.day) {
      case 1:
        return `${intro}
          <div class="card-block">
            ${item.letter.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          </div>`;

      case 2:
        return `${intro}
          <div class="card-block">
            <p><strong>Enlace Spotify</strong></p>
            <p>${item.spotifyUrl ? `<a href="${escapeAttribute(item.spotifyUrl)}" target="_blank" rel="noopener noreferrer">Abrir playlist</a>` : "Olivia Rodrigo, Gracie Abrams, Lana del Rey, The Weeknd y Chappell Roan: una banda sonora para acompañar estas fiestas."}</p>
            <p><strong>Pista del mensaje secreto:</strong> ${escapeHtml(item.secretMessageHint)}</p>
          </div>`;

      case 3:
        return renderQuiz(item.quiz, "quiz-day3", "Enviar respuestas", "quiz-day3-result");

      case 4:
        return `${intro}
          <div class="ticket">
            <h4 class="small-title">Vale canjeable</h4>
            <p>${escapeHtml(item.voucherText)}</p>
            <p class="status-note">Valido durante todo el invierno.</p>
          </div>`;

      case 5:
        return `${intro}
          <div class="card-block">
            <p><strong>Acertijo:</strong> ${escapeHtml(item.riddleQuestion)}</p>
            <label for="riddle-answer" class="hidden">Respuesta</label>
            <input id="riddle-answer" class="input" type="text" placeholder="Escribe tu respuesta" />
            <button id="riddle-submit" class="inline-action" type="button">Comprobar</button>
            <p id="riddle-feedback" class="status-note"></p>
          </div>`;

      case 6:
        return `${intro}
          <div class="card-block">
            <p>${escapeHtml(item.moviePlaceholder)}</p>
          </div>`;

      case 7:
        return `${intro}
          <div class="card-block">
            <ol id="reasons-list" class="reason-list"></ol>
            <button id="reveal-reason" class="inline-action" type="button">Revelar siguiente razon</button>
          </div>`;

      case 8:
        return `${intro}
          <div class="card-block">
            <p>${escapeHtml(item.audioNote)}</p>
            ${item.audioUrl ? `<audio controls src="${escapeAttribute(item.audioUrl)}"></audio>` : "<p class=\"status-note\">Cuando canjees este vale, te grabaré un audio navideño para que puedas escucharlo cuando quieras.</p>"}
          </div>`;

      case 9:
        return `${intro}
          <div class="map-point-list">
            ${item.points.map((point, index) => `
              <article class="map-point">
                <h4 class="small-title">Punto ${index + 1}: ${escapeHtml(point.name)}</h4>
                <p><strong>Fecha:</strong> ${escapeHtml(point.date)}</p>
                <p>${escapeHtml(point.story)}</p>
                ${point.image ? `<img src="${escapeAttribute(point.image)}" alt="Recuerdo ${index + 1}" style="max-width:100%;border-radius:10px;">` : ""}
              </article>
            `).join("")}
          </div>`;

      case 10:
        return `${intro}
          <div class="grid-3">
            ${item.rewards.map((reward, index) => `
              <article class="choice-card">
                <h4 class="small-title">Opcion ${index + 1}</h4>
                <p>${escapeHtml(reward)}</p>
                <button class="inline-action reward-btn" data-reward-index="${index}" type="button">Elegir</button>
              </article>
            `).join("")}
          </div>
          <p id="reward-result" class="status-note"></p>`;

      case 11:
        return `${intro}${renderQuiz(item.trivia, "quiz-day11", "Enviar trivial", "quiz-day11-result")}`;

      case 12:
        return `${intro}
          <div class="card-block">
            <p><strong>Reto:</strong> ${escapeHtml(item.challenge)}</p>
            <p class="status-note">Consejo: tomad la foto el mismo dia para que tenga mas magia.</p>
          </div>`;

      case 13:
        return `${intro}
          <div class="grid-3">
            ${item.predictions.map((prediction) => `<div class="choice-card"><p>${escapeHtml(prediction)}</p></div>`).join("")}
          </div>`;

      case 14:
        return `${intro}
          <article class="future-letter">
            <p>${escapeHtml(item.futureLetter)}</p>
          </article>`;

      case 15:
        return `${intro}
          <div class="grid-3">
            ${item.wishes.map((wish, i) => `<div class="choice-card"><h4 class="small-title">Deseo ${i + 1}</h4><p>${escapeHtml(wish)}</p></div>`).join("")}
          </div>`;

      case 16:
        return `${intro}
          ${renderImageSlot(item.imageUrl, item.imageCaption, "Sorpresa personalizada")}`;

      case 17:
        return `${intro}
          <div class="ticket">
            <h4 class="small-title">Vale de cena casera</h4>
            <p>${escapeHtml(item.menuPlaceholder)}</p>
          </div>`;

      case 18:
        return `${intro}
          <div class="grid-3">
            ${item.decisions.map((d) => `
              <article class="choice-card">
                <h4 class="small-title">${escapeHtml(d.label)}</h4>
                <button class="inline-action decision-btn" data-decision-id="${escapeAttribute(d.id)}" type="button">Elegir camino</button>
              </article>
            `).join("")}
          </div>
          <p id="decision-result" class="status-note"></p>`;

      case 19:
        return `${intro}
          <article class="future-letter">
            <p>${escapeHtml(item.specialLetter)}</p>
          </article>`;

      case 20:
        return `${intro}
          <div class="card-block">
            <p>${escapeHtml(item.giftMessage)}</p>
          </div>`;

      case 21:
        return `${intro}
          <div class="kit-list">
            ${item.kitItems.map((k) => `<div class="kit-item">${escapeHtml(k)}</div>`).join("")}
          </div>`;

      case 22:
        return `${intro}
          ${renderImageSlot(item.giftPhoto, item.giftDescription, "Regalo util")}`;

      case 23:
        return `${intro}
          <div class="grid-2">
            ${item.memoryItems.map((memory, idx) => `<div class="choice-card"><h4 class="small-title">Recuerdo ${idx + 1}</h4><p>${escapeHtml(memory)}</p></div>`).join("")}
          </div>`;

      case 24:
        return `${intro}
          <section class="day24-panel">
            <div class="confetti-layer" id="confetti-layer"></div>
            <h4 class="small-title">Final de calendario</h4>
            <p>${escapeHtml(item.finalMessage)}</p>
            <div class="ticket"><h4 class="small-title">Vale para el día 25</h4><p>${escapeHtml(item.voucherText)}</p></div>
            <article class="future-letter"><p>${escapeHtml(item.closingLetter)}</p></article>
            ${renderImageSlot(item.mainGiftPhoto, item.mainGiftDescription, "Regalo principal")}
          </section>`;

      default:
        return `<p>Contenido no disponible.</p>`;
    }
  }

  function renderQuiz(questions, formId, buttonText, resultId) {
    const blocks = questions.map((question, qIndex) => {
      const options = question.options.map((option, oIndex) => `
        <label style="display:block;margin-top:6px;">
          <input type="radio" name="${formId}-q-${qIndex}" value="${oIndex}"> ${escapeHtml(option)}
        </label>
      `).join("");

      return `
        <article class="card-block">
          <p><strong>${qIndex + 1}. ${escapeHtml(question.q)}</strong></p>
          ${options}
        </article>
      `;
    }).join("");

    return `
      <form id="${formId}">
        ${blocks}
        <button class="inline-action" type="submit">${buttonText}</button>
      </form>
      <p id="${resultId}" class="status-note"></p>
    `;
  }

  function renderImageSlot(url, caption, alt) {
    if (url) {
      return `
        <div class="card-block">
          <img src="${escapeAttribute(url)}" alt="${escapeAttribute(alt)}" style="max-width:100%;border-radius:12px;">
          <p>${escapeHtml(caption)}</p>
        </div>
      `;
    }

    return `
      <div class="placeholder-media">
        <p>${escapeHtml(caption)}</p>
      </div>
    `;
  }

  function bindSurpriseInteractions(item) {
    if (item.day === 3) {
      bindQuizSubmit(item.quiz, "quiz-day3", "quiz-day3-result", item.successMessage);
    }

    if (item.day === 5) {
      const input = document.getElementById("riddle-answer");
      const submit = document.getElementById("riddle-submit");
      const feedback = document.getElementById("riddle-feedback");

      if (input && submit && feedback) {
        submit.addEventListener("click", function () {
          const value = (input.value || "").trim().toLowerCase();
          const expected = (item.riddleAnswer || "").trim().toLowerCase();
          if (!value) {
            feedback.textContent = "Escribe una respuesta para intentarlo.";
            return;
          }

          if (value === expected) {
            feedback.textContent = item.riddleReveal;
          } else {
            feedback.textContent = "Casi. Intenta otra vez.";
          }
        });
      }
    }

    if (item.day === 7) {
      const list = document.getElementById("reasons-list");
      const button = document.getElementById("reveal-reason");

      if (list && button) {
        renderReasons(item.reasons, list, button);
        button.addEventListener("click", function () {
          if (state.day7Revealed < item.reasons.length) {
            state.day7Revealed += 1;
            saveState();
            renderReasons(item.reasons, list, button);
          }
        });
      }
    }

    if (item.day === 10) {
      const buttons = document.querySelectorAll(".reward-btn");
      const result = document.getElementById("reward-result");

      if (result) {
        if (state.day10Choice !== null) {
          result.textContent = `Ya elegiste la opcion ${state.day10Choice + 1}: ${item.rewards[state.day10Choice]}`;
        }
      }

      buttons.forEach((button) => {
        button.addEventListener("click", function () {
          const raw = button.getAttribute("data-reward-index");
          const index = raw === null ? NaN : Number(raw);
          if (Number.isNaN(index)) {
            return;
          }

          if (state.day10Choice !== null) {
            if (result) {
              result.textContent = `Ya habias elegido la opcion ${state.day10Choice + 1}.`;
            }
            return;
          }

          state.day10Choice = index;
          saveState();
          if (result) {
            result.textContent = `Elegiste la opcion ${index + 1}: ${item.rewards[index]}`;
          }
        });
      });
    }

    if (item.day === 11) {
      bindQuizSubmit(item.trivia, "quiz-day11", "quiz-day11-result", item.ending);
    }

    if (item.day === 18) {
      const buttons = document.querySelectorAll(".decision-btn");
      const result = document.getElementById("decision-result");

      if (result && state.day18Choice) {
        const selected = item.decisions.find((d) => d.id === state.day18Choice);
        if (selected) {
          result.textContent = selected.result;
        }
      }

      buttons.forEach((button) => {
        button.addEventListener("click", function () {
          const id = button.getAttribute("data-decision-id");
          if (!id) {
            return;
          }

          const selected = item.decisions.find((d) => d.id === id);
          if (!selected) {
            return;
          }

          state.day18Choice = id;
          saveState();
          if (result) {
            result.textContent = selected.result;
          }
        });
      });
    }
  }

  function bindQuizSubmit(questions, formId, resultId, endingMessage) {
    const form = document.getElementById(formId);
    const result = document.getElementById(resultId);
    if (!form || !result) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      let score = 0;
      let answered = 0;

      questions.forEach((question, qIndex) => {
        const selected = form.querySelector(`input[name=\"${formId}-q-${qIndex}\"]:checked`);
        if (!selected) {
          return;
        }

        answered += 1;
        if (Number(selected.value) === question.answerIndex) {
          score += 1;
        }
      });

      if (answered < questions.length) {
        result.textContent = "Responde todas las preguntas para ver el resultado.";
        return;
      }

      result.textContent = `Puntuacion: ${score}/${questions.length}. ${endingMessage}`;
    });
  }

  function renderReasons(reasons, list, button) {
    const revealed = Math.min(state.day7Revealed, reasons.length);
    list.innerHTML = reasons.slice(0, revealed).map((r) => `<li>${escapeHtml(r)}</li>`).join("");

    if (revealed >= reasons.length) {
      button.disabled = true;
      button.textContent = "Todas las razones reveladas";
    } else {
      button.disabled = false;
      button.textContent = "Revelar siguiente razon";
    }
  }

  function launchConfetti() {
    if (reducedMotion) {
      return;
    }

    const layer = document.getElementById("confetti-layer");
    if (!layer) {
      return;
    }

    layer.innerHTML = "";
    const total = 36;

    for (let i = 0; i < total; i += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.animationDelay = `${Math.random() * 0.9}s`;
      piece.style.background = Math.random() > 0.5 ? "#d4a55b" : "#f6deaf";
      layer.appendChild(piece);
    }
  }

  function startSnow() {
    const { enabled } = ADVENT_CONFIG.snow;
    if (!enabled || reducedMotion || !refs.snowCanvas) {
      if (refs.snowCanvas) {
        refs.snowCanvas.style.display = "none";
      }
      return;
    }

    const canvas = refs.snowCanvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    let width = 0;
    let height = 0;

    const flakes = [];

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }

    function random(min, max) {
      return Math.random() * (max - min) + min;
    }

    function makeFlake(initial) {
      return {
        x: random(0, width),
        y: initial ? random(0, height) : -10,
        r: random(ADVENT_CONFIG.snow.minSize, ADVENT_CONFIG.snow.maxSize),
        speedY: random(ADVENT_CONFIG.snow.speedMin, ADVENT_CONFIG.snow.speedMax),
        speedX: random(-0.2, 0.25),
        alpha: random(0.4, 0.9)
      };
    }

    function initFlakes() {
      flakes.length = 0;
      for (let i = 0; i < ADVENT_CONFIG.snow.flakes; i += 1) {
        flakes.push(makeFlake(true));
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      flakes.forEach((flake, idx) => {
        flake.y += flake.speedY;
        flake.x += flake.speedX;

        if (flake.y > height + 10 || flake.x < -20 || flake.x > width + 20) {
          flakes[idx] = makeFlake(false);
          return;
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 247, 235, ${flake.alpha})`;
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }

    resize();
    initFlakes();
    draw();

    window.addEventListener("resize", function () {
      resize();
      initFlakes();
    });
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttribute(value) {
    return escapeHtml(value);
  }
})();


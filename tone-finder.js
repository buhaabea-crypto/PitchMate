// Set this to https://YOUR-VERCEL-PROJECT.vercel.app/api/tone when hosting the frontend elsewhere.
const TONE_API_URL = "https://pitchmate-eta.vercel.app/api/tone";

(() => {
  const words = {
    ru: {
      toneTitle: "Tone Finder", toneIntro: "Подберите отправную точку для гитарного звука по названию песни.",
      toneSong: "Исполнитель и песня", tonePlaceholder: "Например: Cigarettes After Sex - Apocalypse",
      toneExamples: "Попробуйте", tonePickups: "Датчики гитары", toneTuning: "Строй",
      toneFind: "Подобрать звук", toneLoading: "Подбираем звук…", toneGuitar: "Настройки гитары",
      tonePickup: "Позиция датчика", toneKnob: "Tone", toneVolume: "Volume", toneAmp: "Усилитель",
      toneChannel: "Канал", tonePedals: "Цепь педалей", toneNoPedals: "Педали не нужны",
      toneTips: "Советы по игре", toneCopy: "Скопировать настройки", toneCopied: "Настройки скопированы.",
      toneCopyError: "Не удалось скопировать настройки. Проверьте разрешение буфера обмена.",
      toneEmpty: "Введите исполнителя и название песни.", toneNetwork: "Не удалось получить настройки. Проверьте соединение и попробуйте ещё раз.",
      toneRate: "Сервис сейчас перегружен. Попробуйте позже.", toneInvalid: "Сервис вернул некорректный ответ. Попробуйте ещё раз.",
      toneUnavailable: "Сервис недоступен или не настроен. Проверьте конфигурацию API и попробуйте позже.",
      toneProviderKey: "Gemini отклонил запрос. Проверьте GEMINI_API_KEY: нужен ключ из Google AI Studio (начинается с AIza), без кавычек и пробелов.",
      toneConfig: "Укажите адрес развёрнутого API в TONE_API_URL.", toneStorage: "Кэш недоступен: результат не будет сохранён.",
      toneEstimate: "Настройки приблизительные и созданы ИИ; советы приведены на английском."
    },
    en: {
      toneTitle: "Tone Finder", toneIntro: "Find a starting point for your guitar tone by song.",
      toneSong: "Artist and song", tonePlaceholder: "For example: Cigarettes After Sex - Apocalypse",
      toneExamples: "Try an example", tonePickups: "Guitar pickups", toneTuning: "Tuning",
      toneFind: "Find tone", toneLoading: "Finding tone…", toneGuitar: "Guitar settings",
      tonePickup: "Pickup position", toneKnob: "Tone", toneVolume: "Volume", toneAmp: "Amplifier",
      toneChannel: "Channel", tonePedals: "Pedalboard", toneNoPedals: "No pedals needed",
      toneTips: "Playing tips", toneCopy: "Copy settings", toneCopied: "Settings copied.",
      toneCopyError: "Could not copy settings. Check clipboard permissions.",
      toneEmpty: "Enter an artist and song.", toneNetwork: "Could not get settings. Check your connection and try again.",
      toneRate: "The service is busy. Please try again later.", toneInvalid: "The service returned an invalid response. Please try again.",
      toneUnavailable: "The service is unavailable or not configured. Check the API configuration and try again later.",
      toneProviderKey: "Gemini rejected the request. Check GEMINI_API_KEY: use a Google AI Studio key (starts with AIza), without quotes or spaces.",
      toneConfig: "Set TONE_API_URL to the deployed API address.", toneStorage: "Cache unavailable: this result will not be saved.",
      toneEstimate: "These are approximate AI-generated settings."
    },
    kk: {
      toneTitle: "Tone Finder", toneIntro: "Ән атауы бойынша гитара дыбысына бастапқы баптаулар табыңыз.",
      toneSong: "Орындаушы және ән", tonePlaceholder: "Мысалы: Cigarettes After Sex - Apocalypse",
      toneExamples: "Мысалдар", tonePickups: "Гитара датчиктері", toneTuning: "Бұрау",
      toneFind: "Дыбысты табу", toneLoading: "Дыбыс ізделуде…", toneGuitar: "Гитара баптаулары",
      tonePickup: "Датчик орны", toneKnob: "Tone", toneVolume: "Volume", toneAmp: "Күшейткіш",
      toneChannel: "Арна", tonePedals: "Педальдар тізбегі", toneNoPedals: "Педаль қажет емес",
      toneTips: "Ойнау кеңестері", toneCopy: "Баптауларды көшіру", toneCopied: "Баптаулар көшірілді.",
      toneCopyError: "Көшіру мүмкін болмады. Алмасу буферінің рұқсатын тексеріңіз.",
      toneEmpty: "Орындаушы мен ән атауын енгізіңіз.", toneNetwork: "Баптауларды алу мүмкін болмады. Байланысты тексеріп, қайталаңыз.",
      toneRate: "Қызмет бос емес. Кейінірек қайталаңыз.", toneInvalid: "Қызмет қате жауап берді. Қайталап көріңіз.",
      toneUnavailable: "Қызмет қолжетімсіз немесе бапталмаған. API баптауларын тексеріп, кейінірек қайталаңыз.",
      toneProviderKey: "Gemini сұранысты қабылдамады. GEMINI_API_KEY тексеріңіз: Google AI Studio кілті (AIza-дан басталады), тырнақшасыз және бос орынсыз.",
      toneConfig: "TONE_API_URL ішінде жарияланған API мекенжайын көрсетіңіз.", toneStorage: "Кэш қолжетімсіз: нәтиже сақталмайды.",
      toneEstimate: "Баптаулар ЖИ арқылы шамамен жасалған; кеңестер ағылшын тілінде."
    }
  };
  Object.entries(words).forEach(([language, dictionary]) => Object.assign(translations[language], dictionary));
  const section = document.getElementById("toneSection");
  section.innerHTML = `
    <div class="section-heading"><div><div class="eyebrow">GUITAR / TONE</div><h2 data-i18n="toneTitle"></h2></div></div>
    <div class="tone-layout">
      <form id="toneForm" class="panel tone-form" novalidate>
        <p data-i18n="toneIntro"></p>
        <fieldset id="toneFields">
          <label for="toneSong" data-i18n="toneSong"></label>
          <input id="toneSong" type="text" maxlength="200" autocomplete="off" />
          <span class="tone-label" data-i18n="toneExamples"></span>
          <div class="tone-examples">
            <button type="button" class="tone-chip">Oasis - Supersonic</button>
            <button type="button" class="tone-chip">Slowdive - Alison</button>
            <button type="button" class="tone-chip">Cigarettes After Sex - K.</button>
            <button type="button" class="tone-chip">Arctic Monkeys - 505</button>
          </div>
          <div class="tone-selects">
            <label><span data-i18n="tonePickups"></span><select id="tonePickups"><option>Humbuckers</option><option>Single-coils</option></select></label>
            <label><span data-i18n="toneTuning"></span><select id="toneTuning"><option>Standard E</option><option>Drop D</option><option>D Standard</option><option>Drop B</option></select></label>
          </div>
          <button type="submit" class="button-primary tone-submit"><span class="tone-spinner" aria-hidden="true"></span><span id="toneSubmitText" data-i18n="toneFind"></span></button>
        </fieldset>
        <p id="toneStatus" class="tone-status" role="status" aria-live="polite"></p>
      </form>
      <article id="toneResult" class="panel tone-result" hidden>
        <div class="tone-result-heading"><h3 id="toneResultSong"></h3><span id="toneArchetype" class="tone-badge"></span></div>
        <p class="tone-disclaimer" data-i18n="toneEstimate"></p>
        <p id="toneContext" class="tone-context"></p>
        <div class="tone-result-grid">
          <div><h4 data-i18n="toneGuitar"></h4><div id="toneGuitar"></div></div>
          <div><h4 data-i18n="toneAmp"></h4><div id="toneAmp"></div></div>
        </div>
        <div><h4 data-i18n="tonePedals"></h4><div id="tonePedalboard" class="tone-pedalboard"></div></div>
        <div><h4 data-i18n="toneTips"></h4><p id="toneTips" class="tone-tips"></p></div>
        <button type="button" id="toneCopy" class="button-secondary" data-i18n="toneCopy"></button>
      </article>
    </div>`;
  const $ = (id) => document.getElementById(id);
  const form = $("toneForm");
  const fields = $("toneFields");
  const song = $("toneSong");
  const pickup = $("tonePickups");
  const tuning = $("toneTuning");
  const status = $("toneStatus");
  const resultElement = $("toneResult");
  let result = null;
  let selection = null;
  let statusKey = "";
  let busy = false;

  function setStatus(key) {
    statusKey = key;
    status.textContent = key ? t(key) : "";
  }
  function localize() {
    song.placeholder = t("tonePlaceholder");
    $("toneSubmitText").textContent = t(busy ? "toneLoading" : "toneFind");
    setStatus(statusKey);
    if (result) render();
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function row(container, label, value) {
    const line = el("div", "tone-row");
    line.append(el("span", "", label), el("strong", "", String(value)));
    container.append(line);
  }
  function meter(container, label, value) {
    const wrap = el("div", "tone-meter");
    row(wrap, label, `${value} / 10`);
    const track = el("div", "tone-meter-track");
    const fill = el("div", "tone-meter-fill");
    fill.style.width = `${value * 10}%`;
    track.append(fill);
    wrap.append(track);
    container.append(wrap);
  }
  function render() {
    $("toneResultSong").textContent = result.song;
    $("toneArchetype").textContent = result.archetype;
    $("toneContext").textContent = `${t("tonePickups")}: ${selection.pickups} · ${t("toneTuning")}: ${selection.tuning}`;
    const guitar = $("toneGuitar");
    guitar.replaceChildren();
    row(guitar, t("tonePickup"), result.guitar.pickup);
    meter(guitar, t("toneKnob"), result.guitar.tone_knob);
    meter(guitar, t("toneVolume"), result.guitar.volume_knob);
    const amp = $("toneAmp");
    amp.replaceChildren();
    row(amp, t("toneChannel"), result.amp.channel);
    ["gain", "bass", "mid", "treble", "reverb"].forEach((key) => meter(amp, key[0].toUpperCase() + key.slice(1), result.amp[key]));
    const board = $("tonePedalboard");
    board.replaceChildren();
    if (!result.pedals.length) board.append(el("p", "tone-tips", t("toneNoPedals")));
    result.pedals.forEach((pedal, index) => {
      if (index) board.append(el("span", "tone-arrow", "→"));
      const card = el("div", `tone-pedal tone-pedal-${pedal.type}`);
      card.append(el("span", "tone-pedal-type", pedal.type), el("strong", "", pedal.name), el("p", "", pedal.settings));
      board.append(card);
    });
    $("toneTips").textContent = result.tips;
    resultElement.hidden = false;
  }
  function invalidate() {
    result = null;
    selection = null;
    resultElement.hidden = true;
    setStatus("");
  }
  function summary() {
    const amp = result.amp;
    const guitar = result.guitar;
    return [
      `${result.song} — ${result.archetype}`,
      `${t("tonePickups")}: ${selection.pickups} | ${t("toneTuning")}: ${selection.tuning}`,
      `${t("toneGuitar")}: ${t("tonePickup")} ${guitar.pickup}, Tone ${guitar.tone_knob}/10, Volume ${guitar.volume_knob}/10`,
      `${t("toneAmp")}: ${amp.channel} | Gain ${amp.gain}, Bass ${amp.bass}, Mid ${amp.mid}, Treble ${amp.treble}, Reverb ${amp.reverb} / 10`,
      `${t("tonePedals")}: ${result.pedals.map((pedal) => `${pedal.name} (${pedal.type}): ${pedal.settings}`).join(" → ") || t("toneNoPedals")}`,
      `${t("toneTips")}: ${result.tips}`
    ].join("\n");
  }
  async function findTone() {
    if (busy) return;
    invalidate();
    const request = { song: song.value.trim(), pickups: pickup.value, tuning: tuning.value };
    if (!ToneSchema.validRequest(request)) {
      setStatus("toneEmpty");
      return;
    }
    const cacheKey = `pitchmate_tone_${request.song}_${request.pickups}_${request.tuning}`;
    let storageError = false;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (ToneSchema.validResult(parsed)) {
            result = parsed;
            selection = request;
            render();
            return;
          }
          console.warn("Invalid Tone Finder cache schema");
        } catch (error) {
          console.warn("Invalid Tone Finder cache entry:", error);
        }
        localStorage.removeItem(cacheKey);
      }
    } catch (error) {
      console.warn("Tone Finder cache unavailable:", error);
      storageError = true;
    }
    if (TONE_API_URL === "/api/tone" && (location.protocol === "file:" || location.hostname === "buhaabea-crypto.github.io")) {
      setStatus("toneConfig");
      return;
    }
    busy = true;
    fields.disabled = true;
    form.classList.add("is-loading");
    localize();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35000);
    try {
      const response = await fetch(TONE_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal: controller.signal
      });
      if (!response.ok) {
        let providerStatus = 0;
        try {
          providerStatus = (await response.json()).providerStatus || 0;
        } catch (error) {
          console.warn("Tone API error body is not JSON:", error);
        }
        setStatus(response.status === 429 ? "toneRate" : response.status === 503 ? "toneUnavailable"
          : [400, 401, 403].includes(providerStatus) ? "toneProviderKey" : "toneNetwork");
        return;
      }
      let data;
      try {
        data = await response.json();
      } catch (error) {
        console.error("Invalid Tone Finder JSON:", error);
        setStatus("toneInvalid");
        return;
      }
      if (!ToneSchema.validResult(data)) {
        setStatus("toneInvalid");
        return;
      }
      result = data;
      selection = request;
      render();
      try {
        localStorage.setItem(cacheKey, JSON.stringify(data));
      } catch (error) {
        console.warn("Could not save Tone Finder cache:", error);
        storageError = true;
      }
      setStatus(storageError ? "toneStorage" : "");
    } catch (error) {
      console.error("Tone Finder request failed:", error);
      setStatus("toneNetwork");
    } finally {
      clearTimeout(timeout);
      busy = false;
      fields.disabled = false;
      form.classList.remove("is-loading");
      localize();
    }
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    findTone();
  });
  section.querySelectorAll(".tone-chip").forEach((chip) => chip.addEventListener("click", () => {
    song.value = chip.textContent;
    findTone();
  }));
  [song, pickup, tuning].forEach((control) => control.addEventListener(control === song ? "input" : "change", invalidate));
  $("toneCopy").addEventListener("click", async () => {
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(summary());
      setStatus("toneCopied");
    } catch (error) {
      console.error("Tone Finder clipboard error:", error);
      setStatus("toneCopyError");
    }
  });
  languageSelect.addEventListener("change", localize);
  applyTranslations();
  localize();
})();

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ToneSchema = require("../tone-schema.js");

const source = fs.readFileSync(path.join(__dirname, "..", "tone-finder.js"), "utf8");
const valid = {
  song: "<img src=x onerror=alert(1)>", archetype: "Crunch",
  guitar: { pickup: "Bridge", tone_knob: 8, volume_knob: 10 },
  amp: { channel: "Crunch", gain: 6, bass: 5, mid: 7, treble: 6, reverb: 3 },
  pedals: [{ name: "Drive", type: "drive", settings: "Low gain" }], tips: "Play softly."
};

class Element {
  constructor(text = "") {
    this.textContent = text;
    this.value = "";
    this.children = [];
    this.listeners = {};
    this.style = {};
    this.classList = { add() {}, remove() {} };
  }
  addEventListener(type, fn) { this.listeners[type] = fn; }
  dispatch(type) { return this.listeners[type]?.({ preventDefault() {} }); }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
}

function setup(fetch) {
  const ids = ["toneSection", "toneForm", "toneFields", "toneSong", "tonePickups",
    "toneStatus", "toneResult", "toneSubmitText", "toneResultSong", "toneArchetype", "toneContext",
    "toneGuitar", "toneAmp", "tonePedalboard", "toneTips", "toneCopy"];
  const elements = Object.fromEntries(ids.map((id) => [id, new Element()]));
  elements.tonePickups.value = "Humbuckers";
  const languageSelect = new Element();
  const translations = { en: {}, ru: {}, kk: {} };
  const storage = new Map();
  let copied = "";
  const context = {
    document: { getElementById: (id) => elements[id], createElement: () => new Element() },
    languageSelect, translations, t: (key) => translations.en[key], applyTranslations() {},
    localStorage: { getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) },
    navigator: { clipboard: { writeText: async (value) => { copied = value; } } },
    location: { protocol: "http:", hostname: "localhost" }, ToneSchema, fetch, console,
    AbortController, setTimeout, clearTimeout
  };
  vm.runInNewContext(source, context);
  return { elements, storage, getCopied: () => copied };
}
const settle = () => new Promise((resolve) => setImmediate(resolve));

test("manual search loads once, displays text safely, caches the response and copies settings", async () => {
  let calls = 0;
  let complete;
  const ui = setup((url, options) => {
    calls++;
    assert.equal(JSON.parse(options.body).tuning, "Standard E");
    return new Promise((resolve) => { complete = resolve; });
  });
  ui.elements.toneSong.value = "Oasis - Supersonic";
  assert.doesNotMatch(ui.elements.toneSection.innerHTML, /tone-examples|tone-chip|toneExamples/);
  assert.doesNotMatch(ui.elements.toneSection.innerHTML, /id="toneTuning"/);
  ui.elements.toneForm.dispatch("submit");
  assert.equal(ui.elements.toneFields.disabled, true);
  assert.equal(ui.elements.toneSubmitText.textContent, "Finding tone…");
  complete({ ok: true, json: async () => valid });
  await settle();
  assert.equal(ui.elements.toneFields.disabled, false);
  assert.equal(ui.elements.toneResult.hidden, false);
  assert.equal(ui.elements.toneResultSong.textContent, valid.song);
  assert.equal(ui.storage.size, 1);
  await ui.elements.toneCopy.dispatch("click");
  assert.match(ui.getCopied(), /Drive \(drive\): Low gain/);
  ui.elements.toneForm.dispatch("submit");
  await settle();
  assert.equal(calls, 1);
  assert.equal(ui.elements.toneResult.hidden, false);
});

test("empty, malformed and failed requests show errors without saving a result", async () => {
  let mode = "invalid";
  const ui = setup(async () => mode === "invalid"
    ? { ok: true, json: async () => ({}) }
    : { ok: false, status: 429 });
  ui.elements.toneForm.dispatch("submit");
  assert.equal(ui.elements.toneStatus.textContent, "Enter an artist and song.");
  ui.elements.toneSong.value = "Oasis - Supersonic";
  ui.elements.toneForm.dispatch("submit");
  await settle();
  assert.equal(ui.elements.toneStatus.textContent, "The service returned an invalid response. Please try again.");
  assert.equal(ui.elements.toneResult.hidden, true);
  assert.equal(ui.storage.size, 0);
  mode = "rate";
  ui.elements.toneForm.dispatch("submit");
  await settle();
  assert.equal(ui.elements.toneStatus.textContent, "The service is busy. Please try again later.");
  assert.equal(ui.elements.toneFields.disabled, false);
});

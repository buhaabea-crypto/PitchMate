const { test } = require("node:test");
const assert = require("node:assert/strict");
const handler = require("../api/tone.js");
const schema = require("../tone-schema.js");

const request = { song: "Oasis - Supersonic", pickups: "Humbuckers", tuning: "Standard E" };
const result = {
  song: "Oasis - Supersonic", archetype: "Britpop crunch",
  guitar: { pickup: "Bridge", tone_knob: 8, volume_knob: 10 },
  amp: { channel: "Crunch", gain: 6, bass: 5, mid: 7, treble: 6, reverb: 3 },
  pedals: [{ name: "Overdrive", type: "drive", settings: "Low gain" }], tips: "Use a firm attack."
};

function response() {
  return {
    headers: {}, code: 0, body: undefined,
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; },
    end() { return this; }
  };
}
async function call(method = "POST", body = request, origin = "https://buhaabea-crypto.github.io") {
  const res = response();
  await handler({ method, body, headers: { origin } }, res);
  return res;
}

test("validates the full result, including ranges and pedal types", () => {
  assert.equal(schema.validResult(result), true);
  assert.equal(schema.validResult({ ...result, amp: { ...result.amp, gain: 11 } }), false);
  assert.equal(schema.validResult({ ...result, guitar: { ...result.guitar, pickup: "Other" } }), false);
  assert.equal(schema.validResult({ ...result, pedals: [{ ...result.pedals[0], type: "unknown" }] }), false);
  assert.equal(schema.validResult({ ...result, pedals: [] }), true);
  assert.equal(schema.validResult({ ...result, tips: "" }), false);
});

test("CORS accepts only the configured site and HTTP localhost; preflight never invokes Gemini", async () => {
  const preflight = await call("OPTIONS", null, "http://localhost:3000");
  assert.equal(preflight.code, 204);
  assert.equal(preflight.headers["Access-Control-Allow-Origin"], "http://localhost:3000");
  assert.match(preflight.headers.Vary, /Origin/);
  assert.equal((await call("OPTIONS", null, "https://localhost:3000")).code, 403);
  assert.equal((await call("OPTIONS", null, "http://localhost.evil.example")).code, 403);
  assert.equal((await call("GET")).code, 405);
});

test("rejects malformed inputs and reports missing server configuration", async () => {
  const oldKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    assert.equal((await call("POST", { ...request, song: " " })).code, 400);
    assert.equal((await call("POST", { ...request, tuning: "Other" })).code, 400);
    assert.equal((await call()).code, 503);
  } finally {
    if (oldKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = oldKey;
  }
});

test("sends structured requests and rejects invalid or failed provider responses", async () => {
  const oldKey = process.env.GEMINI_API_KEY;
  const oldFetch = global.fetch;
  process.env.GEMINI_API_KEY = "test-key";
  try {
    global.fetch = async (url, options) => {
      assert.match(url, /gemini-3\.5-flash-lite:generateContent$/);
      assert.equal(options.headers["x-goog-api-key"], "test-key");
      const body = JSON.parse(options.body);
      assert.equal(body.generationConfig.responseMimeType, "application/json");
      assert.deepEqual(JSON.parse(body.contents[0].parts[0].text), request);
      return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(result) }] } }] }) };
    };
    const success = await call();
    assert.equal(success.code, 200);
    assert.deepEqual(success.body, result);
    assert.equal(success.headers["Access-Control-Allow-Origin"], "https://buhaabea-crypto.github.io");
    global.fetch = async () => ({ ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: "{}" }] } }] }) });
    assert.equal((await call()).code, 502);
    global.fetch = async () => ({ ok: false, status: 429 });
    assert.equal((await call()).code, 429);
  } finally {
    global.fetch = oldFetch;
    if (oldKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = oldKey;
  }
});

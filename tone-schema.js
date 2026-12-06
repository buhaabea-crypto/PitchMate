(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ToneSchema = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const pickups = ["Humbuckers", "Single-coils"];
  const tunings = ["Standard E", "Drop D", "D Standard", "Drop B"];
  const positions = ["Neck", "Middle", "Bridge"];
  const channels = ["Clean", "Crunch", "High Gain"];
  const pedalTypes = ["drive", "mod", "delay", "reverb", "comp"];
  const text = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
  const knob = (value) => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 10;

  function validRequest(value) {
    return !!value && typeof value === "object" && text(value.song, 200) &&
      pickups.includes(value.pickups) && tunings.includes(value.tuning);
  }

  function validResult(value) {
    if (!value || typeof value !== "object" || !text(value.song, 200) || !text(value.archetype, 120) ||
        !text(value.tips, 2000) || !value.guitar || !value.amp) return false;
    return positions.includes(value.guitar.pickup) && knob(value.guitar.tone_knob) &&
      knob(value.guitar.volume_knob) && channels.includes(value.amp.channel) &&
      ["gain", "bass", "mid", "treble", "reverb"].every((key) => knob(value.amp[key])) &&
      Array.isArray(value.pedals) && value.pedals.length <= 8 && value.pedals.every((pedal) =>
        pedal && text(pedal.name, 120) && pedalTypes.includes(pedal.type) && text(pedal.settings, 500));
  }

  return { validRequest, validResult, pickups, tunings, positions, channels, pedalTypes };
});

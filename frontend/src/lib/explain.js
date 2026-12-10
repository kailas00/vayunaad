// Plain-language, one-line explanations for non-technical users.
export const EXPLAIN = {
  noise: "How loud it is, in decibels (dB). A quiet home is about 50 dB; a busy street is 70+ dB.",
  pm25: "Fine dust in the air you breathe (PM2.5). Lower numbers mean cleaner, healthier air.",
  pm10: "Larger dust particles in the air (PM10). Lower is better.",
  aqi: "A simple score for how clean the air is right now.",
  normal: "Safe — nothing to worry about here.",
  elevated: "A bit high — worth keeping an eye on.",
  attention: "Too high — this needs action.",
  no_data: "No recent reading from the sensors here.",
  corroboration: "How many nearby sensors picked up the same event. More sensors = more certain it is real.",
  confidence: "How sure the system is about what caused the sound (vs. a false alarm like a bird or siren).",
  laeq: "The average noise level over the whole event.",
  lmax: "The single loudest moment during the event.",
};

export const STATUS_HELP = {
  green: EXPLAIN.normal,
  yellow: EXPLAIN.elevated,
  red: EXPLAIN.attention,
  grey: EXPLAIN.no_data,
};

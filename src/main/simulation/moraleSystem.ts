function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function randomFloat(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export function applyDailyMorale(morale: number) {
  const delta = randomFloat(-1.5, 1.5);
  const nextMorale = morale + delta;
  return clamp(Number(nextMorale.toFixed(2)), 20, 100);
}

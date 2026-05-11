function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function randomFloat(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export function applyPlayerProgression(
  mechanics: number,
  macro: number,
  potential: number
) {
  const growthChance = potential / 120;
  const mechanicsGain = Math.random() < growthChance ? randomFloat(0.0, 0.45) : randomFloat(0.0, 0.08);
  const macroGain = Math.random() < growthChance ? randomFloat(0.0, 0.35) : randomFloat(0.0, 0.06);

  return {
    mechanics: clamp(Number((mechanics + mechanicsGain).toFixed(2)), 1, 100),
    macro: clamp(Number((macro + macroGain).toFixed(2)), 1, 100)
  };
}

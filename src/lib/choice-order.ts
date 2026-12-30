import { hashSeed, mulberry32 } from "@/lib/rng";

export function shuffleChoices<T>(choices: T[], random = Math.random) {
  const copy = [...choices];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function shuffleChoicesForItem<T>(choices: T[], itemId: string) {
  return shuffleChoices(choices, mulberry32(hashSeed(`mc:${itemId}`)));
}

export function orderChoices(itemId: string, choices: string[]) {
  const copy = [...choices];
  let seed = 2166136261;
  for (const char of itemId) {
    seed ^= char.charCodeAt(0);
    seed = Math.imul(seed, 16777619);
  }
  for (let i = copy.length - 1; i > 0; i -= 1) {
    seed = Math.imul(seed ^ (seed >>> 13), 1274126177);
    const j = Math.abs(seed) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function correctChoiceIndex(choices: string[], answer: string) {
  return choices.findIndex((choice) => choice.trim().toLowerCase() === answer.trim().toLowerCase());
}

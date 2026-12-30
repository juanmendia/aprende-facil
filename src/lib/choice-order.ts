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

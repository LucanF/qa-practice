/** Same seed, same order, and never the original order (when there is more than one item). */
export function shuffled(list, seed) {
  let h = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const idx = list.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = (h >>> 8) % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  if (idx.length > 1 && idx.every((v, i) => v === i)) idx.push(idx.shift());
  return idx;
}

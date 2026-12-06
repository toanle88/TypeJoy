/** A Vietnamese input method can rewrite the active syllable after later keystrokes. */
type Mark = "right" | "wrong" | "pending";
const toneKeys: Record<string, [string, string]> = {
  "\u0301": ["s", "1"],
  "\u0300": ["f", "2"],
  "\u0309": ["r", "3"],
  "\u0303": ["x", "4"],
  "\u0323": ["j", "5"],
};
const base = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
function pendingSpelling(typed: string, target: string): boolean {
  if (!target || base(target) === target) return false;
  const normalized = target.normalize("NFD");
  const tone = Array.from(normalized).find((c) => toneKeys[c]);
  const shapes = Array.from(normalized)
    .filter((c) => !toneKeys[c])
    .join("")
    .normalize("NFC");
  const shapeKeys: Record<string, [string, string]> = {
    ă: ["aw", "a8"],
    â: ["aa", "a6"],
    ê: ["ee", "e6"],
    ô: ["oo", "o6"],
    ơ: ["ow", "o7"],
    ư: ["uw", "u7"],
    đ: ["dd", "d9"],
  };
  const raw = base(typed);
  if (base(target).startsWith(raw)) return true;
  return [0, 1].some((style) => {
    const spelling = Array.from(shapes)
      .map((c) => {
        const pair = shapeKeys[c.toLowerCase()];
        if (!pair) return c;
        const keys = pair[style];
        return c === c.toUpperCase()
          ? keys[0].toUpperCase() + keys.slice(1)
          : keys;
      })
      .join("");
    const suffix = tone ? toneKeys[tone][style] : "";
    const forms = [
      spelling,
      spelling.replace(/uwow/g, "uow").replace(/u7o7/g, "uo7"),
    ];
    return forms.some((form) => {
      if ((form + suffix).startsWith(raw)) return true;
      // Some IMEs accept a tone key before the final consonants.
      const tail = form.match(/[cghmnpkt]+$/i)?.[0] || "";
      return (
        form.slice(0, form.length - tail.length) +
        suffix +
        tail
      ).startsWith(raw);
    });
  });
}
export function gradeInput(
  raw: string,
  expected: string,
  commit = false,
): Mark[] {
  const value = raw.normalize("NFC"),
    target = expected.normalize("NFC");
  const chars = Array.from(value),
    wanted = Array.from(target);
  const wordStart = Array.from(value.slice(0, value.search(/\S*$/u))).length;
  const syllable = chars.slice(wordStart).join("");
  const activeTarget =
    wanted
      .slice(wordStart)
      .join("")
      .match(/^[\p{L}\p{M}]+/u)?.[0] || "";
  const provisional = !commit && pendingSpelling(syllable, activeTarget);
  return chars.map((c, i) => {
    if (c === wanted[i]) return "right";
    if (
      !commit &&
      i >= wordStart &&
      (provisional || (wanted[i] && base(c) === base(wanted[i])))
    )
      return "pending";
    return "wrong";
  });
}

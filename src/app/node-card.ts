/**
 * Diagram box content as an SVG image: a canvas label has a single style, so the name could not
 * stand out from the role. Bold name, muted role (up to 2 lines), initials avatar.
 * ponytail: widths estimated from character count, not measured; use canvas measureText if cut-offs look off.
 */
export const CARD_W = 220;
export const CARD_H = 64;

const NAME_CHARS = 20; // ~13px semibold in the 156px text column
const ROLE_CHARS = 27; // ~11px regular

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Word-wraps into at most `lines` lines of `max` chars; the last one ends in "…" if cut. */
export function wrap(text: string, max: number, lines: number): string[] {
  const out: string[] = [];
  let cur = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = cur ? `${cur} ${word}` : word;
    if (next.length <= max) {
      cur = next;
      continue;
    }
    if (cur) out.push(cur);
    cur = word;
    if (out.length === lines) break;
  }
  if (cur && out.length < lines) out.push(cur);
  const all = text.trim().replace(/\s+/g, ' ');
  const shown = out.join(' ');
  const last = out.length - 1;
  if (last >= 0 && (shown.length < all.length || out[last].length > max)) {
    let l = out[last];
    if (l.length + 1 > max) {
      const sp = l.lastIndexOf(' ');
      l = sp > 0 ? l.slice(0, sp) : l.slice(0, max - 1); // cut at a word when possible
    }
    out[last] = l.trimEnd() + '…';
  }
  return out;
}

export function initials(name: string): string {
  const w = name.split(/\s+/).filter((x) => /\p{L}/u.test(x));
  return ((w[0]?.[0] ?? '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
}

/** Title in bold (≤2 lines), sub muted in the lines left (3 in all, sub ≤2); initials from the person's name (spec 009). */
export function nodeCard(title: string, sub: string, avatarName = title): string {
  const t = wrap(title, NAME_CHARS, 2);
  const r = wrap(sub, ROLE_CHARS, 3 - t.length);
  // Vertically centre the text block: 15px per title line + 13px per sub line.
  const top = (CARD_H - (15 * t.length + 13 * r.length)) / 2;
  const font = `font-family="system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"`;
  const roleLines = r
    .map(
      (l, i) =>
        `<text x="60" y="${top + 15 * t.length + 13 + 13 * i}" font-size="11" fill="#566a66">${esc(l)}</text>`,
    )
    .join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_W}" height="${CARD_H}" ${font}>` +
    `<circle cx="30" cy="32" r="17" fill="#bac8b1"/>` +
    `<text x="30" y="36.5" font-size="12" font-weight="700" fill="#404e3b" text-anchor="middle">${esc(initials(avatarName))}</text>` +
    t
      .map(
        (l, i) =>
          `<text x="60" y="${top + 12 + 15 * i}" font-size="13" font-weight="600" fill="#1f2a1c">${esc(l)}</text>`,
      )
      .join('') +
    roleLines +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

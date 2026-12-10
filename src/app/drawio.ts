import type { OrgNode } from './org';

/** draw.io JSON export (contracts/drawio-json.md, spec 003). Only pages[0].cells is read. */
export interface DrawioDoc {
  pages: unknown[];
}

interface Cell {
  id?: unknown;
  type?: unknown;
  label?: unknown;
  source?: unknown;
  target?: unknown;
}

const CLIENTS = /^clientes\s*:/i;

/** The nested format never has `pages`, so this is unambiguous (research R1). */
export const isDrawio = (d: unknown): d is DrawioDoc =>
  typeof d === 'object' && d !== null && Array.isArray((d as { pages?: unknown }).pages);

/** "Key: value" label line; a URL ("https://…") is not a field (spec 003 FR-011). */
const FIELD = /^([^:]{1,30}?)\s*:\s*(.*)$/;

/**
 * "Name\nRole line(s)\nClientes: A, B\nEmail: x@y" → person. `Clientes:` gives clients, any other
 * `Key: value` line goes to `info`, the rest is the role. The `html` field is ignored (research R3).
 */
export function labelToPerson(id: string, label: unknown): OrgNode {
  const lines =
    typeof label === 'string'
      ? label
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
      : [];
  const rest: string[] = [];
  const clients: string[] = [];
  const info: Record<string, string> = {};
  for (const l of lines) {
    const m = FIELD.exec(l);
    if (!m || m[2].startsWith('//')) rest.push(l);
    else if (CLIENTS.test(l))
      clients.push(
        ...m[2]
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
      );
    else if (m[2]) info[m[1]] = info[m[1]] ? `${info[m[1]]}, ${m[2]}` : m[2];
  }
  if (!rest.length) throw new Error(`Caixa ${id} sem nome.`);
  const [name, ...role] = rest;
  return {
    id,
    name,
    role: role.join(' '),
    ...(clients.length ? { clients } : {}),
    ...(Object.keys(info).length ? { info } : {}),
  };
}

/** Boxes become people, arrows `source → target` mean "source reports to target". */
/** Id of the "Organização" box that groups several bosses; never a real person (spec 011 R1). */
export const VIRTUAL_ROOT_ID = '__org__';

export function fromDrawio(doc: DrawioDoc): { root: OrgNode; warnings: string[] } {
  const warnings: string[] = [];
  const page = doc.pages[0] as { name?: unknown; cells?: unknown } | undefined;
  if (!page || !Array.isArray(page.cells))
    throw new Error('Export do draw.io sem páginas ou células.');
  if (doc.pages.length > 1) warnings.push(`Só a primeira página ("${page.name ?? ''}") foi usada.`);
  const cells = page.cells as Cell[];

  // Map keeps box order, so children come out in file order (stable result).
  const people = new Map<string, OrgNode>();
  for (const c of cells)
    if (c?.type === 'node') {
      const id = typeof c.id === 'string' ? c.id : '';
      people.set(id, labelToPerson(id, c.label));
    }
  if (!people.size) throw new Error('Export do draw.io sem pessoas.');
  const name = (id: string) => people.get(id)!.name;
  const end = (v: unknown) => (typeof v === 'string' && people.has(v) ? v : undefined);

  const bossOf = new Map<string, string>();
  for (const c of cells) {
    if (c?.type !== 'edge') continue;
    const s = end(c.source);
    const t = end(c.target);
    if (!s || !t) {
      const known = s ?? t;
      warnings.push(
        `Seta ${c.id} sem ligação completa ignorada${known ? ` (ligada a "${name(known)}")` : ''}.`,
      );
    } else if (s === t) {
      warnings.push(`Seta ${c.id} de "${name(s)}" para si próprio ignorada.`);
    } else {
      const prev = bossOf.get(s);
      if (prev && prev !== t)
        throw new Error(`"${name(s)}" tem mais do que um chefe: "${name(prev)}", "${name(t)}".`);
      bossOf.set(s, t); // a repeated identical arrow is harmless
    }
  }

  // A pure cycle has no root, so its people would vanish silently: error, not warning (R4).
  // ponytail: O(n·depth²) walk, fine for a few thousand people; memoise checked ids if it grows.
  for (const id of people.keys()) {
    const chain: string[] = [];
    for (let cur: string | undefined = id; cur !== undefined; cur = bossOf.get(cur)) {
      const i = chain.indexOf(cur);
      if (i >= 0)
        throw new Error(`Ciclo na hierarquia: ${[...chain.slice(i), cur].map(name).join(' › ')}.`);
      chain.push(cur);
    }
  }

  const roots: OrgNode[] = [];
  for (const [id, p] of people) {
    const b = bossOf.get(id);
    if (b) (people.get(b)!.children ??= []).push(p);
    else roots.push(p);
  }
  if (roots.length === 1) return { root: roots[0], warnings };
  warnings.push(
    `Várias pessoas sem chefe agrupadas em "Organização": ${roots.map((r) => r.name).join(', ')}.`,
  );
  return {
    root: { id: VIRTUAL_ROOT_ID, name: 'Organização', role: '', children: roots },
    warnings,
  };
}

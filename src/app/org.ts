export interface OrgNode {
  id: string;
  name: string;
  role: string;
  clients?: string[];
  children?: OrgNode[];
  info?: Record<string, string>; // free key → value pairs shown in the detail panel
  phone?: string;
  email?: string; // shown only when isEmail (spec 007 FR-003)
  category?: string; // only the root's counts: the company's category (spec 007 R1)
}

export interface OrgIndex {
  byId: Map<string, OrgNode>;
  parentOf: Map<string, string>;
}

export interface MatchInfo {
  name: boolean;
  role: boolean;
  clients: string[];
}

import type { ElementDefinition } from 'cytoscape';
import { fromDrawio, isDrawio } from './drawio';
import { nodeCard } from './node-card';

export const childrenOf = (n: OrgNode): OrgNode[] => n.children ?? [];

export function buildIndex(root: OrgNode): OrgIndex {
  const byId = new Map<string, OrgNode>();
  const parentOf = new Map<string, string>();
  const walk = (n: OrgNode) => {
    byId.set(n.id, n);
    for (const c of childrenOf(n)) {
      parentOf.set(c.id, n.id);
      walk(c);
    }
  };
  walk(root);
  return { byId, parentOf };
}

/** Root → id. Empty if id is unknown. */
export function path(index: OrgIndex, id: string): OrgNode[] {
  const out: OrgNode[] = [];
  for (let cur: string | undefined = id; cur !== undefined; cur = index.parentOf.get(cur)) {
    const n = index.byId.get(cur);
    if (!n) return [];
    out.unshift(n);
  }
  return out;
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Parses user-supplied JSON: the nested format (contracts/org-json.md) or a draw.io export
 * (spec 003), detected by shape. Throws Error with a PT message; warnings never block loading.
 */
export function parseInput(text: string): { root: OrgNode; warnings: string[] } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new Error(`JSON inválido: ${(e as Error).message}`);
  }
  if (!isDrawio(data)) {
    const root = validateOrg(data);
    return { root, warnings: emailWarnings(root) };
  }
  const { root, warnings } = fromDrawio(data);
  return { root: validateOrg(root), warnings: [...warnings, ...emailWarnings(root)] };
}

export const isEmail = (v: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

/** One note per filled-in email with a bad format; the tree is left as is (spec 007 R3). */
export function emailWarnings(root: OrgNode): string[] {
  const out: string[] = [];
  const walk = (n: OrgNode): void => {
    if (n.email?.trim() && !isEmail(n.email))
      out.push(`Email inválido em "${n.name}" (${n.id}): "${n.email}". Não é mostrado.`);
    childrenOf(n).forEach(walk);
  };
  walk(root);
  return out;
}

export const parseOrg = (text: string): OrgNode => parseInput(text).root;

/** Validates an already-parsed nested tree (contracts/org-json.md). */
export function validateOrg(data: unknown): OrgNode {
  if (!isObj(data)) throw new Error('É esperada uma única raiz (objeto).');

  const seen = new Set<string>();
  const check = (n: unknown, where: string): void => {
    if (!isObj(n)) throw new Error(`Nó em ${where}: tem de ser um objeto.`);
    if (typeof n['id'] !== 'string' || n['id'] === '')
      throw new Error(`Nó em ${where}: "id" tem de ser texto não vazio.`);
    const id = n['id'];
    if (seen.has(id)) throw new Error(`id duplicado: "${id}".`);
    seen.add(id);
    for (const f of ['name', 'role'])
      if (typeof n[f] !== 'string') throw new Error(`Nó "${id}": "${f}" tem de ser texto.`);
    for (const f of ['phone', 'email', 'category'])
      if (n[f] !== undefined && typeof n[f] !== 'string')
        throw new Error(`Nó "${id}": "${f}" tem de ser texto.`);
    const clients = n['clients'];
    if (
      clients !== undefined &&
      !(Array.isArray(clients) && clients.every((c) => typeof c === 'string'))
    )
      throw new Error(`Nó "${id}": "clients" tem de ser uma lista de textos.`);
    const info = n['info'];
    if (
      info !== undefined &&
      !(isObj(info) && Object.values(info).every((v) => typeof v === 'string'))
    )
      throw new Error(`Nó "${id}": "info" tem de ter só valores de texto.`);
    const children = n['children'];
    if (children !== undefined) {
      if (!Array.isArray(children)) throw new Error(`Nó "${id}": "children" tem de ser uma lista.`);
      children.forEach((c, i) => check(c, `${where} › ${i}`));
    }
  };
  check(data, 'raiz');
  return data as unknown as OrgNode;
}

/** Case-insensitive match on name, role and each client; empty q matches nothing. */
export function matchInfo(n: OrgNode, q: string): MatchInfo {
  const s = q.toLowerCase();
  const has = (t: string) => s !== '' && t.toLowerCase().includes(s);
  return { name: has(n.name), role: has(n.role), clients: (n.clients ?? []).filter(has) };
}

export const matches = (n: OrgNode, q: string) => {
  const m = matchInfo(n, q);
  return m.name || m.role || m.clients.length > 0;
};

/** Keeps matches, all their ancestors and each match's full subtree (handoff §4.3). */
export function filterTree(nodes: OrgNode[], q: string, ancestorMatched = false): OrgNode[] {
  return nodes.flatMap((n) => {
    const matched = ancestorMatched || matches(n, q);
    const children = filterTree(childrenOf(n), q, matched);
    if (!matched && children.length === 0) return [];
    return [{ ...n, children }];
  });
}

/** Keeps the nodes that pass and their ancestors; other subtrees go, reports included (spec 011 R1). */
export function prune(nodes: OrgNode[], pred: (n: OrgNode) => boolean): OrgNode[] {
  return nodes.flatMap((n) => {
    const children = prune(childrenOf(n), pred);
    return pred(n) || children.length ? [{ ...n, children }] : [];
  });
}

/** Splits text into hit / non-hit segments for safe rendering (no innerHTML). */
export function highlight(text: string, q: string): { text: string; hit: boolean }[] {
  if (!q) return [{ text, hit: false }];
  const lower = text.toLowerCase();
  const s = q.toLowerCase();
  const out: { text: string; hit: boolean }[] = [];
  let i = 0;
  for (let j = lower.indexOf(s); j !== -1; j = lower.indexOf(s, i)) {
    if (j > i) out.push({ text: text.slice(i, j), hit: false });
    out.push({ text: text.slice(j, j + s.length), hit: true });
    i = j + s.length;
  }
  if (i < text.length) out.push({ text: text.slice(i), hit: false });
  return out;
}

/** Number of people below n, all levels. */
export function countBelow(n: OrgNode): number {
  return childrenOf(n).reduce((sum, c) => sum + 1 + countBelow(c), 0);
}

/** All ids in a forest (e.g. the filtered tree). */
export function idsOf(nodes: OrgNode[], out = new Set<string>()): Set<string> {
  for (const n of nodes) {
    out.add(n.id);
    idsOf(childrenOf(n), out);
  }
  return out;
}

/** Cytoscape elements: one node per person (card image: name + role), one edge per boss → report. */
export type TitleBy = 'name' | 'role';

/** What a node shows in bold, and the muted second line (spec 009). No role → the name stays the title. */
export function titleOf(n: OrgNode, mode: TitleBy): { title: string; sub: string } {
  return mode === 'role' && n.role.trim()
    ? { title: n.role, sub: n.name }
    : { title: n.name, sub: n.role };
}

export const cardOf = (n: OrgNode, mode: TitleBy): string => {
  const t = titleOf(n, mode);
  return nodeCard(t.title, t.sub, n.name);
};

export function toElements(root: OrgNode, mode: TitleBy = 'name'): ElementDefinition[] {
  const out: ElementDefinition[] = [];
  const walk = (n: OrgNode) => {
    out.push({ data: { id: n.id, image: cardOf(n, mode) } });
    for (const c of childrenOf(n)) {
      out.push({ data: { id: `${n.id}->${c.id}`, source: n.id, target: c.id } });
      walk(c);
    }
  };
  walk(root);
  return out;
}

/** A boss whose reports have no reports of their own: stacked in a column in the stacked view. */
export const stacksChildren = (n: OrgNode): boolean => {
  const kids = childrenOf(n);
  return kids.length > 0 && kids.every((c) => !childrenOf(c).length);
};

/**
 * Tidy top-down tree positions: leaves take consecutive columns, a boss sits centred over its
 * reports, so each subtree stays contiguous (breadthfirst interleaved cousins; spec 002 FR-012).
 * With `stack`, reports without a team hang in one column below their boss, shifted right by
 * `indent`, one every `row` (spec 002 FR-030), so a boss of 16 people takes 1 column, not 16.
 * ponytail: one column per leaf group, very wide orgs get wide; compact (Reingold-Tilford) if it matters.
 */
export function treePositions(
  root: OrgNode,
  dx = 250,
  dy = 110,
  stack = false,
  indent = 130,
  row = 80,
): Record<string, { x: number; y: number }> {
  const pos: Record<string, { x: number; y: number }> = {};
  let cursor = 0; // x of the next free column
  const place = (n: OrgNode, depth: number): number => {
    const kids = childrenOf(n);
    const y = depth * dy;
    let x: number;
    if (stack && stacksChildren(n)) {
      x = cursor;
      kids.forEach((c, i) => (pos[c.id] = { x: x + indent, y: y + dy + i * row }));
      cursor += dx + indent;
    } else if (kids.length) {
      const xs = kids.map((c) => place(c, depth + 1));
      x = (xs[0] + xs[xs.length - 1]) / 2;
    } else {
      x = cursor;
      cursor += dx;
    }
    pos[n.id] = { x, y };
    return x;
  };
  place(root, 0);
  return pos;
}

/** mailto:/tel: link for an info value that is an email or a phone number, else null (spec 003 FR-012). */
export function infoHref(value: string): string | null {
  const v = value.trim();
  if (isEmail(v)) return `mailto:${v}`;
  if (/^[+\d\s()-]+$/.test(v) && (v.match(/\d/g)?.length ?? 0) >= 6)
    return `tel:${v.replace(/[^\d+]/g, '')}`;
  return null;
}

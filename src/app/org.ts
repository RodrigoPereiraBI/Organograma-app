export interface OrgNode {
  id: string;
  name: string;
  role: string;
  clients?: string[];
  children?: OrgNode[];
  info?: Record<string, string>; // free key → value pairs shown in the detail panel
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
  if (!isDrawio(data)) return { root: validateOrg(data), warnings: [] };
  const { root, warnings } = fromDrawio(data);
  return { root: validateOrg(root), warnings };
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

/** Cytoscape elements: one node per person (name + role only), one edge per boss → report. */
export function toElements(root: OrgNode): ElementDefinition[] {
  const out: ElementDefinition[] = [];
  const walk = (n: OrgNode) => {
    out.push({ data: { id: n.id, label: `${n.name}\n${n.role}` } });
    for (const c of childrenOf(n)) {
      out.push({ data: { id: `${n.id}->${c.id}`, source: n.id, target: c.id } });
      walk(c);
    }
  };
  walk(root);
  return out;
}

/**
 * Tidy top-down tree positions: leaves take consecutive columns, a boss sits centred over its
 * reports, so each subtree stays contiguous (breadthfirst interleaved cousins; spec 002 FR-012).
 * ponytail: one column per leaf, very wide orgs get wide; compact (Reingold-Tilford) if it matters.
 */
export function treePositions(
  root: OrgNode,
  dx = 200,
  dy = 110,
): Record<string, { x: number; y: number }> {
  const pos: Record<string, { x: number; y: number }> = {};
  let nextLeaf = 0;
  const place = (n: OrgNode, depth: number): number => {
    const kids = childrenOf(n);
    const x = kids.length
      ? (() => {
          const xs = kids.map((c) => place(c, depth + 1));
          return (xs[0] + xs[xs.length - 1]) / 2;
        })()
      : nextLeaf++ * dx;
    pos[n.id] = { x, y: depth * dy };
    return x;
  };
  place(root, 0);
  return pos;
}

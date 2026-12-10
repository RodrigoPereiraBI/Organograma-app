import { buildIndex, childrenOf, isEmail, OrgNode } from './org';

/** Edits to one company, kept apart from the file so they survive reloading it (spec 008, research R1). */
export type PersonFields = Partial<
  Pick<OrgNode, 'name' | 'role' | 'phone' | 'email' | 'clients' | 'info'>
>;

export interface PersonEdit {
  fields?: PersonFields; // each field replaces the base one; '' / [] / {} = cleared
  parent?: string; // wanted boss: for an added person, or a moved one
  added?: true; // created in the app (not from the file)
  removed?: 'reassign' | 'cascade';
}

export interface CompanyEdits {
  people: Record<string, PersonEdit>; // insertion order = apply order
  category?: string; // '' removes the file's category
}

export interface Draft {
  name: string;
  role: string;
  phone: string;
  email: string;
  clientsText: string; // one client per line
  infoText: string; // one "Name: value" per line
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const OPTIONAL = ['phone', 'email', 'clients', 'info'] as const;

const isEmpty = (v: unknown): boolean =>
  v === undefined ||
  (typeof v === 'string' && v.trim() === '') ||
  (Array.isArray(v) && v.length === 0) ||
  (isObj(v) && Object.keys(v).length === 0);

/** Sets each field on n; empty optional fields are removed (name/role stay strings). */
function setFields(n: OrgNode, f: PersonFields): void {
  if (f.name !== undefined) n.name = f.name;
  if (f.role !== undefined) n.role = f.role;
  for (const k of OPTIONAL) {
    if (!(k in f)) continue;
    if (isEmpty(f[k])) delete n[k];
    else (n as unknown as Record<string, unknown>)[k] = structuredClone(f[k]);
  }
}

/** The tree as the editor sees it: base + edits (research R3). Never mutates base. */
export function applyEdits(
  base: OrgNode,
  edits?: CompanyEdits,
): { root: OrgNode; warnings: string[] } {
  if (!edits) return { root: base, warnings: [] };
  const warnings: string[] = [];
  const root = structuredClone(base);
  const byId = new Map<string, OrgNode>();
  const parentOf = new Map<string, OrgNode>();
  const index = (n: OrgNode, p?: OrgNode): void => {
    byId.set(n.id, n);
    if (p) parentOf.set(n.id, p);
    childrenOf(n).forEach((c) => index(c, n));
  };
  index(root);
  const entries = Object.entries(edits.people);

  // 2. Create added people that the base does not have yet (idempotent for downloaded files).
  for (const [id, e] of entries)
    if (e.added && !byId.has(id)) byId.set(id, { id, name: e.fields?.name ?? '', role: '' });

  const detach = (n: OrgNode): void => {
    const p = parentOf.get(n.id);
    if (!p) return;
    p.children = childrenOf(p).filter((c) => c !== n);
    if (!p.children.length) delete p.children;
    parentOf.delete(n.id);
  };
  const attach = (n: OrgNode, p: OrgNode): void => {
    (p.children ??= []).push(n);
    parentOf.set(n.id, p);
  };
  const inside = (target: OrgNode, n: OrgNode): boolean => {
    for (let cur: OrgNode | undefined = target; cur; cur = parentOf.get(cur.id))
      if (cur === n) return true;
    return false;
  };

  // 3. Bosses: added and moved people go to the end of the target's children.
  for (const [id, e] of entries) {
    if (e.parent === undefined) continue;
    const n = byId.get(id);
    const label = n?.name || e.fields?.name || id;
    if (!n) {
      warnings.push(
        `Mudança de chefia de "${label}" não aplicada: a pessoa já não está no ficheiro.`,
      );
      continue;
    }
    if (n === root) continue;
    const target = byId.get(e.parent);
    if (target && !inside(target, n)) {
      detach(n);
      attach(n, target);
    } else if (!parentOf.has(id)) {
      attach(n, root);
      warnings.push(`"${label}" foi posto no topo: a chefia indicada já não existe.`);
    } else warnings.push(`Mudança de chefia de "${label}" não aplicada.`);
  }

  // 4. Removals: reassign puts the children in the person's place; cascade drops the subtree.
  const forget = (n: OrgNode): void => {
    byId.delete(n.id);
    parentOf.delete(n.id);
    childrenOf(n).forEach(forget);
  };
  for (const [id, e] of entries) {
    const n = e.removed && byId.get(id);
    const p = n && parentOf.get(id);
    if (!n || !p) continue; // gone already, or the root
    const kids = e.removed === 'reassign' ? childrenOf(n) : [];
    p.children!.splice(p.children!.indexOf(n), 1, ...kids);
    kids.forEach((k) => parentOf.set(k.id, p));
    if (!p.children!.length) delete p.children;
    if (e.removed === 'reassign') {
      byId.delete(id);
      parentOf.delete(id);
    } else forget(n);
  }

  // 5. Fields, on the people that still exist.
  for (const [id, e] of entries) {
    if (!e.fields || e.removed) continue;
    const n = byId.get(id);
    if (n) setFields(n, e.fields);
    else
      warnings.push(
        `Edições de "${e.fields.name || id}" não aplicadas: a pessoa já não está no ficheiro.`,
      );
  }

  // 6. Category.
  if (edits.category !== undefined) {
    if (edits.category.trim()) root.category = edits.category.trim();
    else delete root.category;
  }
  return { root, warnings };
}

/** The person and their whole team. */
export function descendantIds(n: OrgNode): Set<string> {
  const out = new Set<string>();
  const walk = (x: OrgNode): void => {
    out.add(x.id);
    childrenOf(x).forEach(walk);
  };
  walk(n);
  return out;
}

/** Possible new bosses: everyone but the person, their team and the current boss (FR-009). */
export function validBosses(root: OrgNode, id: string): OrgNode[] {
  const idx = buildIndex(root);
  const n = idx.byId.get(id);
  if (!n) return [];
  const out = descendantIds(n);
  const boss = idx.parentOf.get(id);
  if (boss) out.add(boss);
  return [...idx.byId.values()].filter((x) => !out.has(x.id));
}

const lines = (text: string): string[] =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

/** Clients, one per line; repeats (case/space-insensitive) keep the first spelling. */
function parseClients(text: string): string[] {
  const seen = new Set<string>();
  return lines(text).filter((c) => !seen.has(c.toLowerCase()) && !!seen.add(c.toLowerCase()));
}

/** "Name: value" lines → map, or the first error. */
function parseInfo(text: string): { info: Record<string, string>; error?: string } {
  const info: Record<string, string> = {};
  for (const l of lines(text)) {
    const i = l.indexOf(':');
    const k = i < 0 ? '' : l.slice(0, i).trim();
    const v = i < 0 ? '' : l.slice(i + 1).trim();
    if (!k || !v) return { info, error: `Cada linha tem de ser "Nome: valor" ("${l}").` };
    if (k in info) return { info, error: `O campo "${k}" está repetido.` };
    info[k] = v;
  }
  return { info };
}

export function draftFromNode(n?: OrgNode | null): Draft {
  return {
    name: n?.name ?? '',
    role: n?.role ?? '',
    phone: n?.phone ?? '',
    email: n?.email ?? '',
    clientsText: (n?.clients ?? []).join('\n'),
    infoText: Object.entries(n?.info ?? {})
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n'),
  };
}

/** Errors by field (research R6); empty = can save. */
export function validateDraft(d: Draft): Partial<Record<'name' | 'email' | 'info', string>> {
  const errors: Partial<Record<'name' | 'email' | 'info', string>> = {};
  if (!d.name.trim()) errors.name = 'O nome é obrigatório.';
  if (d.email.trim() && !isEmail(d.email)) errors.email = 'Email com formato inválido.';
  const { error } = parseInfo(d.infoText);
  if (error) errors.info = error;
  return errors;
}

export function fieldsFromDraft(d: Draft): Required<PersonFields> {
  return {
    name: d.name.trim(),
    role: d.role.trim(),
    phone: d.phone.trim(),
    email: d.email.trim(),
    clients: parseClients(d.clientsText),
    info: parseInfo(d.infoText).info,
  };
}

/** Only the fields that differ from the file's person, so untouched ones follow the file (FR-014). */
export function diffFields(base: OrgNode | undefined, f: PersonFields): PersonFields {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(f)) {
    const b = base?.[k as keyof OrgNode];
    const same = isEmpty(v) ? isEmpty(b) : JSON.stringify(v) === JSON.stringify(b);
    if (!same) out[k] = v;
  }
  return out as PersonFields;
}

const isStrings = (v: unknown): boolean =>
  Array.isArray(v) && v.every((x) => typeof x === 'string');

function validFields(f: unknown): boolean {
  if (!isObj(f)) return false;
  for (const k of ['name', 'role', 'phone', 'email'])
    if (f[k] !== undefined && typeof f[k] !== 'string') return false;
  if (f['name'] !== undefined && !(f['name'] as string).trim()) return false;
  if (typeof f['email'] === 'string' && f['email'].trim() && !isEmail(f['email'])) return false;
  if (f['clients'] !== undefined && !isStrings(f['clients'])) return false;
  const info = f['info'];
  if (
    info !== undefined &&
    !(isObj(info) && Object.values(info).every((v) => typeof v === 'string'))
  )
    return false;
  return true;
}

function validEdit(e: unknown): e is PersonEdit {
  return (
    isObj(e) &&
    (e['parent'] === undefined || typeof e['parent'] === 'string') &&
    (e['added'] === undefined || e['added'] === true) &&
    (e['removed'] === undefined || e['removed'] === 'reassign' || e['removed'] === 'cascade') &&
    (e['fields'] === undefined || validFields(e['fields'])) &&
    (!e['added'] || typeof e['parent'] === 'string')
  );
}

/** Reads stored edits; never throws. Bad entries are dropped (contracts/storage-edits.md). */
export function readEdits(v: unknown): { edits?: CompanyEdits; dropped: boolean } {
  if (!isObj(v)) return { dropped: false };
  const people: Record<string, PersonEdit> = {};
  let dropped = !isObj(v['people']) && v['people'] !== undefined;
  for (const [id, e] of Object.entries(isObj(v['people']) ? v['people'] : {}))
    if (validEdit(e)) people[id] = e;
    else dropped = true;
  const category = typeof v['category'] === 'string' ? v['category'] : undefined;
  if (v['category'] !== undefined && category === undefined) dropped = true;
  const edits: CompanyEdits = { people, ...(category !== undefined ? { category } : {}) };
  return Object.keys(people).length || category !== undefined ? { edits, dropped } : { dropped };
}

export const exportJson = (root: OrgNode): string => JSON.stringify(root, null, 2);

import { childrenOf, matches, OrgNode, validateOrg } from './org';

/** One company = one named hierarchy (spec 004, data-model.md). The name is the replace key. */
export interface Company {
  name: string;
  root: OrgNode;
}

export interface OtherMatch {
  company: string;
  id: string;
  name: string;
  role: string;
}

export const STORAGE_KEY = 'orgchart.companies.v1';

/** Appends, or replaces in place when the name already exists (FR-003). */
export function upsert(list: Company[], c: Company): Company[] {
  const i = list.findIndex((x) => x.name === c.name);
  return i < 0 ? [...list, c] : list.map((x, j) => (j === i ? c : x));
}

/** File name without its last extension; without a file, the top person's name (research R3). */
export function companyName(fileName: string | undefined, root: OrgNode): string {
  return fileName?.replace(/\.[^.]*$/, '').trim() || root.name.trim() || 'Empresa';
}

/** Reads what was saved in the browser; never throws (contracts/storage.md). */
export function readStored(text: string | null): { companies: Company[]; warnings: string[] } {
  if (text === null) return { companies: [], warnings: [] };
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    data = undefined;
  }
  if (!Array.isArray(data))
    return {
      companies: [],
      warnings: ['Os dados guardados estavam ilegíveis e foram ignorados.'],
    };
  let companies: Company[] = [];
  const bad: string[] = [];
  data.forEach((e, i) => {
    const name = typeof e?.name === 'string' ? e.name.trim() : '';
    try {
      if (!name) throw new Error();
      companies = upsert(companies, { name, root: validateOrg(e.root) });
    } catch {
      bad.push(name || `#${i + 1}`);
    }
  });
  const warnings = bad.length
    ? [`Empresas guardadas ignoradas por estarem inválidas: ${bad.join(', ')}.`]
    : [];
  return { companies, warnings };
}

/** Search hits in every company except the one on screen, in list and tree order (research R2). */
export function otherMatches(
  companies: Company[],
  current: string | null,
  q: string,
  limit = 50,
): OtherMatch[] {
  const out: OtherMatch[] = [];
  if (!q) return out;
  const walk = (company: string, n: OrgNode): void => {
    if (out.length >= limit) return;
    if (matches(n, q)) out.push({ company, id: n.id, name: n.name, role: n.role });
    for (const c of childrenOf(n)) walk(company, c);
  };
  for (const c of companies) if (c.name !== current) walk(c.name, c.root);
  return out;
}

export interface CategoryGroup {
  label: string | null; // null = "Sem categoria"
  companies: Company[];
}

/** The company's category: the root's `category`, trimmed; blank is null (spec 007 R2). */
export const categoryOf = (c: Company): string | null => c.root.category?.trim() || null;

export const categoryKey = (label: string): string => label.trim().toLowerCase();

/** Groups by category key (first spelling is the label), alphabetical in pt, "no category" last. */
export function groupByCategory(companies: Company[]): CategoryGroup[] {
  const byKey = new Map<string | null, CategoryGroup>();
  for (const c of companies) {
    const label = categoryOf(c);
    const key = label === null ? null : categoryKey(label);
    const g = byKey.get(key) ?? { label, companies: [] };
    g.companies.push(c);
    byKey.set(key, g);
  }
  return [...byKey.values()].sort((a, b) =>
    a.label === null
      ? 1
      : b.label === null
        ? -1
        : a.label.localeCompare(b.label, 'pt', { sensitivity: 'base' }),
  );
}

/** Only the group with this key; a null or vanished key keeps every group. */
export function filterGroups(groups: CategoryGroup[], key: string | null): CategoryGroup[] {
  const hit = groups.filter((g) => g.label !== null && categoryKey(g.label) === key);
  return hit.length ? hit : groups;
}

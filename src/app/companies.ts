import { VIRTUAL_ROOT_ID } from './drawio';
import { applyEdits, CompanyEdits, readEdits } from './edits';
import { childrenOf, matches, OrgNode, validateOrg } from './org';

/** One company = one named hierarchy (spec 004, data-model.md). The name is the replace key. */
export interface Company {
  name: string;
  root: OrgNode; // the base, as loaded from the file
  edits?: CompanyEdits; // spec 008: applied on top of root, kept when the file is reloaded
}

export const STORAGE_KEY = 'orgchart.companies.v1';

/** Appends, or replaces the base in place when the name already exists, keeping its edits (004 FR-003, 008 FR-014). */
export function upsert(list: Company[], c: Company): Company[] {
  const i = list.findIndex((x) => x.name === c.name);
  if (i < 0) return [...list, c];
  return list.map((x, j) => (j !== i ? x : c.edits || !x.edits ? c : { ...c, edits: x.edits }));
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
  const badEdits: string[] = [];
  data.forEach((e, i) => {
    const name = typeof e?.name === 'string' ? e.name.trim() : '';
    try {
      if (!name) throw new Error();
      const root = validateOrg(e.root);
      const { edits, dropped } = readEdits(e.edits);
      if (dropped) badEdits.push(name);
      companies = upsert(companies, edits ? { name, root, edits } : { name, root });
    } catch {
      bad.push(name || `#${i + 1}`);
    }
  });
  const warnings = [
    ...(bad.length
      ? [`Empresas guardadas ignoradas por estarem inválidas: ${bad.join(', ')}.`]
      : []),
    ...badEdits.map((n) => `Edições guardadas inválidas ignoradas em "${n}".`),
  ];
  return { companies, warnings };
}

/** Companies whose name contains the search, ignoring case, in list order (spec 010 FR-008). */
export const companyMatches = (companies: Company[], q: string, f = NO_FILTERS): string[] =>
  q
    ? companies
        .filter((c) => companyPasses(c, f) && c.name.toLowerCase().includes(q.toLowerCase()))
        .map((c) => c.name)
    : [];

export interface CategoryGroup {
  label: string | null; // null = "Sem categoria"
  companies: Company[];
}

/** The company's category: the root's `category`, trimmed; blank is null (spec 007 R2). */
export const categoryOf = (c: Company): string | null =>
  (c.edits?.category ?? c.root.category)?.trim() || null; // an edited category wins (spec 008 FR-007)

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

/** Filter criteria (spec 011, data-model.md Filters); session only. `''` in categories = no category. */
export interface Filters {
  role: string;
  companies: string[];
  categories: string[];
}

export const NO_FILTERS: Filters = { role: '', companies: [], categories: [] };

export const filtersActive = (f: Filters): boolean =>
  !!f.role || f.companies.length > 0 || f.categories.length > 0;

const keyOf = (c: Company): string => {
  const label = categoryOf(c);
  return label === null ? '' : categoryKey(label);
};

/** Trims the role and drops companies/categories that no longer exist (research R4). */
export function pruneFilters(f: Filters, companies: Company[]): Filters {
  const names = new Set(companies.map((c) => c.name));
  const keys = new Set(companies.map(keyOf));
  return {
    role: f.role.trim(),
    companies: f.companies.filter((n) => names.has(n)),
    categories: f.categories.filter((k) => keys.has(k)),
  };
}

export const companyPasses = (c: Company, f: Filters): boolean =>
  (!f.companies.length || f.companies.includes(c.name)) &&
  (!f.categories.length || f.categories.includes(keyOf(c)));

/** A person counts if the role contains f.role and the search matches; never the draw.io box (R1). */
export const personPasses = (n: OrgNode, f: Filters, q: string): boolean =>
  n.id !== VIRTUAL_ROOT_ID &&
  (!f.role || (n.role ?? '').toLowerCase().includes(f.role.toLowerCase())) &&
  (!q || matches(n, q));

/** One person of the filtered set (data-model.md PersonRow); key = company + id. */
export interface PersonRow {
  company: string;
  category: string | null;
  id: string;
  name: string;
  role: string;
}

/** Everyone who passes, in every company that passes, edits applied; list then tree order (R2, FR-008). */
export function filterPeople(companies: Company[], f: Filters, q: string): PersonRow[] {
  const out: PersonRow[] = [];
  for (const c of companies) {
    if (!companyPasses(c, f)) continue;
    const category = categoryOf(c);
    const walk = (n: OrgNode): void => {
      if (personPasses(n, f, q))
        out.push({ company: c.name, category, id: n.id, name: n.name, role: n.role });
      childrenOf(n).forEach(walk);
    };
    walk(applyEdits(c.root, c.edits).root);
  }
  return out;
}

import { computed, effect, Injectable, signal, untracked } from '@angular/core';
import {
  Company,
  companyName,
  companyPasses,
  filterPeople,
  Filters,
  filtersActive,
  groupByCategory,
  NO_FILTERS,
  personPasses,
  pruneFilters,
  readStored,
  STORAGE_KEY,
  upsert,
} from './companies';
import { DEFAULT_COMPANIES } from './default-companies';
import { applyEdits, CompanyEdits, diffFields, PersonFields } from './edits';
import { buildIndex, filterTree, OrgNode, parseInput, path, prune, TitleBy } from './org';

/** The edit action open in the left panel (spec 008, research R5). */
export interface Editing {
  kind: 'add' | 'edit' | 'move' | 'remove' | 'category';
  id: string;
}

const UNSAVED = 'Há uma edição por guardar. Continuar?';

/** Single source of truth: the loaded companies. Everything else is derived (spec 004). */
const TITLE_KEY = 'orgchart.title';
const SCOPE_KEY = 'orgchart.scope';
export type SearchScope = 'all' | 'current';

@Injectable({ providedIn: 'root' })
export class OrgStore {
  readonly companies = signal<Company[]>([]);
  /** Name of the company on screen; null only when there are none. */
  readonly current = signal<string | null>(null);
  readonly company = computed<Company | null>(
    () => this.companies().find((c) => c.name === this.current()) ?? null,
  );
  /** The tree on screen: the file plus its edits (constitution v2.2 III). */
  readonly applied = computed(() => {
    const c = this.company();
    return c ? applyEdits(c.root, c.edits) : null;
  });
  readonly root = computed<OrgNode | null>(() => this.applied()?.root ?? null);
  readonly editWarnings = computed(() => this.applied()?.warnings ?? []);
  readonly selectedId = signal<string | null>(null);
  readonly query = signal('');
  readonly error = signal<string | null>(null);
  /** Non-blocking notes: last load (e.g. draw.io arrows ignored), storage read/write problems. */
  readonly warnings = signal<string[]>([]);
  /** Detail panel visibility; closing it keeps the selection (FR-027). */
  readonly detailOpen = signal(false);
  readonly allWarnings = computed(() => [...this.warnings(), ...this.editWarnings()]);
  readonly editing = signal<Editing | null>(null);

  /** Filter criteria as picked (spec 011); session only. Read activeFilters, which drops stale values (R4). */
  readonly filters = signal<Filters>(NO_FILTERS);
  readonly activeFilters = computed(() => pruneFilters(this.filters(), this.companies()));
  readonly filtersActive = computed(() => filtersActive(this.activeFilters()));
  /** Diagram or the cross-company list (spec 011 FR-005). Not saved. */
  readonly view = signal<'graph' | 'list'>('graph');

  /** Node title: name or role (spec 009); remembered in this browser, not part of the data. */
  readonly titleBy = signal<TitleBy>(localStorage.getItem(TITLE_KEY) === 'role' ? 'role' : 'name');
  /** Search in every company or only the one on screen (spec 010 FR-002); remembered in this browser. */
  readonly searchScope = signal<SearchScope>(
    localStorage.getItem(SCOPE_KEY) === 'current' ? 'current' : 'all',
  );
  readonly groups = computed(() => groupByCategory(this.companies()));
  readonly hasCategories = computed(() => this.groups().some((g) => g.label !== null));
  /** Company menu: only the chosen categories, but the company on screen always stays (spec 011 R3). */
  readonly visibleGroups = computed(() => {
    const only = { ...NO_FILTERS, categories: this.activeFilters().categories };
    return this.groups()
      .map((g) => ({
        ...g,
        companies: g.companies.filter((c) => c.name === this.current() || companyPasses(c, only)),
      }))
      .filter((g) => g.companies.length);
  });

  /** The filtered set across every company (FR-008): the list, "Noutras empresas", later the export. */
  readonly people = computed(() =>
    filterPeople(this.companies(), this.activeFilters(), this.query()),
  );

  readonly index = computed(() => {
    const r = this.root();
    return r ? buildIndex(r) : null;
  });

  readonly filtered = computed<OrgNode[]>(() => {
    const r = this.root();
    if (!r) return [];
    const q = this.query();
    const f = this.activeFilters();
    if (!filtersActive(f)) return q ? filterTree([r], q) : [r];
    // Filters: matches and their bosses only, no reports (spec 011 R1).
    const c = this.company();
    return c && companyPasses(c, f) ? prune([r], (n) => personPasses(n, f, q)) : [];
  });

  readonly selectedPath = computed(() => {
    const idx = this.index();
    const id = this.selectedId();
    return idx && id ? path(idx, id) : [];
  });

  readonly selected = computed(() => this.selectedPath().at(-1) ?? null);

  constructor() {
    // Browser-local persistence (constitution v2 II, contracts/storage.md). Stored data is re-validated.
    // Nothing saved yet (first visit, or every company removed): start with the default companies.
    const saved = localStorage.getItem(STORAGE_KEY);
    const stored =
      saved === null ? { companies: DEFAULT_COMPANIES, warnings: [] } : readStored(saved);
    this.companies.set(stored.companies);
    this.current.set(stored.companies[0]?.name ?? null);
    this.warnings.set(stored.warnings);
    effect(() => localStorage.setItem(TITLE_KEY, this.titleBy()));
    effect(() => localStorage.setItem(SCOPE_KEY, this.searchScope()));

    effect(() => {
      const list = this.companies();
      try {
        if (list.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        else localStorage.removeItem(STORAGE_KEY);
      } catch {
        const msg = `Não foi possível guardar "${untracked(this.current)}" neste browser (sem espaço).`;
        untracked(() => this.warnings.update((w) => [...w, msg]));
      }
    });
  }

  /** Adds (or replaces by name) a company only if text is valid; a failure changes nothing (FR-010). */
  load(text: string, fileName?: string): void {
    try {
      const { root, warnings } = parseInput(text);
      const name = companyName(fileName, root);
      this.companies.update((list) => upsert(list, { name, root }));
      this.current.set(name);
      this.warnings.set(warnings);
      this.selectedId.set(null);
      this.query.set('');
      this.filters.set(NO_FILTERS); // a new file is shown unfiltered (spec 011 R4)
      this.error.set(null);
      this.detailOpen.set(false);
      this.editing.set(null);
    } catch (e) {
      this.error.set((e as Error).message);
    }
  }

  /** Default companies not in the list (by name); "Empresas padrão" adds these back. */
  readonly missingDefaults = computed(() => {
    const have = new Set(this.companies().map((c) => c.name));
    return DEFAULT_COMPANIES.filter((c) => !have.has(c.name));
  });

  /** Adds back the missing default companies; the ones present, and their edits, are left alone. */
  loadDefaults(): void {
    const add = this.missingDefaults();
    if (!add.length) return;
    this.companies.update((list) => [...list, ...add]);
    if (!this.current()) this.current.set(add[0].name);
    this.error.set(null);
  }

  /** Shows another company; keeps the search so it opens already filtered (research R2). */
  switchTo(name: string): void {
    if (name === this.current() || !this.companies().some((c) => c.name === name)) return;
    if (!this.leaveEdit()) return;
    this.current.set(name);
    this.selectedId.set(null);
    this.detailOpen.set(false);
  }

  /**
   * Opens a search result (spec 010 R3): a person (with id) keeps the search; a company (no id) clears
   * selection and search. Filters stay: the company on screen is always in the menu (spec 011 R3).
   */
  openResult(company: string, id?: string): void {
    this.switchTo(company);
    if (this.current() !== company) return; // cancelled: unsaved edit kept
    if (id) return this.select(id);
    if (!this.leaveEdit()) return;
    this.selectedId.set(null);
    this.detailOpen.set(false);
    this.setQuery('');
  }

  /** Removing the company on screen moves to the next one, else the previous, else none. */
  remove(name: string): void {
    const list = this.companies();
    const i = list.findIndex((c) => c.name === name);
    if (i < 0 || !this.leaveEdit()) return;
    const rest = list.filter((_, j) => j !== i);
    this.companies.set(rest);
    if (this.current() !== name) return;
    this.current.set(rest[Math.min(i, rest.length - 1)]?.name ?? null);
    this.selectedId.set(null);
    this.detailOpen.set(false);
  }

  patchFilters(p: Partial<Filters>): void {
    this.filters.update((f) => ({ ...f, ...p }));
  }

  /** "Limpar filtros" (FR-009): criteria only, the search stays. */
  clearFilters(): void {
    this.filters.set(NO_FILTERS);
  }

  /** True if nothing is being edited, or the user agrees to drop it (research R8). */
  private leaveEdit(): boolean {
    if (this.editing() && !confirm(UNSAVED)) return false;
    this.editing.set(null);
    return true;
  }

  /** Changes the edits of the company on screen; empty entries are dropped. */
  private companyEdits(fn: (e: CompanyEdits) => void): void {
    const name = this.current();
    this.companies.update((list) =>
      list.map((c) => {
        if (c.name !== name) return c;
        const e: CompanyEdits = structuredClone(c.edits ?? { people: {} });
        fn(e);
        for (const [id, pe] of Object.entries(e.people)) {
          for (const k of Object.keys(pe) as (keyof typeof pe)[])
            if (pe[k] === undefined) delete pe[k];
          if (!Object.keys(pe).length) delete e.people[id];
        }
        if (e.category === undefined) delete e.category;
        const empty = !Object.keys(e.people).length && e.category === undefined;
        return empty ? { name: c.name, root: c.root } : { ...c, edits: e };
      }),
    );
  }

  addPerson(parentId: string, fields: PersonFields): void {
    const id = crypto.randomUUID();
    this.companyEdits((e) => (e.people[id] = { added: true, parent: parentId, fields }));
    this.editing.set(null);
    this.select(id);
  }

  /** Stores only what differs from the file's person, so the rest follows the file (FR-014). */
  savePerson(id: string, fields: PersonFields): void {
    const c = this.company();
    if (!c) return;
    const base = buildIndex(c.root).byId.get(id);
    this.companyEdits((e) => {
      const pe = (e.people[id] ??= {});
      const f = pe.added && !base ? fields : diffFields(base, fields);
      pe.fields = Object.keys(f).length ? f : undefined;
    });
    this.editing.set(null);
  }

  movePerson(id: string, parentId: string): void {
    this.companyEdits((e) => ((e.people[id] ??= {}).parent = parentId));
    this.editing.set(null);
  }

  removePerson(id: string, mode: 'reassign' | 'cascade'): void {
    const boss = this.index()?.parentOf.get(id);
    this.companyEdits((e) => ((e.people[id] ??= {}).removed = mode));
    this.editing.set(null);
    if (boss) this.select(boss);
  }

  setCategory(value: string): void {
    const v = value.trim();
    const base = this.company()?.root.category?.trim() ?? '';
    this.companyEdits((e) => (e.category = v === base ? undefined : v));
    this.editing.set(null);
  }

  /** Back to the file as loaded (FR-016). */
  discardEdits(): void {
    const name = this.current();
    this.companies.update((list) =>
      list.map((c) => (c.name === name ? { name: c.name, root: c.root } : c)),
    );
    this.editing.set(null);
  }

  select(id: string): void {
    if (!this.index()?.byId.has(id)) return;
    if (id !== this.selectedId() && !this.leaveEdit()) return;
    this.selectedId.set(id);
    this.detailOpen.set(true);
  }

  closeDetail(): void {
    if (!this.leaveEdit()) return;
    this.detailOpen.set(false);
  }

  setQuery(q: string): void {
    this.query.set(q.trim());
  }
}

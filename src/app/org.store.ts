import { computed, effect, Injectable, signal, untracked } from '@angular/core';
import {
  Company,
  companyName,
  filterGroups,
  groupByCategory,
  readStored,
  STORAGE_KEY,
  upsert,
} from './companies';
import { applyEdits, CompanyEdits, diffFields, PersonFields } from './edits';
import { buildIndex, filterTree, OrgNode, parseInput, path, TitleBy } from './org';

/** The edit action open in the left panel (spec 008, research R5). */
export interface Editing {
  kind: 'add' | 'edit' | 'move' | 'remove' | 'category';
  id: string;
}

const UNSAVED = 'Há uma edição por guardar. Continuar?';

/** Single source of truth: the loaded companies. Everything else is derived (spec 004). */
const TITLE_KEY = 'orgchart.title';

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

  /** Category key picked in the company menu; null = all (spec 007). Not saved. */
  readonly categoryFilter = signal<string | null>(null);

  /** Node title: name or role (spec 009); remembered in this browser, not part of the data. */
  readonly titleBy = signal<TitleBy>(localStorage.getItem(TITLE_KEY) === 'role' ? 'role' : 'name');
  readonly groups = computed(() => groupByCategory(this.companies()));
  readonly hasCategories = computed(() => this.groups().some((g) => g.label !== null));
  readonly visibleGroups = computed(() => filterGroups(this.groups(), this.categoryFilter()));

  readonly index = computed(() => {
    const r = this.root();
    return r ? buildIndex(r) : null;
  });

  readonly filtered = computed<OrgNode[]>(() => {
    const r = this.root();
    if (!r) return [];
    const q = this.query();
    return q ? filterTree([r], q) : [r];
  });

  readonly selectedPath = computed(() => {
    const idx = this.index();
    const id = this.selectedId();
    return idx && id ? path(idx, id) : [];
  });

  readonly selected = computed(() => this.selectedPath().at(-1) ?? null);

  constructor() {
    // Browser-local persistence (constitution v2 II, contracts/storage.md). Stored data is re-validated.
    const stored = readStored(localStorage.getItem(STORAGE_KEY));
    this.companies.set(stored.companies);
    this.current.set(stored.companies[0]?.name ?? null);
    this.warnings.set(stored.warnings);
    effect(() => localStorage.setItem(TITLE_KEY, this.titleBy()));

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
      this.error.set(null);
      this.detailOpen.set(false);
      this.editing.set(null);
    } catch (e) {
      this.error.set((e as Error).message);
    }
  }

  /** Shows another company; keeps the search so it opens already filtered (research R2). */
  switchTo(name: string): void {
    if (name === this.current() || !this.companies().some((c) => c.name === name)) return;
    if (!this.leaveEdit()) return;
    this.current.set(name);
    this.selectedId.set(null);
    this.detailOpen.set(false);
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

  /** Filters the company menu; if the company on screen is filtered away, shows the first one left. */
  setCategoryFilter(key: string | null): void {
    this.categoryFilter.set(key);
    const visible = this.visibleGroups().flatMap((g) => g.companies);
    if (!visible.some((c) => c.name === this.current()) && visible[0])
      this.switchTo(visible[0].name);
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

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
import { buildIndex, filterTree, OrgNode, parseInput, path } from './org';

/** Single source of truth: the loaded companies. Everything else is derived (spec 004). */
@Injectable({ providedIn: 'root' })
export class OrgStore {
  readonly companies = signal<Company[]>([]);
  /** Name of the company on screen; null only when there are none. */
  readonly current = signal<string | null>(null);
  readonly root = computed<OrgNode | null>(
    () => this.companies().find((c) => c.name === this.current())?.root ?? null,
  );
  readonly selectedId = signal<string | null>(null);
  readonly query = signal('');
  readonly error = signal<string | null>(null);
  /** Non-blocking notes: last load (e.g. draw.io arrows ignored), storage read/write problems. */
  readonly warnings = signal<string[]>([]);
  /** Detail panel visibility; closing it keeps the selection (FR-027). */
  readonly detailOpen = signal(false);

  /** Category key picked in the company menu; null = all (spec 007). Not saved. */
  readonly categoryFilter = signal<string | null>(null);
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
    } catch (e) {
      this.error.set((e as Error).message);
    }
  }

  /** Shows another company; keeps the search so it opens already filtered (research R2). */
  switchTo(name: string): void {
    if (name === this.current() || !this.companies().some((c) => c.name === name)) return;
    this.current.set(name);
    this.selectedId.set(null);
    this.detailOpen.set(false);
  }

  /** Removing the company on screen moves to the next one, else the previous, else none. */
  remove(name: string): void {
    const list = this.companies();
    const i = list.findIndex((c) => c.name === name);
    if (i < 0) return;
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

  select(id: string): void {
    if (!this.index()?.byId.has(id)) return;
    this.selectedId.set(id);
    this.detailOpen.set(true);
  }

  closeDetail(): void {
    this.detailOpen.set(false);
  }

  setQuery(q: string): void {
    this.query.set(q.trim());
  }
}

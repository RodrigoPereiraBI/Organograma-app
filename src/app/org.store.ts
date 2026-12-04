import { computed, Injectable, signal } from '@angular/core';
import { buildIndex, filterTree, OrgNode, parseInput, path } from './org';

/** Single source of truth: the loaded JSON. Everything else is derived. */
@Injectable({ providedIn: 'root' })
export class OrgStore {
  readonly root = signal<OrgNode | null>(null);
  readonly selectedId = signal<string | null>(null);
  readonly query = signal('');
  readonly error = signal<string | null>(null);
  /** Non-blocking notes from the last successful load (e.g. draw.io arrows ignored). */
  readonly warnings = signal<string[]>([]);
  /** Detail panel visibility; closing it keeps the selection (FR-027). */
  readonly detailOpen = signal(false);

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

  /** Replaces the tree only if text is valid; otherwise sets error and keeps the current tree. */
  load(text: string): void {
    try {
      const { root, warnings } = parseInput(text);
      this.root.set(root);
      this.warnings.set(warnings);
      this.selectedId.set(null);
      this.query.set('');
      this.error.set(null);
      this.detailOpen.set(false);
    } catch (e) {
      this.error.set((e as Error).message);
    }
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

import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { Breadcrumb } from './breadcrumb';
import { categoryKey, categoryOf } from './companies';

type PickField = 'companies' | 'categories';
import { exportJson } from './edits';
import { DetailPanel } from './detail-panel';
import { JsonLoader } from './json-loader';
import { OrgStore } from './org.store';
import { OrgGraph } from './org-graph';
import { OrgTree } from './org-tree';
import { PeopleList } from './people-list';

@Component({
  selector: 'app-root',
  imports: [
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    NgTemplateOutlet,
    JsonLoader,
    OrgTree,
    OrgGraph,
    PeopleList,
    Breadcrumb,
    DetailPanel,
  ],
  templateUrl: './app.html',
  host: { class: 'flex h-screen flex-col' },
})
export class App {
  protected readonly store = inject(OrgStore);
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private readonly category = viewChild<ElementRef<HTMLInputElement>>('cat');
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    // Category field opens focused and selected, ready to type.
    effect(() => {
      const el = this.category()?.nativeElement;
      el?.focus();
      el?.select();
    });
    // A load clears the query; mirror that in the box. Switching company keeps it (spec 004 R2).
    effect(() => {
      if (this.store.query()) return;
      untracked(() => {
        clearTimeout(this.timer);
        this.search().nativeElement.value = '';
      });
    });
  }

  /** Organization-level edits (spec 008 FR-007, FR-015, FR-016); person edits live in the detail panel. */
  protected editCategory(): void {
    const c = this.store.current();
    if (c) this.store.editing.set({ kind: 'category', id: c });
  }

  protected readonly currentCategory = computed(() => {
    const c = this.store.company();
    return (c && categoryOf(c)) ?? '';
  });

  /** Removing a whole company cannot be undone: confirm (Apple: confirm only the irreversible). */
  protected removeCompany(): void {
    const c = this.store.current();
    if (c && confirm(`Remover a empresa «${c}»? Esta ação não pode ser anulada.`)) this.store.remove(c);
  }

  protected download(): void {
    const root = this.store.root();
    if (!root) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([exportJson(root)], { type: 'application/json' }));
    a.download = `${this.store.current()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  protected discard(): void {
    if (confirm('Descartar todas as edições desta organização?')) this.store.discardEdits();
  }

  /** Options of the Organização / Categoria pick lists (spec 011 FR-001); '' = "Sem categoria". */
  protected readonly companyOptions = computed(() =>
    this.store.companies().map((c) => ({ value: c.name, label: c.name })),
  );
  protected readonly categoryOptions = computed(() =>
    this.store.groups().map((g) => ({
      value: g.label === null ? '' : categoryKey(g.label),
      label: g.label ?? 'Sem categoria',
    })),
  );

  protected isPicked(field: PickField, value: string): boolean {
    return this.store.activeFilters()[field].includes(value);
  }

  protected toggle(field: PickField, value: string): void {
    const now = this.store.activeFilters()[field];
    this.store.patchFilters({
      [field]: now.includes(value) ? now.filter((v) => v !== value) : [...now, value],
    });
  }

  /** "Organização", one picked value, or "N escolhidas". */
  protected summaryOf(label: string, field: PickField): string {
    const picked = this.store.activeFilters()[field];
    const opts = field === 'companies' ? this.companyOptions() : this.categoryOptions();
    if (!picked.length) return label;
    if (picked.length > 1) return `${label}: ${picked.length}`;
    return opts.find((o) => o.value === picked[0])?.label ?? label;
  }

  /** 250 ms debounce (FR-015). */
  protected onSearch(value: string): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.store.setQuery(value), 250);
  }
}

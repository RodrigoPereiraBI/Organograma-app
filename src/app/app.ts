import { Component, effect, ElementRef, inject, untracked, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Breadcrumb } from './breadcrumb';
import { categoryKey, categoryOf } from './companies';
import { exportJson } from './edits';
import { DetailPanel } from './detail-panel';
import { JsonLoader } from './json-loader';
import { OrgStore } from './org.store';
import { OrgGraph } from './org-graph';
import { OrgTree } from './org-tree';

@Component({
  selector: 'app-root',
  imports: [MatButtonModule, MatIconModule, JsonLoader, OrgTree, OrgGraph, Breadcrumb, DetailPanel],
  templateUrl: './app.html',
  host: { class: 'flex h-screen flex-col' },
})
export class App {
  protected readonly store = inject(OrgStore);
  protected readonly key = categoryKey;
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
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
    const c = this.store.company();
    if (!c) return;
    const v = prompt('Categoria da organização (vazio = sem categoria):', categoryOf(c) ?? '');
    if (v !== null) this.store.setCategory(v);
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

  /** 250 ms debounce (FR-015). */
  protected onSearch(value: string): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.store.setQuery(value), 250);
  }
}

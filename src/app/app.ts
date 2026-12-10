import { Component, effect, ElementRef, inject, untracked, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Breadcrumb } from './breadcrumb';
import { categoryKey } from './companies';
import { DetailPanel } from './detail-panel';
import { JsonLoader } from './json-loader';
import { OrgStore } from './org.store';
import { OrgGraph } from './org-graph';
import { OrgTree } from './org-tree';
import { TreeEditor } from './tree-editor';

@Component({
  selector: 'app-root',
  imports: [
    MatButtonModule,
    MatIconModule,
    JsonLoader,
    OrgTree,
    OrgGraph,
    Breadcrumb,
    DetailPanel,
    TreeEditor,
  ],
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

  /** 250 ms debounce (FR-015). */
  protected onSearch(value: string): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.store.setQuery(value), 250);
  }
}

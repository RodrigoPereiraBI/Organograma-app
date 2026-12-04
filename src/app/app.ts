import { Component, effect, ElementRef, inject, untracked, viewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Breadcrumb } from './breadcrumb';
import { DetailPanel } from './detail-panel';
import { JsonLoader } from './json-loader';
import { OrgStore } from './org.store';
import { OrgGraph } from './org-graph';
import { OrgTree } from './org-tree';

@Component({
  selector: 'app-root',
  imports: [MatIconModule, JsonLoader, OrgTree, OrgGraph, Breadcrumb, DetailPanel],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly store = inject(OrgStore);
  private readonly search = viewChild.required<ElementRef<HTMLInputElement>>('search');
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    // A new tree clears the search box (the store already cleared the query).
    effect(() => {
      this.store.root();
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

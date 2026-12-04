import {
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import type { Core, StylesheetJson } from 'cytoscape';
import { idsOf, toElements, treePositions } from './org';
import { OrgStore } from './org.store';

const ACCENT = '#0096ad';

const STYLE: StylesheetJson = [
  {
    selector: 'node',
    style: {
      shape: 'round-rectangle',
      width: 180,
      height: 56,
      'background-color': '#fff',
      'border-width': 1,
      'border-color': '#c4c4c4',
      label: 'data(label)',
      'text-wrap': 'wrap',
      'text-max-width': '168px',
      'text-valign': 'center',
      'text-halign': 'center',
      'font-size': 12,
      'font-family': 'Roboto, sans-serif',
      color: '#0d0d0d',
    },
  },
  {
    selector: 'edge',
    style: {
      'curve-style': 'taxi',
      'taxi-direction': 'downward',
      width: 1.5,
      'line-color': '#b0b0b0',
    },
  },
  { selector: 'node.path', style: { 'border-color': ACCENT, 'border-width': 2 } },
  { selector: 'edge.path', style: { 'line-color': ACCENT, width: 2 } },
  {
    selector: 'node.selected',
    style: { 'border-color': ACCENT, 'border-width': 3, 'background-color': '#e6f5f7' },
  },
  { selector: '.faded', style: { opacity: 0.2 } },
];

/** Read-only org diagram (spec 002 US2/US3). All state comes from OrgStore. */
@Component({
  selector: 'app-org-graph',
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div #cy class="cy"></div>
    @if (store.root()) {
      <button mat-stroked-button type="button" class="fit" (click)="fit()">
        <mat-icon>fit_screen</mat-icon> Enquadrar
      </button>
    }
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      height: 100%;
    }
    .cy {
      position: absolute;
      inset: 0;
    }
    .fit {
      position: absolute;
      top: 8px;
      right: 8px;
      background: #fff;
    }
  `,
})
export class OrgGraph {
  protected readonly store = inject(OrgStore);
  private readonly container = viewChild.required<ElementRef<HTMLDivElement>>('cy');
  private cy?: Core;
  private cyReady?: Promise<Core>;
  private resize?: ResizeObserver;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.resize?.disconnect();
      this.cy?.destroy();
    });

    // New tree: rebuild elements, lay out top-down, fit (FR-011/012/016).
    effect(() => {
      const root = this.store.root();
      if (!root) {
        untracked(() => this.cy?.elements().remove()); // last company removed (spec 004)
        return;
      }
      untracked(async () => {
        const cy = await this.ensureCy();
        if (this.store.root() !== root) return; // a newer load won the race
        cy.elements().remove();
        cy.add(toElements(root));
        const pos = treePositions(root);
        cy.layout({
          name: 'preset',
          positions: pos,
          fit: true,
          padding: 30,
        }).run();
        this.applySelection(false);
        this.applyFilter();
      });
    });

    // Selection from anywhere: highlight node + path to root, centre it (FR-018).
    effect(() => {
      this.store.selectedId();
      untracked(() => this.applySelection(true));
    });

    // Active search: fade what is not in the result, without hiding/moving (FR-021).
    effect(() => {
      this.store.filtered();
      this.store.query();
      untracked(() => this.applyFilter());
    });
  }

  protected fit(): void {
    this.cy?.fit(undefined, 30);
  }

  /** Created lazily: no canvas work until there is data (keeps jsdom tests canvas-free). */
  private ensureCy(): Promise<Core> {
    return (this.cyReady ??= this.createCy());
  }

  /** Cytoscape is loaded on demand (own chunk), keeping it out of the initial bundle. */
  private async createCy(): Promise<Core> {
    const { default: cytoscape } = await import('cytoscape');
    const container = this.container().nativeElement;
    this.cy = cytoscape({
      container,
      style: STYLE,
      autoungrabify: true,
      autounselectify: true,
      boxSelectionEnabled: false,
      minZoom: 0.1,
      maxZoom: 3,
    });
    this.cy.on('tap', 'node', (e) => this.store.select(e.target.id()));
    // Column/panel changes do not fire window resize; keep the canvas in step (FR-026).
    // Next frame: resizing inside the callback trips "ResizeObserver loop" errors.
    this.resize = new ResizeObserver(() => requestAnimationFrame(() => this.cy?.resize()));
    this.resize.observe(container);
    return this.cy;
  }

  private applySelection(animate: boolean): void {
    const cy = this.cy;
    if (!cy) return;
    cy.elements().removeClass('selected path');
    const id = this.store.selectedId();
    if (!id) return;
    const node = cy.getElementById(id);
    if (node.empty()) return;
    node.addClass('selected');
    node.predecessors().addClass('path');
    // Next frame: the detail panel may just have opened and shrunk the canvas.
    if (animate)
      requestAnimationFrame(() => {
        cy.resize();
        cy.animate({ center: { eles: node } }, { duration: 300 });
      });
  }

  private applyFilter(): void {
    const cy = this.cy;
    if (!cy) return;
    cy.elements().removeClass('faded');
    if (!this.store.query()) return;
    const keep = idsOf(this.store.filtered());
    cy.nodes()
      .filter((n) => !keep.has(n.id()))
      .addClass('faded');
    cy.edges()
      .filter((e) => !keep.has(e.source().id()) || !keep.has(e.target().id()))
      .addClass('faded');
  }
}

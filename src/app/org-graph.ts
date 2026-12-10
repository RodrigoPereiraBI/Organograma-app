import {
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import type { Core, StylesheetJson } from 'cytoscape';
import { CARD_H, CARD_W } from './node-card';
import { cardOf, idsOf, stacksChildren, toElements, treePositions } from './org';
import { OrgStore } from './org.store';

const ACCENT = '#404e3b'; // = --color-accent; Cytoscape cannot read CSS vars
/** x offset (from the boss centre) where stacked-view lines leave the boss box. */
const STACK_SRC_X = -CARD_W / 2 + 20;

const STYLE: StylesheetJson = [
  {
    selector: 'node',
    style: {
      shape: 'round-rectangle',
      width: CARD_W,
      height: CARD_H,
      'background-color': '#fff',
      'border-width': 1,
      'border-color': '#d5ddd0',
      'corner-radius': '12px',
      // Name + role are drawn by the card image (node-card.ts), so the name can stand out.
      'background-image': 'data(image)',
      'background-width': CARD_W,
      'background-height': CARD_H,
    },
  },
  {
    selector: 'edge',
    style: {
      'curve-style': 'taxi',
      'taxi-direction': 'downward',
      width: 1.5,
      'line-color': '#bac8b1',
    },
  },
  { selector: 'node.path', style: { 'border-color': '#7b9669', 'border-width': 2 } },
  { selector: 'edge.path', style: { 'line-color': '#7b9669', width: 2.5 } },
  {
    selector: 'node.selected',
    style: {
      'border-color': ACCENT,
      'border-width': 2.5,
      'background-color': '#eef2eb',
    },
  },
  {
    // Stacked view (FR-030): an L from the boss's lower-left down to the report's left edge.
    // The corner is per-edge (data sw/sd, set in layoutStacked); taxi ignores fixed endpoints.
    selector: 'edge.stacked',
    style: {
      'curve-style': 'segments',
      'edge-distances': 'node-position',
      'source-endpoint': `${STACK_SRC_X}px ${CARD_H / 2}px`,
      'target-endpoint': `${-CARD_W / 2}px 0px`,
      'segment-weights': 'data(sw)',
      'segment-distances': 'data(sd)',
    },
  },
  { selector: '.faded', style: { opacity: 0.18 } },
];

const STACK_KEY = 'orgchart.stack';

/** Read-only org diagram (spec 002 US2/US3). All state comes from OrgStore. */
@Component({
  selector: 'app-org-graph',
  imports: [MatButtonModule, MatButtonToggleModule, MatIconModule],
  host: { class: 'relative block h-full' },
  template: `
    <div #cy class="cy"></div>
    @if (store.root()) {
      <div class="glass absolute top-3 right-3 flex items-center gap-1 rounded-2xl p-1.5">
        <mat-button-toggle-group
          aria-label="TÃ­tulo"
          hideSingleSelectionIndicator
          [value]="store.titleBy()"
          (change)="store.titleBy.set($event.value)"
        >
          <mat-button-toggle value="name">Nome</mat-button-toggle>
          <mat-button-toggle value="role">Cargo</mat-button-toggle>
        </mat-button-toggle-group>
        <button
          mat-button
          type="button"
          [class.on]="stack()"
          [attr.aria-pressed]="stack()"
          (click)="stack.set(!stack())"
        >
          <mat-icon>view_agenda</mat-icon> Empilhar subordinados
        </button>
        <button mat-button type="button" (click)="fit()">
          <mat-icon>fit_screen</mat-icon> Enquadrar
        </button>
      </div>
    }
  `,
  // Not Tailwind: Cytoscape injects an unlayered "position: relative" on its container, and
  // mat-button sets its own unlayered background and colour; both win over utilities.
  styles: `
    /* Dot grid on the morning surface: gives the canvas depth without competing with cards. */
    .cy {
      position: absolute;
      inset: 0;
      background-color: var(--color-surface);
      background-image: radial-gradient(rgb(108 132 128 / 0.22) 1px, transparent 1px);
      background-size: 20px 20px;
    }
    button.on {
      background: var(--color-mint);
      color: var(--color-ink);
    }
  `,
})
export class OrgGraph {
  protected readonly store = inject(OrgStore);
  private readonly container = viewChild.required<ElementRef<HTMLDivElement>>('cy');
  private cy?: Core;
  private cyReady?: Promise<Core>;
  private resize?: ResizeObserver;
  /** Stacked view toggle (spec 002 FR-030); remembered in this browser. */
  protected readonly stack = signal(localStorage.getItem(STACK_KEY) === '1');

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.resize?.disconnect();
      this.cy?.destroy();
    });

    effect(() => localStorage.setItem(STACK_KEY, this.stack() ? '1' : '0'));

    // New tree or view toggle: rebuild elements, lay out top-down, fit (FR-011/012/016/030).
    effect(() => {
      const stack = this.stack();
      const root = this.store.root();
      if (!root) {
        untracked(() => this.cy?.elements().remove()); // last company removed (spec 004)
        return;
      }
      untracked(async () => {
        const cy = await this.ensureCy();
        if (this.store.root() !== root) return; // a newer load won the race
        cy.elements().remove();
        cy.add(toElements(root, untracked(this.store.titleBy)));
        const pos = treePositions(root, undefined, undefined, stack);
        if (stack) this.layoutStacked(cy, pos);
        cy.layout({
          name: 'preset',
          positions: pos,
          fit: true,
          padding: 30,
        }).run();
        // Centre the selection: a search result from another company is selected before this rebuild (spec 010 R1).
        this.applySelection(!!this.store.selectedId());
        this.applyFilter();
      });
    });

    // Title mode (spec 009): swap only the card images, so zoom/pan/selection stay put.
    effect(() => {
      const mode = this.store.titleBy();
      untracked(() =>
        this.cy?.nodes().forEach((n) => {
          const node = this.store.index()?.byId.get(n.id());
          if (node) n.data('image', cardOf(node, mode));
        }),
      );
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
      this.store.filtersActive();
      untracked(() => this.applyFilter());
    });
  }

  /**
   * Marks boss â†’ report edges of stacked groups and gives each its corner: the bend point
   * (source x, target y) expressed as segment weight/distance along the sourceâ†’target line.
   */
  private layoutStacked(cy: Core, pos: Record<string, { x: number; y: number }>): void {
    const byId = this.store.index()?.byId;
    cy.edges().forEach((e) => {
      const boss = byId?.get(e.source().id());
      if (!boss || !stacksChildren(boss)) return;
      // Corner C = (where the line leaves the boss, report's centre y), relative to the
      // boss-centre â†’ report-centre line, as Cytoscape segment weight/distance expect.
      const s = pos[e.source().id()];
      const t = pos[e.target().id()];
      const dx = t.x - s.x;
      const dy = t.y - s.y;
      const cx = STACK_SRC_X;
      const cy = t.y - s.y;
      const len2 = dx * dx + dy * dy;
      e.data({ sw: (cx * dx + cy * dy) / len2, sd: (dx * cy - dy * cx) / Math.sqrt(len2) });
      e.addClass('stacked');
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
      minZoom: 0.02, // low enough for "Enquadrar" to fit very wide orgs (FR-014)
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
        // Reduced motion: jump instead of gliding (no vestibular pan).
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        cy.animate({ center: { eles: node } }, { duration: still ? 0 : 300 });
      });
  }

  private applyFilter(): void {
    const cy = this.cy;
    if (!cy) return;
    cy.elements().removeClass('faded');
    if (!this.store.query() && !this.store.filtersActive()) return;
    const keep = idsOf(this.store.filtered());
    cy.nodes()
      .filter((n) => !keep.has(n.id()))
      .addClass('faded');
    cy.edges()
      .filter((e) => !keep.has(e.source().id()) || !keep.has(e.target().id()))
      .addClass('faded');
  }
}

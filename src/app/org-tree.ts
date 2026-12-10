import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTree, MatTreeModule } from '@angular/material/tree';
import { companyMatches } from './companies';
import { childrenOf, highlight, matchInfo, OrgNode, titleOf } from './org';
import { OrgStore } from './org.store';

@Component({
  selector: 'app-org-tree',
  imports: [MatTreeModule, MatButtonModule, MatIconModule],
  host: { class: 'block' },
  template: `
    @if (store.filtered().length) {
      <mat-tree
        [dataSource]="store.filtered()"
        [childrenAccessor]="childrenOf"
        [expansionKey]="key"
        aria-label="Organigrama"
      >
        <mat-tree-node
          *matTreeNodeDef="let node"
          matTreeNodePadding
          [isExpandable]="!!node.children?.length"
          [class.selected]="node.id === store.selectedId()"
          [attr.data-id]="node.id"
          (activation)="store.select(node.id)"
        >
          @if (node.children?.length) {
            <button
              mat-icon-button
              matTreeNodeToggle
              type="button"
              [attr.aria-label]="'abrir ' + node.name"
            >
              <mat-icon>{{ tree()?.isExpanded(node) ? 'expand_more' : 'chevron_right' }}</mat-icon>
            </button>
          } @else {
            <span
              class="inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center p-0"
            ></span>
          }
          <span
            class="flex min-w-0 cursor-pointer items-center gap-1.5 outline-none"
            tabindex="-1"
            [attr.aria-describedby]="hovered()?.node === node ? 'tree-node-tooltip' : null"
            (click)="store.select(node.id)"
            (mouseenter)="showInfo($event, node)"
            (mouseleave)="hovered.set(null)"
            (focusin)="showInfo($event, node)"
            (focusout)="hovered.set(null)"
          >
            <mat-icon class="node-icon">{{ node.children?.length ? 'groups' : 'person' }}</mat-icon>
            <span class="max-w-full shrink-0 min-w-0 overflow-hidden text-ellipsis">
              @for (s of hl(title(node).title); track $index) {
                @if (s.hit) {
                  <mark class="bg-[#ffe082] p-0">{{ s.text }}</mark>
                } @else {
                  {{ s.text }}
                }
              }
            </span>
            <span
              class="min-w-0 overflow-hidden text-ellipsis shrink whitespace-nowrap text-[#7e7e7e] text-[13px]"
            >
              @for (s of hl(title(node).sub); track $index) {
                @if (s.hit) {
                  <mark class="bg-[#ffe082] p-0">{{ s.text }}</mark>
                } @else {
                  {{ s.text }}
                }
              }
            </span>
            @if (node.clients?.length) {
              <span
                class="shrink-0 rounded-[10px] bg-[#0096ad] px-[7px] text-[12px] leading-[18px] text-white"
                [title]="node.clients.join(', ')"
                >{{ node.clients.length }}</span
              >
            }
            @for (c of matchedClients(node); track c) {
              <span
                class="min-w-0 shrink overflow-hidden rounded-[4px] bg-[#f1f1f1] px-1.5 text-[12px] text-ellipsis whitespace-nowrap text-[#444]"
              >
                cliente:
                @for (s of hl(c); track $index) {
                  @if (s.hit) {
                    <mark class="bg-[#ffe082] p-0">{{ s.text }}</mark>
                  } @else {
                    {{ s.text }}
                  }
                }
              </span>
            }
          </span>
        </mat-tree-node>
      </mat-tree>
    } @else if (store.filtersActive()) {
      <p class="px-4 py-6 text-center text-[#7e7e7e]">Nenhuma pessoa corresponde aos filtros</p>
    } @else if (store.query()) {
      <p class="px-4 py-6 text-center text-[#7e7e7e]">
        {{
          others().length || companyHits().length
            ? 'Sem resultados nesta empresa'
            : 'Sem resultados'
        }}
      </p>
    } @else {
      <p class="px-4 py-6 text-center text-[#7e7e7e]">Sem dados disponíveis</p>
    }
    @if (companyHits().length) {
      <section class="border-t border-[#e0e0e0] py-2" aria-label="Empresas">
        <h3 class="mx-4 mt-0 mb-1 text-[12px] font-bold text-[#7e7e7e]">Empresas</h3>
        @for (name of companyHits(); track name) {
          <button
            class="flex w-full cursor-pointer items-center gap-1.5 overflow-hidden border-0 bg-transparent px-4 py-1 text-left whitespace-nowrap [font:inherit] hover:bg-[rgba(0,0,0,0.04)]"
            type="button"
            (click)="store.openResult(name)"
          >
            <mat-icon class="node-icon">business</mat-icon>
            <span class="min-w-0 overflow-hidden text-ellipsis">{{ name }}</span>
          </button>
        }
      </section>
    }
    @if (others().length) {
      <section class="border-t border-[#e0e0e0] py-2" aria-label="Noutras empresas">
        <h3 class="mx-4 mt-0 mb-1 text-[12px] font-bold text-[#7e7e7e]">Noutras empresas</h3>
        @for (m of others(); track m.company + '/' + m.id) {
          <button
            class="flex w-full cursor-pointer items-baseline gap-1.5 overflow-hidden border-0 bg-transparent px-4 py-1 text-left whitespace-nowrap [font:inherit] hover:bg-[rgba(0,0,0,0.04)]"
            type="button"
            (click)="store.openResult(m.company, m.id)"
          >
            <span class="max-w-full shrink-0 min-w-0 overflow-hidden text-ellipsis">{{
              m.name
            }}</span>
            <span
              class="min-w-0 overflow-hidden text-ellipsis shrink whitespace-nowrap text-[#7e7e7e] text-[12px]"
              >{{ m.role }}</span
            >
            <span class="ml-auto overflow-hidden text-[12px] text-ellipsis text-[#0096ad]">{{
              m.company
            }}</span>
          </button>
        }
        @if (moreOthers()) {
          <p class="mx-4 my-1 text-[12px] text-[#7e7e7e]">Há mais resultados; refine a pesquisa.</p>
        }
      </section>
    }
    <!-- One tooltip for the whole tree, position:fixed (p360-app pattern). -->
    @if (hovered(); as tip) {
      <div
        class="pointer-events-none fixed z-[2000] max-w-[280px] min-w-[200px] -translate-y-1/2 rounded-lg border border-[#e0e0e0] bg-white px-[14px] py-3 text-[#0d0d0d] shadow-[0_4px_16px_rgba(0,0,0,0.14)] before:absolute before:top-1/2 before:-left-[7px] before:h-3 before:w-3 before:-translate-y-1/2 before:rotate-45 before:border-b before:border-l before:border-[#e0e0e0] before:bg-white before:content-['']"
        role="tooltip"
        id="tree-node-tooltip"
        [style.top.px]="tip.y"
        [style.left.px]="tip.x"
      >
        <p class="m-0 text-[14px] font-bold">Nome</p>
        <p
          class="mx-0 mt-0 mb-1.5 text-[13px] leading-[1.4] whitespace-normal text-[#7e7e7e] [word-break:break-word]"
        >
          {{ tip.node.name }}
        </p>
        <p class="m-0 text-[14px] font-bold">Cargo</p>
        <p
          class="mx-0 mt-0 mb-1.5 text-[13px] leading-[1.4] whitespace-normal text-[#7e7e7e] [word-break:break-word]"
        >
          {{ tip.node.role }}
        </p>
        <p class="m-0 text-[14px] font-bold">Clientes</p>
        <p
          class="mx-0 mt-0 mb-1.5 text-[13px] leading-[1.4] whitespace-normal text-[#7e7e7e] [word-break:break-word]"
        >
          {{ tip.node.clients?.join(', ') || 'Sem clientes' }}
        </p>
      </div>
    }
  `,
  // Material overrides only: mat-tree, mat-tree-node, mat-icon and mat-icon-button have their own
  // unlayered styles, which win over Tailwind utilities.
  styles: `
    mat-tree {
      background: transparent;
    }
    /* p360-app look: fixed 30px rows, single line, ellipsis (spec 002 FR-001..006). */
    mat-tree-node {
      box-sizing: border-box;
      height: 30px;
      min-height: 30px;
      padding-right: 4px;
      font-size: 16px;
      cursor: default;
      user-select: none;
      white-space: nowrap;
      overflow: hidden;
    }
    mat-tree-node:hover {
      background: rgba(0, 0, 0, 0.04);
    }
    mat-tree-node.selected {
      background: rgba(0, 0, 0, 0.08);
      box-shadow: inset 3px 0 0 #0096ad;
    }
    button[mat-icon-button] {
      width: 30px;
      height: 30px;
      padding: 0;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .node-icon {
      flex-shrink: 0;
      color: #555;
    }
  `,
})
export class OrgTree {
  protected readonly store = inject(OrgStore);
  protected readonly tree = viewChild(MatTree<OrgNode, string>);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly childrenOf = childrenOf;
  protected readonly key = (n: OrgNode) => n.id;

  constructor() {
    // New data or query change: expand all results, or reset to root + selection ancestors (FR-009/014/018).
    afterRenderEffect(() => {
      const data = this.store.filtered();
      const q = this.store.query();
      const tree = this.tree();
      if (!tree || !data.length) return;
      if (q || this.store.filtersActive()) {
        tree.expandAll();
      } else {
        tree.collapseAll();
        tree.expand(data[0]);
        untracked(() => this.expandAncestors()); // selection must not re-trigger a collapse
      }
    });
    // Selection change (breadcrumb, panel, later the graph): open ancestors and bring the row into view (FR-020).
    afterRenderEffect(() => {
      const id = this.store.selectedId();
      if (!id || !this.tree()) return;
      this.expandAncestors();
      queueMicrotask(() =>
        this.host.nativeElement
          .querySelector(`[data-id="${CSS.escape(id)}"]`)
          ?.scrollIntoView({ block: 'nearest' }),
      );
    });
  }

  private expandAncestors(): void {
    const p = this.store.selectedPath();
    for (const n of p.slice(0, -1)) this.tree()?.expand(n);
  }

  /** Floating info panel (FR-007): anchored right of the row, clamped inside the viewport. */
  protected readonly hovered = signal<{ node: OrgNode; x: number; y: number } | null>(null);

  protected showInfo(e: Event, node: OrgNode): void {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const half = 90; // ~half the panel height; keeps it on screen near the edges
    const y = Math.min(Math.max(r.top + r.height / 2, half), innerHeight - half);
    this.hovered.set({ node, x: r.right + 12, y });
  }

  private readonly global = computed(() => this.store.searchScope() === 'all');

  /** Search hits in the other companies, filters applied, max 50 shown (spec 010, 011 R2). */
  private readonly otherHits = computed(() =>
    this.global() && this.store.query()
      ? this.store
          .people()
          .filter((p) => p.company !== this.store.current())
          .slice(0, 51)
      : [],
  );
  protected readonly others = computed(() => this.otherHits().slice(0, 50));
  protected readonly moreOthers = computed(() => this.otherHits().length > 50);

  /** Companies whose name matches; one click opens it (spec 010 FR-008). */
  protected readonly companyHits = computed(() =>
    this.global()
      ? companyMatches(this.store.companies(), this.store.query(), this.store.activeFilters())
      : [],
  );

  /** Bold title and grey sub follow the Nome/Cargo toggle (spec 009 FR-006). */
  protected title(n: OrgNode) {
    return titleOf(n, this.store.titleBy());
  }

  protected hl(text: string) {
    return highlight(text, this.store.query());
  }

  protected matchedClients(n: OrgNode): string[] {
    const q = this.store.query();
    return q ? matchInfo(n, q).clients : [];
  }
}

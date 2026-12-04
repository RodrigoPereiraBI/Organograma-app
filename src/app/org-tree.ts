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
import { otherMatches } from './companies';
import { childrenOf, highlight, matchInfo, OrgNode } from './org';
import { OrgStore } from './org.store';

@Component({
  selector: 'app-org-tree',
  imports: [MatTreeModule, MatButtonModule, MatIconModule],
  template: `
    @if (store.filtered().length) {
      <mat-tree
        [dataSource]="store.filtered()"
        [childrenAccessor]="childrenOf"
        [expansionKey]="key"
        aria-label="Organograma"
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
            <span class="toggle-spacer"></span>
          }
          <span
            class="content"
            tabindex="-1"
            [attr.aria-describedby]="hovered()?.node === node ? 'tree-node-tooltip' : null"
            (click)="store.select(node.id)"
            (mouseenter)="showInfo($event, node)"
            (mouseleave)="hovered.set(null)"
            (focusin)="showInfo($event, node)"
            (focusout)="hovered.set(null)"
          >
            <mat-icon class="node-icon">{{ node.children?.length ? 'groups' : 'person' }}</mat-icon>
            <span class="name">
              @for (s of hl(node.name); track $index) {
                @if (s.hit) {
                  <mark>{{ s.text }}</mark>
                } @else {
                  {{ s.text }}
                }
              }
            </span>
            <span class="role">
              @for (s of hl(node.role); track $index) {
                @if (s.hit) {
                  <mark>{{ s.text }}</mark>
                } @else {
                  {{ s.text }}
                }
              }
            </span>
            @if (node.clients?.length) {
              <span class="badge" [title]="node.clients.join(', ')">{{ node.clients.length }}</span>
            }
            @for (c of matchedClients(node); track c) {
              <span class="client-hit">
                cliente:
                @for (s of hl(c); track $index) {
                  @if (s.hit) {
                    <mark>{{ s.text }}</mark>
                  } @else {
                    {{ s.text }}
                  }
                }
              </span>
            }
          </span>
        </mat-tree-node>
      </mat-tree>
    } @else if (store.query()) {
      <p class="empty">Sem resultados</p>
    } @else {
      <p class="empty">Sem dados disponíveis</p>
    }
    @if (others().length) {
      <section class="others" aria-label="Noutras empresas">
        <h3>Noutras empresas</h3>
        @for (m of others(); track m.company + '/' + m.id) {
          <button type="button" (click)="openOther(m.company, m.id)">
            <span class="name">{{ m.name }}</span>
            <span class="role">{{ m.role }}</span>
            <span class="company">{{ m.company }}</span>
          </button>
        }
      </section>
    }
    <!-- One tooltip for the whole tree, position:fixed (p360-app pattern). -->
    @if (hovered(); as tip) {
      <div
        class="node-info-panel"
        role="tooltip"
        id="tree-node-tooltip"
        [style.top.px]="tip.y"
        [style.left.px]="tip.x"
      >
        <p class="node-info-title">Nome</p>
        <p class="node-info-desc">{{ tip.node.name }}</p>
        <p class="node-info-title">Cargo</p>
        <p class="node-info-desc">{{ tip.node.role }}</p>
        <p class="node-info-title">Clientes</p>
        <p class="node-info-desc">
          {{ tip.node.clients?.join(', ') || 'Sem clientes' }}
        </p>
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
    }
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
    button[mat-icon-button],
    .toggle-spacer {
      width: 30px;
      height: 30px;
      padding: 0;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .content {
      display: flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      min-width: 0;
      outline: none;
    }
    .name,
    .role {
      overflow: hidden;
      text-overflow: ellipsis;
      min-width: 0;
    }
    /* the name stays readable: role and the client hint give way first */
    .name {
      flex-shrink: 0;
      max-width: 100%;
    }
    .role,
    .client-hit {
      flex-shrink: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }
    .badge,
    .node-icon {
      flex-shrink: 0;
    }
    .node-icon {
      color: #555;
    }
    .role {
      color: #7e7e7e;
      font-size: 13px;
    }
    .badge {
      background: #0096ad;
      color: #fff;
      border-radius: 10px;
      padding: 0 7px;
      font-size: 12px;
      line-height: 18px;
    }
    .client-hit {
      font-size: 12px;
      color: #444;
      background: #f1f1f1;
      border-radius: 4px;
      padding: 0 6px;
    }
    mark {
      background: #ffe082;
      padding: 0;
    }
    .node-info-panel {
      position: fixed;
      transform: translateY(-50%);
      min-width: 200px;
      max-width: 280px;
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14);
      padding: 12px 14px;
      z-index: 2000;
      color: #0d0d0d;
      pointer-events: none;
    }
    .node-info-panel::before {
      content: '';
      position: absolute;
      top: 50%;
      left: -7px;
      transform: translateY(-50%) rotate(45deg);
      width: 12px;
      height: 12px;
      background: #fff;
      border-left: 1px solid #e0e0e0;
      border-bottom: 1px solid #e0e0e0;
    }
    .node-info-title {
      font-size: 14px;
      font-weight: 700;
      margin: 0;
    }
    .node-info-desc {
      font-size: 13px;
      line-height: 1.4;
      margin: 0 0 6px;
      color: #7e7e7e;
      white-space: normal;
      word-break: break-word;
    }
    .empty {
      padding: 24px 16px;
      color: #7e7e7e;
      text-align: center;
    }
    .others {
      border-top: 1px solid #e0e0e0;
      padding: 8px 0;
    }
    .others h3 {
      margin: 0 16px 4px;
      font-size: 12px;
      font-weight: 700;
      color: #7e7e7e;
    }
    .others button {
      display: flex;
      gap: 6px;
      align-items: baseline;
      width: 100%;
      border: 0;
      background: none;
      padding: 4px 16px;
      font: inherit;
      text-align: left;
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
    }
    .others button:hover {
      background: rgba(0, 0, 0, 0.04);
    }
    .others .role,
    .others .company {
      font-size: 12px;
      color: #7e7e7e;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .others .company {
      margin-left: auto;
      color: #0096ad;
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
      if (q) {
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

  /** Search hits in the other companies; one click opens the person there (spec 004 US3). */
  protected readonly others = computed(() =>
    otherMatches(this.store.companies(), this.store.current(), this.store.query()),
  );

  protected openOther(company: string, id: string): void {
    this.store.switchTo(company);
    this.store.select(id);
  }

  protected hl(text: string) {
    return highlight(text, this.store.query());
  }

  protected matchedClients(n: OrgNode): string[] {
    const q = this.store.query();
    return q ? matchInfo(n, q).clients : [];
  }
}

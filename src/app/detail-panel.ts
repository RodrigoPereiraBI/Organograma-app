import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { countBelow, infoHref } from './org';
import { OrgStore } from './org.store';

@Component({
  selector: 'app-detail-panel',
  imports: [MatButtonModule, MatIconModule],
  template: `
    @if (store.selected(); as n) {
      <header>
        <div>
          <h2>{{ n.name }}</h2>
          <p class="role">{{ n.role }}</p>
        </div>
        <button
          mat-icon-button
          type="button"
          aria-label="Fechar detalhe"
          (click)="store.closeDetail()"
        >
          <mat-icon>close</mat-icon>
        </button>
      </header>

      <h3>Clientes</h3>
      @if (n.clients?.length) {
        <ul>
          @for (c of n.clients; track $index) {
            <li>{{ c }}</li>
          }
        </ul>
      } @else {
        <p class="muted">Sem clientes</p>
      }

      <h3>Chefe direto</h3>
      @if (boss(); as b) {
        <button type="button" class="link" (click)="store.select(b.id)">
          {{ b.name }} ({{ b.role }})
        </button>
      } @else {
        <p>—</p>
      }

      <h3>Subordinados diretos</h3>
      @if (n.children?.length) {
        <ul>
          @for (c of n.children; track c.id) {
            <li>
              <button type="button" class="link" (click)="store.select(c.id)">
                {{ c.name }} ({{ c.role }})
              </button>
            </li>
          }
        </ul>
      } @else {
        <p class="muted">Nenhum</p>
      }

      <h3>Total na equipa</h3>
      <p>{{ total() }}</p>

      @if (info().length) {
        <h3>Informação</h3>
        <dl>
          @for (kv of info(); track kv[0]) {
            <dt>{{ kv[0] }}</dt>
            <dd>
              @if (href(kv[1]); as h) {
                <a [href]="h">{{ kv[1] }}</a>
              } @else {
                {{ kv[1] }}
              }
            </dd>
          }
        </dl>
      }
    }
  `,
  styles: `
    :host {
      display: block;
      padding: 16px;
    }
    header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 500;
    }
    h3 {
      margin: 16px 0 4px;
      font-size: 13px;
      font-weight: 700;
    }
    p,
    ul,
    dl {
      margin: 0;
    }
    ul {
      padding-left: 0;
      list-style: none;
    }
    li + li {
      margin-top: 2px;
    }
    dt {
      font-size: 12px;
      color: #7e7e7e;
      margin-top: 6px;
    }
    dd {
      margin: 0;
      word-break: break-word;
    }
    .role,
    .muted {
      color: #7e7e7e;
    }
    .link {
      border: 0;
      background: none;
      padding: 0;
      color: #0096ad;
      cursor: pointer;
      font: inherit;
      text-align: left;
    }
    dd a {
      color: #0096ad;
    }
    .link:hover {
      text-decoration: underline;
    }
  `,
})
export class DetailPanel {
  protected readonly store = inject(OrgStore);
  protected readonly boss = computed(() => {
    const p = this.store.selectedPath();
    return p.length > 1 ? p[p.length - 2] : null;
  });
  protected readonly total = computed(() => {
    const n = this.store.selected();
    return n ? countBelow(n) : 0;
  });
  protected readonly href = infoHref;
  protected readonly info = computed(() => Object.entries(this.store.selected()?.info ?? {}));
}

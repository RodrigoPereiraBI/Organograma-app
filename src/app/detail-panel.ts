import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { countBelow, infoHref, isEmail } from './org';
import { OrgStore } from './org.store';

@Component({
  selector: 'app-detail-panel',
  imports: [MatButtonModule, MatIconModule],
  host: {
    class:
      'block p-4 [&_h3]:mx-0 [&_h3]:mt-4 [&_h3]:mb-1 [&_h3]:text-[13px] [&_h3]:font-bold [&_p]:m-0',
  },
  template: `
    @if (store.selected(); as n) {
      <header class="flex items-start justify-between gap-2">
        <div>
          <h2 class="m-0 text-[20px] font-medium">{{ n.name }}</h2>
          <p class="text-[#7e7e7e]">{{ n.role }}</p>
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

      @if (contacts().length) {
        <h3>Contactos</h3>
        <dl class="m-0">
          @for (kv of contacts(); track kv[0]) {
            <dt class="mt-1.5 text-[12px] text-[#7e7e7e]">{{ kv[0] }}</dt>
            <dd class="m-0 [word-break:break-word]">
              @if (href(kv[1]); as h) {
                <a class="text-[#0096ad]" [href]="h">{{ kv[1] }}</a>
              } @else {
                {{ kv[1] }}
              }
            </dd>
          }
        </dl>
      }

      <h3>Clientes</h3>
      @if (n.clients?.length) {
        <ul class="m-0 list-none pl-0 [&>li+li]:mt-0.5">
          @for (c of n.clients; track $index) {
            <li>{{ c }}</li>
          }
        </ul>
      } @else {
        <p class="text-[#7e7e7e]">Sem clientes</p>
      }

      <h3>Chefe direto</h3>
      @if (boss(); as b) {
        <button
          type="button"
          class="cursor-pointer border-0 bg-transparent p-0 text-left text-[#0096ad] [font:inherit] hover:underline"
          (click)="store.select(b.id)"
        >
          {{ b.name }} ({{ b.role }})
        </button>
      } @else {
        <p>—</p>
      }

      <h3>Subordinados diretos</h3>
      @if (n.children?.length) {
        <ul class="m-0 list-none pl-0 [&>li+li]:mt-0.5">
          @for (c of n.children; track c.id) {
            <li>
              <button
                type="button"
                class="cursor-pointer border-0 bg-transparent p-0 text-left text-[#0096ad] [font:inherit] hover:underline"
                (click)="store.select(c.id)"
              >
                {{ c.name }} ({{ c.role }})
              </button>
            </li>
          }
        </ul>
      } @else {
        <p class="text-[#7e7e7e]">Nenhum</p>
      }

      <h3>Total na equipa</h3>
      <p>{{ total() }}</p>

      @if (info().length) {
        <h3>Informação</h3>
        <dl class="m-0">
          @for (kv of info(); track kv[0]) {
            <dt class="mt-1.5 text-[12px] text-[#7e7e7e]">{{ kv[0] }}</dt>
            <dd class="m-0 [word-break:break-word]">
              @if (href(kv[1]); as h) {
                <a class="text-[#0096ad]" [href]="h">{{ kv[1] }}</a>
              } @else {
                {{ kv[1] }}
              }
            </dd>
          }
        </dl>
      }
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
  /** Only valid emails and non-blank phones (spec 007 FR-005/FR-006). */
  protected readonly contacts = computed(() => {
    const n = this.store.selected();
    const out: [string, string][] = [];
    if (n?.email && isEmail(n.email)) out.push(['Email', n.email.trim()]);
    if (n?.phone?.trim()) out.push(['Telefone', n.phone.trim()]);
    return out;
  });
  protected readonly info = computed(() => Object.entries(this.store.selected()?.info ?? {}));
}

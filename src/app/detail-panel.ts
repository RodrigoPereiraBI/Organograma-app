import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Draft, draftFromNode, fieldsFromDraft, validateDraft, validBosses } from './edits';
import { initials } from './node-card';
import { childrenOf, countBelow, infoHref, isEmail, OrgNode } from './org';
import { Editing, OrgStore } from './org.store';

const VIRTUAL_ROOT = '__org__'; // draw.io "Organização" (spec 003): not a person
const INPUT = 'box-border h-8 w-full rounded-lg border border-field px-2 [font:inherit]';
const LINK =
  'cursor-pointer border-0 bg-transparent p-0 text-left text-accent [font:inherit] hover:underline';

/** Read view of the selected person; in edit mode the same fields become inputs in place (spec 008). */
@Component({
  selector: 'app-detail-panel',
  imports: [MatButtonModule, MatIconModule],
  host: {
    class:
      'block p-5 [&_h3]:mx-0 [&_h3]:mt-6 [&_h3]:mb-1.5 [&_h3]:text-[0.6875rem] [&_h3]:font-semibold [&_h3]:uppercase [&_h3]:tracking-[0.06em] [&_h3]:text-muted [&_p]:m-0',
  },
  template: `
    @if (store.selected(); as n) {
      @let e = store.editing();
      @let form = e?.kind === 'edit' || e?.kind === 'add';
      <form (submit)="$event.preventDefault(); save()">
        <header class="flex items-start justify-between gap-2">
          <div class="min-w-0 flex-1">
            @if (form) {
              @if (e?.kind === 'add') {
                <p class="mb-1 text-[0.8125rem] text-muted">Nova pessoa por baixo de {{ n.name }}</p>
              }
              <input
                [class]="INPUT + ' text-lg'"
                aria-label="Nome"
                placeholder="Nome"
                [value]="draft().name"
                (input)="patch('name', val($event))"
              />
              @if (errors()['name']; as err) {
                <span class="text-xs text-[#c62828]">{{ err }}</span>
              }
              <input
                [class]="INPUT + ' mt-1'"
                aria-label="Cargo"
                placeholder="Cargo"
                [value]="draft().role"
                (input)="patch('role', val($event))"
              />
            } @else {
              <div
                class="mb-3 grid size-14 place-items-center rounded-full bg-mint text-xl font-bold text-forest"
                aria-hidden="true"
              >
                {{ initials(n.name) }}
              </div>
              <h2 class="m-0 text-xl leading-tight font-semibold tracking-[-0.01em]">{{ n.name }}</h2>
              <p class="mt-0.5 text-muted">{{ n.role }}</p>
            }
          </div>
          <button
            mat-icon-button
            type="button"
            class="shrink-0"
            aria-label="Fechar detalhe"
            (click)="store.closeDetail()"
          >
            <mat-icon>close</mat-icon>
          </button>
        </header>

        <!-- Actions on their own row; the ones that do not apply are hidden, not greyed out. -->
        @if (!e) {
          <div class="mt-2 flex items-center gap-0.5 border-b border-line pb-2">
            @if (!isVirtual()) {
              <button
                mat-icon-button
                type="button"
                title="Editar"
                aria-label="Editar"
                (click)="open('edit')"
              >
                <mat-icon>edit</mat-icon>
              </button>
            }
            <button
              mat-icon-button
              type="button"
              title="Acrescentar subordinado"
              aria-label="Acrescentar subordinado"
              (click)="open('add')"
            >
              <mat-icon>person_add</mat-icon>
            </button>
            @if (!isRoot()) {
              <button
                mat-icon-button
                type="button"
                title="Mudar chefia"
                aria-label="Mudar chefia"
                (click)="open('move')"
              >
                <mat-icon>drive_file_move</mat-icon>
              </button>
              <button
                mat-icon-button
                type="button"
                title="Remover"
                aria-label="Remover"
                (click)="open('remove')"
              >
                <mat-icon>delete</mat-icon>
              </button>
            }
          </div>
        }

        @if (notice(); as msg) {
          <p class="mt-2 rounded-lg bg-[#fff8e1] px-2 py-1 text-[0.8125rem]">{{ msg }}</p>
        }

        @if (e?.kind === 'remove') {
          <div class="mt-3 flex flex-col gap-2 rounded-lg border border-line p-3">
            <p>
              Remover <b>{{ n.name }}</b>? Tem {{ total() }} pessoas abaixo.
            </p>
            <div class="flex flex-wrap gap-2">
              <button
                mat-stroked-button
                type="button"
                (click)="store.removePerson(n.id, 'reassign')"
              >
                Passar para {{ boss()?.name }}
              </button>
              <button
                mat-stroked-button
                type="button"
                (click)="store.removePerson(n.id, 'cascade')"
              >
                Remover tudo
              </button>
              <button mat-button type="button" (click)="cancel()">Cancelar</button>
            </div>
          </div>
        }

        @if (e?.kind === 'move') {
          <div class="mt-3 flex flex-col gap-2 rounded-lg border border-line p-3">
            <label class="flex flex-col gap-1">
              <span>Nova chefia</span>
              <select
                class="h-9 rounded-lg border border-field bg-white px-2 [font:inherit]"
                (change)="moveTo.set(mt.value)"
                #mt
              >
                <option value="" disabled [selected]="!moveTo()">Escolher…</option>
                @for (b of bosses(); track b.id) {
                  <option [value]="b.id">{{ b.name }}{{ b.role ? ' — ' + b.role : '' }}</option>
                }
              </select>
            </label>
            <div class="flex gap-2">
              <button mat-flat-button type="submit" [disabled]="!moveTo()">Confirmar</button>
              <button mat-button type="button" (click)="cancel()">Cancelar</button>
            </div>
          </div>
        }

        @if (form) {
          <h3>Contactos</h3>
          <label class="mt-1 block">
            <span class="text-xs text-muted">Email</span>
            <input
              [class]="INPUT"
              type="email"
              [value]="draft().email"
              (input)="patch('email', val($event))"
            />
            @if (errors()['email']; as err) {
              <span class="text-xs text-[#c62828]">{{ err }}</span>
            }
          </label>
          <label class="mt-1 block">
            <span class="text-xs text-muted">Telefone</span>
            <input
              [class]="INPUT"
              type="tel"
              [value]="draft().phone"
              (input)="patch('phone', val($event))"
            />
          </label>

          <h3>Clientes <span class="font-normal text-muted">(um por linha)</span></h3>
          <textarea
            class="box-border w-full rounded-lg border border-field px-2 py-1 [font:inherit]"
            rows="3"
            aria-label="Clientes"
            [value]="draft().clientsText"
            (input)="patch('clientsText', val($event))"
          ></textarea>
        } @else {
          @if (contacts().length) {
            <h3>Contactos</h3>
            <dl class="m-0">
              @for (kv of contacts(); track kv[0]) {
                <dt class="mt-1.5 text-xs text-muted">{{ kv[0] }}</dt>
                <dd class="m-0 [word-break:break-word]">
                  @if (href(kv[1]); as h) {
                    <a class="text-accent" [href]="h">{{ kv[1] }}</a>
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
            <p class="text-muted">Sem clientes</p>
          }
        }

        @if (e?.kind !== 'add') {
          <h3>Chefe direto</h3>
          @if (boss(); as b) {
            <button type="button" [class]="LINK" (click)="store.select(b.id)">
              {{ b.name }}{{ b.role ? ' (' + b.role + ')' : '' }}
            </button>
          } @else {
            <p>—</p>
          }

          <h3>Subordinados diretos</h3>
          @if (n.children?.length) {
            <ul class="m-0 list-none pl-0 [&>li+li]:mt-0.5">
              @for (c of n.children; track c.id) {
                <li>
                  <button type="button" [class]="LINK" (click)="store.select(c.id)">
                    {{ c.name }}{{ c.role ? ' (' + c.role + ')' : '' }}
                  </button>
                </li>
              }
            </ul>
          } @else {
            <p class="text-muted">Nenhum</p>
          }

          <h3>Total na equipa</h3>
          <p>{{ total() }}</p>
        }

        @if (form) {
          <h3>
            Informação <span class="font-normal text-muted">("Nome: valor" por linha)</span>
          </h3>
          <textarea
            class="box-border w-full rounded-lg border border-field px-2 py-1 [font:inherit]"
            rows="3"
            aria-label="Informação"
            [value]="draft().infoText"
            (input)="patch('infoText', val($event))"
          ></textarea>
          @if (errors()['info']; as err) {
            <span class="text-xs text-[#c62828]">{{ err }}</span>
          }
          <div class="mt-4 flex gap-2">
            <button mat-flat-button type="submit" [disabled]="invalid()">Guardar</button>
            <button mat-button type="button" (click)="cancel()">Cancelar</button>
          </div>
        } @else if (info().length) {
          <h3>Informação</h3>
          <dl class="m-0">
            @for (kv of info(); track kv[0]) {
              <dt class="mt-1.5 text-xs text-muted">{{ kv[0] }}</dt>
              <dd class="m-0 [word-break:break-word]">
                @if (href(kv[1]); as h) {
                  <a class="text-accent" [href]="h">{{ kv[1] }}</a>
                } @else {
                  {{ kv[1] }}
                }
              </dd>
            }
          </dl>
        }
      </form>
    }
  `,
})
export class DetailPanel {
  protected readonly store = inject(OrgStore);
  protected readonly INPUT = INPUT;
  protected readonly LINK = LINK;
  protected readonly initials = initials;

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

  // Editing (spec 008): always available from this panel.
  protected readonly isRoot = computed(() => this.store.selectedId() === this.store.root()?.id);
  protected readonly isVirtual = computed(() => this.store.selectedId() === VIRTUAL_ROOT);
  protected readonly bosses = computed(() => {
    const r = this.store.root();
    const id = this.store.selectedId();
    return r && id ? validBosses(r, id) : [];
  });
  protected readonly draft = signal<Draft>(draftFromNode());
  protected readonly errors = computed<Partial<Record<string, string>>>(() =>
    validateDraft(this.draft()),
  );
  protected readonly invalid = computed(() => Object.keys(this.errors()).length > 0);
  protected readonly moveTo = signal('');
  protected readonly notice = signal<string | null>(null);

  protected val(e: Event): string {
    return (e.target as HTMLInputElement | HTMLTextAreaElement).value;
  }

  protected patch(key: keyof Draft, value: string): void {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }

  protected open(kind: Exclude<Editing['kind'], 'category'>): void {
    const n = this.store.selected();
    if (!n) return;
    this.notice.set(null);
    if (kind === 'remove' && !childrenOf(n).length) {
      if (confirm(`Remover «${n.name}»?`)) this.store.removePerson(n.id, 'reassign');
      return;
    }
    this.draft.set(draftFromNode(kind === 'edit' ? n : null));
    this.moveTo.set('');
    this.store.editing.set({ kind, id: n.id });
  }

  protected cancel(): void {
    this.store.editing.set(null);
  }

  /** On save the panel goes back to the read view, now showing the edited values. */
  protected save(): void {
    const e = this.store.editing();
    if (!e) return;
    if (e.kind === 'move' && this.moveTo()) this.store.movePerson(e.id, this.moveTo());
    if ((e.kind !== 'edit' && e.kind !== 'add') || this.invalid()) return;
    const fields = fieldsFromDraft(this.draft());
    if (e.kind === 'edit') return this.store.savePerson(e.id, fields);
    this.store.addPerson(e.id, fields);
    const id = this.store.selectedId();
    if (this.store.query() && id && !shown(this.store.filtered(), id))
      this.notice.set('A pessoa foi acrescentada, mas a pesquisa ativa esconde-a na árvore.');
  }
}

const shown = (nodes: OrgNode[], id: string): boolean =>
  nodes.some((n) => n.id === id || shown(childrenOf(n), id));

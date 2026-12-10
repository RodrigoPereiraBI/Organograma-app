import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { categoryOf } from './companies';
import {
  Draft,
  draftFromNode,
  exportJson,
  fieldsFromDraft,
  validateDraft,
  validBosses,
} from './edits';
import { childrenOf, countBelow, OrgNode } from './org';
import { Editing, OrgStore } from './org.store';

const VIRTUAL_ROOT = '__org__'; // draw.io "Organização" (spec 003): not a person

/** Edit bar + forms at the top of the left panel (spec 008, research R5–R10). */
@Component({
  selector: 'app-tree-editor',
  imports: [MatButtonModule, MatIconModule],
  host: { class: 'block' },
  template: `
    @if (store.editMode() && store.root()) {
      <div
        class="flex flex-wrap items-center gap-0.5 border-b border-[#e0e0e0] bg-[#fafafa] px-2 py-1"
      >
        <button
          mat-icon-button
          type="button"
          title="Acrescentar subordinado"
          aria-label="Acrescentar subordinado"
          [disabled]="!sel()"
          (click)="open('add')"
        >
          <mat-icon>person_add</mat-icon>
        </button>
        <button
          mat-icon-button
          type="button"
          title="Editar"
          aria-label="Editar"
          [disabled]="!sel() || isVirtual()"
          (click)="open('edit')"
        >
          <mat-icon>edit</mat-icon>
        </button>
        <button
          mat-icon-button
          type="button"
          title="Mudar chefia"
          aria-label="Mudar chefia"
          [disabled]="!sel() || isRoot()"
          (click)="open('move')"
        >
          <mat-icon>drive_file_move</mat-icon>
        </button>
        <button
          mat-icon-button
          type="button"
          title="Remover"
          aria-label="Remover"
          [disabled]="!sel() || isRoot()"
          (click)="open('remove')"
        >
          <mat-icon>delete</mat-icon>
        </button>
        <span class="mx-1 h-5 w-px bg-[#e0e0e0]"></span>
        <button
          mat-icon-button
          type="button"
          title="Categoria da organização"
          aria-label="Categoria da organização"
          (click)="open('category')"
        >
          <mat-icon>sell</mat-icon>
        </button>
        <button
          mat-icon-button
          type="button"
          title="Descarregar JSON"
          aria-label="Descarregar JSON"
          (click)="download()"
        >
          <mat-icon>download</mat-icon>
        </button>
        <button
          mat-icon-button
          type="button"
          title="Descartar edições"
          aria-label="Descartar edições"
          [disabled]="!store.company()?.edits"
          (click)="discard()"
        >
          <mat-icon>restart_alt</mat-icon>
        </button>
      </div>

      @if (notice(); as n) {
        <p class="m-0 border-b border-[#e0e0e0] bg-[#fff8e1] px-3 py-1.5 text-[13px]">{{ n }}</p>
      }

      @if (store.editing(); as e) {
        <form
          class="flex flex-col gap-2 border-b border-[#e0e0e0] p-3 text-[14px]"
          (submit)="$event.preventDefault(); save(e)"
        >
          @switch (e.kind) {
            @case ('remove') {
              <p class="m-0">
                Remover <b>{{ target()?.name }}</b>? Tem {{ below() }} pessoas abaixo.
              </p>
              <div class="flex flex-wrap gap-2">
                <button
                  mat-stroked-button
                  type="button"
                  (click)="store.removePerson(e.id, 'reassign')"
                >
                  Passar para {{ boss()?.name }}
                </button>
                <button
                  mat-stroked-button
                  type="button"
                  (click)="store.removePerson(e.id, 'cascade')"
                >
                  Remover tudo
                </button>
                <button mat-button type="button" (click)="store.editing.set(null)">Cancelar</button>
              </div>
            }
            @case ('move') {
              <label class="flex flex-col gap-1">
                <span
                  >Nova chefia de <b>{{ target()?.name }}</b></span
                >
                <select
                  class="h-9 rounded-[4px] border border-[#c4c4c4] bg-white px-2 [font:inherit]"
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
                <button mat-button type="button" (click)="store.editing.set(null)">Cancelar</button>
              </div>
            }
            @case ('category') {
              <label class="flex flex-col gap-1">
                <span>Categoria da organização</span>
                <input
                  class="h-9 rounded-[4px] border border-[#c4c4c4] px-2 [font:inherit]"
                  [value]="category()"
                  (input)="category.set(val($event))"
                />
              </label>
              <div class="flex gap-2">
                <button mat-flat-button type="submit">Guardar</button>
                <button mat-button type="button" (click)="store.editing.set(null)">Cancelar</button>
              </div>
            }
            @default {
              <p class="m-0 font-medium">
                {{
                  e.kind === 'add'
                    ? 'Nova pessoa por baixo de ' + target()?.name
                    : 'Editar ' + target()?.name
                }}
              </p>
              @for (f of inputs; track f.key) {
                <label class="flex flex-col gap-0.5">
                  <span class="text-[12px] text-[#7e7e7e]">{{ f.label }}</span>
                  <input
                    class="h-8 rounded-[4px] border border-[#c4c4c4] px-2 [font:inherit]"
                    [type]="f.type"
                    [value]="draft()[f.key]"
                    (input)="patch(f.key, val($event))"
                  />
                  @if (errors()[f.key]; as err) {
                    <span class="text-[12px] text-[#c62828]">{{ err }}</span>
                  }
                </label>
              }
              <label class="flex flex-col gap-0.5">
                <span class="text-[12px] text-[#7e7e7e]">Clientes (um por linha)</span>
                <textarea
                  class="rounded-[4px] border border-[#c4c4c4] px-2 py-1 [font:inherit]"
                  rows="3"
                  [value]="draft().clientsText"
                  (input)="patch('clientsText', val($event))"
                ></textarea>
              </label>
              <label class="flex flex-col gap-0.5">
                <span class="text-[12px] text-[#7e7e7e]"
                  >Informação (uma linha "Nome: valor" cada)</span
                >
                <textarea
                  class="rounded-[4px] border border-[#c4c4c4] px-2 py-1 [font:inherit]"
                  rows="3"
                  [value]="draft().infoText"
                  (input)="patch('infoText', val($event))"
                ></textarea>
                @if (errors()['info']; as err) {
                  <span class="text-[12px] text-[#c62828]">{{ err }}</span>
                }
              </label>
              <div class="flex gap-2">
                <button mat-flat-button type="submit" [disabled]="invalid()">Guardar</button>
                <button mat-button type="button" (click)="store.editing.set(null)">Cancelar</button>
              </div>
            }
          }
        </form>
      }
    }
  `,
})
export class TreeEditor {
  protected readonly store = inject(OrgStore);
  protected readonly inputs = [
    { key: 'name', label: 'Nome', type: 'text' },
    { key: 'role', label: 'Cargo', type: 'text' },
    { key: 'phone', label: 'Telefone', type: 'tel' },
    { key: 'email', label: 'Email', type: 'email' },
  ] as const;

  protected readonly sel = this.store.selected;
  protected readonly isRoot = computed(() => this.sel()?.id === this.store.root()?.id);
  protected readonly isVirtual = computed(() => this.sel()?.id === VIRTUAL_ROOT);
  protected readonly target = computed(() => {
    const id = this.store.editing()?.id;
    return id ? (this.store.index()?.byId.get(id) ?? null) : null;
  });
  protected readonly boss = computed(() => {
    const id = this.store.editing()?.id;
    const b = id ? this.store.index()?.parentOf.get(id) : undefined;
    return b ? (this.store.index()?.byId.get(b) ?? null) : null;
  });
  protected readonly below = computed(() => {
    const t = this.target();
    return t ? countBelow(t) : 0;
  });
  protected readonly bosses = computed(() => {
    const r = this.store.root();
    const id = this.store.editing()?.id;
    return r && id ? validBosses(r, id) : [];
  });

  protected readonly draft = signal<Draft>(draftFromNode());
  protected readonly errors = computed<Partial<Record<string, string>>>(() =>
    validateDraft(this.draft()),
  );
  protected readonly invalid = computed(() => Object.keys(this.errors()).length > 0);
  protected readonly moveTo = signal('');
  protected readonly category = signal('');
  protected readonly notice = signal<string | null>(null);

  protected val(e: Event): string {
    return (e.target as HTMLInputElement | HTMLTextAreaElement).value;
  }

  protected patch(key: keyof Draft, value: string): void {
    this.draft.update((d) => ({ ...d, [key]: value }));
  }

  protected open(kind: Editing['kind']): void {
    const n = this.sel();
    const root = this.store.root();
    if (!root || (kind !== 'category' && !n)) return;
    this.notice.set(null);
    const id = kind === 'category' ? root.id : n!.id;
    if (kind === 'remove' && !childrenOf(n!).length) {
      if (confirm(`Remover «${n!.name}»?`)) this.store.removePerson(id, 'reassign');
      return;
    }
    this.draft.set(kind === 'edit' ? draftFromNode(n) : draftFromNode());
    this.moveTo.set('');
    this.category.set(categoryOf({ name: '', root }) ?? '');
    this.store.editing.set({ kind, id });
  }

  protected save(e: Editing): void {
    if (e.kind === 'move' && this.moveTo()) this.store.movePerson(e.id, this.moveTo());
    else if (e.kind === 'category') this.store.setCategory(this.category());
    else if ((e.kind === 'add' || e.kind === 'edit') && !this.invalid()) {
      const fields = fieldsFromDraft(this.draft());
      if (e.kind === 'edit') return this.store.savePerson(e.id, fields);
      this.store.addPerson(e.id, fields);
      const id = this.store.selectedId();
      if (this.store.query() && id && !shown(this.store.filtered(), id))
        this.notice.set('A pessoa foi acrescentada, mas a pesquisa ativa esconde-a.');
    }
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
}

const shown = (nodes: OrgNode[], id: string): boolean =>
  nodes.some((n) => n.id === id || shown(childrenOf(n), id));

import { Component, computed, inject } from '@angular/core';
import { PersonRow } from './companies';
import { OrgStore } from './org.store';

/** "Lista" view (spec 011 US2): the filtered set across every company; a row opens the person. */
@Component({
  selector: 'app-people-list',
  host: { class: 'block h-full overflow-auto' },
  template: `
    @if (store.people().length) {
      <p class="mx-4 my-2 text-[0.8125rem] text-muted">{{ total() }}</p>
      <table class="w-full border-collapse text-sm">
        <thead class="sticky top-0 bg-surface text-left text-[0.6875rem] tracking-[0.06em] text-muted uppercase">
          <tr>
            <th class="border-b border-line px-4 py-2 font-semibold">Nome</th>
            <th class="border-b border-line px-4 py-2 font-semibold">Cargo</th>
            <th class="border-b border-line px-4 py-2 font-semibold">Organização</th>
            <th class="border-b border-line px-4 py-2 font-semibold">Categoria</th>
          </tr>
        </thead>
        <tbody>
          @for (p of store.people(); track p.company + '/' + p.id) {
            <tr
              class="cursor-pointer hover:bg-sage/12 active:bg-sage/25"
              tabindex="0"
              (click)="open(p)"
              (keydown.enter)="open(p)"
            >
              <td class="border-b border-line px-4 py-2">{{ p.name }}</td>
              <td class="border-b border-line px-4 py-2 text-slate">{{ p.role }}</td>
              <td class="border-b border-line px-4 py-2 text-accent">{{ p.company }}</td>
              <td class="border-b border-line px-4 py-2 text-slate">
                {{ p.category ?? 'Sem categoria' }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    } @else {
      <p class="px-4 py-6 text-center text-muted">Nenhuma pessoa corresponde aos filtros</p>
    }
  `,
})
export class PeopleList {
  protected readonly store = inject(OrgStore);

  protected readonly total = computed(() => {
    const rows = this.store.people();
    const orgs = new Set(rows.map((r) => r.company)).size;
    return `${rows.length} ${rows.length === 1 ? 'pessoa' : 'pessoas'} em ${orgs} ${orgs === 1 ? 'organização' : 'organizações'}`;
  });

  /** Opens the person; back to the diagram only if the switch happened (an unsaved edit can cancel it). */
  protected open(p: PersonRow): void {
    this.store.openResult(p.company, p.id);
    if (this.store.current() === p.company && this.store.selectedId() === p.id)
      this.store.view.set('graph');
  }
}

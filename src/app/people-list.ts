import { Component, computed, inject } from '@angular/core';
import { PersonRow } from './companies';
import { OrgStore } from './org.store';

/** "Lista" view (spec 011 US2): the filtered set across every company; a row opens the person. */
@Component({
  selector: 'app-people-list',
  host: { class: 'block h-full overflow-auto' },
  template: `
    @if (store.people().length) {
      <p class="mx-4 my-2 text-[13px] text-[#7e7e7e]">{{ total() }}</p>
      <table class="w-full border-collapse text-[14px]">
        <thead class="sticky top-0 bg-white text-left text-[12px] text-[#7e7e7e]">
          <tr>
            <th class="border-b border-[#e0e0e0] px-4 py-1.5 font-bold">Nome</th>
            <th class="border-b border-[#e0e0e0] px-4 py-1.5 font-bold">Cargo</th>
            <th class="border-b border-[#e0e0e0] px-4 py-1.5 font-bold">Organização</th>
            <th class="border-b border-[#e0e0e0] px-4 py-1.5 font-bold">Categoria</th>
          </tr>
        </thead>
        <tbody>
          @for (p of store.people(); track p.company + '/' + p.id) {
            <tr
              class="cursor-pointer hover:bg-[rgba(0,0,0,0.04)]"
              tabindex="0"
              (click)="open(p)"
              (keydown.enter)="open(p)"
            >
              <td class="border-b border-[#f1f1f1] px-4 py-1">{{ p.name }}</td>
              <td class="border-b border-[#f1f1f1] px-4 py-1 text-[#555]">{{ p.role }}</td>
              <td class="border-b border-[#f1f1f1] px-4 py-1 text-[#0096ad]">{{ p.company }}</td>
              <td class="border-b border-[#f1f1f1] px-4 py-1 text-[#555]">
                {{ p.category ?? 'Sem categoria' }}
              </td>
            </tr>
          }
        </tbody>
      </table>
    } @else {
      <p class="px-4 py-6 text-center text-[#7e7e7e]">Nenhuma pessoa corresponde aos filtros</p>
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

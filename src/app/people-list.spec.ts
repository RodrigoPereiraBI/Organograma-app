import { TestBed } from '@angular/core/testing';
import { OrgStore } from './org.store';
import { PeopleList } from './people-list';

describe('PeopleList (spec 011 US2)', () => {
  beforeEach(() => localStorage.clear());

  it('lists the filtered people; a row opens the person and goes back to the diagram', () => {
    const store = TestBed.inject(OrgStore);
    store.load(JSON.stringify({ id: 'ceo', name: 'Ana', role: 'CEO' }), 'a.json');
    store.load(
      JSON.stringify({
        id: 'ceo',
        name: 'Rui',
        role: 'CEO',
        category: 'Banca',
        children: [{ id: 'x', name: 'Sara', role: 'Diretora' }],
      }),
      'b.json',
    );
    store.switchTo('a');
    store.patchFilters({ role: 'diretora' });
    store.view.set('list');
    const f = TestBed.createComponent(PeopleList);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    expect(el.textContent).toContain('1 pessoa em 1 organização');
    const rows = el.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(1);
    expect(rows[0].textContent).toContain('Banca');
    (rows[0] as HTMLElement).click();
    expect(store.current()).toBe('b');
    expect(store.selectedId()).toBe('x');
    expect(store.view()).toBe('graph');
  });
});

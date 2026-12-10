import { TestBed } from '@angular/core/testing';
import { DetailPanel } from './detail-panel';
import { OrgStore } from './org.store';

describe('DetailPanel — editing in place (spec 008)', () => {
  beforeEach(() => localStorage.clear());

  it('Editar turns the visible fields into inputs; saving shows the edited values', () => {
    const store = TestBed.inject(OrgStore);
    store.load(
      JSON.stringify({
        id: 'ceo',
        name: 'Ana',
        role: 'CEO',
        children: [{ id: 'x', name: 'Xavier', role: 'Dev' }],
      }),
      'a.json',
    );
    store.select('ceo');
    const f = TestBed.createComponent(DetailPanel);
    const el = f.nativeElement as HTMLElement;
    const btn = (label: string) =>
      el.querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement | null;
    f.detectChanges();
    expect(btn('Remover')).toBeNull(); // the root cannot be removed or moved: hidden
    expect(btn('Mudar chefia')).toBeNull();
    expect(btn('Acrescentar subordinado')).not.toBeNull();

    store.select('x');
    f.detectChanges();
    btn('Editar')!.click();
    f.detectChanges();
    const role = el.querySelector('input[aria-label="Cargo"]') as HTMLInputElement;
    expect(role.value).toBe('Dev');
    role.value = 'Tech Lead';
    role.dispatchEvent(new Event('input'));
    f.detectChanges();
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    f.detectChanges();

    expect(el.querySelector('input[aria-label="Cargo"]')).toBeNull();
    expect(el.querySelector('h2 + p')!.textContent).toBe('Tech Lead');
  });
});

import { TestBed } from '@angular/core/testing';
import { OrgStore } from './org.store';
import { TreeEditor } from './tree-editor';

describe('TreeEditor (smoke)', () => {
  beforeEach(() => localStorage.clear());

  it('shows the edit bar in edit mode; the root cannot be moved or removed', () => {
    const store = TestBed.inject(OrgStore);
    store.load(
      JSON.stringify({
        id: 'ceo',
        name: 'Ana',
        role: 'CEO',
        children: [{ id: 'x', name: 'X', role: 'R' }],
      }),
      'a.json',
    );
    const f = TestBed.createComponent(TreeEditor);
    f.detectChanges();
    expect(f.nativeElement.querySelector('button')).toBeNull();

    store.setEditMode(true);
    store.select('ceo');
    f.detectChanges();
    const btn = (label: string) =>
      f.nativeElement.querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement;
    expect(btn('Acrescentar subordinado').disabled).toBe(false);
    expect(btn('Remover').disabled).toBe(true);
    expect(btn('Mudar chefia').disabled).toBe(true);

    store.select('x');
    f.detectChanges();
    expect(btn('Remover').disabled).toBe(false);
  });
});

import { TestBed } from '@angular/core/testing';
import { STORAGE_KEY } from './companies';
import { OrgStore } from './org.store';

const json = (name: string) => JSON.stringify({ id: 'ceo', name, role: 'CEO' });
const fresh = () => {
  TestBed.resetTestingModule();
  return TestBed.inject(OrgStore);
};
const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');

describe('OrgStore — companies (spec 004)', () => {
  beforeEach(() => localStorage.clear());

  it('two loads keep both companies; the last one is shown', () => {
    const s = fresh();
    s.load(json('Ana'), 'a.json');
    s.load(json('Rui'), 'b.json');
    expect(s.companies().map((c) => c.name)).toEqual(['a', 'b']);
    expect(s.root()?.name).toBe('Rui');
    s.switchTo('a');
    expect(s.root()?.name).toBe('Ana');
  });

  it('a failed load changes nothing', () => {
    const s = fresh();
    s.load(json('Ana'), 'a.json');
    s.load('{', 'b.json');
    expect(s.companies().map((c) => c.name)).toEqual(['a']);
    expect(s.current()).toBe('a');
    expect(s.error()).toMatch(/^JSON inválido/);
  });

  it('switching keeps the search but clears the selection', () => {
    const s = fresh();
    s.load(json('Ana'), 'a.json');
    s.load(json('Rui'), 'b.json');
    s.select('ceo');
    s.setQuery('r');
    s.switchTo('a');
    expect(s.query()).toBe('r');
    expect(s.selectedId()).toBeNull();
    expect(s.detailOpen()).toBe(false);
  });

  it('saves to localStorage and a new store reads it back', () => {
    const s = fresh();
    s.load(json('Ana'), 'a.json');
    s.load(json('Rui'), 'b.json');
    TestBed.tick();
    expect(saved().map((c: { name: string }) => c.name)).toEqual(['a', 'b']);
    const again = fresh();
    expect(again.companies().map((c) => c.name)).toEqual(['a', 'b']);
    expect(again.current()).toBe('a');
  });

  it('remove: the shown company moves to the next, then previous, then none', () => {
    const s = fresh();
    for (const n of ['a', 'b', 'c']) s.load(json(n), `${n}.json`);
    s.switchTo('b');
    s.remove('b');
    expect(s.current()).toBe('c');
    s.remove('c');
    expect(s.current()).toBe('a');
    s.remove('a');
    expect(s.current()).toBeNull();
    expect(s.root()).toBeNull();
    TestBed.tick();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('unreadable storage: starts empty with a warning', () => {
    localStorage.setItem(STORAGE_KEY, '{');
    const s = fresh();
    expect(s.companies()).toEqual([]);
    expect(s.warnings()).toEqual(['Os dados guardados estavam ilegíveis e foram ignorados.']);
  });
});

describe('OrgStore — category filter (spec 007)', () => {
  beforeEach(() => localStorage.clear());
  const withCat = (name: string, category?: string) =>
    JSON.stringify({ id: 'ceo', name, role: 'CEO', ...(category ? { category } : {}) });

  it('filtering away the company on screen switches to the first one left', () => {
    const s = fresh();
    s.load(withCat('A', 'Banca'), 'a.json');
    s.load(withCat('B', 'banca'), 'b.json');
    s.load(withCat('C'), 'c.json');
    expect(s.current()).toBe('c');
    s.setCategoryFilter('banca');
    expect(s.current()).toBe('a');
    expect(s.visibleGroups().map((g) => g.label)).toEqual(['Banca']);
    s.setCategoryFilter(null);
    expect(s.visibleGroups().map((g) => g.label)).toEqual(['Banca', null]);
    expect(s.current()).toBe('a');
  });
});

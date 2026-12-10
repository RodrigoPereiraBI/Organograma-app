import { TestBed } from '@angular/core/testing';
import { STORAGE_KEY } from './companies';
import { exportJson } from './edits';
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

describe('OrgStore — editing (spec 008)', () => {
  beforeEach(() => localStorage.clear());
  const team = JSON.stringify({
    id: 'ceo',
    name: 'Ana',
    role: 'CEO',
    children: [
      { id: 'cto', name: 'Rui', role: 'CTO', children: [{ id: 'd1', name: 'João', role: 'Dev' }] },
    ],
  });
  const ids = (s: OrgStore) => s.root()!.children?.map((c) => c.id);

  it('addPerson puts the person last under the boss, selects it and survives a reload', () => {
    const s = fresh();
    s.load(team, 'a.json');
    s.addPerson('ceo', { name: 'Carla' });
    const added = s.root()!.children!.at(-1)!;
    expect(added.name).toBe('Carla');
    expect(s.selectedId()).toBe(added.id);
    TestBed.tick();
    expect(fresh().root()!.children!.at(-1)!.name).toBe('Carla');
  });

  it('savePerson stores only what changed; reloading the file keeps the edits', () => {
    const s = fresh();
    s.load(team, 'a.json');
    s.savePerson('cto', {
      name: 'Rui',
      role: 'CTO novo',
      phone: '',
      email: '',
      clients: [],
      info: {},
    });
    expect(s.company()!.edits!.people['cto']).toEqual({ fields: { role: 'CTO novo' } });
    s.addPerson('cto', { name: 'Carla' });
    s.removePerson('d1', 'cascade');
    s.load(team, 'a.json');
    const cto = s.root()!.children![0];
    expect([cto.role, cto.children!.map((c) => c.name)]).toEqual(['CTO novo', ['Carla']]);
  });

  it('removePerson selects the boss; discardEdits goes back to the file', () => {
    const s = fresh();
    s.load(team, 'a.json');
    s.select('cto');
    s.removePerson('cto', 'reassign');
    expect(ids(s)).toEqual(['d1']);
    expect(s.selectedId()).toBe('ceo');
    s.discardEdits();
    expect(ids(s)).toEqual(['cto']);
    expect(s.company()!.edits).toBeUndefined();
    expect(s.editWarnings()).toEqual([]);
  });

  it('loading the downloaded file with the same name gives the same tree', () => {
    const s = fresh();
    s.load(team, 'a.json');
    s.addPerson('cto', { name: 'Carla' });
    s.movePerson('d1', 'ceo');
    s.setCategory('Banca');
    const before = s.root();
    s.load(exportJson(before!), 'a.json');
    expect(s.root()).toEqual(before);
  });
});

describe('OrgStore — title preference (spec 009)', () => {
  beforeEach(() => localStorage.clear());

  it('starts on name, is remembered, and ignores junk', () => {
    const s = fresh();
    expect(s.titleBy()).toBe('name');
    s.titleBy.set('role');
    TestBed.tick();
    expect(fresh().titleBy()).toBe('role');
    localStorage.setItem('orgchart.title', 'x');
    expect(fresh().titleBy()).toBe('name');
  });
});

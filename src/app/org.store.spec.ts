import { TestBed } from '@angular/core/testing';
import { STORAGE_KEY } from './companies';
import { DEFAULT_COMPANIES } from './default-companies';
import { exportJson } from './edits';
import { OrgNode, validateOrg } from './org';
import { OrgStore } from './org.store';

const json = (name: string) => JSON.stringify({ id: 'ceo', name, role: 'CEO' });
const fresh = () => {
  TestBed.resetTestingModule();
  return TestBed.inject(OrgStore);
};
const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
/** Saved but empty: the store starts with no companies (no saved data at all loads the defaults). */
const empty = () => {
  localStorage.clear();
  localStorage.setItem(STORAGE_KEY, '[]');
};

describe('OrgStore — default companies', () => {
  beforeEach(() => localStorage.clear());

  it('a browser with no saved data starts with every default company, all valid', () => {
    const s = fresh();
    expect(s.companies().map((c) => c.name)).toEqual(DEFAULT_COMPANIES.map((c) => c.name));
    expect(s.current()).toBe('CTT');
    expect(new Set(DEFAULT_COMPANIES.map((c) => c.name)).size).toBe(DEFAULT_COMPANIES.length);
    for (const c of DEFAULT_COMPANIES) expect(() => validateOrg(c.root)).not.toThrow();
    expect(s.missingDefaults()).toEqual([]);
  });

  it('a removed default stays removed; "Empresas padrão" adds it back, keeping the others', () => {
    const s = fresh();
    s.remove('SLB');
    s.setCategory('Logística'); // an edit on CTT, which is on screen
    TestBed.tick(); // persist
    const r = fresh();
    expect(r.companies().some((c) => c.name === 'SLB')).toBe(false);
    expect(r.missingDefaults().map((c) => c.name)).toEqual(['SLB']);
    r.loadDefaults();
    expect(r.companies().some((c) => c.name === 'SLB')).toBe(true);
    expect(r.company()?.edits?.category).toBe('Logística');
    expect(r.missingDefaults()).toEqual([]);
  });
});

describe('OrgStore — companies (spec 004)', () => {
  beforeEach(empty);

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

describe('OrgStore — category menu (spec 007, 011 R3)', () => {
  beforeEach(empty);
  const withCat = (name: string, category?: string) =>
    JSON.stringify({ id: 'ceo', name, role: 'CEO', ...(category ? { category } : {}) });

  it('the menu shows the chosen categories but keeps the company on screen; no switch', () => {
    const s = fresh();
    s.load(withCat('A', 'Banca'), 'a.json');
    s.load(withCat('B', 'banca'), 'b.json');
    s.load(withCat('C'), 'c.json');
    s.patchFilters({ categories: ['banca'] });
    expect(s.current()).toBe('c');
    expect(s.visibleGroups().map((g) => [g.label, g.companies.map((c) => c.name)])).toEqual([
      ['Banca', ['a', 'b']],
      [null, ['c']],
    ]);
    s.switchTo('a');
    expect(s.visibleGroups().map((g) => g.label)).toEqual(['Banca']);
  });
});

describe('OrgStore — editing (spec 008)', () => {
  beforeEach(empty);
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
  beforeEach(empty);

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

describe('OrgStore — search results and scope (spec 010)', () => {
  beforeEach(empty);
  const two = (s: OrgStore) => {
    s.load(JSON.stringify({ id: 'ceo', name: 'Ana', role: 'CEO', category: 'Banca' }), 'a.json');
    s.load(
      JSON.stringify({
        id: 'ceo',
        name: 'Rui',
        role: 'CEO',
        children: [{ id: 'x', name: 'Sérgio', role: 'CFO' }],
      }),
      'b.json',
    );
  };

  it('openResult opens the company and selects the person; the search stays', () => {
    const s = fresh();
    two(s);
    s.switchTo('a');
    s.setQuery('sérgio');
    s.openResult('b', 'x');
    expect(s.current()).toBe('b');
    expect(s.selectedId()).toBe('x');
    expect(s.query()).toBe('sérgio');
  });

  it('opening a result keeps the filters (spec 011 R3)', () => {
    const s = fresh();
    two(s);
    s.patchFilters({ categories: ['banca'] });
    s.openResult('b', 'x');
    expect(s.filters().categories).toEqual(['banca']);
    expect(s.current()).toBe('b');
  });

  it('a company result opens it with no selection and an empty search', () => {
    const s = fresh();
    two(s);
    s.select('x');
    s.setQuery('a');
    s.openResult('a');
    expect(s.current()).toBe('a');
    expect(s.selectedId()).toBeNull();
    expect(s.query()).toBe('');
  });

  it('a cancelled switch (unsaved edit) changes nothing', () => {
    const s = fresh();
    two(s);
    s.switchTo('a');
    s.select('ceo');
    s.editing.set({ kind: 'edit', id: 'ceo' });
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    s.openResult('b', 'ceo');
    expect(s.current()).toBe('a');
    expect(s.selectedId()).toBe('ceo');
    vi.restoreAllMocks();
  });

  it('scope starts on all, is remembered, and ignores junk', () => {
    const s = fresh();
    expect(s.searchScope()).toBe('all');
    s.searchScope.set('current');
    TestBed.tick();
    expect(fresh().searchScope()).toBe('current');
    localStorage.setItem('orgchart.scope', 'x');
    expect(fresh().searchScope()).toBe('all');
  });
});

describe('OrgStore — filters (spec 011)', () => {
  beforeEach(empty);
  const org = (name: string, category: string | undefined, kids: object[]) =>
    JSON.stringify({
      id: 'ceo',
      name,
      role: 'CEO',
      ...(category ? { category } : {}),
      children: kids,
    });
  const three = (s: OrgStore) => {
    s.load(
      org('Ana', 'Banca', [
        {
          id: 'd1',
          name: 'Rui',
          role: 'Diretor TI',
          children: [{ id: 'e1', name: 'Eva', role: 'Dev' }],
        },
        { id: 'o1', name: 'Zé', role: 'Ops' },
      ]),
      'a.json',
    );
    s.load(org('Rita', 'Banca', [{ id: 'd2', name: 'Sara', role: 'Diretora' }]), 'b.json');
    s.load(org('Nuno', 'Telecom', [{ id: 'd3', name: 'Tó', role: 'Diretor' }]), 'c.json');
    s.switchTo('a');
  };
  const ids = (ns: OrgNode[]): string[] => ns.flatMap((n) => [n.id, ...ids(n.children ?? [])]);

  it('filtered: matches and their bosses, no reports; without filters, as before', () => {
    const s = fresh();
    three(s);
    expect(ids(s.filtered())).toEqual(['ceo', 'd1', 'e1', 'o1']);
    s.patchFilters({ role: 'diretor' });
    expect(ids(s.filtered())).toEqual(['ceo', 'd1']);
  });

  it('filtered: the company on screen filtered out gives []; with a search, both must match', () => {
    const s = fresh();
    three(s);
    s.patchFilters({ categories: ['telecom'] });
    expect(s.filtered()).toEqual([]);
    s.patchFilters({ categories: [], role: 'diretor' });
    s.setQuery('eva');
    expect(s.filtered()).toEqual([]);
    s.setQuery('rui');
    expect(ids(s.filtered())).toEqual(['ceo', 'd1']);
  });

  it('people: category + role across companies; company only lists all of it', () => {
    const s = fresh();
    three(s);
    s.patchFilters({ role: 'diret', categories: ['banca'] });
    expect(s.people().map((p) => p.company + '/' + p.id)).toEqual(['a/d1', 'b/d2']);
    s.patchFilters({ role: '', categories: [], companies: ['c'] });
    expect(s.people().map((p) => p.name)).toEqual(['Nuno', 'Tó']);
  });

  it('switching company keeps the filters; loading a file clears them; a removed company drops out', () => {
    const s = fresh();
    three(s);
    s.patchFilters({ role: 'dir', companies: ['b', 'c'] });
    s.switchTo('b');
    expect(s.filters().role).toBe('dir');
    s.remove('c');
    expect(s.activeFilters().companies).toEqual(['b']);
    s.load(org('Ivo', undefined, []), 'd.json');
    expect(s.filtersActive()).toBe(false);
  });

  it('clearFilters empties the criteria and keeps the search', () => {
    const s = fresh();
    three(s);
    s.setQuery('rui');
    s.patchFilters({ role: 'dir', categories: ['banca'] });
    s.clearFilters();
    expect(s.filtersActive()).toBe(false);
    expect(s.query()).toBe('rui');
  });
});

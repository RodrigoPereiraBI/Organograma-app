import {
  categoryOf,
  Company,
  companyMatches,
  companyName,
  companyPasses,
  filterPeople,
  filtersActive,
  groupByCategory,
  NO_FILTERS,
  pruneFilters,
  readStored,
  upsert,
} from './companies';
import { OrgNode } from './org';

const person = (id: string, name: string, role = 'R', children?: OrgNode[]): OrgNode => ({
  id,
  name,
  role,
  ...(children ? { children } : {}),
});
const co = (name: string, root = person('ceo', `CEO ${name}`)): Company => ({ name, root });

describe('companies — base', () => {
  it('upsert appends, and a repeated name replaces in place', () => {
    const a = co('a');
    const b = co('b');
    const a2 = co('a', person('x', 'Nova'));
    expect(upsert([], a)).toEqual([a]);
    expect(upsert([a], b)).toEqual([a, b]);
    expect(upsert([a, b], a2)).toEqual([a2, b]);
  });

  it('companyName uses the file name, else the top person', () => {
    const r = person('ceo', ' Ana Silva ');
    expect(companyName('acme.json', r)).toBe('acme');
    expect(companyName('a.b.json', r)).toBe('a.b');
    expect(companyName(undefined, r)).toBe('Ana Silva');
    expect(companyName('', person('x', ''))).toBe('Empresa');
  });
});

describe('companies — readStored (contracts/storage.md)', () => {
  it('missing key: nothing, no warning', () => {
    expect(readStored(null)).toEqual({ companies: [], warnings: [] });
  });

  it.each(['{', '{"a":1}', 'null'])('unreadable %s: nothing, one warning', (text) => {
    expect(readStored(text)).toEqual({
      companies: [],
      warnings: ['Os dados guardados estavam ilegíveis e foram ignorados.'],
    });
  });

  it('keeps valid entries, drops invalid ones with a warning', () => {
    const text = JSON.stringify([
      co('a'),
      { name: 'b', root: { id: '', name: 'X', role: 'R' } },
      { root: co('x').root },
      co('c'),
    ]);
    const { companies, warnings } = readStored(text);
    expect(companies.map((c) => c.name)).toEqual(['a', 'c']);
    expect(warnings).toEqual(['Empresas guardadas ignoradas por estarem inválidas: b, #3.']);
  });

  it('repeated names: the last one wins', () => {
    const a2 = co('a', person('x', 'Nova'));
    expect(readStored(JSON.stringify([co('a'), co('b'), a2])).companies).toEqual([a2, co('b')]);
  });
});

describe('companies — categories (spec 007)', () => {
  const cat = (name: string, category?: string): Company =>
    co(name, { ...person('ceo', name), ...(category !== undefined ? { category } : {}) });

  it('categoryOf trims; missing, empty or blank is null', () => {
    expect(categoryOf(cat('a', ' Banca '))).toBe('Banca');
    expect(categoryOf(cat('a'))).toBeNull();
    expect(categoryOf(cat('a', ''))).toBeNull();
    expect(categoryOf(cat('a', '   '))).toBeNull();
  });

  it('groupByCategory: case/space-insensitive, first label wins, pt order, null last', () => {
    const list = [
      cat('x'),
      cat('s', 'Saúde'),
      cat('b1', 'Banca'),
      cat('b2', 'banca '),
      cat('e', 'Água'),
    ];
    const g = groupByCategory(list);
    expect(g.map((x) => x.label)).toEqual(['Água', 'Banca', 'Saúde', null]);
    expect(g[1].companies.map((c) => c.name)).toEqual(['b1', 'b2']);
    expect(g[3].companies.map((c) => c.name)).toEqual(['x']);
  });
});

describe('companies — edits (spec 008)', () => {
  const edits = { people: { ceo: { fields: { role: 'Novo' } } } };

  it('upsert with the same name keeps the edits and swaps only the base', () => {
    const a = { ...co('a'), edits };
    const newer = co('a', person('ceo', 'Ana v2'));
    expect(upsert([a], newer)).toEqual([{ ...newer, edits }]);
  });

  it('the edited view drives category and search in other companies', () => {
    const a: Company = {
      ...co('a', { ...person('ceo', 'Ana'), category: 'Banca' }),
      edits: { people: { ceo: { fields: { name: 'Zé' } } }, category: 'Saúde' },
    };
    expect(categoryOf(a)).toBe('Saúde');
    expect(categoryOf({ ...a, edits: { people: {}, category: '' } })).toBeNull();
    expect(filterPeople([a], NO_FILTERS, 'zé').map((m) => m.name)).toEqual(['Zé']);
  });

  it('readStored reads edits and warns about bad entries', () => {
    const r = readStored(
      JSON.stringify([
        { name: 'a', root: person('ceo', 'A'), edits },
        { name: 'b', root: person('ceo', 'B'), edits: { people: { x: { removed: 'nope' } } } },
      ]),
    );
    expect(r.companies[0].edits).toEqual(edits);
    expect(r.companies[1].edits).toBeUndefined();
    expect(r.warnings).toEqual(['Edições guardadas inválidas ignoradas em "b".']);
  });
});

describe('companies — companyMatches (spec 010)', () => {
  const list = [co('Vodafone'), co('Banco'), co('voda2')];
  it('ignores case, keeps list order, includes every company', () => {
    expect(companyMatches(list, 'VODA')).toEqual(['Vodafone', 'voda2']);
    expect(companyMatches(list, 'banco')).toEqual(['Banco']);
  });
  it('empty search matches nothing', () => {
    expect(companyMatches(list, '')).toEqual([]);
  });
});

describe('companies — filters (spec 011)', () => {
  const cat = (name: string, category: string | undefined, root: OrgNode): Company =>
    co(name, { ...root, ...(category ? { category } : {}) });
  const list = [
    cat(
      'a',
      'Banca',
      person('ceo', 'Ana', 'CEO', [person('d1', 'Rui', 'Diretor TI'), person('x', 'Zé', '')]),
    ),
    cat('b', 'banca ', person('ceo', 'Rita', 'CEO', [person('d2', 'Sara', 'DIRETORA Financeira')])),
    cat('c', undefined, person('ceo', 'Nuno', 'CEO', [person('d3', 'Tó', 'Diretor')])),
  ];
  const f = (p: Partial<typeof NO_FILTERS>) => ({ ...NO_FILTERS, ...p });
  const names = (rows: { name: string }[]) => rows.map((r) => r.name);

  it('filtersActive: any criterion', () => {
    expect(filtersActive(NO_FILTERS)).toBe(false);
    expect(filtersActive(f({ role: 'x' }))).toBe(true);
    expect(filtersActive(f({ categories: [''] }))).toBe(true);
  });

  it('pruneFilters trims the role and drops gone companies and categories', () => {
    expect(
      pruneFilters(
        f({ role: ' dir ', companies: ['a', 'zz'], categories: ['banca', '', 'saúde'] }),
        list,
      ),
    ).toEqual(f({ role: 'dir', companies: ['a'], categories: ['banca', ''] }));
    expect(pruneFilters(f({ categories: [''] }), list.slice(0, 2)).categories).toEqual([]);
  });

  it('companyPasses: OR inside a criterion, AND between them; "" = no category', () => {
    expect(companyPasses(list[1], f({ categories: ['banca'] }))).toBe(true);
    expect(companyPasses(list[2], f({ categories: ['banca'] }))).toBe(false);
    expect(companyPasses(list[2], f({ categories: ['banca', ''] }))).toBe(true);
    expect(companyPasses(list[0], f({ companies: ['b'], categories: ['banca'] }))).toBe(false);
  });

  it('filterPeople: role contains, any case; no role never matches; list then tree order', () => {
    expect(names(filterPeople(list, f({ role: 'diret', categories: ['banca'] }), ''))).toEqual([
      'Rui',
      'Sara',
    ]);
    expect(names(filterPeople(list, f({ role: 'r' }), '')).includes('Zé')).toBe(false);
    expect(filterPeople(list, f({ companies: ['b'] }), '')).toEqual([
      { company: 'b', category: 'banca', id: 'ceo', name: 'Rita', role: 'CEO' },
      { company: 'b', category: 'banca', id: 'd2', name: 'Sara', role: 'DIRETORA Financeira' },
    ]);
  });

  it('filterPeople: combines with the search; nothing set lists everyone; never the draw.io box', () => {
    expect(names(filterPeople(list, f({ role: 'diret' }), 'tó'))).toEqual(['Tó']);
    expect(filterPeople(list, NO_FILTERS, '')).toHaveLength(7);
    const drawio = co('d', {
      id: '__org__',
      name: 'Organização',
      role: '',
      children: [person('p', 'Pi')],
    });
    expect(names(filterPeople([drawio], NO_FILTERS, ''))).toEqual(['Pi']);
  });

  it('companyMatches respects the filters', () => {
    expect(companyMatches(list, 'a')).toEqual(['a']);
    expect(companyMatches(list, 'b', f({ categories: [''] }))).toEqual([]);
  });
});

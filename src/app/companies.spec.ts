import {
  categoryOf,
  Company,
  companyName,
  filterGroups,
  groupByCategory,
  otherMatches,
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

describe('companies — otherMatches', () => {
  const list = [
    co('a', person('ceo', 'Nuno A', 'CEO')),
    co('b', person('ceo', 'Rita', 'CEO', [person('n', 'Nuno B', 'Dev')])),
    co('c', { id: 'k', name: 'Zé', role: 'AM', clients: ['Nunes & Filhos'] }),
  ];

  it('skips the current company and keeps company order', () => {
    expect(otherMatches(list, 'a', 'nun')).toEqual([
      { company: 'b', id: 'n', name: 'Nuno B', role: 'Dev' },
      { company: 'c', id: 'k', name: 'Zé', role: 'AM' },
    ]);
  });

  it('respects the limit and an empty query', () => {
    expect(otherMatches(list, null, 'nun', 2)).toHaveLength(2);
    expect(otherMatches(list, null, '')).toEqual([]);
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

  it('filterGroups: null or unknown key keeps all; a known key keeps its group', () => {
    const g = groupByCategory([cat('b', 'Banca'), cat('x')]);
    expect(filterGroups(g, null)).toBe(g);
    expect(filterGroups(g, 'gone')).toBe(g);
    expect(filterGroups(g, 'banca').map((x) => x.label)).toEqual(['Banca']);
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
    expect(otherMatches([a], null, 'zé').map((m) => m.name)).toEqual(['Zé']);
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

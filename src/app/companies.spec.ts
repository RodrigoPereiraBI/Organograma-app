import { Company, companyName, otherMatches, readStored, upsert } from './companies';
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

import { fromDrawio, isDrawio, labelToPerson } from './drawio';
import { childrenOf, OrgNode, parseInput } from './org';

// Shape of a real draw.io export (ids/arrows as exported, names fictitious; `html` dropped).
const node = (id: string, label: string) => ({ id, type: 'node', parent: '1', label });
const edge = (id: string, source?: string, target?: string) => ({
  id,
  type: 'edge',
  parent: '1',
  ...(source ? { source } : {}),
  ...(target ? { target } : {}),
});
const sample = () => ({
  version: '32.7.4',
  pages: [
    {
      id: 'p1',
      name: 'Página-1',
      cells: [
        { id: '1', type: 'layer' },
        node('n3', 'Tomás Vieira\nCTO & Board Member'),
        node('n4', 'Hugo Freitas \nCISO & Security'),
        node('n6', 'Paulo Cunha\nSOC Manager'),
        edge('e8', 'n6', 'n4'),
        node('n12', 'Luís Barros\nNetwork Manager'),
        node('n13', 'Miguel Santos\nIT Support Manager'),
        node('n18', 'Daniel Moura\nDiretor of Data & Advanced Anaytics'),
        edge('e19', 'n3', 'n18'), // reversed in the original drawing
        node('n26', 'Bruno M, Teixeira\nApp Support Ops Manager'),
        node('n29', 'Filipe Coelho\nIT Operations Support Specialist'),
        node('n34', 'Nuno Batista\nIT Operations and Infrastructure Director'),
        node('n16', 'Nuno Pinto\nIT Infra\nCoordinator'),
        edge('e38', 'n29', 'n26'),
        edge('e39', 'n12', 'n16'),
        edge('e42', 'n26', 'n26'),
        node('n44', 'Vasco Lima\nSystems Planning & Ops Coordinator'),
        edge('e50', 'n34', 'n3'),
        edge('e51', 'n4', 'n3'),
        edge('e53', 'n16', 'n34'),
        edge('e54', 'n44', 'n62'),
        edge('e55', 'n26', 'n57'),
        node('n57', 'Gonçalo Ramos\nDeputy Director IT Ops - Realtime & Batch Processing Apps'),
        edge('e58', 'n57', 'n34'),
        edge('e60', 'n12', 'n12'),
        edge('e61', 'n13', 'n34'),
        node('n62', 'Diogo Matias\nManager Release Managmente'),
        edge('e63', 'n62', 'n34'),
        node('n65', 'Sérgio Alves\nHead of Procurement'),
        edge('e66', undefined, 'n65'),
      ],
    },
  ],
});
const names = (ns: OrgNode[]) => ns.map((n) => n.name);
const doc = (...cells: object[]) => ({ pages: [{ name: 'P', cells }] });

describe('draw.io import — US1', () => {
  it('detects the format by shape', () => {
    expect(isDrawio(sample())).toBe(true);
    expect(isDrawio({ id: 'a', name: 'A', role: 'R' })).toBe(false);
  });

  it('builds the real example under a virtual root, in box order', () => {
    const { root } = fromDrawio(sample());
    expect(root).toMatchObject({ id: '__org__', name: 'Organização', role: '' });
    expect(names(childrenOf(root))).toEqual(['Daniel Moura', 'Sérgio Alves']);
    const cto = childrenOf(childrenOf(root)[0])[0];
    expect(cto.name).toBe('Tomás Vieira');
    expect(names(childrenOf(cto))).toEqual(['Hugo Freitas', 'Nuno Batista']);
    const dir = childrenOf(cto)[1];
    expect(names(childrenOf(dir))).toEqual([
      'Miguel Santos',
      'Nuno Pinto',
      'Gonçalo Ramos',
      'Diogo Matias',
    ]);
  });

  it('reads name, multi-line role and a Clientes line', () => {
    expect(labelToPerson('x', 'Nuno Pinto\nIT Infra\nCoordinator')).toEqual({
      id: 'x',
      name: 'Nuno Pinto',
      role: 'IT Infra Coordinator',
    });
    expect(labelToPerson('x', 'Ana\nAM\nclientes : ACME, Globex,')).toEqual({
      id: 'x',
      name: 'Ana',
      role: 'AM',
      clients: ['ACME', 'Globex'],
    });
    expect(labelToPerson('x', 'Ana')).toEqual({ id: 'x', name: 'Ana', role: '' });
  });

  it('Key: value lines become info; URLs and empty values do not (FR-011)', () => {
    const label = [
      'Ana Silva',
      'Head of',
      'Sales',
      'Email: ana@empresa.pt',
      'Tel : +351 912 345 678',
      'Email: ana.silva@grupo.pt',
      'Notas:',
      'Clientes: ACME',
      'https://intranet/ana',
    ].join('\n');
    expect(labelToPerson('x', label)).toEqual({
      id: 'x',
      name: 'Ana Silva',
      role: 'Head of Sales https://intranet/ana',
      clients: ['ACME'],
      info: { Email: 'ana@empresa.pt, ana.silva@grupo.pt', Tel: '+351 912 345 678' },
    });
  });

  it('parseInput routes both formats', () => {
    const nested = parseInput('{"id":"a","name":"A","role":"R"}');
    expect(nested).toEqual({ root: { id: 'a', name: 'A', role: 'R' }, warnings: [] });
    expect(parseInput(JSON.stringify(sample())).root.id).toBe('__org__');
  });

  it('a single root needs no virtual node', () => {
    const { root, warnings } = fromDrawio(
      doc(node('a', 'A\nCEO'), node('b', 'B\nCTO'), edge('e', 'b', 'a'), edge('e2', 'b', 'a')),
    );
    expect(root.name).toBe('A');
    expect(names(childrenOf(root))).toEqual(['B']);
    expect(warnings).toEqual([]);
  });
});

describe('draw.io import — US2 warnings and errors', () => {
  it('real example: 2 self arrows, 1 loose arrow, 1 roots note', () => {
    expect(fromDrawio(sample()).warnings).toEqual([
      'Seta e42 de "Bruno M, Teixeira" para si próprio ignorada.',
      'Seta e60 de "Luís Barros" para si próprio ignorada.',
      'Seta e66 sem ligação completa ignorada (ligada a "Sérgio Alves").',
      'Várias pessoas sem chefe agrupadas em "Organização": Daniel Moura, Sérgio Alves.',
    ]);
  });

  it('warns that only the first page is used', () => {
    const d = {
      pages: [
        { name: 'Um', cells: [node('a', 'A')] },
        { name: 'Dois', cells: [] },
      ],
    };
    expect(fromDrawio(d).warnings).toEqual(['Só a primeira página ("Um") foi usada.']);
  });

  it('arrow to an unknown box is loose', () => {
    const { warnings } = fromDrawio(doc(node('a', 'A'), edge('e', 'zz', 'a')));
    expect(warnings).toEqual(['Seta e sem ligação completa ignorada (ligada a "A").']);
  });

  it.each([
    [{ pages: [] }, 'Export do draw.io sem páginas ou células.'],
    [{ pages: [{}] }, 'Export do draw.io sem páginas ou células.'],
    [doc({ id: '1', type: 'layer' }), 'Export do draw.io sem pessoas.'],
    [doc(node('a', ' \n ')), 'Caixa a sem nome.'],
    [
      doc(node('a', 'A'), node('b', 'B'), node('c', 'C'), edge('1', 'c', 'a'), edge('2', 'c', 'b')),
      '"C" tem mais do que um chefe: "A", "B".',
    ],
    [
      doc(node('a', 'A'), node('b', 'B'), edge('1', 'a', 'b'), edge('2', 'b', 'a')),
      'Ciclo na hierarquia: A › B › A.',
    ],
  ])('rejects %#', (d, msg) => {
    expect(() => fromDrawio(d)).toThrow(msg);
  });

  it('nested-format rules still apply after conversion', () => {
    const d = doc(node('__org__', 'X'), node('b', 'B'));
    expect(() => parseInput(JSON.stringify(d))).toThrow('id duplicado: "__org__".');
  });
});

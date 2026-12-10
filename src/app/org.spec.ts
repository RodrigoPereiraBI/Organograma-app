import {
  buildIndex,
  countBelow,
  emailWarnings,
  filterTree,
  prune,
  highlight,
  idsOf,
  matchInfo,
  OrgNode,
  parseOrg,
  path,
  infoHref,
  isEmail,
  parseInput,
  titleOf,
  toElements,
  treePositions,
} from './org';

const SAMPLE: OrgNode = {
  id: 'ceo',
  name: 'Ana Silva',
  role: 'CEO',
  children: [
    {
      id: 'cto',
      name: 'Rui Costa',
      role: 'CTO',
      children: [
        {
          id: 'eng1',
          name: 'Marta Reis',
          role: 'Engineering Manager',
          children: [
            { id: 'dev1', name: 'João Lopes', role: 'Developer' },
            { id: 'dev2', name: 'Inês Faria', role: 'Developer' },
          ],
        },
      ],
    },
    {
      id: 'cco',
      name: 'Pedro Neves',
      role: 'CCO',
      children: [
        { id: 'am1', name: 'Sofia Matos', role: 'Account Manager', clients: ['ACME', 'Globex'] },
        {
          id: 'am2',
          name: 'Tiago Pires',
          role: 'Account Manager',
          clients: ['Initech'],
          children: [{ id: 'am3', name: 'Carla Sousa', role: 'Junior AM', clients: ['Umbrella'] }],
        },
      ],
    },
  ],
};

const ids = (ns: OrgNode[]) => ns.map((n) => n.id);
/** Flattens a tree to "parent>child" edges for compact assertions. */
const edges = (ns: OrgNode[], p = ''): string[] =>
  ns.flatMap((n) => [...(p ? [`${p}>${n.id}`] : [n.id]), ...edges(n.children ?? [], n.id)]);

describe('buildIndex / path', () => {
  const idx = buildIndex(SAMPLE);
  it('walks from root to node', () => {
    expect(ids(path(idx, 'am3'))).toEqual(['ceo', 'cco', 'am2', 'am3']);
    expect(ids(path(idx, 'ceo'))).toEqual(['ceo']);
    expect(path(idx, 'nope')).toEqual([]);
  });
  it('root has no parent', () => {
    expect(idx.parentOf.has('ceo')).toBe(false);
    expect(idx.byId.size).toBe(9);
  });
});

describe('parseOrg', () => {
  it('accepts the sample', () => {
    expect(parseOrg(JSON.stringify(SAMPLE)).id).toBe('ceo');
  });
  it.each([
    ['{', /^JSON inválido/],
    ['', /^JSON inválido/],
    ['[1,2]', /única raiz/],
    ['null', /única raiz/],
    ['{"name":"a","role":"b"}', /Nó em raiz: "id"/],
    [
      '{"id":"a","name":"a","role":"b","children":[{"name":"x","role":"y"}]}',
      /Nó em raiz › 0: "id"/,
    ],
    [
      '{"id":"a","name":"a","role":"b","children":[{"id":"a","name":"x","role":"y"}]}',
      /id duplicado: "a"/,
    ],
    ['{"id":"a","name":1,"role":"b"}', /Nó "a": "name"/],
    ['{"id":"a","name":"a","role":"b","clients":["x",2]}', /Nó "a": "clients"/],
    ['{"id":"a","name":"a","role":"b","children":{}}', /Nó "a": "children"/],
  ])('rejects %s', (text, msg) => {
    expect(() => parseOrg(text)).toThrow(msg);
  });
});

describe('prune (spec 011 R1)', () => {
  const isAm = (n: OrgNode) => n.role === 'Account Manager';
  it('keeps matches and their ancestors, not their reports', () => {
    expect(edges(prune([SAMPLE], isAm))).toEqual(['ceo', 'ceo>cco', 'cco>am1', 'cco>am2']);
  });
  it('a deep match keeps the whole chain; nothing matching gives []', () => {
    expect(edges(prune([SAMPLE], (n) => n.id === 'dev2'))).toEqual([
      'ceo',
      'ceo>cto',
      'cto>eng1',
      'eng1>dev2',
    ]);
    expect(prune([SAMPLE], () => false)).toEqual([]);
  });
});

describe('filterTree', () => {
  it('client on a deep leaf keeps the chain to the CEO and prunes other branches', () => {
    expect(edges(filterTree([SAMPLE], 'umbrella'))).toEqual([
      'ceo',
      'ceo>cco',
      'cco>am2',
      'am2>am3',
    ]);
  });
  it('matched node keeps its whole subtree', () => {
    expect(edges(filterTree([SAMPLE], 'marta'))).toEqual([
      'ceo',
      'ceo>cto',
      'cto>eng1',
      'eng1>dev1',
      'eng1>dev2',
    ]);
  });
  it('no match → empty; case-insensitive', () => {
    expect(filterTree([SAMPLE], 'zzz')).toEqual([]);
    expect(filterTree([SAMPLE], 'ACME')).toEqual(filterTree([SAMPLE], 'acme'));
  });
});

describe('matchInfo / highlight', () => {
  it('reports which client matched', () => {
    const am1 = buildIndex(SAMPLE).byId.get('am1')!;
    expect(matchInfo(am1, 'glo')).toEqual({ name: false, role: false, clients: ['Globex'] });
  });
  it('splits text into segments', () => {
    expect(highlight('Umbrella', 'umb')).toEqual([
      { text: 'Umb', hit: true },
      { text: 'rella', hit: false },
    ]);
    expect(highlight('aXa', 'a').filter((s) => s.hit).length).toBe(2);
  });
});

describe('graph helpers', () => {
  it('toElements: one node per person, one edge per boss → report, card image per node', () => {
    const els = toElements(SAMPLE);
    const nodes = els.filter((e) => !e.data['source']);
    const edges = els.filter((e) => e.data['source']);
    expect(nodes.length).toBe(9);
    expect(edges.length).toBe(8);
    expect(edges.some((e) => e.data.id === 'ceo->cco')).toBe(true);
    const img = decodeURIComponent(nodes.find((n) => n.data.id === 'am1')!.data['image']);
    expect(img).toContain('>Sofia Matos</text>');
    expect(img).toContain('>Account Manager</text>');
  });
  it('idsOf collects every id in the filtered forest', () => {
    expect([...idsOf(filterTree([SAMPLE], 'umbrella'))].sort()).toEqual([
      'am2',
      'am3',
      'cco',
      'ceo',
    ]);
  });
  it('countBelow counts all levels', () => {
    const idx = buildIndex(SAMPLE);
    expect(countBelow(SAMPLE)).toBe(8);
    expect(countBelow(idx.byId.get('am2')!)).toBe(1);
    expect(countBelow(idx.byId.get('dev1')!)).toBe(0);
  });
});

describe('info field', () => {
  const withInfo = (info: unknown) => JSON.stringify({ id: 'a', name: 'A', role: 'R', info });
  it('accepts string maps, including empty', () => {
    expect(parseOrg(withInfo({ Email: 'x' })).info).toEqual({ Email: 'x' });
    expect(parseOrg(withInfo({})).info).toEqual({});
  });
  it.each([[[]], [null], [{ Idade: 3 }], ['texto']])('rejects %j', (info) => {
    expect(() => parseOrg(withInfo(info))).toThrow(
      'Nó "a": "info" tem de ter só valores de texto.',
    );
  });
});

describe('treePositions', () => {
  it('keeps each subtree contiguous and centres bosses over their reports', () => {
    const p = treePositions(SAMPLE, 10, 1);
    // leaves left→right: dev1, dev2 (under cto) then am1, am3 (under cco)
    expect([p['dev1'].x, p['dev2'].x, p['am1'].x, p['am3'].x]).toEqual([0, 10, 20, 30]);
    expect(p['eng1'].x).toBe(5);
    expect(p['am2'].x).toBe(30);
    expect(p['cco'].x).toBe(25);
    expect(p['ceo']).toEqual({ x: 15, y: 0 });
    expect(p['am3'].y).toBe(3);
  });
  it('stack: reports without a team hang in a column below their boss (FR-030)', () => {
    const p = treePositions(SAMPLE, 10, 1, true, 4, 0.5);
    // eng1's reports (dev1, dev2) stack; cco has a mixed team so it stays side by side.
    expect(p['eng1']).toEqual({ x: 0, y: 2 });
    expect([p['dev1'], p['dev2']]).toEqual([
      { x: 4, y: 3 },
      { x: 4, y: 3.5 },
    ]);
    expect(p['am1'].x).toBe(14);
    expect(p['am2'].x).toBe(24);
    expect(p['am3']).toEqual({ x: 28, y: 3 });
    expect(p['cco'].x).toBe(19);
    expect(p['ceo'].x).toBe(9.5);
  });
  it.each([
    ['ana@empresa.pt', 'mailto:ana@empresa.pt'],
    ['+351 912 345 678', 'tel:+351912345678'],
    ['(21) 555-0101', 'tel:215550101'],
    ['12345', null],
    ['ana@', null],
    ['Lisboa', null],
  ])('infoHref(%s)', (v, href) => {
    expect(infoHref(v)).toBe(href);
  });
});

describe('phone / email / category (spec 007)', () => {
  const node = (extra: object) => JSON.stringify({ id: 'a', name: 'A', role: 'R', ...extra });

  it('files without the new fields load as before, with no warnings', () => {
    expect(parseInput(node({}))).toEqual({ root: { id: 'a', name: 'A', role: 'R' }, warnings: [] });
  });
  it('accepts text values', () => {
    const r = parseOrg(node({ phone: '+351 1', email: 'a@b.pt', category: 'Banca' }));
    expect([r.phone, r.email, r.category]).toEqual(['+351 1', 'a@b.pt', 'Banca']);
  });
  it.each(['phone', 'email', 'category'])('rejects a non-text %s', (f) => {
    expect(() => parseOrg(node({ [f]: 123 }))).toThrow(`Nó "a": "${f}" tem de ser texto.`);
  });

  it.each([
    ['ana@empresa.pt', true],
    ['  ana@empresa.pt ', true],
    ['ana@', false],
    ['ana empresa.pt', false],
    ['ana@empresa', false],
  ])('isEmail(%j) = %s', (v, ok) => {
    expect(isEmail(v)).toBe(ok);
  });

  it('emailWarnings: one per invalid email, none for empty, valid or missing', () => {
    const root: OrgNode = {
      id: 'r',
      name: 'Raiz',
      role: 'R',
      email: 'ok@x.pt',
      children: [
        { id: 'b', name: 'Bad', role: 'R', email: 'ana@' },
        { id: 'e', name: 'Empty', role: 'R', email: '  ' },
        { id: 'm', name: 'Missing', role: 'R' },
      ],
    };
    expect(emailWarnings(root)).toEqual(['Email inválido em "Bad" (b): "ana@". Não é mostrado.']);
  });
  it('parseInput returns the warning and leaves the tree as is', () => {
    const { root, warnings } = parseInput(node({ email: 'ana@' }));
    expect(root.email).toBe('ana@');
    expect(warnings).toEqual(['Email inválido em "A" (a): "ana@". Não é mostrado.']);
  });
});

describe('titleOf / toElements by role (spec 009)', () => {
  const n: OrgNode = { id: 'a', name: 'Ana Silva', role: 'CEO' };
  it('name mode keeps name as title; role mode swaps', () => {
    expect(titleOf(n, 'name')).toEqual({ title: 'Ana Silva', sub: 'CEO' });
    expect(titleOf(n, 'role')).toEqual({ title: 'CEO', sub: 'Ana Silva' });
  });
  it('no role (empty or blank) keeps the name as title in role mode', () => {
    expect(titleOf({ ...n, role: '' }, 'role').title).toBe('Ana Silva');
    expect(titleOf({ ...n, role: '  ' }, 'role').title).toBe('Ana Silva');
  });
  it('toElements in role mode draws different cards', () => {
    const img = (m: 'name' | 'role') => toElements(SAMPLE, m)[0].data['image'];
    expect(img('role')).not.toBe(img('name'));
  });
});

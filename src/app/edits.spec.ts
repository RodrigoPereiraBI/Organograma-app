import {
  applyEdits,
  CompanyEdits,
  descendantIds,
  diffFields,
  draftFromNode,
  exportJson,
  fieldsFromDraft,
  readEdits,
  validateDraft,
  validBosses,
} from './edits';
import { buildIndex, OrgNode } from './org';

const p = (id: string, children?: OrgNode[], extra: Partial<OrgNode> = {}): OrgNode => ({
  id,
  name: id.toUpperCase(),
  role: 'R',
  ...extra,
  ...(children ? { children } : {}),
});
// ceo → [cto → [eng → [d1, d2]], cco → [am]]
const base = (): OrgNode =>
  p('ceo', [p('cto', [p('eng', [p('d1'), p('d2')])]), p('cco', [p('am')])]);
const ed = (people: CompanyEdits['people'], category?: string): CompanyEdits => ({
  people,
  ...(category !== undefined ? { category } : {}),
});
const shape = (n: OrgNode): unknown => (n.children ? { [n.id]: n.children.map(shape) } : n.id);
const run = (e: CompanyEdits, b = base()) => applyEdits(b, e);

describe('edits — base (008 foundational)', () => {
  it('no edits returns the same base; empty edits a deep copy that leaves base alone', () => {
    const b = base();
    expect(applyEdits(b).root).toBe(b);
    const r = run(ed({}), b);
    expect(r.root).toEqual(b);
    expect(r.root).not.toBe(b);
    expect(r.warnings).toEqual([]);
  });

  it('descendantIds is the person and their team', () => {
    const idx = buildIndex(base());
    expect([...descendantIds(idx.byId.get('cto')!)].sort()).toEqual(['cto', 'd1', 'd2', 'eng']);
  });

  it('validateDraft flags empty name, bad email and bad info lines', () => {
    const d = { ...draftFromNode(), name: ' ', email: 'carla@', infoText: 'Sem dois pontos' };
    expect(Object.keys(validateDraft(d)).sort()).toEqual(['email', 'info', 'name']);
    expect(validateDraft({ ...d, name: 'C', email: '', infoText: 'A: 1\nA: 2' }).info).toMatch(
      /repetido/,
    );
    expect(validateDraft({ ...d, name: 'C', email: 'c@x.pt', infoText: 'A: 1' })).toEqual({});
  });

  it('draft round trip; repeated clients merge keeping the first spelling', () => {
    const n = p('x', undefined, {
      phone: '+351 1',
      clients: ['ACME', 'Globex'],
      info: { Local: 'Lisboa' },
    });
    expect(fieldsFromDraft(draftFromNode(n))).toEqual({
      name: 'X',
      role: 'R',
      phone: '+351 1',
      email: '',
      clients: ['ACME', 'Globex'],
      info: { Local: 'Lisboa' },
    });
    const d = { ...draftFromNode(n), clientsText: 'ACME\n acme \n\nGlobex' };
    expect(fieldsFromDraft(d).clients).toEqual(['ACME', 'Globex']);
  });

  it('diffFields keeps only what differs from the file person', () => {
    const n = p('x', undefined, { clients: ['A'] });
    expect(
      diffFields(n, { name: 'X', role: 'Novo', phone: '', email: '', clients: ['A'], info: {} }),
    ).toEqual({ role: 'Novo' });
  });

  it('readEdits keeps valid entries, drops bad ones, never throws', () => {
    expect(readEdits(null)).toEqual({ dropped: false });
    expect(readEdits('x')).toEqual({ dropped: false });
    const r = readEdits({
      category: 'Banca',
      people: {
        a: { fields: { email: 'a@b.pt' } },
        b: { removed: 'nope' },
        c: { fields: { name: '' } },
        d: { added: true, parent: 'ceo', fields: { name: 'D' } },
        e: 'x',
      },
    });
    expect(Object.keys(r.edits!.people)).toEqual(['a', 'd']);
    expect(r.edits!.category).toBe('Banca');
    expect(r.dropped).toBe(true);
  });

  it('exportJson is the pretty nested tree', () => {
    expect(JSON.parse(exportJson(base()))).toEqual(base());
  });
});

describe('edits — add (US1)', () => {
  const add = (parent: string, name: string) => ({
    added: true as const,
    parent,
    fields: { name },
  });

  it('an added person goes to the end of the boss children', () => {
    const r = run(ed({ n1: add('cto', 'Carla') }));
    expect(shape(r.root)).toEqual({
      ceo: [{ cto: [{ eng: ['d1', 'd2'] }, 'n1'] }, { cco: ['am'] }],
    });
    expect(buildIndex(r.root).byId.get('n1')!.name).toBe('Carla');
  });

  it('one added person under another', () => {
    const r = run(ed({ n1: add('am', 'A'), n2: add('n1', 'B') }));
    expect(shape(r.root)).toEqual({
      ceo: [{ cto: [{ eng: ['d1', 'd2'] }] }, { cco: [{ am: [{ n1: ['n2'] }] }] }],
    });
  });

  it('a missing boss puts the person at the top, with a warning', () => {
    const r = run(ed({ n1: add('gone', 'Carla') }));
    expect((r.root.children ?? []).map((c) => c.id)).toEqual(['cto', 'cco', 'n1']);
    expect(r.warnings).toEqual(['"Carla" foi posto no topo: a chefia indicada já não existe.']);
  });

  it('an added id already in the base is not duplicated (downloaded file)', () => {
    const first = run(ed({ n1: add('cto', 'Carla') })).root;
    const again = run(ed({ n1: add('cto', 'Carla') }), first);
    expect(again.root).toEqual(first);
    expect(again.warnings).toEqual([]);
  });
});

describe('edits — fields and category (US2)', () => {
  it('replaces only the given fields; the rest follows the file', () => {
    const b = base();
    b.children![0].clients = ['X'];
    const r = run(ed({ cto: { fields: { role: 'CTO novo', email: 'c@x.pt' } } }), b);
    const cto = r.root.children![0];
    expect([cto.name, cto.role, cto.email, cto.clients]).toEqual([
      'CTO',
      'CTO novo',
      'c@x.pt',
      ['X'],
    ]);
  });

  it('empty values clear the field', () => {
    const b = base();
    Object.assign(b.children![0], { phone: '1', clients: ['X'] });
    const cto = run(ed({ cto: { fields: { phone: '', clients: [] } } }), b).root.children![0];
    expect('phone' in cto || 'clients' in cto).toBe(false);
  });

  it('fields for a person no longer in the file warn', () => {
    const r = run(ed({ gone: { fields: { name: 'Zé' } } }));
    expect(r.warnings).toEqual([
      'Edições de "Zé" não aplicadas: a pessoa já não está no ficheiro.',
    ]);
  });

  it('category replaces the root one; empty removes it', () => {
    const b = { ...base(), category: 'Banca' };
    expect(run(ed({}, 'Saúde'), b).root.category).toBe('Saúde');
    expect('category' in run(ed({}, ''), b).root).toBe(false);
  });
});

describe('edits — remove (US3)', () => {
  it('reassign puts the children in the same place, with their teams', () => {
    const r = run(ed({ cto: { removed: 'reassign' } }));
    expect(shape(r.root)).toEqual({ ceo: [{ eng: ['d1', 'd2'] }, { cco: ['am'] }] });
  });

  it('cascade drops the subtree', () => {
    expect(shape(run(ed({ cto: { removed: 'cascade' } })).root)).toEqual({
      ceo: [{ cco: ['am'] }],
    });
  });

  it('removing the root or a missing id does nothing, with no warning', () => {
    const r = run(ed({ ceo: { removed: 'cascade' }, gone: { removed: 'reassign' } }));
    expect(r.root).toEqual(base());
    expect(r.warnings).toEqual([]);
  });

  it('the choice applies to the team the person has in a newer file', () => {
    const newer = base();
    newer.children![1].children!.push(p('am2'));
    const r = run(ed({ cco: { removed: 'reassign' } }), newer);
    expect(shape(r.root)).toEqual({ ceo: [{ cto: [{ eng: ['d1', 'd2'] }] }, 'am', 'am2'] });
  });
});

describe('edits — move (US4)', () => {
  it('validBosses excludes the person, their team and the current boss', () => {
    expect(
      validBosses(base(), 'cto')
        .map((n) => n.id)
        .sort(),
    ).toEqual(['am', 'cco']);
  });

  it('a moved person goes to the end of the target with their team', () => {
    const r = run(ed({ eng: { parent: 'cco' } }));
    expect(shape(r.root)).toEqual({ ceo: ['cto', { cco: ['am', { eng: ['d1', 'd2'] }] }] });
  });

  it('a missing target leaves the person in place, with a warning', () => {
    const r = run(ed({ eng: { parent: 'gone' } }));
    expect(r.root).toEqual(base());
    expect(r.warnings).toEqual(['Mudança de chefia de "ENG" não aplicada.']);
  });

  it('a target inside the own team (cycle) is refused, with a warning', () => {
    const r = run(ed({ cto: { parent: 'd1' } }));
    expect(r.root).toEqual(base());
    expect(r.warnings).toEqual(['Mudança de chefia de "CTO" não aplicada.']);
  });

  it('an added person, then moved, ends under the new target', () => {
    const r = run(ed({ n1: { added: true, parent: 'am', fields: { name: 'N' } } }));
    const moved = run(ed({ n1: { added: true, parent: 'd1', fields: { name: 'N' } } }));
    expect(buildIndex(r.root).parentOf.get('n1')).toBe('am');
    expect(buildIndex(moved.root).parentOf.get('n1')).toBe('d1');
  });

  it('a moved person no longer in the file warns', () => {
    expect(run(ed({ zz: { parent: 'cco' } })).warnings).toEqual([
      'Mudança de chefia de "zz" não aplicada: a pessoa já não está no ficheiro.',
    ]);
  });
});

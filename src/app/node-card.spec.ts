import { initials, nodeCard, wrap } from './node-card';

const svgOf = (uri: string) => decodeURIComponent(uri.slice(uri.indexOf(',') + 1));

describe('node-card', () => {
  it('wrap: fits words per line and marks a cut with …', () => {
    expect(wrap('IT Operations and Infrastructure Director', 27, 2)).toEqual([
      'IT Operations and',
      'Infrastructure Director',
    ]);
    expect(wrap('Deputy Director IT Ops - Realtime & Batch Processing Apps', 27, 2)).toEqual([
      'Deputy Director IT Ops -',
      'Realtime & Batch…',
    ]);
    expect(wrap('Supercalifragilisticexpialidocious', 10, 1)).toEqual(['Supercali…']);
    expect(wrap('', 10, 2)).toEqual([]);
  });

  it('initials: first and last word', () => {
    expect(initials('Ana Silva')).toBe('AS');
    expect(initials('Bruno M, Teixeira')).toBe('BT');
    expect(initials('Organização')).toBe('O');
  });

  it('name is bold and the role is muted, both escaped', () => {
    const svg = svgOf(nodeCard('A <b>&', 'R "x"'));
    expect(svg).toContain('font-weight="600" fill="#1f1f1f">A &#60;b&#62;&#38;</text>');
    expect(svg).toContain('fill="#6b6b6b">R &#34;x&#34;</text>');
    expect(svg).not.toContain('<b>');
  });

  it('no role: only the name line', () => {
    expect(svgOf(nodeCard('Organização', '')).match(/<text/g)).toHaveLength(2); // initials + name
  });

  it('role as title keeps the person initials (spec 009)', () => {
    const svg = svgOf(nodeCard('CEO', 'Ana Silva', 'Ana Silva'));
    expect(svg).toContain('>AS<');
    expect(svg).toContain('>CEO<');
  });

  it('a long title wraps to 2 lines and the sub keeps 1 (spec 009)', () => {
    const svg = svgOf(
      nodeCard('Director of Data & Advanced Anaytics', 'André Marques', 'André Marques'),
    );
    expect(svg).toContain('Advanced Anaytics<');
    expect(svg).not.toContain('…');
    expect(svg).toContain('>André Marques<');
  });
});

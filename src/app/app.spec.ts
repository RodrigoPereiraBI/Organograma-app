import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  // Other specs leave companies in localStorage; a stored tree would start Cytoscape, which jsdom can't render.
  beforeEach(() => localStorage.clear());

  it('renders the loader', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Colar JSON');
  });
});

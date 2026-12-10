import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { STORAGE_KEY } from './companies';

describe('App', () => {
  // No companies: jsdom has no canvas for the diagram.
  beforeEach(() => localStorage.setItem(STORAGE_KEY, '[]'));

  it('renders the loader', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Empresas padrão');
  });
});

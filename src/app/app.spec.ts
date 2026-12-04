import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('renders the loader', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Carregar exemplo');
  });
});

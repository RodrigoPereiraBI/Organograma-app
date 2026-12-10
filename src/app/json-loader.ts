import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { OrgStore } from './org.store';

@Component({
  selector: 'app-json-loader',
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div class="relative flex items-center gap-2">
      <button mat-stroked-button type="button" (click)="file.click()">
        <mat-icon>upload_file</mat-icon> Ficheiro
      </button>
      <input #file type="file" accept=".json,application/json" hidden (change)="onFile(file)" />
      <button mat-stroked-button type="button" (click)="loadSample()">Carregar exemplo</button>
      <details #paste>
        <!-- Looks like the outlined buttons next to it: same kind of action, same look. -->
        <summary
          class="flex h-10 box-border cursor-pointer list-none items-center rounded-full border border-[var(--mat-sys-outline)] px-6 text-sm font-medium text-[var(--mat-sys-primary)] hover:bg-sage/12 active:bg-sage/25 [&::-webkit-details-marker]:hidden"
        >
          Colar JSON
        </summary>
        <div
          class="absolute top-11 z-10 flex w-[420px] flex-col gap-2 popover p-2 "
        >
          <textarea
            class="text-xs [font-family:monospace]"
            #text
            rows="8"
            placeholder='{ "id": "ceo", "name": "...", "role": "CEO" }'
          ></textarea>
          <button
            mat-flat-button
            type="button"
            (click)="store.load(text.value); paste.open = !!store.error()"
          >
            Carregar
          </button>
        </div>
      </details>
      @if (store.allWarnings().length) {
        <details>
          <summary
            class="flex cursor-pointer items-center [list-style:none] gap-0.5 px-2 text-[#8a5a00] [&::-webkit-details-marker]:hidden"
            [attr.aria-label]="store.allWarnings().length + ' avisos do carregamento'"
            title="Avisos do carregamento"
          >
            <mat-icon>info</mat-icon
            ><span class="text-xs font-semibold">{{ store.allWarnings().length }}</span>
          </summary>
          <ul
            class="absolute top-11 z-10 m-0 w-[480px] popover py-2 pr-3 pl-7 text-xs text-[#8a5a00] "
            role="status"
          >
            @for (w of store.allWarnings(); track $index) {
              <li>{{ w }}</li>
            }
          </ul>
        </details>
      }
    </div>
    @if (store.error(); as err) {
      <p class="mx-0 mt-1 mb-0 text-[0.8125rem] text-[#c62828]" role="alert">{{ err }}</p>
    }
  `,
})
export class JsonLoader {
  protected readonly store = inject(OrgStore);

  protected async onFile(input: HTMLInputElement): Promise<void> {
    const f = input.files?.[0];
    if (!f) return;
    this.store.load(await f.text(), f.name);
    input.value = ''; // allow re-selecting the same file
  }

  protected async loadSample(): Promise<void> {
    try {
      const res = await fetch('examples/sample-org.json');
      this.store.load(await res.text());
    } catch (e) {
      this.store.error.set(`Não foi possível carregar o exemplo: ${(e as Error).message}`);
    }
  }
}

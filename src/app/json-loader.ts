import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { OrgStore } from './org.store';

@Component({
  selector: 'app-json-loader',
  imports: [MatButtonModule, MatIconModule],
  template: `
    <div class="row">
      <button mat-stroked-button type="button" (click)="file.click()">
        <mat-icon>upload_file</mat-icon> Ficheiro
      </button>
      <input #file type="file" accept=".json,application/json" hidden (change)="onFile(file)" />
      <button mat-stroked-button type="button" (click)="loadSample()">Carregar exemplo</button>
      <details #paste>
        <summary>Colar JSON</summary>
        <div class="paste">
          <textarea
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
      @if (store.warnings().length) {
        <details class="warn">
          <summary
            [attr.aria-label]="store.warnings().length + ' avisos do carregamento'"
            title="Avisos do carregamento"
          >
            <mat-icon>info</mat-icon><span class="count">{{ store.warnings().length }}</span>
          </summary>
          <ul class="warnings" role="status">
            @for (w of store.warnings(); track $index) {
              <li>{{ w }}</li>
            }
          </ul>
        </details>
      }
    </div>
    @if (store.error(); as err) {
      <p class="error" role="alert">{{ err }}</p>
    }
  `,
  styles: `
    .row {
      display: flex;
      align-items: center;
      gap: 8px;
      position: relative;
    }
    summary {
      cursor: pointer;
      padding: 0 8px;
    }
    .paste {
      position: absolute;
      z-index: 10;
      top: 44px;
      background: #fff;
      padding: 8px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14);
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 420px;
    }
    textarea {
      font-family: monospace;
      font-size: 12px;
    }
    .error {
      color: #c62828;
      margin: 4px 0 0;
      font-size: 13px;
    }
    .warn summary {
      display: flex;
      align-items: center;
      gap: 2px;
      color: #8a5a00;
      list-style: none;
    }
    .warn summary::-webkit-details-marker {
      display: none;
    }
    .count {
      font-size: 12px;
      font-weight: 600;
    }
    .warnings {
      position: absolute;
      z-index: 10;
      top: 44px;
      margin: 0;
      padding: 8px 12px 8px 28px;
      width: 480px;
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14);
      color: #8a5a00;
      font-size: 12px;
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

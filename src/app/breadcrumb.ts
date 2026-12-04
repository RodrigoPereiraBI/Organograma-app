import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { OrgStore } from './org.store';

@Component({
  selector: 'app-breadcrumb',
  imports: [MatIconModule],
  template: `
    <nav aria-label="Caminho">
      @for (n of store.selectedPath(); track n.id; let last = $last) {
        <button
          type="button"
          [class.current]="last"
          [title]="n.role ? n.name + ' (' + n.role + ')' : n.name"
          (click)="store.select(n.id)"
        >
          <mat-icon aria-hidden="true">{{ n.children?.length ? 'groups' : 'person' }}</mat-icon>
          <span class="text"
            >{{ n.name }}
            @if (n.role) {
              ({{ n.role }})
            }
          </span>
        </button>
        @if (!last) {
          <span class="sep" aria-hidden="true">›</span>
        }
      } @empty {
        <span class="none">Nenhuma pessoa selecionada</span>
      }
    </nav>
  `,
  styles: `
    nav {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
      padding: 4px 16px;
      min-height: 36px;
    }
    button {
      border: 0;
      background: #fff;
      border-radius: 4px;
      padding: 2px 8px;
      cursor: pointer;
      font: inherit;
      max-width: 240px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }
    mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      color: #555;
    }
    .text {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    button:hover {
      background: rgba(0, 0, 0, 0.06);
    }
    button.current {
      font-weight: 500;
    }
    .sep,
    .none {
      color: #7e7e7e;
    }
  `,
})
export class Breadcrumb {
  protected readonly store = inject(OrgStore);
}

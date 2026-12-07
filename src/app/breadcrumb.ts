import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { OrgStore } from './org.store';

@Component({
  selector: 'app-breadcrumb',
  imports: [MatIconModule],
  template: `
    <nav class="flex min-h-9 flex-wrap items-center gap-1 px-4 py-1" aria-label="Caminho">
      @for (n of store.selectedPath(); track n.id; let last = $last) {
        <button
          class="inline-flex max-w-[240px] cursor-pointer items-center gap-1.5 rounded-[4px] border-0 bg-white px-2 py-0.5 whitespace-nowrap [font:inherit] hover:bg-[rgba(0,0,0,0.06)] data-current:font-medium"
          type="button"
          [attr.data-current]="last || null"
          [title]="n.role ? n.name + ' (' + n.role + ')' : n.name"
          (click)="store.select(n.id)"
        >
          <mat-icon aria-hidden="true">{{ n.children?.length ? 'groups' : 'person' }}</mat-icon>
          <span class="overflow-hidden text-ellipsis"
            >{{ n.name }}
            @if (n.role) {
              ({{ n.role }})
            }
          </span>
        </button>
        @if (!last) {
          <span class="text-[#7e7e7e]" aria-hidden="true">›</span>
        }
      } @empty {
        <span class="text-[#7e7e7e]">Nenhuma pessoa selecionada</span>
      }
    </nav>
  `,
  // Material override: mat-icon's own unlayered styles win over Tailwind utilities.
  styles: `
    mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      color: #555;
    }
  `,
})
export class Breadcrumb {
  protected readonly store = inject(OrgStore);
}

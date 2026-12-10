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
          class="inline-flex max-w-[240px] cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-2.5 py-1 whitespace-nowrap text-ink [font:inherit] hover:bg-sage/12 active:bg-sage/25 data-current:bg-white data-current:font-semibold data-current:text-forest data-current:shadow-[0_1px_3px_rgb(31_42_28/0.12)]"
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
          <span class="text-muted" aria-hidden="true">›</span>
        }
      } @empty {
        <span class="text-muted">Nenhuma pessoa selecionada</span>
      }
    </nav>
  `,
  // Material override: mat-icon's own unlayered styles win over Tailwind utilities.
  styles: `
    mat-icon {
      font-size: 1rem;
      width: 1rem;
      height: 1rem;
      flex-shrink: 0;
      color: var(--color-slate);
    }
  `,
})
export class Breadcrumb {
  protected readonly store = inject(OrgStore);
}

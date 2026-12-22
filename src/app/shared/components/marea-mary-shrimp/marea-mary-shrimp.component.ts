import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Animated Mary mascot — female shrimp (brand pink). */
export type MareaMaryShrimpSize = 'xs' | 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-marea-mary-shrimp',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './marea-mary-shrimp.component.html',
  styleUrl: './marea-mary-shrimp.component.scss',
  host: {
    class: 'marea-mary-shrimp',
    '[class.marea-mary-shrimp--xs]': 'size() === "xs"',
    '[class.marea-mary-shrimp--sm]': 'size() === "sm"',
    '[class.marea-mary-shrimp--md]': 'size() === "md"',
    '[class.marea-mary-shrimp--lg]': 'size() === "lg"',
    '[class.marea-mary-shrimp--static]': '!animated()',
    '[attr.role]': 'decorative() ? null : "img"',
    '[attr.aria-hidden]': 'decorative() ? "true" : null',
    '[attr.aria-label]': 'decorative() ? null : ariaLabel()',
  },
})
export class MareaMaryShrimpComponent {
  readonly size = input<MareaMaryShrimpSize>('md');
  readonly animated = input(true);
  readonly decorative = input(false);
  readonly ariaLabel = input('Mary');
}
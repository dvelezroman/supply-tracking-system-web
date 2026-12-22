import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

export type MareaValueIconId = 'heart' | 'leaf' | 'flavor';

@Component({
  selector: 'app-marea-values-grid',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe],
  templateUrl: './marea-values-grid.component.html',
  styleUrl: './marea-values-grid.component.scss',
})
export class MareaValuesGridComponent {
  readonly reasonIcons: MareaValueIconId[] = ['heart', 'leaf', 'flavor'];
}
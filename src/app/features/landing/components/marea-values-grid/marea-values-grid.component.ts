import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

export type MareaValueIconId =
  | 'shield'
  | 'droplet'
  | 'sparkle'
  | 'trace'
  | 'verified'
  | 'flavor'
  | 'package';

@Component({
  selector: 'app-marea-values-grid',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe],
  templateUrl: './marea-values-grid.component.html',
  styleUrl: './marea-values-grid.component.scss',
})
export class MareaValuesGridComponent {
  readonly nonNegIcons: MareaValueIconId[] = ['shield', 'droplet', 'sparkle'];
  readonly diffIcons: MareaValueIconId[] = ['trace', 'verified', 'flavor', 'package'];
}
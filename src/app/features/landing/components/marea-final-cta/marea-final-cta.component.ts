import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MAREA_CHAT_OPEN_EVENT } from '../marea-mary-section/marea-mary-section.component';

@Component({
  selector: 'app-marea-final-cta',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslocoPipe, MatButtonModule, MatIconModule],
  templateUrl: './marea-final-cta.component.html',
  styleUrl: './marea-final-cta.component.scss',
})
export class MareaFinalCtaComponent {
  openMary(): void {
    window.dispatchEvent(new CustomEvent(MAREA_CHAT_OPEN_EVENT, { detail: {} }));
  }
}
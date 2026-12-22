import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { MareaLandingImages } from '../../marea-landing-images';
import { LandingPictureComponent } from '../landing-picture/landing-picture.component';

@Component({
  selector: 'app-marea-story-origin',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe, LandingPictureComponent],
  templateUrl: './marea-story-origin.component.html',
  styleUrl: './marea-story-origin.component.scss',
})
export class MareaStoryOriginComponent {
  readonly img = MareaLandingImages;
}

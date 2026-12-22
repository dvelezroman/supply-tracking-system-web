import {
  ChangeDetectionStrategy,
  Component,
  inject,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PublicBrandingService } from '../../../../../core/services/public-branding.service';
import { LandingPictureComponent } from '../../../../landing/components/landing-picture/landing-picture.component';
import { MareaLandingImages } from '../../../../landing/marea-landing-images';

@Component({
  selector: 'app-store-hero',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe, LandingPictureComponent],
  templateUrl: './store-hero.component.html',
  styleUrl: './store-hero.component.scss',
})
export class StoreHeroComponent {
  protected brand = inject(PublicBrandingService);
  protected readonly heroImage = MareaLandingImages.heroBackground;
}

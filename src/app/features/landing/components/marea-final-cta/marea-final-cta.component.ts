import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { LandingImageFallbackDirective } from '../../directives/landing-image-fallback.directive';
import { MareaLandingImages } from '../../marea-landing-images';
import {
  LandingContactInterest,
  LandingContactService,
} from '../../services/landing-contact.service';

type SubmitState = 'idle' | 'loading' | 'success' | 'error';

@Component({
  selector: 'app-marea-final-cta',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslocoPipe,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatProgressSpinnerModule,
    LandingImageFallbackDirective,
  ],
  templateUrl: './marea-final-cta.component.html',
  styleUrl: './marea-final-cta.component.scss',
})
export class MareaFinalCtaComponent {
  private readonly fb = inject(FormBuilder);
  private readonly contactApi = inject(LandingContactService);

  readonly ctaImageUrl = MareaLandingImages.finalCtaMenu;
  readonly interestOptions: LandingContactInterest[] = ['retail', 'restaurant', 'wholesale'];
  readonly interestLabelKey: Record<LandingContactInterest, string> = {
    retail: 'landing.marea.finalCta.interestRetail',
    restaurant: 'landing.marea.finalCta.interestRestaurant',
    wholesale: 'landing.marea.finalCta.interestWholesale',
  };
  readonly submitState = signal<SubmitState>('idle');

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    phone: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(32)]],
    interest: ['restaurant' as LandingContactInterest, Validators.required],
    message: ['', Validators.maxLength(4000)],
    website: [''],
  });

  onSubmit(): void {
    if (this.submitState() === 'loading') return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const raw = this.form.getRawValue();
    if (raw.website.trim()) {
      this.submitState.set('success');
      return;
    }

    this.submitState.set('loading');
    this.contactApi
      .submit({
        name: raw.name.trim(),
        email: raw.email.trim(),
        phone: raw.phone.trim(),
        interest: raw.interest,
        message: raw.message.trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.submitState.set('success');
          this.form.reset({
            name: '',
            email: '',
            phone: '',
            interest: 'restaurant',
            message: '',
            website: '',
          });
        },
        error: () => this.submitState.set('error'),
      });
  }

  retrySubmit(): void {
    this.submitState.set('idle');
  }
}
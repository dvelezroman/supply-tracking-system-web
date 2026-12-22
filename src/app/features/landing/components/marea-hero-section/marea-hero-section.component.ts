import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatIconModule } from '@angular/material/icon';
import { MareaLandingImages } from '../../marea-landing-images';
import { LandingPictureComponent } from '../landing-picture/landing-picture.component';

@Component({
  selector: 'app-marea-hero-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslocoPipe, MatIconModule, LandingPictureComponent],
  templateUrl: './marea-hero-section.component.html',
  styleUrl: './marea-hero-section.component.scss',
})
export class MareaHeroSectionComponent {
  readonly img = MareaLandingImages;

  /** When intro was already seen, show looping preview in hero. */
  videoSrc = input('');
  showInlineVideo = input(false);
  videoExpand = output<void>();

  /** Autoplay policy: hero preview always starts muted; user may unmute. */
  readonly inlineMuted = signal(true);
  private readonly inlineVideo = viewChild<ElementRef<HTMLVideoElement>>('inlineVideo');

  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  onInlineVideoClick(): void {
    this.videoExpand.emit();
  }

  toggleInlineSound(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const video = this.inlineVideo()?.nativeElement;
    if (!video) return;
    video.muted = !video.muted;
    this.inlineMuted.set(video.muted);
    void video.play().catch(() => {});
  }
}
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { startWith } from 'rxjs';
import type { RecipeListItem } from '../../../models/recipe.model';
import {
  recipeCategoryI18nKey,
  recipeDifficultyI18nKey,
} from '../recipe-label.util';
import { localizeRecipeFields } from '../recipe-content-i18n';

@Component({
  selector: 'app-recipe-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatButtonModule, MatIconModule, TranslocoPipe],
  styleUrl: './recipe-card.component.scss',
  template: `
    <a class="recipe-card" [routerLink]="['/recetas', item().slug]">
      <div
        class="recipe-card__media"
        [class.recipe-card__media--empty]="!view().imageUrl"
        [style.background-image]="view().imageUrl ? 'url(' + view().imageUrl + ')' : null"
        role="img"
        [attr.aria-label]="view().name"
      >
        @if (!view().imageUrl) {
          <mat-icon aria-hidden="true">restaurant</mat-icon>
        }
        @if (badge()) {
          <span class="recipe-card__badge">{{ badge() }}</span>
        }
      </div>
      <div class="recipe-card__body">
        @if (view().category) {
          <p class="recipe-card__cat">
            @if (categoryKey(view().category); as catKey) {
              {{ catKey | transloco }}
            } @else {
              {{ view().category }}
            }
          </p>
        }
        <h3 class="recipe-card__title">{{ view().name }}</h3>
        @if (view().description) {
          <p class="recipe-card__desc">{{ view().description }}</p>
        }
        <div class="recipe-card__meta">
          @if (view().difficulty) {
            <span class="recipe-card__chip">
              <mat-icon>signal_cellular_alt</mat-icon>
              @if (difficultyKey(view().difficulty); as diffKey) {
                {{ diffKey | transloco }}
              } @else {
                {{ view().difficulty }}
              }
            </span>
          }
          @if (view().prepMinutes || view().cookMinutes) {
            <span class="recipe-card__chip">
              <mat-icon>schedule</mat-icon>
              {{
                'recipes.public.minutes'
                  | transloco: { count: (view().prepMinutes ?? 0) + (view().cookMinutes ?? 0) }
              }}
            </span>
          }
          <button
            type="button"
            class="recipe-card__like"
            mat-stroked-button
            (click)="onLike($event)"
            [attr.aria-label]="'recipes.public.like' | transloco"
          >
            <mat-icon>favorite</mat-icon>
            {{ view().likeCount }}
          </button>
        </div>
      </div>
    </a>
  `,
})
export class RecipeCardComponent {
  private readonly i18n = inject(TranslocoService);

  item = input.required<RecipeListItem>();
  badge = input<string | null>(null);
  like = output<RecipeListItem>();

  categoryKey = recipeCategoryI18nKey;
  difficultyKey = recipeDifficultyI18nKey;

  private readonly lang = toSignal(
    this.i18n.langChanges$.pipe(startWith(this.i18n.getActiveLang())),
    { initialValue: this.i18n.getActiveLang() },
  );

  readonly view = computed(() => localizeRecipeFields(this.item(), this.lang()));

  onLike(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.like.emit(this.item());
  }
}

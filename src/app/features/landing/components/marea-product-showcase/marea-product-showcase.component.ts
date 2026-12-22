import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatIconModule } from '@angular/material/icon';
import { MareaBrandAssets } from '../../marea-brand-assets';

@Component({
  selector: 'app-marea-product-showcase',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslocoPipe, MatIconModule],
  templateUrl: './marea-product-showcase.component.html',
  styleUrl: './marea-product-showcase.component.scss',
})
export class MareaProductShowcaseComponent {
  readonly empaqueUrl = MareaBrandAssets.empaque;
  readonly exportSealUrl = MareaBrandAssets.sellos.calidadExportacionAzul;
}
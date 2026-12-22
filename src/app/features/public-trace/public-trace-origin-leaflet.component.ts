import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { Map as LeafletMap } from 'leaflet';
import type { OriginMapMarker } from './public-trace-origin-map.util';

@Component({
  selector: 'app-public-trace-origin-leaflet',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="origin-map-card__map" #mapHost role="img" [attr.aria-label]="ariaLabel"></div>`,
  styleUrl: './public-trace-origin-leaflet.component.scss',
})
export class PublicTraceOriginLeafletComponent implements AfterViewInit, OnDestroy {
  @Input({ required: true }) centerLat!: number;
  @Input({ required: true }) centerLon!: number;
  @Input({ required: true }) zoom!: number;
  @Input() markers: OriginMapMarker[] = [];
  @Input() ariaLabel = '';

  @ViewChild('mapHost', { static: true }) mapHost!: ElementRef<HTMLDivElement>;

  private platformId = inject(PLATFORM_ID);
  private map: LeafletMap | null = null;
  private resizeObs: ResizeObserver | null = null;

  async ngAfterViewInit(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;

    const leaflet = await import('leaflet');
    const L = leaflet.default;

    const el = this.mapHost.nativeElement;

    this.map = L.map(el, {
      center: [this.centerLat, this.centerLon],
      zoom: this.zoom,
      dragging: false,
      touchZoom: false,
      doubleClickZoom: false,
      scrollWheelZoom: false,
      boxZoom: false,
      keyboard: false,
      attributionControl: false,
      zoomControl: false,
    });

    L.control.attribution({ position: 'bottomleft', prefix: false }).addTo(this.map);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(this.map);

    for (const m of this.markers) {
      L.circleMarker([m.lat, m.lon], {
        radius: 7,
        color: '#b71c1c',
        weight: 2,
        fillColor: '#c62828',
        fillOpacity: 0.95,
      }).addTo(this.map);
    }

    if (this.markers.length === 1) {
      const [m] = this.markers;
      this.map.setView([m.lat, m.lon], this.zoom, { animate: false });
    } else if (this.markers.length > 1) {
      const bounds = L.latLngBounds(this.markers.map((m) => [m.lat, m.lon] as [number, number]));
      this.map.fitBounds(bounds.pad(0.08), { maxZoom: 16 });
    }

    this.lockMapView();

    const syncSize = () => {
      this.map?.invalidateSize();
      this.lockMapView();
    };
    setTimeout(syncSize, 0);
    requestAnimationFrame(syncSize);

    this.resizeObs = new ResizeObserver(() => syncSize());
    this.resizeObs.observe(el);
  }

  ngOnDestroy(): void {
    this.resizeObs?.disconnect();
    this.resizeObs = null;
    this.map?.remove();
    this.map = null;
  }

  /** Vista fija: solo lectura; navegación completa vía enlace externo. */
  private lockMapView(): void {
    if (!this.map) return;
    const map = this.map;
    const zoom = map.getZoom();
    map.setMinZoom(zoom);
    map.setMaxZoom(zoom);
    map.dragging.disable();
    map.touchZoom.disable();
    map.doubleClickZoom.disable();
    map.scrollWheelZoom.disable();
    map.boxZoom.disable();
    map.keyboard.disable();
  }
}
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import type { EventType } from '../../../core/models/traceability.model';
import type { ActorType } from '../../../core/models/actor.model';

export interface PublicLot {
  lotCode: string | null;
  product: { name: string | null; sku: string | null; category: string | null };
  presentation: string | null;
  packaging: string | null;
  weightKg: number | null;
  sizeClassification: string | null;
  colorSalmoFan: string | null;
  texture: string | null;
  certifications: string[] | null;
  lotSizeLbs: number | null;
  harvestDate: string | null;
  poolNumber: number | null;
  harvestWeightGrams: number | null;
  origin: {
    farm: {
      name: string | null;
      location: string | null;
      latitude: number | null;
      longitude: number | null;
    };
    lab: { name: string | null; location: string | null };
    maturation: { name: string | null; location: string | null };
    coPacker: {
      name: string | null;
      location: string | null;
      latitude: number | null;
      longitude: number | null;
    };
  };
  deliveryTotals?: {
    initialWeightKg: number;
    initialBoxes: number;
    deliveredWeightKg: number;
    deliveredBoxUnits: number;
    remainingWeightKg: number;
    remainingBoxes: number;
  } | null;
  venueDeliveryTotals?: {
    deliveredWeightKg: number;
    deliveredBoxUnits: number;
  } | null;
}

export interface PublicEvent {
  eventType: EventType;
  timestamp: string;
  location: string | null;
  notes: string | null;
  actor: { name: string; type: ActorType | null; location: string | null };
  metadata: Record<string, unknown> | null;
}

export interface PublicTraceRestaurant {
  name: string;
  slug: string;
}

export interface PublicTraceResponse {
  lot: PublicLot;
  events: PublicEvent[];
  qrCode: string | null;
  traceUrl: string | null;
  generatedAt: string;
  /** Present when opened via /trace/restaurant/:slug */
  restaurant?: PublicTraceRestaurant;
  /** True when no DELIVERED row is tagged for this restaurant on the linked lot. */
  restaurantDeliveryPending?: boolean;
}

@Injectable({ providedIn: 'root' })
export class PublicTraceService {
  private http = inject(HttpClient);

  getTrace(lotCode: string) {
    return this.http.get<PublicTraceResponse>(
      `${environment.apiBase}/public/trace/${encodeURIComponent(lotCode)}`,
    );
  }

  getLookupCatalog() {
    return this.http.get<{
      entries: Array<{
        poolNumber: number;
        harvestMonth: number;
        harvestYear: number;
        harvestMmyy: string;
        presentationSegment: string;
        packagingSegment: string;
      }>;
    }>(`${environment.apiBase}/public/trace/lookup-catalog`);
  }

  resolveLotCodes(params: {
    poolNumber: number;
    harvestMmyy: string;
    presentationSegment: string;
    packagingSegment: string;
  }) {
    return this.http.get<{ lotCodes: string[]; base: string }>(
      `${environment.apiBase}/public/trace/resolve`,
      {
        params: {
          poolNumber: String(params.poolNumber),
          harvestMmyy: params.harvestMmyy,
          presentationSegment: params.presentationSegment,
          packagingSegment: params.packagingSegment,
        },
      },
    );
  }

  getTraceByRestaurantSlug(slug: string) {
    return this.http.get<PublicTraceResponse>(
      `${environment.apiBase}/public/trace/restaurant/${encodeURIComponent(slug)}`,
    );
  }

  downloadTracePdf(lotCode: string, lang: 'es' | 'en' = 'es') {
    return this.http.get(
      `${environment.apiBase}/public/trace/${encodeURIComponent(lotCode)}/pdf?lang=${lang}`,
      { responseType: 'blob' },
    );
  }

  downloadTracePdfByRestaurant(slug: string, lang: 'es' | 'en' = 'es') {
    return this.http.get(
      `${environment.apiBase}/public/trace/restaurant/${encodeURIComponent(slug)}/pdf?lang=${lang}`,
      { responseType: 'blob' },
    );
  }
}

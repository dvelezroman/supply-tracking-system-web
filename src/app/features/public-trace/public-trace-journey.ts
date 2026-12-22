import type { EventType } from '../../core/models/traceability.model';
import type { PublicEvent } from './services/public-trace.service';

export type TraceJourneyStageId = 'farm' | 'quality' | 'process' | 'route' | 'table';

export interface TraceJourneyStageView {
  id: TraceJourneyStageId;
  icon: string;
  labelKey: string;
  done: boolean;
}

const STAGE_EVENT_TYPES: Record<TraceJourneyStageId, readonly EventType[]> = {
  farm: ['CREATED', 'HARVESTED'],
  quality: ['QUALITY_CHECKED', 'RECEIVED'],
  process: ['PROCESSED', 'PACKAGED'],
  route: ['TRANSPORTED', 'STORED', 'SHIPPED'],
  table: ['SOLD', 'DELIVERED'],
};

const STAGE_ORDER: TraceJourneyStageId[] = ['farm', 'quality', 'process', 'route', 'table'];

const STAGE_ICONS: Record<TraceJourneyStageId, string> = {
  farm: 'water',
  quality: 'verified',
  process: 'set_meal',
  route: 'local_shipping',
  table: 'restaurant',
};

export function buildTraceJourneyStages(events: PublicEvent[]): TraceJourneyStageView[] {
  const types = new Set(events.map((e) => e.eventType));
  return STAGE_ORDER.map((id) => ({
    id,
    icon: STAGE_ICONS[id],
    labelKey: `publicTrace.journey.${id}`,
    done: STAGE_EVENT_TYPES[id].some((t) => types.has(t)),
  }));
}

export const PUBLIC_TRACE_EVENT_ICONS: Partial<Record<EventType, string>> = {
  CREATED: 'egg_alt',
  HARVESTED: 'agriculture',
  TRANSPORTED: 'local_shipping',
  RECEIVED: 'inbox',
  QUALITY_CHECKED: 'biotech',
  PROCESSED: 'precision_manufacturing',
  PACKAGED: 'inventory_2',
  STORED: 'ac_unit',
  SHIPPED: 'flight_takeoff',
  SOLD: 'storefront',
  DELIVERED: 'check_circle',
};

export function publicTraceEventIcon(eventType: EventType): string {
  return PUBLIC_TRACE_EVENT_ICONS[eventType] ?? 'trip_origin';
}
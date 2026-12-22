import { SeoCoordinatorService } from './seo-coordinator.service';

export function seoAppInit(coordinator: SeoCoordinatorService): () => void {
  return () => coordinator.init();
}
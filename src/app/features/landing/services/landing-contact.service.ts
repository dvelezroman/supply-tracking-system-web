import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export type LandingContactInterest = 'retail' | 'restaurant' | 'wholesale';

export interface LandingContactPayload {
  name: string;
  email: string;
  phone: string;
  message?: string;
  interest: LandingContactInterest;
  website?: string;
}

@Injectable({ providedIn: 'root' })
export class LandingContactService {
  private readonly http = inject(HttpClient);

  submit(payload: LandingContactPayload): Observable<{ ok: true }> {
    return this.http.post<{ ok: true }>(`${environment.apiBase}/public/contact/landing`, payload);
  }
}
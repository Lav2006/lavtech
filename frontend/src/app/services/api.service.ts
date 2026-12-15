import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  AnnouncementConfig,
  BackendHealth,
  InquiryData,
  InquiryStatus,
  Product,
} from '../models/lavtech.models';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'https://lavtech-ao6l.onrender.com/api';

  // ==================== PRODUCTS ====================

  getProducts(): Observable<Product[]> {
    return this.http
      .get<{ success: boolean; products: Product[] }>(`${this.baseUrl}/products`)
      .pipe(map((res) => (res.success && Array.isArray(res.products) ? res.products : [])));
  }

  addProduct(payload: {
    name: string;
    category: string;
    brand: string;
    description: string;
    specs: string[];
    image: string;
    badge: string;
  }): Observable<{ success: boolean; product?: Product; error?: string; message?: string }> {
    return this.http.post<{ success: boolean; product?: Product; error?: string; message?: string }>(
      `${this.baseUrl}/products`,
      payload
    );
  }

  deleteProduct(id: string): Observable<{ success: boolean; message?: string }> {
    return this.http.delete<{ success: boolean; message?: string }>(`${this.baseUrl}/products/${encodeURIComponent(id)}`);
  }

  // ==================== INQUIRIES ====================

  getInquiries(): Observable<InquiryData[]> {
    return this.http
      .get<{ success: boolean; inquiries: InquiryData[] }>(`${this.baseUrl}/inquiry`)
      .pipe(map((res) => (res.success && Array.isArray(res.inquiries) ? res.inquiries : [])));
  }

  submitInquiry(payload: {
    name: string;
    phone: string;
    email: string;
    service: string;
    message: string;
  }): Observable<{ success: boolean; inquiry?: InquiryData; error?: string; message?: string }> {
    return this.http.post<{ success: boolean; inquiry?: InquiryData; error?: string; message?: string }>(
      `${this.baseUrl}/inquiry`,
      payload
    );
  }

  updateInquiryStatus(id: string, status: InquiryStatus): Observable<{ success: boolean; inquiry?: InquiryData }> {
    return this.http.patch<{ success: boolean; inquiry?: InquiryData }>(`${this.baseUrl}/inquiry`, {
      id,
      status,
    });
  }

  deleteInquiry(id: string): Observable<{ success: boolean; message?: string }> {
    return this.http.delete<{ success: boolean; message?: string }>(`${this.baseUrl}/inquiry/${encodeURIComponent(id)}`);
  }

  // ==================== ANNOUNCEMENT ====================

  getAnnouncement(): Observable<AnnouncementConfig | null> {
    return this.http
      .get<{ success: boolean; announcement?: AnnouncementConfig }>(`${this.baseUrl}/announcement`)
      .pipe(map((res) => (res.success && res.announcement ? res.announcement : null)));
  }

  saveAnnouncement(config: AnnouncementConfig): Observable<{ success: boolean; announcement?: AnnouncementConfig }> {
    return this.http.post<{ success: boolean; announcement?: AnnouncementConfig }>(
      `${this.baseUrl}/announcement`,
      config
    );
  }

  // ==================== ADMIN AUTH & SYSTEM HEALTH ====================

  getAdminAuthConfig(): Observable<{ success: boolean; smtpConfigured: boolean; allowedEmailsHint: string }> {
    return this.http.get<{ success: boolean; smtpConfigured: boolean; allowedEmailsHint: string }>(
      `${this.baseUrl}/admin/auth/config`
    );
  }

  requestEmailOtp(email: string): Observable<{ success: boolean; message?: string; error?: string }> {
    return this.http.post<{ success: boolean; message?: string; error?: string }>(
      `${this.baseUrl}/admin/auth/request-email-otp`,
      { email }
    );
  }

  verifyEmailOtp(email: string, otp: string): Observable<{ success: boolean; sessionToken?: string; error?: string }> {
    return this.http.post<{ success: boolean; sessionToken?: string; error?: string }>(
      `${this.baseUrl}/admin/auth/verify-email-otp`,
      { email, otp }
    );
  }

  verifyGoogleLogin(uid: string, email: string): Observable<{ success: boolean; sessionToken?: string; error?: string }> {
    return this.http.post<{ success: boolean; sessionToken?: string; error?: string }>(
      `${this.baseUrl}/admin/auth/verify-google`,
      { uid, email }
    );
  }

  forceCloudSync(): Observable<{ success: boolean; message?: string }> {
    return this.http.post<{ success: boolean; message?: string }>(`${this.baseUrl}/admin/sync-cloud`, {});
  }

  getHealth(): Observable<BackendHealth> {
    return this.http.get<BackendHealth>(`${this.baseUrl}/health`);
  }
}

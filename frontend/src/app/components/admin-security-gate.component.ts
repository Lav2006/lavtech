import { Component, EventEmitter, OnDestroy, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom, timeout } from 'rxjs';
import { FirebaseService } from '../services/firebase.service';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-admin-security-gate',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      <!-- Background Glow -->
      <div class="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute bottom-10 right-10 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div class="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <!-- Header -->
        <div class="text-center space-y-3">
          <div class="inline-flex items-center justify-center p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shadow-inner">
            <svg class="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>

          <div class="flex items-center justify-center gap-2">
            <div class="relative h-8 w-10 rounded-lg overflow-hidden bg-white p-0.5 border border-slate-700">
              <img src="/assets/lavtech-official-logo.jpg" alt="Lav Tech" class="w-full h-full object-contain" />
            </div>
            <span class="text-xl font-black tracking-tight text-white">
              LAV<span class="text-amber-400">TECH</span>
            </span>
          </div>

          <h1 class="text-lg font-bold text-white">RAM Console Security Gate</h1>
          <p class="text-xs text-slate-400 leading-relaxed">
            Protected by Firebase Email Approval Link verification synced with Spring Boot &amp; MySQL.
          </p>
        </div>

        @if (error()) {
          <div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs leading-relaxed">
            {{ error() }}
          </div>
        }

        @if (successMsg()) {
          <div class="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs leading-relaxed">
            {{ successMsg() }}
          </div>
        }

        @if (step() === 'completing') {
          <div class="p-6 text-center space-y-3 bg-slate-950/70 rounded-2xl border border-slate-800">
            <div class="w-7 h-7 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin mx-auto"></div>
            <div class="text-sm font-bold text-amber-400">Verifying Firebase Email Approval...</div>
            <p class="text-xs text-slate-400">Confirming your sign-in link and unlocking the RAM Console.</p>
          </div>
        } @else if (step() === 'approved_elsewhere') {
          <div class="space-y-3 text-center bg-slate-950/70 rounded-2xl border border-emerald-500/30 p-5">
            <div class="text-base font-extrabold text-emerald-400">Login Approved!</div>
            <p class="text-xs text-slate-300 leading-relaxed">
              Your Lav Tech App or dashboard window where you sent the request is now unlocked automatically.
            </p>
            <a
              [href]="getAppReturnUrl()"
              class="block w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl transition cursor-pointer shadow-lg"
            >
              Return to Lav Tech App
            </a>
            <button
              type="button"
              (click)="openDashboardHere()"
              class="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl transition cursor-pointer shadow-lg"
            >
              Open Web Dashboard Here
            </button>
          </div>
        } @else if (step() === 'confirm_email') {
          <form (ngSubmit)="handleConfirmEmailForLink()" class="space-y-4">
            <p class="text-xs text-slate-300">
              Confirm your authorized admin email address to complete approval:
            </p>
            <input
              type="email"
              name="confirmEmail"
              required
              [(ngModel)]="email"
              placeholder="lavtech25@gmail.com"
              class="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              [disabled]="loading()"
              class="w-full py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-sm transition cursor-pointer shadow-lg"
            >
              {{ loading() ? 'Completing Approval...' : 'Approve & Unlock Console' }}
            </button>
          </form>
        } @else if (step() === 'sent') {
          <div class="space-y-4 text-center bg-slate-950/70 rounded-2xl border border-slate-800 p-5">
            <div class="flex items-center justify-center gap-2 text-sm font-bold text-amber-400">
              <span class="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping"></span>
              <span>Waiting for Email Approval...</span>
            </div>
            <p class="text-xs text-slate-300 leading-relaxed">
              Open <strong class="text-white">{{ email }}</strong> on any device and click the Firebase approval link. <strong class="text-emerald-400">This window will automatically open the dashboard</strong> once approved.
            </p>
            <button
              type="button"
              (click)="resetToRequest()"
              class="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              Send Another Approval Link
            </button>
          </div>
        } @else {
          <form (ngSubmit)="handleSendApprovalLink()" class="space-y-4">
            <div>
              <label class="block text-xs font-semibold text-slate-400 uppercase mb-1.5">
                Authorized Admin Email
              </label>
              <input
                type="email"
                name="email"
                required
                [(ngModel)]="email"
                placeholder="lavtech25@gmail.com"
                class="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              [disabled]="loading()"
              class="w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-sm transition cursor-pointer shadow-lg"
            >
              {{ loading() ? 'Sending Firebase Approval Link...' : 'Send Email Approval Link' }}
            </button>
          </form>
        }
      </div>
    </div>
  `,
})
export class AdminSecurityGateComponent implements OnInit, OnDestroy {
  @Output() authenticated = new EventEmitter<void>();

  private firebaseService = inject(FirebaseService);
  private api = inject(ApiService);

  step = signal<'request' | 'sent' | 'completing' | 'confirm_email' | 'approved_elsewhere'>('request');

  email = 'lavtech25@gmail.com';
  loading = signal(false);
  error = signal<string | null>(null);
  successMsg = signal<string | null>(null);

  private activeRequestId = '';
  private approvedSessionToken = '';
  private unsubFirestoreReq: (() => void) | null = null;
  private pollInterval: ReturnType<typeof setInterval> | null = null;

  async ngOnInit(): Promise<void> {
    if (this.firebaseService.isEmailApprovalCallback()) {
      // Immediately switch away from 'request' so Send Mail UI never flashes
      this.step.set('completing');

      const reqId = this.getRequestIdFromUrl();
      this.activeRequestId = reqId;

      let targetEmail = this.firebaseService.getStoredApprovalEmail();

      // Fastest cross-device lookup: Firestore directly (works for both APK and Web requests)
      if (!targetEmail && reqId) {
        const fsInfo = await this.firebaseService.getLoginRequestFromFirestore(reqId);
        if (fsInfo?.email) {
          targetEmail = fsInfo.email;
        }
      }

      // Secondary lookup: Spring Boot API with short timeout
      if (!targetEmail && reqId) {
        try {
          const reqInfo = await firstValueFrom(
            this.api.getLoginRequestStatus(reqId).pipe(timeout(4000))
          );
          if (reqInfo.success && reqInfo.email) {
            targetEmail = reqInfo.email;
          }
        } catch {}
      }

      if (targetEmail) {
        this.email = targetEmail;
        await this.completeApproval(targetEmail, reqId);
      } else {
        this.step.set('confirm_email');
      }
    }
  }

  ngOnDestroy(): void {
    this.stopWaitingWatchers();
  }

  async handleSendApprovalLink(): Promise<void> {
    const targetEmail = this.email.trim().toLowerCase();
    if (!targetEmail) {
      this.error.set('Please enter an authorized email address.');
      return;
    }

    this.error.set(null);
    this.successMsg.set(null);
    this.loading.set(true);
    this.stopWaitingWatchers();

    try {
      const reqRes = await firstValueFrom(this.api.createLoginRequest(targetEmail).pipe(timeout(8000)));
      if (!reqRes.success || !reqRes.requestId) {
        this.error.set(reqRes.error || 'Email is not authorized.');
        return;
      }

      this.activeRequestId = reqRes.requestId;
      await this.firebaseService.sendEmailApprovalLink(targetEmail, this.activeRequestId);
      this.successMsg.set(`Firebase sent an approval link to ${targetEmail}. Waiting for you to approve...`);
      this.step.set('sent');
      this.startWaitingForApproval(this.activeRequestId, targetEmail);
    } catch (err: unknown) {
      const e = err as { code?: string; error?: { error?: string }; message?: string };
      if (e?.error?.error) {
        this.error.set(e.error.error);
      } else if (e?.code === 'auth/operation-not-allowed') {
        this.error.set(
          'Enable "Email link (passwordless sign-in)" under Firebase Console -> Authentication -> Sign-in method -> Email/Password.'
        );
      } else if (e?.code === 'auth/unauthorized-continue-uri') {
        this.error.set(
          'Add this domain (localhost or lavtech.pages.dev) to Firebase Console -> Authentication -> Settings -> Authorized domains.'
        );
      } else {
        this.error.set(e?.message || 'Could not send Firebase approval link.');
      }
    } finally {
      this.loading.set(false);
    }
  }

  resetToRequest(): void {
    this.stopWaitingWatchers();
    this.step.set('request');
    this.successMsg.set(null);
    this.error.set(null);
  }

  async handleConfirmEmailForLink(): Promise<void> {
    await this.completeApproval(this.email.trim().toLowerCase(), this.activeRequestId);
  }

  openDashboardHere(): void {
    if (this.approvedSessionToken) {
      this.setSessionCookie(this.approvedSessionToken);
    }
    this.cleanUrl();
    this.authenticated.emit();
  }

  getAppReturnUrl(): string {
    return `lavtech://approved?reqId=${encodeURIComponent(this.activeRequestId || '')}`;
  }

  private startWaitingForApproval(requestId: string, expectedEmail: string): void {
    this.stopWaitingWatchers();

    this.unsubFirestoreReq = this.firebaseService.listenToLoginRequest(requestId, (data) => {
      if (data.status === 'approved' && (data.sessionToken || data.uid)) {
        this.finishOriginWindowLogin(data.sessionToken || data.uid || '', data.email || expectedEmail);
      }
    });

    this.pollInterval = setInterval(() => {
      this.api.getLoginRequestStatus(requestId).subscribe({
        next: (res) => {
          if (res.success && res.status === 'approved' && (res.sessionToken || res.uid)) {
            this.finishOriginWindowLogin(res.sessionToken || res.uid || '', res.email || expectedEmail);
          } else if (res.success && res.status === 'expired') {
            this.stopWaitingWatchers();
            this.error.set('Approval request expired after 15 minutes. Please send a new link.');
            this.step.set('request');
          }
        },
        error: () => {},
      });
    }, 2500);
  }

  private finishOriginWindowLogin(sessionToken: string, approvedEmail: string): void {
    this.stopWaitingWatchers();
    this.setSessionCookie(sessionToken);
    this.cleanUrl();
    this.successMsg.set(`Approved (${approvedEmail})! Opening RAM Dashboard...`);
    this.authenticated.emit();
  }

  private stopWaitingWatchers(): void {
    if (this.unsubFirestoreReq) {
      this.unsubFirestoreReq();
      this.unsubFirestoreReq = null;
    }
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  private async completeApproval(targetEmail: string, requestId: string): Promise<void> {
    this.step.set('completing');
    this.error.set(null);
    this.loading.set(true);

    try {
      let user = null;
      try {
        user = await this.firebaseService.completeEmailApprovalSignIn(targetEmail);
      } catch (signInErr: unknown) {
        // Fallback: if the link was already consumed in this tab/browser session, check current Firebase user
        const existing = this.firebaseService.auth?.currentUser;
        if (existing && existing.email?.toLowerCase() === targetEmail) {
          user = existing;
        } else {
          throw signInErr;
        }
      }

      const userEmail = (user.email || targetEmail).toLowerCase();
      const token = user.uid;
      this.approvedSessionToken = token;

      // Verify with Spring Boot backend (non-blocking if Render is waking up unless explicitly 403)
      let backendToken = token;
      try {
        const res = await firstValueFrom(
          this.api.verifyEmailLinkLogin(user.uid, userEmail, requestId).pipe(timeout(6000))
        );
        if (!res.success) {
          await this.firebaseService.logout();
          this.error.set(res.error || 'Access denied for this email.');
          this.step.set('request');
          return;
        }
        if (res.sessionToken) {
          backendToken = res.sessionToken;
          this.approvedSessionToken = backendToken;
        }
      } catch (backendErr: unknown) {
        const httpErr = backendErr as { status?: number; error?: { error?: string } };
        if (httpErr?.status === 403) {
          await this.firebaseService.logout();
          this.error.set(httpErr.error?.error || 'Access denied for this email.');
          this.step.set('request');
          return;
        }
        // Render cold-start or network delay: proceed with Firestore sync since Firebase Email Link is verified
      }

      await this.firebaseService.recordAdminLoginFirestore(user.uid, userEmail, 'firebase_email_link');
      if (requestId) {
        await this.firebaseService.markLoginRequestApprovedFirestore(requestId, user.uid, userEmail, backendToken);
      }

      this.setSessionCookie(backendToken);
      this.cleanUrl();

      if (requestId) {
        this.successMsg.set(`Email approved (${userEmail})!`);
        this.step.set('approved_elsewhere');
      } else {
        this.successMsg.set(`Email approved (${userEmail})! Unlocking RAM Console...`);
        this.authenticated.emit();
      }
    } catch (err: unknown) {
      const e = err as { code?: string; error?: { error?: string }; message?: string };
      this.error.set(
        e?.error?.error || e?.message || 'Approval link is invalid or expired. Please request a fresh link.'
      );
      this.step.set('request');
    } finally {
      this.loading.set(false);
    }
  }

  private getRequestIdFromUrl(): string {
    if (typeof window === 'undefined') return '';
    try {
      return new URLSearchParams(window.location.search).get('reqId') || '';
    } catch {
      return '';
    }
  }

  private setSessionCookie(token: string): void {
    if (typeof document !== 'undefined') {
      document.cookie = `lavtech_admin_session=${encodeURIComponent(token)}; path=/; max-age=86400; SameSite=Lax`;
    }
  }

  private cleanUrl(): void {
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, document.title, '/ram');
    }
  }
}

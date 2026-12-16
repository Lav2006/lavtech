import { Component, EventEmitter, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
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
            <div class="text-sm font-bold text-amber-400">Verifying Firebase Email Approval...</div>
            <p class="text-xs text-slate-400">Confirming your sign-in link and unlocking the RAM Console.</p>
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
            <div class="text-sm font-bold text-emerald-400">Approval Email Sent via Firebase!</div>
            <p class="text-xs text-slate-300 leading-relaxed">
              Open <strong class="text-white">{{ email }}</strong> and click the Firebase sign-in approval link to unlock the RAM Console automatically (no OTP needed).
            </p>
            <button
              type="button"
              (click)="step.set('request'); successMsg.set(null)"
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
export class AdminSecurityGateComponent implements OnInit {
  @Output() authenticated = new EventEmitter<void>();

  private firebaseService = inject(FirebaseService);
  private api = inject(ApiService);

  step = signal<'request' | 'sent' | 'completing' | 'confirm_email'>('request');

  email = 'lavtech25@gmail.com';
  loading = signal(false);
  error = signal<string | null>(null);
  successMsg = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    if (this.firebaseService.isEmailApprovalCallback()) {
      const savedEmail = this.firebaseService.getStoredApprovalEmail();
      if (savedEmail) {
        this.email = savedEmail;
        await this.completeApproval(savedEmail);
      } else {
        this.step.set('confirm_email');
      }
    }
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

    try {
      const check = await firstValueFrom(this.api.checkEmailAllowed(targetEmail));
      if (!check.success) {
        this.error.set(check.error || 'Email is not authorized.');
        return;
      }

      await this.firebaseService.sendEmailApprovalLink(targetEmail);
      this.successMsg.set(`Firebase sent an approval link to ${targetEmail}.`);
      this.step.set('sent');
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
          'Add localhost to Firebase Console -> Authentication -> Settings -> Authorized domains.'
        );
      } else {
        this.error.set(e?.message || 'Could not send Firebase approval link.');
      }
    } finally {
      this.loading.set(false);
    }
  }

  async handleConfirmEmailForLink(): Promise<void> {
    await this.completeApproval(this.email.trim().toLowerCase());
  }

  private async completeApproval(targetEmail: string): Promise<void> {
    this.step.set('completing');
    this.error.set(null);
    this.loading.set(true);

    try {
      const user = await this.firebaseService.completeEmailApprovalSignIn(targetEmail);
      const userEmail = (user.email || targetEmail).toLowerCase();

      const res = await firstValueFrom(this.api.verifyEmailLinkLogin(user.uid, userEmail));
      if (!res.success) {
        await this.firebaseService.logout();
        this.error.set(res.error || 'Access denied for this email.');
        this.step.set('request');
        return;
      }

      await this.firebaseService.recordAdminLoginFirestore(user.uid, userEmail, 'firebase_email_link');
      if (typeof document !== 'undefined') {
        document.cookie = `lavtech_admin_session=${encodeURIComponent(res.sessionToken || user.uid)}; path=/; max-age=86400; SameSite=Lax`;
      }
      if (typeof window !== 'undefined') {
        window.history.replaceState({}, document.title, '/ram');
      }
      this.successMsg.set(`Email approved (${userEmail})! Unlocking RAM Console...`);
      this.authenticated.emit();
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
}

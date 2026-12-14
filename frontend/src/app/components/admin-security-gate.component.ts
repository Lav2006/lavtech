import { Component, EventEmitter, OnDestroy, OnInit, Output, inject, signal } from '@angular/core';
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
            Protected by Email OTP verification backed by Spring Boot, MySQL &amp; Firebase.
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

        <!-- EMAIL OTP MODE ONLY -->
        @if (emailStep() === 'request') {
          <form (ngSubmit)="handleSendEmailOtp()" class="space-y-4">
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

            @if (smtpConfigured() === false) {
              <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] leading-relaxed">
                Note: Gmail SMTP App Password is not set in Spring Boot <code>application.properties</code>. Add your 16-character Google App Password under <code>spring.mail.password</code> to receive OTP emails.
              </div>
            }

            <button
              type="submit"
              [disabled]="loading()"
              class="w-full py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-sm transition cursor-pointer shadow-lg"
            >
              {{ loading() ? 'Sending Email OTP...' : 'Send Email OTP' }}
            </button>
          </form>
        } @else {
          <form (ngSubmit)="handleVerifyEmailOtp()" class="space-y-4">
            <div class="flex items-center justify-between text-xs text-slate-400">
              <span>Enter 6-digit Email OTP</span>
              <span class="font-mono text-amber-400">{{ formatTimer(timeLeft()) }}</span>
            </div>

            <input
              type="text"
              name="otp"
              maxlength="6"
              required
              [(ngModel)]="otp"
              placeholder="123456"
              class="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-center text-lg tracking-[0.4em] text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
            />

            <button
              type="submit"
              [disabled]="loading()"
              class="w-full py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-sm transition cursor-pointer shadow-lg"
            >
              {{ loading() ? 'Verifying OTP...' : 'Verify & Unlock Console' }}
            </button>

            <button
              type="button"
              (click)="emailStep.set('request')"
              class="w-full py-2 text-xs text-slate-400 hover:text-white transition cursor-pointer"
            >
              Change Email / Resend OTP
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

  emailStep = signal<'request' | 'verify'>('request');

  email = 'lavtech25@gmail.com';
  otp = '';
  loading = signal(false);
  error = signal<string | null>(null);
  successMsg = signal<string | null>(null);
  timeLeft = signal(300);

  smtpConfigured = signal<boolean | null>(null);

  private timerHandle: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.api.getAdminAuthConfig().subscribe({
      next: (cfg) => {
        this.smtpConfigured.set(cfg.smtpConfigured);
      },
      error: () => {},
    });
  }

  ngOnDestroy(): void {
    if (this.timerHandle) clearInterval(this.timerHandle);
  }

  private startCountdown(): void {
    if (this.timerHandle) clearInterval(this.timerHandle);
    this.timeLeft.set(300);
    this.timerHandle = setInterval(() => {
      const cur = this.timeLeft();
      if (cur > 0) this.timeLeft.set(cur - 1);
    }, 1000);
  }

  formatTimer(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  async handleSendEmailOtp(): Promise<void> {
    this.error.set(null);
    this.successMsg.set(null);
    this.loading.set(true);

    try {
      const res = await firstValueFrom(this.api.requestEmailOtp(this.email.trim()));
      if (res.success) {
        this.successMsg.set(res.message || `Verification OTP sent to ${this.email}.`);
        this.emailStep.set('verify');
        this.startCountdown();
      } else {
        this.error.set(res.error || 'Could not send Email OTP.');
      }
    } catch (err: unknown) {
      const e = err as { error?: { error?: string }; message?: string };
      this.error.set(e?.error?.error || e?.message || 'Failed to request Email OTP.');
    } finally {
      this.loading.set(false);
    }
  }

  async handleVerifyEmailOtp(): Promise<void> {
    if (this.otp.trim().length < 6) {
      this.error.set('Please enter the 6-digit verification code.');
      return;
    }

    this.error.set(null);
    this.loading.set(true);

    try {
      const res = await firstValueFrom(this.api.verifyEmailOtp(this.email.trim(), this.otp.trim()));
      if (res.success && res.sessionToken) {
        await this.firebaseService.recordAdminLoginFirestore(res.sessionToken, this.email.trim(), 'email_otp');
        this.setSessionCookie(res.sessionToken);
        this.successMsg.set('Email OTP verified! Unlocking RAM Console...');
        this.authenticated.emit();
      } else {
        this.error.set(res.error || 'Invalid OTP code.');
      }
    } catch (err: unknown) {
      const e = err as { error?: { error?: string }; message?: string };
      this.error.set(e?.error?.error || e?.message || 'Invalid or expired OTP code.');
    } finally {
      this.loading.set(false);
    }
  }

  private setSessionCookie(token: string): void {
    if (typeof document !== 'undefined') {
      document.cookie = `lavtech_admin_session=${encodeURIComponent(token)}; path=/; max-age=86400; SameSite=Lax`;
    }
  }
}

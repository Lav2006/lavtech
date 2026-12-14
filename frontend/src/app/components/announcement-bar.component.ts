import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AnnouncementConfig } from '../models/lavtech.models';
import { ApiService } from '../services/api.service';
import { FirebaseService } from '../services/firebase.service';

@Component({
  selector: 'app-announcement-bar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (config(); as cfg) {
      @if (cfg.enabled && !dismissed() && cfg.message) {
        <div
          [style.backgroundColor]="isCustomBg(cfg) ? cfg.bgColor : null"
          [style.color]="cfg.textColor && cfg.textColor !== 'auto' ? cfg.textColor : null"
          class="relative px-4 py-2 sm:py-2.5 shadow-md z-50 transition-all"
          [ngClass]="[
            !isCustomBg(cfg) ? getThemeClass(cfg.theme) : 'text-white',
            getFontSizeClass(cfg.fontSize),
            getFontFamilyClass(cfg.fontFamily)
          ]"
        >
          <div class="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div class="flex-1 flex flex-wrap items-center justify-center gap-2 text-center">
              @if (cfg.badge && cfg.badge.trim() !== '') {
                <span
                  class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide shadow-sm"
                  [ngClass]="isCustomBg(cfg) ? 'bg-black/30 text-white border border-white/20' : getBadgeClass(cfg.theme)"
                >
                  <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                  </svg>
                  <span>{{ cfg.badge }}</span>
                </span>
              }

              <span [ngClass]="getFontWeightClass(cfg.fontWeight)" class="leading-snug">{{ cfg.message }}</span>

              @if (cfg.linkText && cfg.linkText.trim() !== '' && cfg.linkUrl && cfg.linkUrl.trim() !== '') {
                @if (isExternal(cfg.linkUrl)) {
                  <a
                    [href]="cfg.linkUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition shadow-sm ml-1"
                    [ngClass]="isCustomBg(cfg) ? 'bg-white text-slate-950 hover:bg-slate-100' : getButtonClass(cfg.theme)"
                  >
                    <span>{{ cfg.linkText }}</span>
                    <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </a>
                } @else {
                  <a
                    [routerLink]="cfg.linkUrl"
                    class="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold transition shadow-sm ml-1"
                    [ngClass]="isCustomBg(cfg) ? 'bg-white text-slate-950 hover:bg-slate-100' : getButtonClass(cfg.theme)"
                  >
                    <span>{{ cfg.linkText }}</span>
                    <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </a>
                }
              }
            </div>

            <button
              (click)="dismissed.set(true)"
              type="button"
              class="p-1 rounded-md opacity-70 hover:opacity-100 transition cursor-pointer"
              aria-label="Dismiss announcement"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      }
    }
  `,
})
export class AnnouncementBarComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private firebaseService = inject(FirebaseService);

  config = signal<AnnouncementConfig | null>(null);
  dismissed = signal(false);
  private unsubscribeFirestore: (() => void) | null = null;

  ngOnInit(): void {
    this.api.getAnnouncement().subscribe({
      next: (ann) => {
        if (ann) this.config.set(ann);
      },
      error: (err) => console.warn('Announcement Spring Boot fetch notice:', err),
    });

    this.unsubscribeFirestore = this.firebaseService.listenToAnnouncement((cloudCfg) => {
      this.config.set(cloudCfg);
    });
  }

  ngOnDestroy(): void {
    if (this.unsubscribeFirestore) {
      this.unsubscribeFirestore();
    }
  }

  isCustomBg(cfg: AnnouncementConfig): boolean {
    return cfg.theme === 'custom' && !!cfg.bgColor;
  }

  isExternal(url?: string): boolean {
    return !!url && (url.startsWith('http') || url.startsWith('https://wa.me'));
  }

  getThemeClass(theme: string): string {
    const map: Record<string, string> = {
      amber: 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950',
      emerald: 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 text-white',
      rose: 'bg-gradient-to-r from-rose-600 via-rose-500 to-rose-600 text-white',
      blue: 'bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 text-white',
      purple: 'bg-gradient-to-r from-purple-700 via-indigo-600 to-purple-700 text-white',
      orange: 'bg-gradient-to-r from-orange-600 via-amber-500 to-orange-600 text-white',
      dark: 'bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-amber-400 border-b border-amber-500/30',
    };
    return map[theme] || map['amber'];
  }

  getBadgeClass(theme: string): string {
    const map: Record<string, string> = {
      amber: 'bg-slate-950 text-amber-400',
      emerald: 'bg-white text-emerald-800',
      rose: 'bg-white text-rose-800',
      blue: 'bg-slate-950 text-cyan-300',
      purple: 'bg-white text-purple-900',
      orange: 'bg-slate-950 text-orange-400',
      dark: 'bg-amber-400 text-slate-950',
    };
    return map[theme] || map['amber'];
  }

  getButtonClass(theme: string): string {
    const map: Record<string, string> = {
      amber: 'bg-slate-950 hover:bg-slate-900 text-white',
      emerald: 'bg-white hover:bg-slate-100 text-emerald-900',
      rose: 'bg-white hover:bg-slate-100 text-rose-900',
      blue: 'bg-white hover:bg-slate-100 text-slate-950',
      purple: 'bg-white hover:bg-slate-100 text-purple-950',
      orange: 'bg-slate-950 hover:bg-slate-900 text-white',
      dark: 'bg-amber-400 hover:bg-amber-300 text-slate-950',
    };
    return map[theme] || map['amber'];
  }

  getFontSizeClass(size?: string): string {
    const map: Record<string, string> = {
      xs: 'text-xs',
      sm: 'text-xs sm:text-sm',
      base: 'text-sm sm:text-base',
      lg: 'text-base sm:text-lg',
      xl: 'text-lg sm:text-xl',
    };
    return map[size || 'sm'] || map['sm'];
  }

  getFontFamilyClass(family?: string): string {
    const map: Record<string, string> = {
      sans: 'font-sans',
      serif: 'font-serif',
      mono: 'font-mono tracking-tight',
    };
    return map[family || 'sans'] || 'font-sans';
  }

  getFontWeightClass(weight?: string): string {
    const map: Record<string, string> = {
      normal: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
      extrabold: 'font-extrabold tracking-wide',
    };
    return map[weight || 'semibold'] || 'font-semibold';
  }
}

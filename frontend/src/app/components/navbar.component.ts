import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AnnouncementBarComponent } from './announcement-bar.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, AnnouncementBarComponent],
  template: `
    <header class="sticky top-0 z-40 bg-slate-900 text-white shadow-lg border-b border-slate-800">
      <app-announcement-bar />
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-20">
          <!-- Logo & Brand -->
          <a routerLink="/" class="flex items-center gap-3 sm:gap-3.5 group">
            <div class="relative h-12 w-14 sm:w-16 rounded-xl overflow-hidden bg-white p-1 flex items-center justify-center border border-slate-700 shadow-md group-hover:border-amber-400 transition-colors shrink-0">
              <img
                src="/assets/lavtech-official-logo.jpg"
                alt="Lav Tech Logo"
                class="w-full h-full object-contain"
              />
            </div>
            <div class="flex flex-col">
              <span class="text-xl sm:text-2xl font-black tracking-tight text-white group-hover:text-amber-400 transition-colors leading-none">
                LAV<span class="text-amber-400">TECH</span>
              </span>
              <span class="text-[10px] sm:text-[11px] text-slate-400 font-medium tracking-wider uppercase mt-1">
                Security &amp; Electronics
              </span>
            </div>
          </a>

          <!-- Desktop Navigation -->
          <nav class="hidden md:flex items-center gap-1 lg:gap-2">
            @for (link of navLinks; track link.href) {
              <a
                [routerLink]="link.href"
                routerLinkActive="bg-amber-400 text-slate-950 font-semibold shadow-sm"
                [routerLinkActiveOptions]="{ exact: link.href === '/' }"
                class="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-all"
              >
                {{ link.label }}
              </a>
            }
          </nav>

          <!-- Desktop Action -->
          <div class="hidden lg:flex items-center gap-3">
            <a
              routerLink="/contact"
              class="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-sm transition shadow-md hover:shadow-amber-500/20 flex items-center gap-2"
            >
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect width="16" height="20" x="4" y="2" rx="2" />
                <line x1="8" x2="16" y1="6" y2="6" />
                <line x1="16" x2="16" y1="14" y2="18" />
                <path d="M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01" />
              </svg>
              <span>Get Free Quote</span>
            </a>
          </div>

          <!-- Mobile Menu & Quote Buttons -->
          <div class="flex md:hidden items-center gap-2">
            <a
              routerLink="/contact"
              class="px-3 py-1.5 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs"
            >
              Get Quote
            </a>
            <button
              (click)="isOpen.set(!isOpen())"
              type="button"
              class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
              aria-label="Toggle menu"
            >
              @if (isOpen()) {
                <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              } @else {
                <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="4" x2="20" y1="12" y2="12" />
                  <line x1="4" x2="20" y1="6" y2="6" />
                  <line x1="4" x2="20" y1="18" y2="18" />
                </svg>
              }
            </button>
          </div>
        </div>
      </div>

      <!-- Mobile Drawer -->
      @if (isOpen()) {
        <div class="md:hidden bg-slate-950 border-b border-slate-800 px-4 pt-2 pb-6 space-y-2">
          @for (link of navLinks; track link.href) {
            <a
              [routerLink]="link.href"
              (click)="isOpen.set(false)"
              routerLinkActive="bg-amber-400 text-slate-950 font-bold"
              [routerLinkActiveOptions]="{ exact: link.href === '/' }"
              class="block px-4 py-3 rounded-lg text-base font-medium text-slate-200 hover:bg-slate-800 transition"
            >
              {{ link.label }}
            </a>
          }
          <div class="pt-4 border-t border-slate-800 flex flex-col gap-2">
            <a
              routerLink="/contact"
              (click)="isOpen.set(false)"
              class="w-full py-3 bg-amber-500 text-slate-950 font-bold rounded-xl text-sm text-center"
            >
              Request Free Quote
            </a>
          </div>
        </div>
      }
    </header>
  `,
})
export class NavbarComponent {
  isOpen = signal(false);

  navLinks = [
    { href: '/', label: 'Home' },
    { href: '/products', label: 'Products' },
    { href: '/about', label: 'About Us' },
    { href: '/contact', label: 'Contact' },
  ];
}

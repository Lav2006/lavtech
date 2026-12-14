import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <!-- Brand Info -->
          <div class="space-y-4">
            <div class="flex items-center gap-3.5">
              <div class="relative h-12 w-14 sm:w-16 rounded-xl overflow-hidden bg-white p-1 flex items-center justify-center border border-slate-700 shadow-md shrink-0">
                <img
                  src="/assets/lavtech-official-logo.jpg"
                  alt="Lav Tech Logo"
                  class="w-full h-full object-contain"
                />
              </div>
              <div class="flex flex-col">
                <span class="text-xl font-black text-white tracking-tight leading-none">
                  LAV<span class="text-amber-400">TECH</span>
                </span>
                <span class="text-[10px] text-slate-400 font-medium tracking-wider uppercase mt-1">
                  Security &amp; Electronics
                </span>
              </div>
            </div>
            <p class="text-sm text-slate-400 leading-relaxed">
              Your trusted partner for security surveillance, CCTV installation, NVR/DVR setups, PoE networks, and electronics repair across Maharashtra.
            </p>
            <div class="flex items-center gap-2 text-xs text-amber-400">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>100% Genuine Certified Hardware</span>
            </div>
          </div>

          <!-- Quick Links -->
          <div>
            <h3 class="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Quick Navigation
            </h3>
            <ul class="space-y-2 text-sm">
              <li><a routerLink="/" class="hover:text-amber-400 transition-colors">Home</a></li>
              <li><a routerLink="/products" class="hover:text-amber-400 transition-colors">All Products</a></li>
              <li><a routerLink="/about" class="hover:text-amber-400 transition-colors">About Owner &amp; Company</a></li>
              <li><a routerLink="/contact" class="hover:text-amber-400 transition-colors">Contact &amp; Support</a></li>
              <li>
                <a routerLink="/ram" class="text-xs text-slate-500 hover:text-amber-400 transition-colors">
                  Admin Portal (RAM)
                </a>
              </li>
            </ul>
          </div>

          <!-- Product Categories -->
          <div>
            <h3 class="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Hardware Solutions
            </h3>
            <ul class="space-y-2 text-sm">
              <li>
                <a [routerLink]="['/products']" [queryParams]="{ category: 'cctv' }" class="hover:text-amber-400 transition-colors">
                  CCTV Cameras (IP &amp; HD)
                </a>
              </li>
              <li>
                <a [routerLink]="['/products']" [queryParams]="{ category: 'nvr' }" class="hover:text-amber-400 transition-colors">
                  NVR &amp; DVR Recorders
                </a>
              </li>
              <li>
                <a [routerLink]="['/products']" [queryParams]="{ category: 'power' }" class="hover:text-amber-400 transition-colors">
                  PoE Switches &amp; SMPS Power
                </a>
              </li>
              <li>
                <a [routerLink]="['/products']" [queryParams]="{ category: 'cables' }" class="hover:text-amber-400 transition-colors">
                  CAT6 &amp; 3+1 Cables
                </a>
              </li>
            </ul>
          </div>

          <!-- Contact Details -->
          <div>
            <h3 class="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Direct Contact
            </h3>
            <ul class="space-y-3 text-sm text-slate-400">
              <li class="flex items-start gap-3">
                <svg class="w-5 h-5 text-amber-400 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>Maharashtra, India</span>
              </li>
              <li class="flex items-center gap-3">
                <svg class="w-5 h-5 text-amber-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <a href="tel:+919421637911" class="hover:text-amber-400 transition-colors">
                  +91-9421637911
                </a>
              </li>
              <li class="flex items-center gap-3">
                <svg class="w-5 h-5 text-amber-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <a href="mailto:lavtech25@gmail.com" class="hover:text-amber-400 transition-colors">
                  lavtech25&#64;gmail.com
                </a>
              </li>
              <li class="flex items-center gap-3">
                <svg class="w-5 h-5 text-amber-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span>Mon–Sat: 9:00 AM – 7:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div class="mt-10 pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; 2026 Lav Tech. Owned by Lav Hemant Jawale. All rights reserved.</p>
          <p>Powered by Angular + Spring Boot + MySQL + Firebase</p>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {}

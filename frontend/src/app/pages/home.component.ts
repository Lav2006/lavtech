import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../models/lavtech.models';
import { ApiService } from '../services/api.service';
import { ProductCardComponent } from '../components/product-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductCardComponent],
  template: `
    <div class="space-y-16 sm:space-y-24 pb-16">
      <!-- HERO SECTION -->
      <section class="relative bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden py-20 sm:py-28 border-b border-slate-800">
        <div class="absolute inset-0 opacity-10 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:16px_16px]"></div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <!-- Left Content -->
            <div class="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs sm:text-sm font-semibold">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span>Premier Security &amp; CCTV Solutions</span>
              </div>

              <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Protect What Matters Most with <span class="text-amber-400">Lav Tech</span>
              </h1>

              <p class="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed mx-auto lg:mx-0">
                Authorized installer of genuine CCTV cameras, high-definition NVR/DVR recorders, PoE networking, and power supplies. Quick, dependable, and local service by <strong>Lav Hemant Jawale</strong>.
              </p>

              <div class="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
                <a
                  routerLink="/products"
                  class="w-full sm:w-auto px-8 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition shadow-lg hover:shadow-amber-500/20 flex items-center justify-center gap-2"
                >
                  <span>Explore Products</span>
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </a>
                <a
                  href="tel:+919421637911"
                  class="w-full sm:w-auto px-6 py-3.5 bg-slate-800/80 hover:bg-slate-700 text-white font-semibold rounded-xl border border-slate-700 transition flex items-center justify-center gap-2"
                >
                  <span>Call: +91-9421637911</span>
                </a>
              </div>

              <!-- Trust Badges -->
              <div class="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-4 text-center lg:text-left">
                <div>
                  <div class="text-2xl font-bold text-amber-400">500+</div>
                  <div class="text-xs text-slate-400">Cameras Installed</div>
                </div>
                <div>
                  <div class="text-2xl font-bold text-white">100%</div>
                  <div class="text-xs text-slate-400">Genuine Hardware</div>
                </div>
                <div>
                  <div class="text-2xl font-bold text-amber-400">Trusted</div>
                  <div class="text-xs text-slate-400">Prompt Expert Support</div>
                </div>
              </div>
            </div>

            <!-- Right Hero Graphic Card -->
            <div class="lg:col-span-5 relative">
              <div class="relative mx-auto max-w-md bg-gradient-to-b from-slate-800/80 to-slate-900/90 p-6 rounded-3xl border border-slate-700/60 shadow-2xl backdrop-blur-md">
                <div class="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden mb-4 bg-slate-950 flex items-center justify-center">
                  <img
                    src="/assets/brand/cctv logo.jpg"
                    alt="CCTV Surveillance Camera"
                    class="w-full h-full object-cover"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
                  <div class="absolute bottom-4 left-4 right-4 text-left">
                    <span class="bg-amber-500 text-slate-950 text-xs font-bold px-2 py-0.5 rounded">
                      Featured Tech
                    </span>
                    <h2 class="text-white font-bold text-lg mt-1">Smart HD &amp; IP Surveillance</h2>
                  </div>
                </div>

                <div class="space-y-2 text-sm text-slate-300">
                  <div class="flex items-center gap-2">
                    <span class="text-emerald-400 font-bold">&#10003;</span>
                    <span>Real-time Smartphone Live View &amp; Playback</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-emerald-400 font-bold">&#10003;</span>
                    <span>Infrared &amp; Full-Color Night Vision Cameras</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-emerald-400 font-bold">&#10003;</span>
                    <span>Clean concealed wiring and durable installation</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- AUTHORIZED BRANDS WE SUPPLY -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm text-center">
          <p class="text-xs font-bold text-slate-500 uppercase tracking-widest mb-6">
            Authorized Brands We Supply &amp; Install
          </p>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-6 items-center">
            @for (b of brandLogos; track b.name) {
              <div class="h-20 relative p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center hover:shadow-md transition-all group">
                <img
                  [src]="b.file"
                  [alt]="b.name"
                  class="max-h-full max-w-full object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
                />
              </div>
            }
          </div>
        </div>
      </section>

      <!-- SERVICES SECTION -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12">
          <div class="text-xs font-bold text-amber-600 uppercase tracking-wider mb-2">
            Complete Security Services
          </div>
          <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">
            Everything You Need For 24/7 Protection
          </h2>
          <p class="text-slate-600 mt-3 text-sm sm:text-base">
            From single-room surveillance to full building multi-channel setups, Lav Tech provides dependable end-to-end solutions.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (s of services; track s.title) {
            <div class="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col group">
              <div class="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-5 group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors font-black text-lg">
                {{ s.tag }}
              </div>
              <h3 class="font-bold text-slate-900 text-lg mb-2">{{ s.title }}</h3>
              <p class="text-slate-600 text-sm leading-relaxed mb-6 flex-1">{{ s.desc }}</p>
              <a
                [routerLink]="s.route"
                [queryParams]="s.queryParams"
                class="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:text-amber-700 transition"
              >
                <span>Learn more &rarr;</span>
              </a>
            </div>
          }
        </div>
      </section>

      <!-- FEATURED PRODUCTS SHOWCASE -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div class="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">
              Popular Catalog
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Featured Security Hardware
            </h2>
          </div>
          <a
            routerLink="/products"
            class="inline-flex items-center gap-2 text-sm font-bold text-amber-600 hover:text-amber-700"
          >
            <span>View All {{ allProductsCount() }} Products &rarr;</span>
          </a>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (product of featuredProducts(); track product.id) {
            <app-product-card [product]="product" />
          }
        </div>
      </section>

      <!-- MEET THE FOUNDER SECTION -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 text-white rounded-3xl p-8 sm:p-12 border border-slate-800 shadow-xl overflow-hidden relative">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-4 flex justify-center">
              <div class="relative w-52 h-52 sm:w-60 sm:h-60 rounded-3xl overflow-hidden border-4 border-amber-500/40 shadow-2xl">
                <img src="/assets/owner.jpg" alt="Lav Hemant Jawale" class="w-full h-full object-cover" />
              </div>
            </div>

            <div class="lg:col-span-8 space-y-4 text-center lg:text-left">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold">
                <span>Founder &amp; Technical Lead</span>
              </div>
              <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Lav Hemant Jawale
              </h2>
              <p class="text-amber-400 font-semibold text-sm">Owner of Lav Tech</p>

              <p class="text-slate-300 text-sm sm:text-base leading-relaxed">
                &ldquo;Hi, I am <strong>Lav Hemant Jawale</strong>. At Lav Tech, we are committed to delivering the highest quality electronic solutions, CCTV installations, and networking setups. Our goal is to provide honest advice, fair prices, and reliable on-ground support whenever our clients need assistance throughout Maharashtra.&rdquo;
              </p>

              <div class="pt-4 flex justify-center lg:justify-start">
                <a routerLink="/about" class="text-xs font-bold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1">
                  <span>Read our complete story &rarr;</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- FINAL CALL TO ACTION -->
      <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-amber-500 rounded-3xl p-8 sm:p-12 text-slate-950 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div class="space-y-2 text-center md:text-left">
            <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to Secure Your Property?
            </h2>
            <p class="text-slate-900 text-sm max-w-xl font-medium">
              Call Lav Tech today for a free on-site survey and custom estimate for your property.
            </p>
          </div>
          <div class="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <a
              href="tel:+919421637911"
              class="px-6 py-3.5 bg-slate-950 hover:bg-slate-900 text-white font-bold rounded-xl text-sm transition text-center shadow-md"
            >
              Call +91-9421637911
            </a>
            <a
              routerLink="/contact"
              class="px-6 py-3.5 bg-white hover:bg-slate-100 text-slate-950 font-bold rounded-xl text-sm transition text-center shadow-md"
            >
              Send Online Inquiry
            </a>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class HomeComponent implements OnInit {
  private api = inject(ApiService);

  featuredProducts = signal<Product[]>([]);
  allProductsCount = signal(39);

  brandLogos = [
    { name: 'CP Plus', file: '/assets/brand/cpplus.jpg' },
    { name: 'Hikvision', file: '/assets/brand/hikvision.jpg' },
    { name: 'Dahua', file: '/assets/brand/dahau.jpg' },
    { name: 'Trueview', file: '/assets/brand/true.jpg' },
  ];

  services = [
    {
      tag: '01',
      title: 'CCTV Installation & Setup',
      desc: 'Expert indoor and outdoor security camera setup for homes, retail shops, offices, and factories. Clear HD & Full-Color night vision.',
      route: '/products',
      queryParams: { category: 'cctv' },
    },
    {
      tag: '02',
      title: 'NVR & DVR Recording Systems',
      desc: 'High-capacity 4 to 16 channel video recorders with continuous cloud/HDD recording and real-time remote mobile app access.',
      route: '/products',
      queryParams: { category: 'nvr' },
    },
    {
      tag: '03',
      title: 'PoE Switches & SMPS Power',
      desc: 'Heavy-duty centralized power supplies, unmanaged and gigabit PoE network switches with surge and lightning protection.',
      route: '/products',
      queryParams: { category: 'power' },
    },
    {
      tag: '04',
      title: 'Network Cabling & Accessories',
      desc: 'Pure copper 3+1 CCTV cables, high-speed CAT6 LAN cables, BNC connectors, DC pins, and clean junction box wiring.',
      route: '/products',
      queryParams: { category: 'cables' },
    },
    {
      tag: '05',
      title: 'Electronics Repair & Maintenance',
      desc: 'Fast diagnosis and repair of faulty cameras, DVR power supplies, network drops, and corrupted storage drives.',
      route: '/contact',
      queryParams: {},
    },
    {
      tag: '06',
      title: 'Site Security Survey & Consultation',
      desc: 'On-site property inspection to identify blind spots and design an optimal surveillance layout for your budget.',
      route: '/contact',
      queryParams: {},
    },
  ];

  ngOnInit(): void {
    this.api.getProducts().subscribe({
      next: (products) => {
        this.allProductsCount.set(products.length);
        this.featuredProducts.set(products.filter((p) => p.badge).slice(0, 8));
      },
      error: (err) => console.warn('Home products load notice:', err),
    });
  }
}

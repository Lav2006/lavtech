import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Product } from '../models/lavtech.models';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group h-full">
      <!-- Product Image Area -->
      <div class="relative w-full h-56 bg-slate-50 flex items-center justify-center p-4 border-b border-slate-100 overflow-hidden">
        @if (product.badge) {
          <span class="absolute top-3 left-3 z-10 bg-amber-500 text-slate-950 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
            {{ product.badge }}
          </span>
        }
        <span class="absolute top-3 right-3 z-10 bg-slate-900/80 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-full">
          {{ product.brand }}
        </span>
        <div class="relative w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
          <img
            [src]="product.image"
            [alt]="product.name"
            class="max-h-full max-w-full object-contain"
          />
        </div>
      </div>

      <!-- Content Area -->
      <div class="p-5 flex-1 flex flex-col">
        <div class="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">
          {{ product.categoryLabel }}
        </div>
        <h3 class="font-bold text-slate-900 text-lg leading-snug group-hover:text-amber-600 transition-colors mb-2">
          {{ product.name }}
        </h3>
        <p class="text-sm text-slate-600 line-clamp-2 mb-4">
          {{ product.description }}
        </p>

        <!-- Feature Specs -->
        <div class="space-y-1.5 mb-6 mt-auto">
          @for (spec of product.specs.slice(0, 3); track $index) {
            <div class="flex items-center gap-2 text-xs text-slate-600">
              <svg class="w-3.5 h-3.5 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>{{ spec }}</span>
            </div>
          }
        </div>

        <!-- Actions -->
        <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
          <a
            [href]="getWhatsappUrl()"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
            </svg>
            <span>WhatsApp</span>
          </a>
          <a
            href="tel:+919421637911"
            class="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            <svg class="w-4 h-4 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            <span>Call Now</span>
          </a>
        </div>
      </div>
    </div>
  `,
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;

  getWhatsappUrl(): string {
    return (
      'https://wa.me/919421637911?text=' +
      encodeURIComponent(
        `Hello Lav Tech! I would like to inquire about "${this.product.name}" (${this.product.brand}). Please share availability and best price quote.`
      )
    );
  }
}

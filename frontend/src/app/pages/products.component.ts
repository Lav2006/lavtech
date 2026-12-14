import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { BRANDS, CATEGORIES, Product } from '../models/lavtech.models';
import { ApiService } from '../services/api.service';
import { ProductCardComponent } from '../components/product-card.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <!-- Page Header -->
      <div class="text-center max-w-3xl mx-auto space-y-3">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 text-xs font-bold uppercase tracking-wider">
          <span>Complete Hardware Catalog (MySQL + Firebase)</span>
        </div>
        <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
          Surveillance &amp; Networking Products
        </h1>
        <p class="text-sm sm:text-base text-slate-600">
          Explore genuine CCTV cameras, high performance NVR/DVR recorders, PoE power supplies, and cabling hardware backed by Lav Tech warranty and dedicated support.
        </p>
      </div>

      <!-- Search & Filter Bar -->
      <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-5">
        <div class="relative">
          <input
            type="text"
            placeholder="Search by product name, brand (e.g. CP Plus, Hikvision), or specs (e.g. 4K, PoE, IR night vision)..."
            [ngModel]="searchQuery()"
            (ngModelChange)="searchQuery.set($event)"
            class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm text-slate-900 bg-slate-50/50"
          />
          @if (searchQuery()) {
            <button
              (click)="searchQuery.set('')"
              class="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
            >
              Clear
            </button>
          }
        </div>

        <!-- Category Tabs -->
        <div>
          <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Filter by Category:
          </label>
          <div class="flex flex-wrap gap-2">
            @for (cat of categories; track cat.id) {
              <button
                (click)="selectedCategory.set(cat.id)"
                class="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer"
                [ngClass]="
                  selectedCategory() === cat.id
                    ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                "
              >
                {{ cat.label }}
              </button>
            }
          </div>
        </div>

        <!-- Brand Selector -->
        <div>
          <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Filter by Brand:
          </label>
          <div class="flex flex-wrap gap-2">
            @for (brand of brands; track brand) {
              <button
                (click)="selectedBrand.set(brand)"
                class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                [ngClass]="
                  selectedBrand() === brand
                    ? 'bg-slate-900 text-white font-bold'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                "
              >
                {{ brand }}
              </button>
            }
          </div>
        </div>

        <!-- Results Counter & Reset -->
        <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong class="text-slate-900">{{ filteredProducts().length }}</strong> of {{ productsList().length }} products
          </span>

          @if (selectedCategory() !== 'all' || selectedBrand() !== 'All' || searchQuery() !== '') {
            <button
              (click)="handleReset()"
              class="inline-flex items-center gap-1.5 text-amber-600 hover:text-amber-700 font-bold cursor-pointer"
            >
              <span>Reset All Filters</span>
            </button>
          }
        </div>
      </div>

      <!-- Product Grid -->
      @if (loading()) {
        <div class="text-center py-12 text-slate-500 text-sm">Loading hardware catalog from Spring Boot &amp; MySQL...</div>
      } @else if (filteredProducts().length > 0) {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          @for (product of filteredProducts(); track product.id) {
            <app-product-card [product]="product" />
          }
        </div>
      } @else {
        <div class="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
          <h3 class="text-xl font-bold text-slate-900">No Products Found</h3>
          <p class="text-sm text-slate-600 max-w-md mx-auto">
            We couldn't find any hardware matching your current filters. Try searching for a different keyword or reset filters.
          </p>
          <button
            (click)="handleReset()"
            class="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      }
    </div>
  `,
})
export class ProductsComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  categories = CATEGORIES;
  brands = BRANDS;

  productsList = signal<Product[]>([]);
  selectedCategory = signal<string>('all');
  selectedBrand = signal<string>('All');
  searchQuery = signal<string>('');
  loading = signal<boolean>(true);

  filteredProducts = computed(() => {
    const cat = this.selectedCategory();
    const brand = this.selectedBrand().toLowerCase();
    const q = this.searchQuery().trim().toLowerCase();

    return this.productsList().filter((item) => {
      if (cat !== 'all' && item.category !== cat) return false;
      if (brand !== 'all' && item.brand.toLowerCase() !== brand) return false;
      if (q !== '') {
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesBrand = item.brand.toLowerCase().includes(q);
        const matchesDesc = (item.description || '').toLowerCase().includes(q);
        const matchesCat = (item.categoryLabel || '').toLowerCase().includes(q);
        const matchesSpecs = (item.specs || []).some((s) => s.toLowerCase().includes(q));
        if (!matchesName && !matchesBrand && !matchesDesc && !matchesCat && !matchesSpecs) return false;
      }
      return true;
    });
  });

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const catParam = params.get('category');
      if (catParam) {
        this.selectedCategory.set(catParam);
      }
    });

    this.api.getProducts().subscribe({
      next: (products) => {
        this.productsList.set(products);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  handleReset(): void {
    this.selectedCategory.set('all');
    this.selectedBrand.set('All');
    this.searchQuery.set('');
  }
}

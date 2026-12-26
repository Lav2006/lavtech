import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  AnnouncementConfig,
  BackendHealth,
  BRANDS,
  CATEGORIES,
  DEFAULT_ANNOUNCEMENT,
  InquiryData,
  InquiryStatus,
  Product,
} from '../models/lavtech.models';
import { ApiService } from '../services/api.service';
import { FirebaseService } from '../services/firebase.service';
import { AdminSecurityGateComponent } from '../components/admin-security-gate.component';

@Component({
  selector: 'app-ram-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AdminSecurityGateComponent],
  template: `
    @if (isAuthenticated() === null) {
      <div class="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center text-sm">
        Checking admin session...
      </div>
    } @else if (isAuthenticated() === false) {
      <app-admin-security-gate (authenticated)="onAdminAuthenticated()" />
    } @else {
      <div class="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <!-- TOP ADMIN BAR -->
        <header class="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
          <div class="flex items-center gap-3">
            <div class="h-10 w-12 rounded-xl bg-white p-1 border border-slate-700 flex items-center justify-center shrink-0">
              <img src="/assets/lavtech-official-logo.jpg" alt="Lav Tech" class="w-full h-full object-contain" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="text-base sm:text-lg font-black tracking-tight text-white">
                  LAV<span class="text-amber-400">TECH</span>
                </span>
                <span class="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-black uppercase">
                  ADMIN CONSOLE
                </span>
              </div>
              <p class="text-[11px] text-slate-400">Angular + Spring Boot + MySQL + Firebase</p>
            </div>
          </div>

          <div class="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span class="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
              &#9679; MySQL + Firebase Sync Active
            </span>
            <a
              routerLink="/"
              class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
            >
              Live Site
            </a>
            <button
              (click)="handleLogout()"
              type="button"
              class="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold border border-rose-500/30 transition cursor-pointer"
            >
              Lock &amp; Logout
            </button>
          </div>
        </header>

        <!-- MAIN BODY -->
        <div class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <!-- SIDEBAR -->
          <aside class="lg:col-span-3 space-y-4">
            <div class="bg-slate-900 rounded-2xl border border-slate-800 p-3 space-y-1.5">
              <button
                (click)="activeTab.set('leads')"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
                [ngClass]="activeTab() === 'leads' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'"
              >
                <span>Leads &amp; Inquiries</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] bg-black/20">{{ inquiries().length }}</span>
              </button>

              <button
                (click)="activeTab.set('products')"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
                [ngClass]="activeTab() === 'products' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'"
              >
                <span>Products Catalog</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] bg-black/20">{{ productsList().length }}</span>
              </button>

              <button
                (click)="activeTab.set('announcement')"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
                [ngClass]="activeTab() === 'announcement' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'"
              >
                <span>Offers &amp; Banner</span>
                <span
                  class="px-2 py-0.5 rounded text-[10px] font-black"
                  [ngClass]="announcement().enabled ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'"
                >
                  {{ announcement().enabled ? 'LIVE' : 'OFF' }}
                </span>
              </button>

              <button
                (click)="activeTab.set('system'); refreshHealth()"
                class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer"
                [ngClass]="activeTab() === 'system' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'"
              >
                <span>Spring Boot &amp; Storage</span>
                <span class="text-[10px] opacity-80">DB</span>
              </button>
            </div>

            <!-- LIVE SUMMARY -->
            <div class="bg-slate-900 rounded-2xl border border-slate-800 p-4 space-y-3 text-xs">
              <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Live Summary</div>
              <div class="flex justify-between">
                <span class="text-slate-400">Total Inquiries:</span>
                <span class="font-bold text-white">{{ inquiries().length }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-400">New Leads:</span>
                <span class="font-bold text-amber-400">{{ leadStats().newCount }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-400">Completed / Resolved:</span>
                <span class="font-bold text-emerald-400">{{ leadStats().completedCount }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-400">Catalog Items:</span>
                <span class="font-bold text-cyan-400">{{ productsList().length }}</span>
              </div>
            </div>
          </aside>

          <!-- MAIN WORKSPACE -->
          <main class="lg:col-span-9 space-y-6">
            <!-- ==================== TAB 1: LEADS ==================== -->
            @if (activeTab() === 'leads') {
              <div class="space-y-5">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 class="text-xl font-extrabold text-white">Customer Leads &amp; Inquiries</h2>
                    <p class="text-xs text-slate-400">Synced across MySQL (<code>lavtech_db</code>) and Firebase Firestore</p>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <button
                      (click)="isAddLeadModalOpen.set(true)"
                      class="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer"
                    >
                      + Add Manual Lead
                    </button>
                    <button
                      (click)="handleExportCsv()"
                      class="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs border border-slate-700 transition cursor-pointer"
                    >
                      Export CSV
                    </button>
                    <button
                      (click)="fetchInquiries()"
                      class="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs border border-slate-700 transition cursor-pointer"
                    >
                      Refresh
                    </button>
                  </div>
                </div>

                <!-- Filters -->
                <div class="bg-slate-900 rounded-2xl border border-slate-800 p-4 space-y-3">
                  <input
                    type="text"
                    placeholder="Search leads by name, phone, email, service..."
                    [ngModel]="leadSearch()"
                    (ngModelChange)="leadSearch.set($event)"
                    class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  <div class="flex flex-wrap gap-2">
                    @for (st of leadFilters; track st.id) {
                      <button
                        (click)="leadStatusFilter.set(st.id)"
                        class="px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                        [ngClass]="
                          leadStatusFilter() === st.id
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                        "
                      >
                        {{ st.label }}
                      </button>
                    }
                  </div>
                </div>

                <!-- Inquiries List -->
                @if (loadingLeads()) {
                  <div class="p-8 text-center text-xs text-slate-400 bg-slate-900 rounded-2xl border border-slate-800">
                    Loading inquiries from MySQL &amp; Firebase...
                  </div>
                } @else if (filteredInquiries().length === 0) {
                  <div class="p-10 text-center text-xs text-slate-400 bg-slate-900 rounded-2xl border border-slate-800">
                    No customer inquiries match this filter.
                  </div>
                } @else {
                  <div class="space-y-3">
                    @for (inq of filteredInquiries(); track inq.id) {
                      <div class="bg-slate-900 rounded-2xl border border-slate-800 p-5 space-y-3">
                        <div class="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div class="flex items-center gap-2">
                              <h3 class="font-bold text-white text-base">{{ inq.name }}</h3>
                              <span
                                class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase"
                                [ngClass]="
                                  inq.status === 'new'
                                    ? 'bg-amber-500/20 text-amber-400'
                                    : inq.status === 'completed' || inq.status === 'resolved'
                                      ? 'bg-emerald-500/20 text-emerald-400'
                                      : 'bg-cyan-500/20 text-cyan-400'
                                "
                              >
                                {{ inq.status }}
                              </span>
                            </div>
                            <p class="text-xs text-amber-400 font-semibold mt-0.5">{{ inq.service || 'General Inquiry' }}</p>
                          </div>

                          <div class="flex items-center gap-2">
                            <select
                              [ngModel]="inq.status"
                              (ngModelChange)="handleStatusChange(inq.id, $event)"
                              class="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-semibold"
                            >
                              <option value="new">New</option>
                              <option value="in_progress">In Progress</option>
                              <option value="contacted">Contacted</option>
                              <option value="completed">Completed</option>
                              <option value="resolved">Resolved</option>
                            </select>
                            <button
                              (click)="handleDeleteInquiry(inq.id)"
                              class="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        <p class="text-xs text-slate-300 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                          {{ inq.message }}
                        </p>

                        <div class="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                          <a [href]="'tel:' + inq.phone" class="hover:text-amber-400 font-semibold">
                            Phone: {{ inq.phone }}
                          </a>
                          @if (inq.email) {
                            <span>Email: {{ inq.email }}</span>
                          }
                          <span class="ml-auto text-[11px] text-slate-500">{{ formatDate(inq.createdAt) }}</span>
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            }

            <!-- ==================== TAB 2: PRODUCTS CATALOG ==================== -->
            @if (activeTab() === 'products') {
              <div class="space-y-5">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 class="text-xl font-extrabold text-white">Products Catalog</h2>
                    <p class="text-xs text-slate-400">Stored in MySQL <code>products</code> table &amp; synced to Firebase Firestore</p>
                  </div>
                  <button
                    (click)="isAddProductModalOpen.set(true)"
                    class="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition cursor-pointer"
                  >
                    + Add New Product
                  </button>
                </div>

                <!-- Filters -->
                <div class="bg-slate-900 rounded-2xl border border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Search catalog..."
                    [ngModel]="productSearch()"
                    (ngModelChange)="productSearch.set($event)"
                    class="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <select
                    [ngModel]="selectedProductCategory()"
                    (ngModelChange)="selectedProductCategory.set($event)"
                    class="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    @for (cat of categories; track cat.id) {
                      <option [value]="cat.id">{{ cat.label }}</option>
                    }
                  </select>
                  <select
                    [ngModel]="selectedProductBrand()"
                    (ngModelChange)="selectedProductBrand.set($event)"
                    class="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    @for (b of brands; track b) {
                      <option [value]="b">{{ b }}</option>
                    }
                  </select>
                </div>

                <!-- Product Cards -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  @for (prod of filteredProducts(); track prod.id) {
                    <div class="bg-slate-900 rounded-2xl border border-slate-800 p-4 flex gap-4 items-start">
                      <div class="w-20 h-20 rounded-xl bg-white p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                        <img [src]="prod.image" [alt]="prod.name" class="max-h-full max-w-full object-contain" />
                      </div>
                      <div class="flex-1 min-w-0 space-y-1">
                        <div class="flex items-start justify-between gap-2">
                          <span class="text-[10px] font-bold uppercase text-amber-400">
                            {{ prod.brand }} &bull; {{ prod.categoryLabel }}
                          </span>
                          @if (prod.badge) {
                            <span class="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                              {{ prod.badge }}
                            </span>
                          }
                        </div>
                        <h3 class="font-bold text-white text-sm truncate">{{ prod.name }}</h3>
                        <p class="text-xs text-slate-400 line-clamp-2">{{ prod.description }}</p>
                        <div class="pt-2 flex justify-end">
                          <button
                            (click)="handleDeleteProduct(prod.id)"
                            class="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-[11px] font-bold cursor-pointer"
                          >
                            Delete Product
                          </button>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }

            <!-- ==================== TAB 3: OFFERS & BANNER ==================== -->
            @if (activeTab() === 'announcement') {
              <div class="space-y-6">
                <!-- LIVE WEBSITE PREVIEW -->
                <div class="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold text-amber-400 uppercase tracking-wider">
                      &#9679; Live Website Preview
                    </span>
                    <span class="text-[11px] text-slate-400">This is how it renders at the top of every page</span>
                  </div>

                  <div class="rounded-xl overflow-hidden border border-slate-800">
                    @if (announcement().enabled) {
                      <div
                        [style.backgroundColor]="announcement().theme === 'custom' ? announcement().bgColor : null"
                        [style.color]="announcement().textColor && announcement().textColor !== 'auto' ? announcement().textColor : null"
                        class="px-4 py-2.5 flex flex-wrap items-center justify-center gap-2 text-center"
                        [ngClass]="[
                          announcement().theme !== 'custom' ? getThemeClass(announcement().theme) : 'text-white',
                          getFontSizeClass(announcement().fontSize),
                          getFontFamilyClass(announcement().fontFamily)
                        ]"
                      >
                        @if (announcement().badge && announcement().badge.trim() !== '') {
                          <span class="px-2.5 py-0.5 rounded-full bg-slate-950 text-amber-400 text-[11px] font-extrabold uppercase">
                            {{ announcement().badge }}
                          </span>
                        }
                        <span [ngClass]="getFontWeightClass(announcement().fontWeight)">
                          {{ announcement().message || 'Enter your announcement message below...' }}
                        </span>
                        @if (announcement().linkText && announcement().linkText.trim() !== '') {
                          <span class="px-3 py-1 rounded-lg bg-slate-950 text-white text-xs font-bold">
                            {{ announcement().linkText }}
                          </span>
                        }
                      </div>
                    } @else {
                      <div class="p-4 bg-slate-950 text-center text-xs text-slate-500">
                        Announcement banner is currently disabled. Toggle "Banner is Visible" below to enable it.
                      </div>
                    }
                  </div>
                </div>

                <!-- BANNER SETTINGS FORM -->
                <form (ngSubmit)="handleSaveAnnouncement()" class="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-6">
                  <div class="flex items-center justify-between pb-4 border-b border-slate-800">
                    <div>
                      <h4 class="text-sm font-bold text-white">Banner Controls</h4>
                      <p class="text-xs text-slate-400">Toggle visibility and configure promo content &amp; appearance</p>
                    </div>

                    <label class="flex items-center gap-3 cursor-pointer">
                      <span class="text-xs font-semibold text-slate-300">
                        {{ announcement().enabled ? 'Banner is Visible' : 'Banner is Hidden' }}
                      </span>
                      <input
                        type="checkbox"
                        name="enabled"
                        [ngModel]="announcement().enabled"
                        (ngModelChange)="updateAnn('enabled', $event)"
                        class="sr-only peer"
                      />
                      <div class="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500 relative"></div>
                    </label>
                  </div>

                  <!-- Quick Presets -->
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Quick Presets:</span>
                    <button
                      type="button"
                      (click)="applyPresetMessageOnly()"
                      class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold border border-slate-700 cursor-pointer"
                    >
                      Message Only (No Button / No Badge)
                    </button>
                    <button
                      type="button"
                      (click)="applyPresetOfferButton()"
                      class="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer"
                    >
                      Add Offer Button &amp; Badge
                    </button>
                  </div>

                  <!-- Announcement Message -->
                  <div class="text-xs">
                    <label class="block text-slate-400 font-semibold uppercase mb-1">Announcement Message *</label>
                    <textarea
                      rows="2"
                      required
                      name="message"
                      [ngModel]="announcement().message"
                      (ngModelChange)="updateAnn('message', $event)"
                      placeholder="Enter the message you want visitors to see..."
                      class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-amber-400 font-medium"
                    ></textarea>
                  </div>

                  <!-- TYPOGRAPHY & TEXT STYLING MENU -->
                  <div class="bg-slate-950/80 rounded-xl p-4 border border-slate-800 space-y-4">
                    <span class="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                      Typography &amp; Text Styling Menu
                    </span>

                    <div>
                      <label class="block text-slate-400 text-xs font-semibold uppercase mb-2">Font Size</label>
                      <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        @for (sz of fontSizeOptions; track sz.id) {
                          <button
                            type="button"
                            (click)="updateAnn('fontSize', sz.id)"
                            class="py-2 px-2 rounded-xl text-center text-xs font-bold transition border cursor-pointer"
                            [ngClass]="
                              (announcement().fontSize || 'sm') === sz.id
                                ? 'bg-amber-500 text-slate-950 border-amber-400'
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                            "
                          >
                            {{ sz.label }}
                          </button>
                        }
                      </div>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label class="block text-slate-400 text-xs font-semibold uppercase mb-2">Font Family</label>
                        <div class="grid grid-cols-3 gap-2">
                          @for (fn of fontFamilyOptions; track fn.id) {
                            <button
                              type="button"
                              (click)="updateAnn('fontFamily', fn.id)"
                              class="py-2 px-2 rounded-xl text-center text-xs font-bold transition border cursor-pointer"
                              [ngClass]="
                                (announcement().fontFamily || 'sans') === fn.id
                                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                              "
                            >
                              {{ fn.label }}
                            </button>
                          }
                        </div>
                      </div>

                      <div>
                        <label class="block text-slate-400 text-xs font-semibold uppercase mb-2">Font Weight</label>
                        <div class="grid grid-cols-3 gap-2">
                          @for (fw of fontWeightOptions; track fw.id) {
                            <button
                              type="button"
                              (click)="updateAnn('fontWeight', fw.id)"
                              class="py-2 px-2 rounded-xl text-center text-xs font-bold transition border cursor-pointer"
                              [ngClass]="
                                (announcement().fontWeight || 'semibold') === fw.id
                                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                              "
                            >
                              {{ fw.label }}
                            </button>
                          }
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- COLORS & THEME MENU -->
                  <div class="bg-slate-950/80 rounded-xl p-4 border border-slate-800 space-y-4">
                    <span class="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                      Colors &amp; Theme Menu
                    </span>

                    <div>
                      <label class="block text-slate-400 text-xs font-semibold uppercase mb-2">
                        Background Color / Gradient
                      </label>
                      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        @for (thm of themeOptions; track thm.id) {
                          <button
                            type="button"
                            (click)="selectTheme(thm.id, thm.hex)"
                            class="flex items-center justify-center gap-1.5 p-2 rounded-xl border text-xs font-bold transition cursor-pointer"
                            [ngClass]="
                              announcement().theme === thm.id
                                ? 'border-amber-400 bg-slate-800 text-white'
                                : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                            "
                          >
                            <span class="w-3 h-3 rounded-full shrink-0" [ngClass]="thm.dot"></span>
                            <span class="truncate">{{ thm.label }}</span>
                          </button>
                        }
                      </div>

                      @if (announcement().theme === 'custom') {
                        <div class="mt-3 p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center gap-3">
                          <input
                            type="color"
                            name="customBgColor"
                            [ngModel]="announcement().bgColor || '#f59e0b'"
                            (ngModelChange)="updateAnn('bgColor', $event)"
                            class="w-8 h-8 rounded-lg cursor-pointer border border-slate-700"
                          />
                          <input
                            type="text"
                            name="customBgHex"
                            [ngModel]="announcement().bgColor || '#f59e0b'"
                            (ngModelChange)="updateAnn('bgColor', $event)"
                            class="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-white font-mono text-xs"
                          />
                        </div>
                      }
                    </div>

                    <div>
                      <label class="block text-slate-400 text-xs font-semibold uppercase mb-2">Text Color</label>
                      <div class="flex flex-wrap items-center gap-2">
                        @for (clr of textColorOptions; track clr.id) {
                          <button
                            type="button"
                            (click)="updateAnn('textColor', clr.id)"
                            class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer"
                            [ngClass]="
                              (announcement().textColor || 'auto') === clr.id
                                ? 'border-amber-400 bg-slate-800 text-white font-bold'
                                : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                            "
                          >
                            <span class="w-2.5 h-2.5 rounded-full border border-slate-600" [ngClass]="clr.dot"></span>
                            <span>{{ clr.label }}</span>
                          </button>
                        }
                      </div>
                    </div>
                  </div>

                  <!-- Badge, Button, Destination -->
                  <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label class="block text-slate-400 font-semibold uppercase mb-1">Offer / Badge Label</label>
                      <input
                        type="text"
                        name="badge"
                        [ngModel]="announcement().badge"
                        (ngModelChange)="updateAnn('badge', $event)"
                        placeholder="e.g. SPECIAL OFFER"
                        class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                      />
                    </div>
                    <div>
                      <label class="block text-slate-400 font-semibold uppercase mb-1">Button / Action Text</label>
                      <input
                        type="text"
                        name="linkText"
                        [ngModel]="announcement().linkText"
                        (ngModelChange)="updateAnn('linkText', $event)"
                        placeholder="e.g. Claim Offer"
                        class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                      />
                    </div>
                    <div>
                      <label class="block text-slate-400 font-semibold uppercase mb-1">Action Link Destination</label>
                      <input
                        type="text"
                        name="linkUrl"
                        [ngModel]="announcement().linkUrl"
                        (ngModelChange)="updateAnn('linkUrl', $event)"
                        placeholder="/contact"
                        class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                      />
                    </div>
                  </div>

                  <div class="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800">
                    <div class="text-xs">
                      @if (announcementSavedMsg()) {
                        <span class="text-emerald-400 font-bold">
                          &#10003; Announcement updated in MySQL &amp; published to Firebase Cloud!
                        </span>
                      }
                    </div>
                    <button
                      type="submit"
                      [disabled]="savingAnnouncement()"
                      class="w-full sm:w-auto px-6 py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl transition text-xs cursor-pointer"
                    >
                      {{ savingAnnouncement() ? 'Saving...' : 'Publish Announcement' }}
                    </button>
                  </div>
                </form>
              </div>
            }

            <!-- ==================== TAB 4: SYSTEM & DATABASE ==================== -->
            @if (activeTab() === 'system') {
              <div class="bg-slate-900 rounded-2xl border border-slate-800 p-6 space-y-5">
                <div class="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <h3 class="font-bold text-white text-base">Spring Boot + MySQL + Firebase Architecture</h3>
                    <p class="text-xs text-slate-400">Dual-sync cloud &amp; relational storage engine</p>
                  </div>
                  <button
                    (click)="forceCloudSync()"
                    class="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs cursor-pointer"
                  >
                    Sync Firebase &rarr; MySQL
                  </button>
                </div>

                @if (health(); as h) {
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div class="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                      <div class="text-slate-400 uppercase font-bold">Backend Framework</div>
                      <div class="text-white font-bold text-sm">{{ h.backend }}</div>
                    </div>
                    <div class="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                      <div class="text-slate-400 uppercase font-bold">Relational Database</div>
                      <div class="text-emerald-400 font-bold text-sm">{{ h.database }}</div>
                    </div>
                    <div class="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                      <div class="text-slate-400 uppercase font-bold">Firebase Cloud Project</div>
                      <div class="text-amber-400 font-bold text-sm">{{ h.firebaseProject }} (Sync: {{ h.firebaseSyncEnabled ? 'ON' : 'OFF' }})</div>
                    </div>
                    <div class="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                      <div class="text-slate-400 uppercase font-bold">Live MySQL Records</div>
                      <div class="text-cyan-400 font-bold text-sm">{{ h.productCount }} Products &bull; {{ h.inquiryCount }} Inquiries</div>
                    </div>
                  </div>
                } @else {
                  <div class="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                    Could not reach Spring Boot <code>/api/health</code>. Ensure Spring Boot backend (port 8080) and MySQL 8.0 are running.
                  </div>
                }
              </div>
            }
          </main>
        </div>

        <!-- MODAL: ADD MANUAL LEAD -->
        @if (isAddLeadModalOpen()) {
          <div class="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <div class="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="text-base font-bold text-white">Add Manual Lead</h3>
                <button (click)="isAddLeadModalOpen.set(false)" class="text-slate-400 hover:text-white text-sm">X</button>
              </div>
              <form (ngSubmit)="handleAddManualLead()" class="space-y-3 text-xs">
                <input
                  type="text"
                  name="manualName"
                  required
                  [(ngModel)]="manualLead.name"
                  placeholder="Customer Name *"
                  class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                />
                <input
                  type="tel"
                  name="manualPhone"
                  required
                  [(ngModel)]="manualLead.phone"
                  placeholder="Mobile Number *"
                  class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                />
                <input
                  type="email"
                  name="manualEmail"
                  [(ngModel)]="manualLead.email"
                  placeholder="Email (optional)"
                  class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                />
                <input
                  type="text"
                  name="manualService"
                  [(ngModel)]="manualLead.service"
                  placeholder="Service"
                  class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                />
                <textarea
                  rows="3"
                  name="manualMessage"
                  [(ngModel)]="manualLead.message"
                  placeholder="Notes..."
                  class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                ></textarea>
                <div class="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    (click)="isAddLeadModalOpen.set(false)"
                    class="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-semibold"
                  >
                    Cancel
                  </button>
                  <button type="submit" class="px-4 py-2 bg-amber-500 text-slate-950 rounded-xl font-bold">
                    Save Lead
                  </button>
                </div>
              </form>
            </div>
          </div>
        }

        <!-- MODAL: ADD NEW PRODUCT (MATCHING SCREENSHOT 1) -->
        @if (isAddProductModalOpen()) {
          <div class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
            <div class="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4">
              <div class="flex items-start justify-between">
                <div>
                  <h3 class="text-base font-bold text-white">Add New Product to Catalog</h3>
                  <p class="text-xs text-slate-400">Item will appear in the public catalog and MySQL + Firebase DB.</p>
                </div>
                <button (click)="isAddProductModalOpen.set(false)" class="text-slate-400 hover:text-white text-sm">X</button>
              </div>

              <form (ngSubmit)="handleAddProduct()" class="space-y-3 text-xs">
                <div>
                  <label class="block text-slate-400 font-semibold uppercase mb-1">Product Name *</label>
                  <input
                    type="text"
                    name="prodName"
                    required
                    [(ngModel)]="newProd.name"
                    placeholder="e.g. CP PLUS 5MP Smart Color+ Bullet Camera"
                    class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                  />
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-slate-400 font-semibold uppercase mb-1">Category *</label>
                    <select
                      name="prodCategory"
                      [(ngModel)]="newProd.category"
                      class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                    >
                      <option value="cctv">CCTV Cameras</option>
                      <option value="nvr">NVR &amp; DVR</option>
                      <option value="power">Power Supply &amp; PoE</option>
                      <option value="cables">Cables &amp; Accessories</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-slate-400 font-semibold uppercase mb-1">Brand *</label>
                    <select
                      name="prodBrand"
                      [(ngModel)]="newProd.brand"
                      class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white"
                    >
                      <option value="CP Plus">CP Plus</option>
                      <option value="Hikvision">Hikvision</option>
                      <option value="Dahua">Dahua</option>
                      <option value="Trueview">Trueview</option>
                      <option value="Prama">Prama</option>
                      <option value="TP-Link">TP-Link</option>
                      <option value="D-Link">D-Link</option>
                      <option value="Finolex">Finolex</option>
                      
                    </select>
                  </div>
                </div>

                <div>
                  <label class="block text-slate-400 font-semibold uppercase mb-1">Product Description</label>
                  <textarea
                    rows="2"
                    name="prodDesc"
                    [(ngModel)]="newProd.description"
                    placeholder="Brief description of the product and its best use case..."
                    class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  ></textarea>
                </div>

                <div>
                  <label class="block text-slate-400 font-semibold uppercase mb-1">Technical Specifications (One Per Line)</label>
                  <textarea
                    rows="3"
                    name="prodSpecs"
                    [(ngModel)]="newProd.specsText"
                    placeholder="5MP Super HD Resolution&#10;Smart Color Night Vision (30m)&#10;IP67 Weatherproof Housing&#10;PoE Supported"
                    class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                  ></textarea>
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-slate-400 font-semibold uppercase mb-1">Badge / Tag (Optional)</label>
                    <input
                      type="text"
                      name="prodBadge"
                      [(ngModel)]="newProd.badge"
                      placeholder="New Arrival"
                      class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label class="block text-slate-400 font-semibold uppercase mb-1">Image Path (Optional)</label>
                    <input
                      type="text"
                      name="prodImage"
                      [(ngModel)]="newProd.image"
                      placeholder="e.g. /assets/cctv/cpdvr1.jpg"
                      class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                </div>

                <div class="flex justify-end gap-2 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    (click)="isAddProductModalOpen.set(false)"
                    class="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    class="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-bold cursor-pointer"
                  >
                    + Add Product to Catalog
                  </button>
                </div>
              </form>
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class RamDashboardComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private firebaseService = inject(FirebaseService);

  categories = CATEGORIES;
  brands = BRANDS;

  isAuthenticated = signal<boolean | null>(null);
  activeTab = signal<'leads' | 'products' | 'announcement' | 'system'>('leads');

  inquiries = signal<InquiryData[]>([]);
  loadingLeads = signal(true);
  leadSearch = signal('');
  leadStatusFilter = signal<string>('all');

  productsList = signal<Product[]>([]);
  productSearch = signal('');
  selectedProductCategory = signal('all');
  selectedProductBrand = signal('All');

  announcement = signal<AnnouncementConfig>({ ...DEFAULT_ANNOUNCEMENT });
  savingAnnouncement = signal(false);
  announcementSavedMsg = signal(false);

  health = signal<BackendHealth | null>(null);

  isAddLeadModalOpen = signal(false);
  manualLead = {
    name: '',
    phone: '',
    email: '',
    service: 'CCTV Installation',
    message: '',
  };

  isAddProductModalOpen = signal(false);
  newProd = {
    name: '',
    category: 'cctv',
    brand: 'CP Plus',
    description: '',
    specsText: '',
    badge: 'New Arrival',
    image: '',
  };

  leadFilters = [
    { id: 'all', label: 'All' },
    { id: 'new', label: 'New' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'contacted', label: 'Contacted' },
    { id: 'completed', label: 'Completed' },
  ];

  fontSizeOptions = [
    { id: 'xs', label: 'Small (12px)' },
    { id: 'sm', label: 'Standard (14px)' },
    { id: 'base', label: 'Medium (16px)' },
    { id: 'lg', label: 'Large (18px)' },
    { id: 'xl', label: 'XL (20px)' },
  ];

  fontFamilyOptions = [
    { id: 'sans', label: 'Clean Sans' },
    { id: 'serif', label: 'Classic Serif' },
    { id: 'mono', label: 'Modern Mono' },
  ];

  fontWeightOptions = [
    { id: 'normal', label: 'Regular (400)' },
    { id: 'semibold', label: 'Semi-Bold (600)' },
    { id: 'extrabold', label: 'Heavy (800)' },
  ];

  themeOptions = [
    { id: 'amber', label: 'Amber Gold', dot: 'bg-amber-500', hex: '#f59e0b' },
    { id: 'emerald', label: 'Emerald Green', dot: 'bg-emerald-500', hex: '#10b981' },
    { id: 'rose', label: 'Crimson Rose', dot: 'bg-rose-500', hex: '#e11d48' },
    { id: 'blue', label: 'Cyan Blue', dot: 'bg-cyan-500', hex: '#06b6d4' },
    { id: 'purple', label: 'Royal Purple', dot: 'bg-purple-600', hex: '#8b5cf6' },
    { id: 'orange', label: 'Sunset Orange', dot: 'bg-orange-500', hex: '#f97316' },
    { id: 'dark', label: 'Midnight Slate', dot: 'bg-slate-800', hex: '#1e293b' },
    { id: 'custom', label: 'Custom Color', dot: 'bg-gradient-to-r from-pink-500 to-amber-500', hex: '#f59e0b' },
  ];

  textColorOptions = [
    { id: 'auto', label: 'Auto (Contrast)', dot: 'bg-slate-400' },
    { id: '#ffffff', label: 'Pure White', dot: 'bg-white' },
    { id: '#020617', label: 'Deep Charcoal', dot: 'bg-slate-950' },
    { id: '#fbbf24', label: 'Amber Gold', dot: 'bg-amber-400' },
    { id: '#34d399', label: 'Emerald Mint', dot: 'bg-emerald-400' },
    { id: '#38bdf8', label: 'Sky Cyan', dot: 'bg-sky-400' },
  ];

  leadStats = computed(() => {
    const list = this.inquiries();
    const newCount = list.filter((i) => i.status === 'new').length;
    const completedCount = list.filter((i) => i.status === 'completed' || i.status === 'resolved').length;
    return { newCount, completedCount };
  });

  filteredInquiries = computed(() => {
    const q = this.leadSearch().trim().toLowerCase();
    const st = this.leadStatusFilter();
    return this.inquiries().filter((item) => {
      if (st !== 'all') {
        if (st === 'completed') {
          if (item.status !== 'completed' && item.status !== 'resolved') return false;
        } else if (item.status !== st) {
          return false;
        }
      }
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          (item.email || '').toLowerCase().includes(q) ||
          (item.service || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  });

  filteredProducts = computed(() => {
    const q = this.productSearch().trim().toLowerCase();
    const cat = this.selectedProductCategory();
    const brand = this.selectedProductBrand().toLowerCase();
    return this.productsList().filter((p) => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (brand !== 'all' && p.brand.toLowerCase() !== brand) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q)) return false;
      return true;
    });
  });

  private unsubAuth: (() => void) | null = null;
  private unsubAnn: (() => void) | null = null;

  ngOnInit(): void {
    const isCallback = this.firebaseService.isEmailApprovalCallback();
    if (isCallback) {
      // Immediately show the Security Gate so email-link callback handles approval on frame 1
      this.isAuthenticated.set(false);
      return;
    }

    const hasCookie = typeof document !== 'undefined' && document.cookie.includes('lavtech_admin_session=');
    if (hasCookie) {
      this.isAuthenticated.set(true);
      this.loadDashboardData();
      return;
    }

    this.unsubAuth = this.firebaseService.onAuthChange((user) => {
      if (user && user.email) {
        this.api.verifyEmailLinkLogin(user.uid, user.email).subscribe({
          next: (res) => {
            if (res.success) {
              this.isAuthenticated.set(true);
              this.loadDashboardData();
            } else {
              this.firebaseService.logout();
              this.isAuthenticated.set(false);
            }
          },
          error: (err) => {
            if (err?.status === 403) {
              this.firebaseService.logout();
              this.isAuthenticated.set(false);
            } else if (user.email?.toLowerCase() === 'lavtech25@gmail.com') {
              this.isAuthenticated.set(true);
              this.loadDashboardData();
            } else {
              this.isAuthenticated.set(false);
            }
          },
        });
      } else {
        this.isAuthenticated.set(false);
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubAuth?.();
    this.unsubAnn?.();
  }

  onAdminAuthenticated(): void {
    this.isAuthenticated.set(true);
    this.loadDashboardData();
  }

  async handleLogout(): Promise<void> {
    await this.firebaseService.logout();
    this.isAuthenticated.set(false);
  }

  private loadDashboardData(): void {
    this.fetchInquiries();
    this.fetchProducts();
    this.fetchAnnouncement();
    this.refreshHealth();

    if (!this.unsubAnn) {
      this.unsubAnn = this.firebaseService.listenToAnnouncement((cfg) => {
        this.announcement.set({ ...DEFAULT_ANNOUNCEMENT, ...cfg });
      });
    }
  }

  fetchInquiries(): void {
    this.loadingLeads.set(true);
    this.api.getInquiries().subscribe({
      next: (list) => {
        this.inquiries.set(list);
        this.loadingLeads.set(false);
      },
      error: () => this.loadingLeads.set(false),
    });
  }

  fetchProducts(): void {
    this.api.getProducts().subscribe({
      next: (list) => this.productsList.set(list),
    });
  }

  fetchAnnouncement(): void {
    this.api.getAnnouncement().subscribe({
      next: (cfg) => {
        if (cfg) this.announcement.set({ ...DEFAULT_ANNOUNCEMENT, ...cfg });
      },
    });
  }

  refreshHealth(): void {
    this.api.getHealth().subscribe({
      next: (h) => this.health.set(h),
      error: () => this.health.set(null),
    });
  }

  forceCloudSync(): void {
    this.api.forceCloudSync().subscribe({
      next: () => {
        this.fetchInquiries();
        this.refreshHealth();
      },
    });
  }

  handleStatusChange(id: string, newStatus: InquiryStatus): void {
    this.api.updateInquiryStatus(id, newStatus).subscribe({
      next: (res) => {
        if (res.success) {
          this.inquiries.update((list) => list.map((i) => (i.id === id ? { ...i, status: newStatus } : i)));
        }
      },
    });
  }

  handleDeleteInquiry(id: string): void {
    if (!confirm('Are you sure you want to delete this inquiry from MySQL & Firebase?')) return;
    this.api.deleteInquiry(id).subscribe({
      next: (res) => {
        if (res.success) {
          this.inquiries.update((list) => list.filter((i) => i.id !== id));
        }
      },
    });
  }

  handleAddManualLead(): void {
    if (!this.manualLead.name || !this.manualLead.phone) return;
    this.api
      .submitInquiry({
        ...this.manualLead,
        service: `[Manual] ${this.manualLead.service}`,
        message: this.manualLead.message || 'Walk-in or direct phone lead recorded from admin console.',
      })
      .subscribe({
        next: (res) => {
          if (res.success && res.inquiry) {
            this.inquiries.update((list) => [res.inquiry!, ...list]);
            this.isAddLeadModalOpen.set(false);
            this.manualLead = { name: '', phone: '', email: '', service: 'CCTV Installation', message: '' };
          }
        },
      });
  }

  handleAddProduct(): void {
    if (!this.newProd.name.trim()) return;
    const specs = this.newProd.specsText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    this.api
      .addProduct({
        name: this.newProd.name,
        category: this.newProd.category,
        brand: this.newProd.brand,
        description: this.newProd.description,
        specs: specs.length ? specs : ['Certified Genuine Hardware'],
        image: this.newProd.image,
        badge: this.newProd.badge,
      })
      .subscribe({
        next: (res) => {
          if (res.success && res.product) {
            this.productsList.update((list) => [res.product!, ...list]);
            this.isAddProductModalOpen.set(false);
            this.newProd = {
              name: '',
              category: 'cctv',
              brand: 'CP Plus',
              description: '',
              specsText: '',
              badge: 'New Arrival',
              image: '',
            };
          }
        },
      });
  }

  handleDeleteProduct(id: string): void {
    if (!confirm('Delete this product from MySQL & Firebase?')) return;
    this.api.deleteProduct(id).subscribe({
      next: (res) => {
        if (res.success) {
          this.productsList.update((list) => list.filter((p) => p.id !== id));
        }
      },
    });
  }

  updateAnn(field: keyof AnnouncementConfig, value: unknown): void {
    this.announcement.update((prev) => ({ ...prev, [field]: value }));
  }

  selectTheme(themeId: string, hex: string): void {
    this.announcement.update((prev) => ({ ...prev, theme: themeId, bgColor: hex }));
  }

  applyPresetMessageOnly(): void {
    this.announcement.update((prev) => ({ ...prev, badge: '', linkText: '', linkUrl: '' }));
  }

  applyPresetOfferButton(): void {
    this.announcement.update((prev) => ({
      ...prev,
      badge: 'SPECIAL OFFER',
      linkText: 'Claim Offer',
      linkUrl: '/contact',
    }));
  }

  handleSaveAnnouncement(): void {
    this.savingAnnouncement.set(true);
    this.announcementSavedMsg.set(false);
    this.api.saveAnnouncement(this.announcement()).subscribe({
      next: (res) => {
        this.savingAnnouncement.set(false);
        if (res.success) {
          this.announcementSavedMsg.set(true);
          setTimeout(() => this.announcementSavedMsg.set(false), 4000);
        }
      },
      error: () => this.savingAnnouncement.set(false),
    });
  }

  handleExportCsv(): void {
    const list = this.inquiries();
    if (!list.length) return;
    const headers = ['ID', 'Date', 'Status', 'Name', 'Phone', 'Email', 'Service', 'Message'];
    const rows = list.map((inq) => [
      inq.id,
      inq.createdAt,
      inq.status,
      `"${(inq.name || '').replace(/"/g, '""')}"`,
      `"${inq.phone || ''}"`,
      `"${inq.email || ''}"`,
      `"${inq.service || ''}"`,
      `"${(inq.message || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lavtech-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  formatDate(iso?: string): string {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  }

  getThemeClass(theme: string): string {
    const map: Record<string, string> = {
      amber: 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950',
      emerald: 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-600 text-white',
      rose: 'bg-gradient-to-r from-rose-600 via-rose-500 to-rose-600 text-white',
      blue: 'bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600 text-white',
      purple: 'bg-gradient-to-r from-purple-700 via-indigo-600 to-purple-700 text-white',
      orange: 'bg-gradient-to-r from-orange-600 via-amber-500 to-orange-600 text-white',
      dark: 'bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-amber-400',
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
      mono: 'font-mono',
    };
    return map[family || 'sans'] || 'font-sans';
  }

  getFontWeightClass(weight?: string): string {
    const map: Record<string, string> = {
      normal: 'font-normal',
      semibold: 'font-semibold',
      extrabold: 'font-extrabold',
    };
    return map[weight || 'semibold'] || 'font-semibold';
  }
}

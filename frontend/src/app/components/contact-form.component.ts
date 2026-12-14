import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
      <h3 class="text-xl font-bold text-slate-900 mb-2">Request a Free Quote &amp; Inquiry</h3>
      <p class="text-sm text-slate-600 mb-6">
        Fill out the form below to receive a custom quote for CCTV setup, NVR/DVR installation, power supplies, or repair services.
      </p>

      @if (status(); as st) {
        <div
          class="p-4 rounded-xl mb-6 flex items-start gap-3"
          [ngClass]="
            st.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          "
        >
          <span class="text-sm font-medium">{{ st.message }}</span>
        </div>
      }

      <form (ngSubmit)="handleSubmit()" class="space-y-4">
        <div>
          <label for="name" class="block text-xs font-semibold text-slate-700 uppercase mb-1">
            Full Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            placeholder="e.g. Rahul Sharma"
            [(ngModel)]="formData.name"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm text-slate-900"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="phone" class="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Mobile Number *
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              required
              placeholder="e.g. 9421637911"
              [(ngModel)]="formData.phone"
              class="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm text-slate-900"
            />
          </div>

          <div>
            <label for="email" class="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Email Address (Optional)
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="e.g. rahul@example.com"
              [(ngModel)]="formData.email"
              class="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm text-slate-900"
            />
          </div>
        </div>

        <div>
          <label for="service" class="block text-xs font-semibold text-slate-700 uppercase mb-1">
            Service / Hardware Needed
          </label>
          <select
            id="service"
            name="service"
            [(ngModel)]="formData.service"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm text-slate-900 bg-white"
          >
            <option value="CCTV Installation">CCTV Installation</option>
            <option value="NVR / DVR Recording System">NVR / DVR Recording System</option>
            <option value="PoE Switches & Power Supplies">PoE Switches &amp; Power Supplies</option>
            <option value="Network Cabling & Connectors">Network Cabling &amp; Connectors</option>
            <option value="Electronics Repair & Maintenance">Electronics Repair &amp; Maintenance</option>
            <option value="Site Security Survey">Site Security Survey</option>
          </select>
        </div>

        <div>
          <label for="message" class="block text-xs font-semibold text-slate-700 uppercase mb-1">
            Property Details &amp; Message
          </label>
          <textarea
            id="message"
            name="message"
            rows="4"
            placeholder="Share your location, number of cameras needed, or repair requirement..."
            [(ngModel)]="formData.message"
            class="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm text-slate-900"
          ></textarea>
        </div>

        <button
          type="submit"
          [disabled]="loading()"
          class="w-full py-3.5 px-6 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold rounded-xl text-sm transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          @if (loading()) {
            <span>Submitting Inquiry...</span>
          } @else {
            <span>Submit Free Inquiry</span>
          }
        </button>
      </form>
    </div>
  `,
})
export class ContactFormComponent {
  private api = inject(ApiService);

  formData = {
    name: '',
    email: '',
    phone: '',
    service: 'CCTV Installation',
    message: '',
  };

  loading = signal(false);
  status = signal<{ type: 'success' | 'error'; message: string } | null>(null);

  handleSubmit(): void {
    if (!this.formData.name.trim() || !this.formData.phone.trim()) {
      this.status.set({ type: 'error', message: 'Full Name and Mobile Number are required.' });
      return;
    }

    this.loading.set(true);
    this.status.set(null);

    this.api.submitInquiry(this.formData).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          this.status.set({
            type: 'success',
            message: 'Thank you! Your inquiry has been saved to MySQL & synced with Lav Tech Cloud. We will contact you shortly.',
          });
          this.formData = {
            name: '',
            email: '',
            phone: '',
            service: 'CCTV Installation',
            message: '',
          };
        } else {
          this.status.set({
            type: 'error',
            message: res.error || 'Failed to submit inquiry. Please call us directly.',
          });
        }
      },
      error: () => {
        this.loading.set(false);
        this.status.set({
          type: 'error',
          message: 'Backend unavailable or network error. Please call +91-9421637911 or reach out via WhatsApp.',
        });
      },
    });
  }
}

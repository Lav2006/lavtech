import { Component } from '@angular/core';
import { ContactFormComponent } from '../components/contact-form.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ContactFormComponent],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-12">
      <div class="text-center max-w-2xl mx-auto space-y-3">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 text-xs font-bold uppercase tracking-wider">
          <span>Get in Touch</span>
        </div>
        <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Contact Lav Tech
        </h1>
        <p class="text-sm sm:text-base text-slate-600">
          Have questions about CCTV camera setups, pricing, or looking for an on-site installation estimate in Savda? Reach out directly.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-7">
          <app-contact-form />
        </div>

        <div class="lg:col-span-5 space-y-6">
          <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <h3 class="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Direct Contact Information
            </h3>

            <div class="space-y-5">
              <div>
                <span class="text-xs font-semibold text-slate-500 uppercase block">Phone / Mobile</span>
                <a href="tel:+919421637911" class="text-base font-bold text-slate-900 hover:text-amber-600 transition">
                  +91-9421637911
                </a>
                <p class="text-xs text-slate-500 mt-0.5">Direct line to Lav Hemant Jawale</p>
              </div>

              <div>
                <span class="text-xs font-semibold text-slate-500 uppercase block">Email Address</span>
                <a href="mailto:lavtech25@gmail.com" class="text-base font-bold text-slate-900 hover:text-amber-600 transition">
                  lavtech25&#64;gmail.com
                </a>
                <p class="text-xs text-slate-500 mt-0.5">Replies within 24 business hours</p>
              </div>

              <div>
                <span class="text-xs font-semibold text-slate-500 uppercase block">Location &amp; Service Area</span>
                <p class="text-base font-bold text-slate-900">Savda, Maharashtra, India</p>
                <p class="text-xs text-slate-500 mt-0.5">Covering Savda, Raver, Faizpur, and nearby locations</p>
              </div>

              <div>
                <span class="text-xs font-semibold text-slate-500 uppercase block">Business Hours</span>
                <p class="text-sm font-bold text-slate-900">Monday - Saturday</p>
                <p class="text-xs text-slate-600">9:00 AM - 7:00 PM</p>
                <p class="text-xs text-amber-600 font-semibold mt-1">Closed on Sundays</p>
              </div>
            </div>
          </div>

          <div class="bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-2xl p-6 shadow-md flex items-center justify-between gap-4">
            <div>
              <h4 class="font-bold text-lg">Instant WhatsApp Chat</h4>
              <p class="text-xs text-emerald-100 mt-1">
                Share photos of your property or camera placement for immediate advice.
              </p>
            </div>
            <a
              href="https://wa.me/919421637911?text=Hi%20Lav%20Tech,%20I%20would%20like%20to%20consult%20about%20CCTV%20installation."
              target="_blank"
              rel="noopener noreferrer"
              class="px-4 py-2.5 bg-white text-emerald-700 font-bold text-xs rounded-xl hover:bg-emerald-50 transition shadow-sm shrink-0"
            >
              Chat Now
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ContactComponent {}

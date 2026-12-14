import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 space-y-16">
      <div class="text-center max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 text-xs font-bold uppercase tracking-wider">
          <span>About Lav Tech</span>
        </div>
        <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
          Dedicated to Securing Homes &amp; Businesses Across Maharashtra
        </h1>
        <p class="text-base text-slate-600 leading-relaxed">
          Lav Tech was founded to bring top-tier security surveillance hardware, professional installations, and fast electronics repair directly to homes, businesses, and commercial spaces across Maharashtra.
        </p>
      </div>

      <!-- Founder Profile Card -->
      <div class="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-4 flex justify-center">
            <div class="relative w-64 h-64 sm:w-72 sm:h-72 rounded-3xl overflow-hidden border-4 border-amber-400 shadow-xl">
              <img src="/assets/owner.jpg" alt="Lav Hemant Jawale" class="w-full h-full object-cover" />
            </div>
          </div>

          <div class="lg:col-span-8 space-y-5 text-center lg:text-left">
            <div>
              <span class="text-xs font-bold text-amber-600 uppercase tracking-widest">Owner &amp; Founder</span>
              <h2 class="text-3xl font-extrabold text-slate-900 mt-1">Lav Hemant Jawale</h2>
              <p class="text-sm text-slate-500 font-medium">Lav Tech Security Solutions</p>
            </div>

            <p class="text-slate-600 leading-relaxed text-base">
              &ldquo;Hii, I am <strong>Lav Hemant Jawale</strong>, Owner of Lav Tech. We provide best and quick service for CCTV, electronics repair, and networking. Starting Lav Tech, my aim has always been to deliver reliable electronic solutions, fast turnaround, and friendly on-ground support to all our clients across Maharashtra.&rdquo;
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm text-slate-700">
              <div class="flex items-center gap-2"><span class="text-emerald-600 font-bold">&#10003;</span><span>Certified CCTV System Setup</span></div>
              <div class="flex items-center gap-2"><span class="text-emerald-600 font-bold">&#10003;</span><span>NVR/DVR Configuration &amp; Networking</span></div>
              <div class="flex items-center gap-2"><span class="text-emerald-600 font-bold">&#10003;</span><span>Component-Level Electronics Repair</span></div>
              <div class="flex items-center gap-2"><span class="text-emerald-600 font-bold">&#10003;</span><span>Genuine Hardware Sourcing</span></div>
            </div>

            <div class="pt-4 flex flex-wrap gap-3 justify-center lg:justify-start">
              <a
                href="tel:+919421637911"
                class="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-sm transition shadow-sm"
              >
                Call Lav Directly: +91-9421637911
              </a>
              <a
                routerLink="/contact"
                class="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-sm transition"
              >
                Book a Consultation
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Mission & Values -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div class="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 class="text-xl font-bold text-slate-900">Our Mission</h3>
          <p class="text-sm text-slate-600 leading-relaxed">
            To deliver reliable electronic solutions and excellent customer service and ensure every client feels safe and supported.
          </p>
        </div>
        <div class="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 class="text-xl font-bold text-slate-900">Quality Commitment</h3>
          <p class="text-sm text-slate-600 leading-relaxed">
            We use only 100% genuine cameras from trusted manufacturers like CP Plus, Hikvision, and Dahua, coupled with heavy-duty pure copper cables and certified power supplies.
          </p>
        </div>
        <div class="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 class="text-xl font-bold text-slate-900">Prompt Local Support</h3>
          <p class="text-sm text-slate-600 leading-relaxed">
            Unlike distant vendors, our dedicated technical team ensures we resolve video outages, connection issues, and storage upgrades without delay.
          </p>
        </div>
      </div>
    </div>
  `,
})
export class AboutComponent {}

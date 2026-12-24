import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Play, Shield, MapPin, BarChart3, Cloud, Landmark, Sparkles } from 'lucide-react';

const ASSET_BASE = '/assets/kdk_enviro_website_assets';

const services = [
  { title: 'Dashboard', desc: 'Operational overview and key metrics', icon: `${ASSET_BASE}/svg_icons/dashboard.svg` },
  { title: 'Live Tracking', desc: 'Real-time field team and vehicle tracking', icon: `${ASSET_BASE}/svg_icons/live-tracking.svg` },
  { title: 'Ward Monitor', desc: 'Ward-wise operations and performance', icon: `${ASSET_BASE}/svg_icons/ward-monitor.svg` },
  { title: 'Reports', desc: 'Collections, attendance, complaints and more', icon: `${ASSET_BASE}/svg_icons/reports.svg` },
  { title: 'Employees (HRMS)', desc: 'Manage workforce, roles and profiles', icon: `${ASSET_BASE}/svg_icons/employees.svg` },
  { title: 'Designations', desc: 'Define roles and organizational structure', icon: `${ASSET_BASE}/svg_icons/designations.svg` },
  { title: 'Attendance', desc: 'Field & office attendance tracking', icon: `${ASSET_BASE}/svg_icons/attendance.svg` },
  { title: 'Leave Requests', desc: 'Employee leave management', icon: `${ASSET_BASE}/svg_icons/leave-requests.svg` },
  { title: 'Routes (KML)', desc: 'Plan, assign and optimize collection routes', icon: `${ASSET_BASE}/svg_icons/routes-kml.svg` },
  { title: 'Complaints', desc: 'Register, assign and track citizen complaints', icon: `${ASSET_BASE}/svg_icons/complaints.svg` },
  { title: 'House Collection', desc: 'Track door-to-door waste collection', icon: `${ASSET_BASE}/svg_icons/house-collection.svg` },
];

export function LandingPage() {
  const [contactForm, setContactForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  return (
    <div className="min-h-screen scroll-smooth bg-[#F6FAF6] text-[#111827] font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-[#E5EDE5]">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <Link to="/" className="flex items-center">
            <img src="/assets/kdk-logo.jpg" alt="KDK Enviro Private Limited" className="h-11 w-auto object-contain" />
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#374151]">
            <a href="#top" className="px-3 py-1 rounded-full bg-[#DCFCE7] text-[#166534] font-semibold">Home</a>
            <a href="#services" className="hover:text-[#166534]">Services</a>
            <a href="#why-us" className="hover:text-[#166534]">Features</a>
            <a href="#preview" className="hover:text-[#166534]">Platform</a>
            <a href="#pricing" className="hover:text-[#166534]">Pricing</a>
            
            <a href="#contact" className="hover:text-[#166534]">Contact</a>
            <a href="mailto:sales@kdkenviro.in" className="hover:text-[#166534]">sales@kdkenviro.in</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-full border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] text-sm font-semibold text-[#111827] transition-colors"
            >
              Login
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#166534] hover:bg-[#14532D] text-white text-sm font-semibold shadow-sm transition-colors"
            >
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="top"
        className="w-full bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/assets/hero-custom.jpg')" }}
      >
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4 space-y-4">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#DCFCE7] text-[#166534] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> SWM &amp; Urban Operations Platform
          </span>
          <h1 className="text-3xl md:text-4xl lg:text-[34px] font-extrabold tracking-tight leading-[1.15] text-[#0F172A]">
            A Complete Digital Platform for Solid Waste Management <span className="text-[#166534]">&amp; Urban Operations</span>
          </h1>
          <p className="text-[#4B5563] text-base leading-relaxed">
            Manage field teams, routes, collection, complaints, assets, user charges and HRMS - all in one integrated platform for cleaner and smarter cities.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#166534] hover:bg-[#14532D] text-white font-semibold text-sm shadow-md transition-all"
            >
              Request a Demo <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#preview"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-[#D1D5DB] hover:bg-[#F9FAFB] text-[#111827] font-semibold text-sm transition-all"
            >
              <Play className="w-4 h-4 text-[#166534]" /> Watch Overview
            </a>
          </div>
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-medium text-[#374151]">
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> End-to-end Operations</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Real-time Tracking</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#16A34A]" /> Scalable &amp; Secure</span>
          </div>
        </div>

          <div className="lg:col-span-8" />
        </div>
      </section>

      {/* 4-Column Highlights */}
      <section className="max-w-7xl mx-auto px-6 pb-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: Shield, title: 'Integrated SWM & HRMS', desc: 'Operations and workforce together' },
            { icon: MapPin, title: 'Real-time Field Tracking', desc: 'Monitor teams and assets live' },
            { icon: BarChart3, title: 'Data-Driven Operations', desc: 'Reports for better decisions' },
            { icon: Cloud, title: 'Cloud Based & Secure', desc: 'Reliable, scalable and always available' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white rounded-2xl p-4 border border-[#E5EDE5] shadow-sm flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#DCFCE7] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#166534]" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#111827]">{item.title}</h3>
                  <p className="text-xs text-[#6B7280]">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Our Services */}
      <section id="services" className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#16A34A]">Our Services</span>
            <h2 className="text-3xl font-extrabold text-[#0F172A] leading-tight">
              All Your Urban Operations <span className="text-[#166534]">in One Platform</span>
            </h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              A unified suite to manage solid waste, field operations, complaints, user charges and human resources efficiently.
            </p>
          </div>
          <div className="lg:col-span-8 grid sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {services.map((s) => (
              <div key={s.title} className="bg-white rounded-2xl p-4 border border-[#E5EDE5] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex items-start gap-3">
                <img src={s.icon} alt={s.title} className="w-9 h-9 rounded-lg bg-[#F0FDF4] p-1.5 shrink-0" />
                <div>
                  <h3 className="font-bold text-sm text-[#111827]">{s.title}</h3>
                  <p className="text-xs text-[#6B7280] mt-0.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose KDK Enviro */}
      <section id="why-us" className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-[#EAF5EA] rounded-3xl p-8 border border-[#D1E7D1]">
          <h2 className="text-2xl font-extrabold text-center text-[#0F172A] mb-6">Why Choose KDK Enviro Platform</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { title: 'Operational Efficiency', desc: 'Streamline collection, workforce and field operations.' },
              { title: 'Better Monitoring', desc: 'Real-time tracking and ward-level insights.' },
              { title: 'Transparency', desc: 'Track collections, complaints and user charges.' },
              { title: 'Revenue Management', desc: 'Manage user charges, bills and payments digitally.' },
              { title: 'Scalable & Flexible', desc: 'Suitable for municipalities, ULBs and smart cities.' },
            ].map((b) => (
              <div key={b.title} className="bg-white/90 rounded-2xl p-4 border border-white shadow-sm">
                <h3 className="font-bold text-sm text-[#14532D]">{b.title}</h3>
                <p className="text-xs text-[#4B5563] mt-1">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-6 py-10 text-center">
        <h2 className="text-2xl font-extrabold text-[#0F172A]">How It Works</h2>
        <p className="text-sm text-[#6B7280] mt-1 mb-8">Get started in just four simple steps.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { step: '1. Create Your Account', desc: 'Set up your organization in minutes.' },
            { step: '2. Configure Operations', desc: 'Add wards, routes, teams and collection plans.' },
            { step: '3. Onboard Your Team', desc: 'Add employees and assign roles.' },
            { step: '4. Go Live', desc: 'Track, manage and optimize your operations in real time.' },
          ].map((item, idx) => (
            <div key={item.step} className="bg-white rounded-2xl p-6 border border-[#E5EDE5] shadow-sm">
              <div className="w-10 h-10 rounded-full bg-[#16A34A] text-white font-bold flex items-center justify-center mx-auto mb-3">
                {idx + 1}
              </div>
              <h3 className="font-bold text-sm text-[#111827]">{item.step}</h3>
              <p className="text-xs text-[#6B7280] mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Platform Preview */}
      <section id="preview" className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#16A34A]">Platform Preview</span>
            <h2 className="text-2xl font-extrabold text-[#0F172A]">See the Platform in Action</h2>
            <p className="text-sm text-[#6B7280]">A closer look at the KDK Enviro SWM platform and its key modules.</p>
          </div>
          <Link to="/login" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-[#D1D5DB] text-sm font-semibold text-[#111827] hover:bg-[#F9FAFB]">
            <Play className="w-4 h-4 text-[#166534]" /> Open Live Portal
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { img: `/assets/preview-tracking.jpg`, title: 'Live Tracking', desc: 'Track vehicles and field teams in real time.' },
            { img: `/assets/preview-ward.jpg`, title: 'Ward Monitor', desc: 'Monitor ward-wise collection and performance.' },
            { img: `/assets/preview-reports.jpg`, title: 'Reports & Analytics', desc: 'Get detailed insights and operational reports.' },
          ].map((p) => (
            <div key={p.title} className="bg-white rounded-2xl overflow-hidden border border-[#E5EDE5] shadow-sm">
              <img src={p.img} alt={p.title} className="w-full h-48 object-cover border-b border-[#E5EDE5]" />
              <div className="p-4">
                <h3 className="font-bold text-sm text-[#111827]">{p.title}</h3>
                <p className="text-xs text-[#6B7280] mt-0.5">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Ideal For */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-xl font-extrabold text-[#0F172A] mb-4">Built for Urban Local Bodies and Smart City Operations</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: 'Municipal Corporations', desc: 'City-wide SWM and operations' },
            { title: 'Nagar Nigams', desc: 'Ward management and monitoring' },
            { title: 'Municipal Councils', desc: 'Collection and citizen services' },
            { title: 'Smart Cities', desc: 'Integrated and digital operations' },
          ].map((i) => (
            <div key={i.title} className="bg-white rounded-2xl p-5 border border-[#E5EDE5] shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] flex items-center justify-center shrink-0">
                <Landmark className="w-5 h-5 text-[#166534]" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#111827]">{i.title}</h3>
                <p className="text-xs text-[#6B7280]">{i.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Banner */}
      <section id="pricing" className="max-w-7xl mx-auto px-6 py-8">
        <div className="rounded-3xl bg-gradient-to-r from-[#14532D] to-[#16A34A] text-white p-8 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-lg">
          <div>
            <h2 className="text-2xl font-extrabold">Simple &amp; Flexible Pricing</h2>
            <p className="text-sm text-white/85 mt-1">Choose a plan that fits your organization's size and requirements.</p>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-xs font-medium">
            <span>? All core modules (SWM + HRMS)</span>
            <span>? Training &amp; onboarding</span>
            <span>? Role-based access</span>
            <span>? Ongoing support</span>
            <span>? Cloud deployment</span>
            <span>? Customization (optional)</span>
          </div>
          <Link to="/login" className="px-6 py-3 rounded-full bg-white text-[#14532D] font-bold text-sm hover:bg-[#F0FDF4] shrink-0">
            Get Pricing Details ?
          </Link>
        </div>
      </section>

      {/* Contact Section & Form */}
      <section id="contact" className="max-w-7xl mx-auto px-6 py-10">
        <div className="bg-white rounded-3xl border border-[#E5EDE5] shadow-sm p-8 grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#16A34A]">Contact Us</span>
            <h2 className="text-2xl font-extrabold text-[#0F172A]">Get in Touch with KDK Enviro</h2>
            <p className="text-sm text-[#4B5563]">
              Have questions about SWM &amp; HRMS deployment, pricing, or a live demo? Reach out to our team.
            </p>
            <div className="space-y-2 text-sm text-[#374151] pt-2">
              <p><strong>Phone:</strong> +919870108184, +919203871011</p>
              <p><strong>Email:</strong> <a href="mailto:sales@kdkenviro.in" className="text-[#166534] hover:underline">sales@kdkenviro.in</a></p>
              <p><strong>Registered Address:</strong> HN. 339, LIG Sec-10 S V, Avas Vikas Colony, Sadar, Agra, Uttar Pradesh 282007</p>
            </div>
          </div>
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="p-6 rounded-2xl bg-[#DCFCE7] text-[#166534] font-semibold text-sm">
                Thank you for contacting KDK Enviro! Our team will reach out to you shortly.
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
                className="grid sm:grid-cols-2 gap-4"
              >
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="px-4 py-2.5 rounded-xl border border-[#D1D5DB] text-sm outline-none focus:border-[#166534]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={contactForm.phone}
                  onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                  className="px-4 py-2.5 rounded-xl border border-[#D1D5DB] text-sm outline-none focus:border-[#166534]"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-[#D1D5DB] text-sm outline-none focus:border-[#166534]"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="Your Message / Requirement"
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-[#D1D5DB] text-sm outline-none focus:border-[#166534]"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 px-6 py-3 rounded-full bg-[#166534] hover:bg-[#14532D] text-white font-semibold text-sm transition-colors"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0F2E1A] text-white mt-10">
        <div className="max-w-7xl mx-auto px-6 py-10 grid md:grid-cols-4 gap-8 text-sm">
          <div>
            <div className="font-extrabold text-lg">KDK ENVIRO PRIVATE LIMITED</div>
            <p className="text-white/70 text-xs mt-2">
              A technology-driven company building smart, clean and sustainable urban environments.
            </p>
          </div>
          <div>
            <div className="font-bold mb-2">Platform</div>
            <ul className="space-y-1 text-xs text-white/75">
              <li><a href="#services">Modules</a></li>
              <li><a href="#why-us">Features</a></li>
              <li><a href="#pricing">Pricing</a></li>
            </ul>
          </div>
          <div>
            <div className="font-bold mb-2">Citizen Services</div>
            <ul className="space-y-1 text-xs text-white/75">
              <li><Link to="/public-bill">Pay User Charge Bill</Link></li>
              <li><Link to="/public-complaint">Register Complaint</Link></li>
              <li><Link to="/kiosk-feedback">Kiosk Feedback</Link></li>
            </ul>
          </div>
          <div>
            <div className="font-bold mb-2">Get in Touch</div>
            <p className="text-xs text-white/75">+919870108184, +919203871011</p>
            <p className="text-xs text-white/75 mt-1"><a href="mailto:sales@kdkenviro.in" className="hover:underline">sales@kdkenviro.in</a></p>
            <p className="text-xs text-white/75 mt-1">info@kdkenviro.com</p>
            <div className="flex gap-2 mt-3">
              <a href="https://wa.me/919870108184" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-full bg-[#25D366] text-white text-xs font-semibold hover:opacity-90">WhatsApp</a>
              <a href="tel:+919203871011" className="px-3 py-1.5 rounded-full bg-white text-[#14532D] text-xs font-semibold hover:bg-[#F0FDF4]">Call Now</a>
            </div>
            <p className="text-xs text-white/75 mt-1">HN. 339, LIG Sec-10 S V, Avas Vikas Colony, Sadar, Agra, Uttar Pradesh 282007</p>
          </div>
        </div>
        <div className="border-t border-white/10 text-center py-4 text-xs text-white/60">
          © 2026 KDK Enviro Private Limited. All rights reserved.
        </div>
      </footer>
      {/* Floating WhatsApp & Call Buttons */}
      <div className="fixed bottom-20 right-5 z-40 flex flex-col gap-2.5">
        <a
          href="https://wa.me/919870108184"
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2.5 rounded-full bg-[#25D366] text-white text-sm font-semibold shadow-lg hover:scale-105 transition-transform text-center"
        >
          WhatsApp: 9870108184
        </a>
        <a
          href="tel:+919203871011"
          className="px-4 py-2.5 rounded-full bg-[#166534] text-white text-sm font-semibold shadow-lg hover:scale-105 transition-transform text-center"
        >
          Call: 9203871011
        </a>
      </div>
    </div>
  );
}

export default LandingPage;

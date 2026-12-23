import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, MapPin, FileText, MessageSquare, Sparkles } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EEF2F6] via-[#F6F8FB] to-[#E8EEF5] text-[#111827] font-sans">
      {/* Top Navbar */}
      <header className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#3B82F6] to-[#EC4899] flex items-center justify-center text-white font-bold shadow-md">
            K
          </div>
          <span className="text-xl font-bold tracking-tight">KDK Enviro</span>
        </div>
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#4B5563]">
          <Link to="/public-bill" className="hover:text-[#111827] transition-colors">Pay Bill</Link>
          <Link to="/public-complaint" className="hover:text-[#111827] transition-colors">Complaints</Link>
          <Link to="/kiosk-feedback" className="hover:text-[#111827] transition-colors">Feedback</Link>
        </nav>
        <Link
          to="/login"
          className="px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-md shadow-blue-500/20 transition-all"
        >
          Portal Login
        </Link>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 pt-8 pb-16 space-y-10">
        <section className="rounded-[32px] bg-white/80 backdrop-blur-xl border border-white shadow-[0_20px_60px_rgba(15,23,42,0.08)] p-8 md:p-12 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFF6FF] text-[#2563EB] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Smart Solid Waste Management
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.1] text-[#0F172A]">
              Clean Cities.<br />Smart Operations.
            </h1>
            <p className="text-[#475569] text-base md:text-lg leading-relaxed">
              Unified attendance, live GPS fleet tracking, door-to-door collection, MRF analytics, and citizen services in one modern platform.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm shadow-lg shadow-blue-500/25 transition-all"
              >
                Open Portal <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/public-bill"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FDE68A]/70 hover:bg-[#FDE68A] text-[#92400E] font-semibold text-sm transition-all"
              >
                Check Bill
              </Link>
              <Link
                to="/public-complaint"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#334155] font-semibold text-sm transition-all"
              >
                File Complaint
              </Link>
            </div>
          </div>

          {/* Pastel Glass Visual Card */}
          <div className="relative h-72 md:h-96 rounded-[28px] bg-gradient-to-br from-[#FBCFE8] via-[#FDE68A]/70 to-[#93C5FD] p-6 flex flex-col justify-between shadow-inner overflow-hidden">
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/40 blur-2xl" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-[#818CF8]/30 blur-2xl" />
            <div className="relative z-10 flex justify-between items-center">
              <span className="px-3 py-1 rounded-full bg-white/70 backdrop-blur text-xs font-semibold text-[#1E293B]">
                Live Operations
              </span>
              <span className="w-3 h-3 rounded-full bg-[#10B981] ring-4 ring-white/50" />
            </div>
            <div className="relative z-10 bg-white/75 backdrop-blur-md rounded-2xl p-5 border border-white/80 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">KDK Enviro SWM</p>
              <p className="text-2xl font-bold text-[#0F172A] mt-1">100% Digital Ward Tracking</p>
              <p className="text-sm text-[#475569] mt-1">Real-time attendance, routes, billing &amp; citizen feedback.</p>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="grid md:grid-cols-4 gap-5">
          {[
            { title: 'Staff & Attendance', desc: 'Selfie check-in, leave & shift tracking', icon: ShieldCheck, bg: 'from-[#A5F3FC]/60 to-[#E0F2FE]/80', to: '/login' },
            { title: 'Live GPS Tracking', desc: 'Monitor collection vehicles & routes', icon: MapPin, bg: 'from-[#FBCFE8]/60 to-[#FCE7F3]/80', to: '/login' },
            { title: 'Citizen Billing', desc: 'Instant property bill lookup & receipts', icon: FileText, bg: 'from-[#BFDBFE]/70 to-[#DBEAFE]/80', to: '/public-bill' },
            { title: 'Public Feedback', desc: 'Complaints & toilet kiosk ratings', icon: MessageSquare, bg: 'from-[#DDD6FE]/60 to-[#EDE9FE]/80', to: '/kiosk-feedback' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className={`rounded-3xl bg-gradient-to-br ${item.bg} backdrop-blur-md border border-white/80 p-6 shadow-sm hover:shadow-md transition-all group`}
              >
                <div className="w-11 h-11 rounded-2xl bg-white/90 flex items-center justify-center shadow-sm mb-4 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5 text-[#2563EB]" />
                </div>
                <h3 className="font-bold text-[#0F172A]">{item.title}</h3>
                <p className="text-sm text-[#475569] mt-1">{item.desc}</p>
              </Link>
            );
          })}
        </section>
      </main>
    </div>
  );
}

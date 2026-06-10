import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle, Shield, Sparkles, Smartphone, BarChart3, Users, ArrowRight, Menu, X } from 'lucide-react';

const featureHighlights = [
  {
    icon: Shield,
    title: 'Regulator-Ready Controls',
    description: 'Encryption, audit trails, and role-based approvals designed for NMC inspections.',
  },
  {
    icon: BarChart3,
    title: 'Competency Intelligence',
    description: 'Live dashboards surface gaps, longitudinal progress, and department risk alerts.',
  },
  {
    icon: Users,
    title: 'Unified Workflows',
    description: 'Students, faculty, HODs, and admin teams work inside one orchestrated workspace.',
  },
];

const roleCards = [
  {
    badge: 'Student cockpit',
    title: 'Structured logging with AI nudges and media evidence capture.',
    bullets: ['Voice + camera uploads', 'Draft & submit states', 'Competency-linked templates'],
  },
  {
    badge: 'Faculty validation',
    title: 'Priority queues, one-click approvals, and contextual recommendations.',
    bullets: ['Decision analytics', 'Escalate to HOD', 'Bulk feedback actions'],
  },
  {
    badge: 'Leadership & QA',
    title: 'Cross-campus compliance, export-ready dossiers, and inspection mode.',
    bullets: ['Multi-tenant oversight', 'Role-based alerts', 'Audit-grade exports'],
  },
];

const metrics = [
  { label: 'Institutions live', value: '22+' },
  { label: 'Logs validated', value: '48k+' },
  { label: 'Review SLA', value: '< 12 hrs' },
];

const LandingPage: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const goToLogin = (event?: React.MouseEvent) => {
    event?.preventDefault();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#050517] text-white font-['Space_Grotesk',sans-serif]">
      <div className="pointer-events-none fixed inset-0 opacity-60 [background:radial-gradient(circle_at_top,_rgba(18,96,255,0.35),_transparent_55%)]" />
      <header className="relative border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
          <img src="/assets/logo-dark.svg" alt="eLogbook" className="h-11 w-auto drop-shadow-lg brightness-0 invert" />
          <nav className="hidden md:flex items-center gap-6 text-sm text-white/70">
            <a href="#platform" className="hover:text-white transition-colors">Platform</a>
            <a href="#roles" className="hover:text-white transition-colors">Roles</a>
            <a href="#mobile" className="hover:text-white transition-colors">Mobile</a>
            <a href="#cta" className="hover:text-white transition-colors">Contact</a>
            <Link
              to="/login"
              onClick={goToLogin}
              className="px-4 py-2 rounded-full border border-white/30 hover:border-white hover:bg-white/10 font-semibold"
            >
              Login
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-white/70 hover:text-white"
            onClick={() => setIsMenuOpen(true)}
          >
            <Menu size={24} />
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-[#050517]/80 backdrop-blur-sm"
              onClick={() => setIsMenuOpen(false)}
            />
            
            {/* Drawer Content */}
            <nav className="absolute top-0 right-0 bottom-0 w-[280px] bg-[#080821] border-l border-white/10 p-6 flex flex-col gap-6 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <img src="/assets/logo-dark.svg" alt="eLogbook" className="h-8 w-auto brightness-0 invert" />
                <button 
                  className="p-2 text-white/70 hover:text-white"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <X size={24} />
                </button>
              </div>
              
              <a href="#platform" className="text-lg text-white/70 hover:text-white py-2" onClick={() => setIsMenuOpen(false)}>Platform</a>
              <a href="#roles" className="text-lg text-white/70 hover:text-white py-2" onClick={() => setIsMenuOpen(false)}>Roles</a>
              <a href="#mobile" className="text-lg text-white/70 hover:text-white py-2" onClick={() => setIsMenuOpen(false)}>Mobile</a>
              <a href="#cta" className="text-lg text-white/70 hover:text-white py-2" onClick={() => setIsMenuOpen(false)}>Contact</a>
              
              <Link
                to="/login"
                onClick={(e) => {
                  setIsMenuOpen(false);
                  goToLogin(e);
                }}
                className="mt-4 px-6 py-3 rounded-full bg-white text-[#050517] font-semibold text-center shadow-lg"
              >
                Login to portal
              </Link>
            </nav>
          </div>
        )}

        <div className="max-w-6xl mx-auto px-6 pt-10 pb-20 grid lg:grid-cols-[1.1fr_0.9fr] gap-12">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-1 text-xs uppercase tracking-[0.35em] text-white/70">
              <Sparkles size={14} /> eLogbook platform update
            </div>
            <h1 className="text-4xl md:text-5xl font-black leading-tight">
              Modernize clinical logbooks with a <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-400">single intelligent layer.</span>
            </h1>
            <p className="text-base md:text-lg text-white/70 max-w-2xl">
              eLogbook replaces spreadsheets with guided submissions, AI-assisted validation, and inspection-ready exports for
              every role across your institution.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/login"
                onClick={goToLogin}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#050517] font-semibold shadow-[0_15px_45px_rgba(0,0,0,0.35)]"
              >
                Launch portal <ArrowRight size={16} />
              </Link>
              <a
                href="mailto:demo@elogbook.edu"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/30 text-white/80 hover:text-white"
              >
                Book a demo
              </a>
            </div>
            <div className="flex flex-wrap gap-8 pt-2">
              {metrics.map((metric) => (
                <div key={metric.label} className="space-y-1">
                  <p className="text-3xl font-black">{metric.value}</p>
                  <p className="text-xs uppercase tracking-[0.25em] text-white/60">{metric.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 blur-3xl bg-gradient-to-br from-indigo-500/60 via-sky-400/50 to-transparent" />
            <div className="relative backdrop-blur-xl border border-white/15 rounded-3xl bg-white/5 p-6 shadow-[0_30px_120px_rgba(3,14,51,0.55)] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-white/60">Live workspace</p>
                  <p className="text-lg font-semibold">Week 8 Surgical Posting</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-semibold">Green</span>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 border border-white/10 space-y-3">
                <p className="text-sm font-semibold text-white">Student queue · 12 submissions</p>
                <div className="flex items-center justify-between text-sm text-white/70">
                  <span>AI compliance score</span>
                  <span className="text-emerald-300 font-semibold">92%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full w-[88%] bg-gradient-to-r from-emerald-400 to-cyan-300" />
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="text-white font-semibold">Faculty review load</p>
                    <p className="text-white/60 text-xs">Auto-assigned by department</p>
                  </div>
                  <span className="text-amber-300 text-lg font-bold">08</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs text-white/70">
                  <div className="rounded-xl bg-white/5 border border-white/5 p-3">
                    <p className="text-[11px] uppercase tracking-[0.3em] text-white/50 mb-1">Escalated</p>
                    <p className="text-lg font-semibold text-white">02</p>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/5 p-3">
                    <p className="text-[11px] uppercase tracking-[0.3em] text-white/50 mb-1">Pending sign-off</p>
                    <p className="text-lg font-semibold text-white">06</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl bg-gradient-to-r from-cyan-400/20 to-indigo-500/20 border border-white/10 p-4 text-sm text-white/80">
                “Your description meets the learning objective. Log supervision and attach OT image to fast-track approval.”
              </div>
            </div>
          </div>
        </div>
      </header>

      <section id="platform" className="relative z-10 max-w-6xl mx-auto px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-white/50 mb-2">Platform arc</p>
            <h2 className="text-3xl font-bold">Built for compliance, loved by teams.</h2>
            <p className="text-white/70 mt-3 max-w-2xl">
              Automate competency tracking, enforce SOPs, and keep every stakeholder audit-ready without sacrificing usability.
            </p>
          </div>
          <Link to="/login" onClick={goToLogin} className="inline-flex items-center gap-2 text-cyan-300 font-semibold text-sm">
            Peek inside the portal <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {featureHighlights.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-[0_20px_60px_rgba(3,11,32,0.35)] hover:-translate-y-1 transition-all"
            >
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center mb-5">
                <Icon size={22} />
              </div>
              <h3 className="text-xl font-semibold mb-2">{title}</h3>
              <p className="text-sm text-white/70 leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="roles" className="relative overflow-hidden border-y border-white/5 bg-gradient-to-br from-[#080821] via-[#050517] to-[#0b1636]">
        <div className="max-w-6xl mx-auto px-6 py-16 space-y-10">
          <div className="flex items-center gap-3 text-white/70 text-sm uppercase tracking-[0.45em]">
            <Users size={16} /> Multi-role journeys
          </div>
          <h2 className="text-3xl font-bold max-w-3xl">Every persona sees just enough, with traceability baked in.</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {roleCards.map((card) => (
              <div key={card.badge} className="rounded-3xl border border-white/10 bg-white/5 p-6 space-y-4">
                <span className="inline-flex items-center px-3 py-1 text-[11px] uppercase tracking-[0.4em] rounded-full bg-white/10 text-white/60">
                  {card.badge}
                </span>
                <p className="text-lg font-semibold">{card.title}</p>
                <ul className="space-y-2 text-sm text-white/70">
                  {card.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2">
                      <CheckCircle size={14} className="text-emerald-300 mt-1" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="mobile" className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">mobile-first logging</p>
          <h2 className="text-3xl font-bold">Capture cases from wards, even offline.</h2>
          <p className="text-white/70">
            The new eLogbook apps sync evidence instantly, send push approvals, and give faculty the ability to annotate on the go.
          </p>
          <div className="flex flex-wrap gap-4">
            <a href="#" className="bg-white text-[#050517] px-4 py-3 rounded-2xl flex items-center gap-3 shadow-lg">
              <Smartphone size={18} />
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-[0.4em] text-black/50">Get it on</p>
                <p className="font-semibold">Google Play</p>
              </div>
            </a>
            <a href="#" className="bg-white text-[#050517] px-4 py-3 rounded-2xl flex items-center gap-3 shadow-lg">
              <Smartphone size={18} />
              <div className="text-left">
                <p className="text-[10px] uppercase tracking-[0.4em] text-black/50">Download on</p>
                <p className="font-semibold">App Store</p>
              </div>
            </a>
          </div>
        </div>
        <div className="relative">
          <div className="absolute inset-0 blur-3xl bg-gradient-to-br from-cyan-400/30 to-transparent" />
          <div className="relative rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-[0_25px_80px_rgba(5,8,23,0.55)] space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-white/10 flex items-center justify-center text-lg font-bold">eL</div>
              <div>
                <p className="text-sm font-semibold">Student Mode</p>
                <p className="text-xs text-white/60">2 logs pending submission</p>
              </div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-sm text-white/80">
              “Camera evidence attached · 4 faculty remarks resolved · 3 AI nudges addressed.”
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs text-white/70">
              <div className="rounded-2xl border border-white/10 p-3 text-center">
                <p className="text-[10px] uppercase tracking-[0.45em] text-white/50">Offline</p>
                <p className="text-lg font-semibold text-white mt-1">Auto-sync</p>
              </div>
              <div className="rounded-2xl border border-white/10 p-3 text-center">
                <p className="text-[10px] uppercase tracking-[0.45em] text-white/50">Push</p>
                <p className="text-lg font-semibold text-white mt-1">Instant alerts</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="cta" className="relative overflow-hidden py-16">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-[#050517] to-cyan-900 opacity-80" />
        <div className="relative max-w-5xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.4em] text-white/60">Ready to modernize?</p>
            <h3 className="text-3xl font-bold leading-tight">Launch your digital logbook in under a week.</h3>
            <p className="text-white/70">
              Migrate existing data, onboard stakeholders, and stay inspection-ready from day one.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/login"
              onClick={goToLogin}
              className="px-6 py-3 rounded-full bg-white text-[#050517] font-semibold shadow-lg"
            >
              Login to portal
            </Link>
            <a
              href="mailto:demo@elogbook.edu"
              className="px-6 py-3 rounded-full border border-white/30 text-white font-semibold hover:bg-white/10"
            >
              Talk to us
            </a>
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-xs text-white/60 space-y-2 border-t border-white/10">
        <p>© {new Date().getFullYear()} NMC CBME Digital Logbook · Compliant · Secure · Human-friendly</p>
        <p className="text-[11px] uppercase tracking-[0.35em] text-white/40">
          Product by <a href="https://ctronicsinfotech.in" target="_blank" rel="noreferrer" className="text-cyan-300 hover:text-white">ctronicsinfotech.in</a>
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;

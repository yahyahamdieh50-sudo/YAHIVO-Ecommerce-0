import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Globe,
  Moon,
  ShieldCheck,
  Sun,
  ChevronDown,
  ChevronUp,
  Play,
} from 'lucide-react';
import { ASSETS } from '../lib/demoData';
import { t } from '../lib/i18n';
import type { LanguageCode, PlanConfig, ThemeMode } from '../types/saas';
import { PlatformLogo, type PlatformLogoId } from '../components/BrandLogos';
import { SafeImage } from '../components/SafeImage';
import { WelcomeVideoSection } from '../components/WelcomeVideoSection';

export type PublicPageId =
  | 'home'
  | 'features'
  | 'integrations'
  | 'pricing'
  | 'ad_studio'
  | 'customer_service'
  | 'about'
  | 'contact'
  | 'faq'
  | 'privacy'
  | 'terms'
  | 'auth';

interface PublicSiteProps {
  lang: LanguageCode;
  theme: ThemeMode;
  plans: PlanConfig[];
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onEnterDemoDashboard: () => void;
  onStartOnboarding: () => void;
  onGoogleSignIn: () => Promise<void>;
  authBusy: boolean;
  authError: string | null;
}

const FAQ_ITEMS = [
  {
    q: 'Does YAHIVO ever publish ads or spend budget automatically?',
    a: 'No. Every advertising campaign follows a mandatory human approval workflow (Draft → AI Generation → Preview → Human Review → Explicit Approval → Scheduled Publication). Budget increases and live publishing require recorded human authorization.',
  },
  {
    q: 'How does the AI Customer Service Agent prevent invented prices or stock?',
    a: 'The AI agent receives live catalog JSON, inventory counts, verified order details, and explicit shipping/return policies from the server. It is strictly instructed to refuse fabricating delivery dates, stock, or order statuses, and escalates unverified or sensitive refund cases to human agents.',
  },
  {
    q: 'Can I choose between OpenAI (ChatGPT), Anthropic (Claude), and Google Gemini?',
    a: 'Yes. YAHIVO uses a modular server-side AI router so each business workspace can select Automatic routing, Google Gemini, OpenAI, or Claude without rebuilding the application. API keys remain strictly on the server.',
  },
  {
    q: 'How does the 7-day free trial work?',
    a: 'New workspaces begin with a transparent 7-day free trial before any recurring Stripe billing charge occurs. You see your exact renewal price, trial end date, AI usage credit limit, and one-click cancellation terms before enrolling.',
  },
  {
    q: 'Does YAHIVO support Arabic RTL storefronts and bilingual messaging?',
    a: 'Yes. Both the SaaS workspace and the embeddable website chat widget support full Arabic right-to-left (RTL) layouts and respond automatically in Arabic or English based on customer messages.',
  },
];

const INTEGRATION_LIST: {
  logos: PlatformLogoId[];
  name: string;
  group: string;
  detail: string;
}[] = [
  { logos: ['shopify'], name: 'Shopify', group: 'Commerce', detail: 'Products, variants, inventory, orders, customers, discounts, and HMAC webhooks.' },
  { logos: ['whatsapp'], name: 'WhatsApp Business Cloud API', group: 'Messaging', detail: '24-hour customer service window enforcement, approved templates, and opt-out respect.' },
  { logos: ['instagram'], name: 'Instagram Business', group: 'Messaging', detail: 'Unified DM inbox, product recommendations, and human takeover.' },
  { logos: ['facebook_business', 'messenger'], name: 'Facebook Business & Messenger', group: 'Messaging', detail: 'Page messaging, catalog alignment, and conversation routing.' },
  { logos: ['meta_ads'], name: 'Meta Ads Manager', group: 'Advertising', detail: 'Human-approved campaign publication, budget caps, and ROAS reporting.' },
  { logos: ['snapchat'], name: 'Snapchat Business & Marketing API', group: 'Advertising', detail: 'Campaign publishing via Marketing API; 1:1 messaging gated strictly on official partner permissions.' },
  { logos: ['webchat'], name: 'Website Live Chat Widget', group: 'Messaging', detail: 'Embeddable Shopify & external script with lead capture and WhatsApp handoff.' },
  { logos: ['google_analytics'], name: 'Google Analytics 4', group: 'Analytics', detail: 'Traffic attribution, conversion funnel diagnostics, and revenue reconciliation.' },
  { logos: ['openai', 'anthropic', 'gemini'], name: 'OpenAI · Anthropic Claude · Google Gemini', group: 'AI Providers', detail: 'Modular server-side routing with workspace credit caps and cost visibility.' },
  { logos: ['stripe'], name: 'Stripe Payment Gateway', group: 'Billing', detail: '7-day free trials, monthly/annual subscriptions, invoices, and customer portal.' },
];

export const PublicSite: React.FC<PublicSiteProps> = ({
  lang,
  theme,
  plans,
  onToggleLang,
  onToggleTheme,
  onEnterDemoDashboard,
  onStartOnboarding,
  onGoogleSignIn,
  authBusy,
  authError,
}) => {
  const [page, setPage] = useState<PublicPageId>('home');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'trial'>('trial');
  const [contactForm, setContactForm] = useState({ name: '', email: '', storeUrl: '', message: '' });
  const [contactStatus, setContactStatus] = useState<string | null>(null);
  const [trialEmail, setTrialEmail] = useState('');
  const [trialStore, setTrialStore] = useState('www.yahivo.com');
  const [trialError, setTrialError] = useState<string | null>(null);

  const navigate = (next: PublicPageId) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.includes('@') || contactForm.message.trim().length < 10) {
      setContactStatus('Please enter your name, a valid email address, and at least 10 characters describing your store.');
      return;
    }
    setContactStatus('Inquiry received. Our onboarding specialists will reply to ' + contactForm.email + ' within one business day.');
    setContactForm({ name: '', email: '', storeUrl: '', message: '' });
  };

  const handleTrialFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trialEmail.includes('@') || !trialStore.trim()) {
      setTrialError('Enter a valid work email and your Shopify store domain to launch onboarding.');
      return;
    }
    setTrialError(null);
    onStartOnboarding();
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            <img
              src="/assets/aistudio/LOGO_Final-removebg-preview_55092bfa.png"
              alt="YAHIVO logo"
              className="h-9 w-auto object-contain shrink-0 dark:invert"
            />
            <span>{t(lang, 'brand')}</span>
          </button>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => navigate('features')}
              className={`hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                page === 'features' ? 'text-slate-950 dark:text-white underline underline-offset-8 decoration-blue-700' : ''
              }`}
            >
              {t(lang, 'navFeatures')}
            </button>
            <button
              type="button"
              onClick={() => navigate('integrations')}
              className={`hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                page === 'integrations' ? 'text-slate-950 dark:text-white underline underline-offset-8 decoration-blue-700' : ''
              }`}
            >
              {t(lang, 'navIntegrations')}
            </button>
            <button
              type="button"
              onClick={() => navigate('ad_studio')}
              className={`hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                page === 'ad_studio' ? 'text-slate-950 dark:text-white underline underline-offset-8 decoration-blue-700' : ''
              }`}
            >
              {t(lang, 'navAdStudio')}
            </button>
            <button
              type="button"
              onClick={() => navigate('customer_service')}
              className={`hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                page === 'customer_service' ? 'text-slate-950 dark:text-white underline underline-offset-8 decoration-blue-700' : ''
              }`}
            >
              {t(lang, 'navSupport')}
            </button>
            <button
              type="button"
              onClick={() => navigate('pricing')}
              className={`hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 ${
                page === 'pricing' ? 'text-slate-950 dark:text-white underline underline-offset-8 decoration-blue-700' : ''
              }`}
            >
              {t(lang, 'navPricing')}
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setAuthTab('trial');
                navigate('auth');
              }}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              {t(lang, 'ctaTrial')}
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Utility Bar (below header to keep Top Bar strictly 3-zone) */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 py-2 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-3 flex-wrap">
            <span>{t(lang, 'demoBadge')}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onEnterDemoDashboard}
              className="font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              {t(lang, 'ctaDashboard')}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                navigate('auth');
              }}
              className="hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              {t(lang, 'ctaSignIn')}
            </button>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'en' ? 'العربية (RTL)' : 'English (LTR)'}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Public Content */}
      <main className="flex-1">
        {page === 'home' && (
          <>
            {/* Hero Section — Balanced 2-Column Split */}
            <section className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
                  <div className="space-y-6">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Multi-Tenant Shopify OS · Arabic &amp; English · Human-Approved Advertising
                    </p>
                    <h1 className="font-display text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1] text-slate-950 dark:text-white text-balance">
                      {t(lang, 'heroTitle')}
                    </h1>
                    <p className="text-base lg:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                      {t(lang, 'heroSubtitle')}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={onEnterDemoDashboard}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        {t(lang, 'ctaDashboard')}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          document
                            .getElementById('welcome-video')
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        {lang === 'ar' ? 'شاهد الفيديو الترحيبي' : 'Watch Welcome Video'}
                      </button>
                      <button
                        type="button"
                        onClick={onStartOnboarding}
                        className="px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors whitespace-nowrap shrink-0"
                      >
                        10-Step Guided Onboarding
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      7-day free trial · Plans from $19.99/mo · Zero unauthorized ad spend
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 h-full min-h-[340px]">
                    <SafeImage
                      src={ASSETS.heroStudio}
                      alt="YAHIVO commerce brand studio desk with packaging and curated retail items"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* 4-Column Full-Width Proof Strip below Hero */}
              <div className="mt-14 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-8">
                <div>
                  <p className="text-2xl font-display font-bold tabular-nums text-slate-950 dark:text-white">13</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Official Commerce, Messaging, Ad &amp; AI Integrations
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-display font-bold tabular-nums text-slate-950 dark:text-white">3 Modes</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Manual, Hybrid &amp; Automatic AI Customer Service Controls
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-display font-bold tabular-nums text-slate-950 dark:text-white">100%</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Human Approval Required Before Publishing Paid Ads
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-display font-bold tabular-nums text-slate-950 dark:text-white">6 Roles</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Strict Multi-Tenant RBAC from Super Admin to Read-Only Analyst
                  </p>
                </div>
              </div>
            </section>

            {/* Spoken Presenter Welcome Video Showcase */}
            <WelcomeVideoSection
              lang={lang}
              onEnterDemoDashboard={onEnterDemoDashboard}
              onStartOnboarding={onStartOnboarding}
            />

            {/* Asymmetric Capabilities Bento */}
            <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 py-20">
              <div className="max-w-7xl mx-auto px-6 space-y-12">
                <div className="max-w-2xl space-y-3">
                  <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                    Built for real store operations, not fabricated prototypes.
                  </h2>
                  <p className="text-base text-slate-600 dark:text-slate-300">
                    Every workflow ties directly to verified Shopify inventory, customer consent rules, server-side AI routing, and explicit approval gates.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-4">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">01. Unified Inbox &amp; AI Support</p>
                    <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                      Catalog-grounded replies across WhatsApp, Instagram, Messenger, and Website Chat
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Switch seamlessly between Google Gemini, OpenAI, and Anthropic Claude. The AI checks real stock levels, verifies order credentials before disclosing tracking numbers, responds natively in Arabic and English, and hands complex refund complaints directly to human agents.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('customer_service')}
                      className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1.5"
                    >
                      Explore AI Customer Service <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-4">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">02. AI Advertising Studio</p>
                    <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                      Multi-platform creative briefs with mandatory human review
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Pull product pricing and variants straight from Shopify, generate Instagram Reels scripts, Facebook &amp; Snapchat ads, and A/B test variations—then review, cap budgets, and approve every launch explicitly.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('ad_studio')}
                      className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1.5"
                    >
                      Explore Advertising Studio <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-4">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">03. Marketing Automation</p>
                    <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                      13 visual workflows that respect opt-outs &amp; WhatsApp 24h windows
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Automate abandoned cart recovery, order confirmations, shipping updates, review requests, and VIP reactivation with built-in consent verification and manager approval nodes.
                    </p>
                  </div>

                  <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-4">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">04. Executive Profitability &amp; AI Business Consultant</p>
                    <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                      Verified net profit separated cleanly from missing cost inputs
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      Reconcile revenue, refunds, COGS, shipping, payment fees, and ad spend in real time. Ask the AI Business Consultant why conversion dipped or which products to scale—with explicit separation of verified findings, estimates, assumptions, and missing data.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Demonstration Store Showcase (www.yahivo.com) */}
            <section className="max-w-7xl mx-auto px-6 py-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-5 space-y-5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Interactive Demonstration Store · www.yahivo.com
                  </p>
                  <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                    Inspect every module pre-loaded with Yahivo demonstration data.
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Test bilingual Arabic &amp; English AI replies, run live ad creative generation, inspect missing-COGS profit disclosures, and step through human campaign approval before connecting your own Shopify Admin API token.
                  </p>
                  <button
                    type="button"
                    onClick={onEnterDemoDashboard}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-sm font-semibold hover:opacity-90 transition-opacity"
                  >
                    Launch Yahivo Demo Workspace <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
                    <div className="aspect-[4/3]">
                      <SafeImage src={ASSETS.watch} alt="Yahivo Meridian Steel Watch 40mm" />
                    </div>
                    <div className="p-3.5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Timepieces · 34 in stock</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">Meridian Watch</p>
                      <p className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 mt-1">$285.00</p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
                    <div className="aspect-[4/3]">
                      <SafeImage src={ASSETS.leather} alt="Yahivo Sovereign Pebble-Grain Weekender" />
                    </div>
                    <div className="p-3.5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Leather Goods · 12 in stock</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">Sovereign Weekender</p>
                      <p className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 mt-1">$340.00</p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
                    <div className="aspect-[4/3]">
                      <SafeImage src={ASSETS.fragrance} alt="Yahivo Amber Oud Extrait de Parfum" />
                    </div>
                    <div className="p-3.5">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Fragrance · 4 low stock</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">Amber Oud 100ml</p>
                      <p className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 mt-1">$165.00</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Transparent Pricing Preview */}
            <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 py-20">
              <div className="max-w-7xl mx-auto px-6 space-y-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                  <div className="space-y-2 max-w-xl">
                    <h2 className="font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                      Transparent subscription tiers with a 7-day free trial.
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Every tier includes explicit AI usage caps and cost controls. Cancel anytime before your 7-day trial expires at zero charge.
                    </p>
                  </div>
                  <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 self-start">
                    <button
                      type="button"
                      onClick={() => setBillingCycle('monthly')}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        billingCycle === 'monthly'
                          ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      onClick={() => setBillingCycle('annual')}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        billingCycle === 'annual'
                          ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Annual (2 months free)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {plans.filter((p) => p.enabled).map((plan) => {
                    const price = billingCycle === 'monthly' ? plan.monthlyPriceUsd : Number((plan.annualPriceUsd / 12).toFixed(2));
                    const isPopular = plan.id === 'professional';
                    return (
                      <div
                        key={plan.id}
                        className={`rounded-xl border p-7 flex flex-col justify-between bg-white dark:bg-slate-900 ${
                          isPopular
                            ? 'border-blue-700 dark:border-blue-500'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="space-y-5">
                          <div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {plan.audience}{isPopular ? ' · Recommended' : ''}
                            </p>
                            <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white mt-1">
                              {plan.name}
                            </h3>
                          </div>
                          <div>
                            <p className="font-display text-3xl font-bold tabular-nums text-slate-950 dark:text-white">
                              ${price.toFixed(2)}
                              <span className="text-sm font-normal text-slate-500 dark:text-slate-400"> /month</span>
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                              {plan.trialDays}-day free trial · {plan.aiMonthlyCredits.toLocaleString()} AI credits/mo · {plan.maxStores} {plan.maxStores === 1 ? 'store' : 'stores'}
                            </p>
                          </div>
                          <ul className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                            {plan.features.map((feat, i) => (
                              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                                <Check className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('trial');
                            navigate('auth');
                          }}
                          className={`mt-8 w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors ${
                            isPopular
                              ? 'bg-blue-700 text-white hover:bg-blue-800'
                              : 'border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          Start {plan.trialDays}-Day Free Trial
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        )}

        {page === 'features' && (
          <section className="max-w-7xl mx-auto px-6 py-16 space-y-12">
            <div className="max-w-3xl space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">Platform Architecture</p>
              <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                Every e-commerce operation unified under strict governance.
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300">
                From live Shopify catalog synchronization to bilingual customer support, reviewed ad creation, and executive net-profit reporting.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                ['01. Shopify Store Management', 'Products, variants, inventory alerts, orders, delayed shipment detection, VIP customer segmentation, and promotional discount codes with human confirmation on refunds and bulk price edits.'],
                ['02. Unified Multi-Channel Inbox', 'Combine WhatsApp, Instagram Business, Facebook Messenger, and Website Live Chat with conversation summaries, sentiment classification, priority routing, and instant human takeover.'],
                ['03. Modular AI Provider Engine', 'Switch workspaces between Automatic routing, Google Gemini, OpenAI ChatGPT, and Anthropic Claude server-side with prompt-injection guards and monthly credit caps.'],
                ['04. AI Advertising Studio & Human Review', 'Generate product ads, Instagram Reels scripts, Facebook/Snapchat copy, and A/B test variations. Publish only after explicit human review and budget cap authorization.'],
                ['05. Visual Marketing Automation', '13 ready-to-run workflow templates (abandoned cart, welcome, shipping, delivery, reviews, restock, seasonal) honoring customer opt-outs and WhatsApp 24-hour rules.'],
                ['06. Multi-Tenant RBAC & Super Admin', 'Isolate customer workspaces across 6 configurable roles (Super Admin, Business Owner, Store Manager, Marketing Manager, Customer Support Agent, Read-Only Analyst).'],
              ].map(([title, desc]) => (
                <div key={title} className="rounded-xl border border-slate-200 dark:border-slate-800 p-7 bg-white dark:bg-slate-900 space-y-2.5">
                  <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">{title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {page === 'integrations' && (
          <section className="max-w-7xl mx-auto px-6 py-16 space-y-10">
            <div className="max-w-3xl space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">Official APIs &amp; Verified Webhooks</p>
              <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                13 native integrations with honest connection status.
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300">
                YAHIVO stores credentials server-side with AES-256-GCM encryption, verifies webhook HMAC signatures, and never simulates a connected integration when API keys are absent.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {INTEGRATION_LIST.map((item) => (
                <div key={item.name} className="rounded-xl border border-slate-200 dark:border-slate-800 p-6 bg-white dark:bg-slate-900 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.logos.map((logoId) => (
                        <PlatformLogo key={logoId} id={logoId} size="md" withTile />
                      ))}
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.group}</p>
                      <h2 className="text-base font-semibold text-slate-950 dark:text-white">{item.name}</h2>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{item.detail}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {page === 'pricing' && (
          <section className="max-w-7xl mx-auto px-6 py-16 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs text-slate-500 dark:text-slate-400">Stripe Billing · 7-Day Free Trial</p>
                <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                  Predictable pricing with clear AI usage controls.
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Trial expiration notifications are sent before renewal. Upgrade, downgrade, or cancel in one click through the Stripe Billing Portal.
                </p>
              </div>
              <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-4 py-1.5 text-xs font-medium rounded-md ${
                    billingCycle === 'monthly' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-4 py-1.5 text-xs font-medium rounded-md ${
                    billingCycle === 'annual' ? 'bg-blue-700 text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Annual
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.filter((p) => p.enabled).map((plan) => {
                const displayPrice =
                  billingCycle === 'monthly'
                    ? plan.monthlyPriceUsd
                    : Number((plan.annualPriceUsd / 12).toFixed(2));
                return (
                  <div
                    key={plan.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <p className="text-xs text-slate-500 dark:text-slate-400">{plan.audience}</p>
                      <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">{plan.name}</h2>
                      <p className="font-display text-3xl font-bold tabular-nums text-slate-950 dark:text-white">
                        ${displayPrice.toFixed(2)}
                        <span className="text-sm font-normal text-slate-500 dark:text-slate-400"> /mo</span>
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {plan.trialDays}-day free trial · Auto-renews at ${billingCycle === 'monthly' ? `${plan.monthlyPriceUsd.toFixed(2)}/mo` : `${plan.annualPriceUsd.toFixed(2)}/yr`} unless canceled before trial ends.
                      </p>
                      <ul className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                        {plan.features.map((f, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                            <Check className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('trial');
                        navigate('auth');
                      }}
                      className="mt-8 w-full py-2.5 px-4 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
                    >
                      Start Free Trial
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {page === 'ad_studio' && (
          <section className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs text-slate-500 dark:text-slate-400">AI Advertising Studio</p>
              <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                Generate multi-channel campaigns. Approve every dollar yourself.
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Select any Shopify product to auto-load its exact price, variants, and imagery. Choose Gemini, ChatGPT, or Claude to generate headlines, Reels scripts, Facebook &amp; Snapchat copy, retargeting hooks, and A/B test variations.
              </p>
              <div className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                <p>Workflow: Draft → AI Generation → Preview → Human Review → Explicit Approval → Scheduled Publication → Performance Monitoring.</p>
              </div>
              <button
                type="button"
                onClick={onEnterDemoDashboard}
                className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
              >
                Try Advertising Studio in Demo Workspace
              </button>
            </div>
            <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
              <SafeImage src={ASSETS.adShowcase} alt="Editorial advertising creative showcase" />
            </div>
          </section>
        )}

        {page === 'customer_service' && (
          <section className="max-w-7xl mx-auto px-6 py-16 space-y-10">
            <div className="max-w-3xl space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">AI Customer Service Agent</p>
              <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
                Bilingual Arabic &amp; English commerce support that never invents store data.
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Operate in Manual Mode (AI drafts replies for one-click approval), Hybrid Mode (AI handles catalog &amp; policy inquiries while escalating refunds/complaints), or Automatic Mode within strict rules.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                ['Manual Mode', 'AI drafts grounded answers citing exact Shopify prices, variants, and links; human agents edit and send.'],
                ['Hybrid Mode', 'AI resolves routine availability, shipping, and verified tracking questions automatically and hands disputes to staff.'],
                ['Automatic Mode', '24/7 bilingual responses strictly bounded by catalog truth, verified order lookups, and workspace AI credit caps.'],
              ].map(([title, body]) => (
                <div key={title} className="rounded-xl border border-slate-200 dark:border-slate-800 p-6 bg-white dark:bg-slate-900 space-y-2">
                  <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">{title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {page === 'about' && (
          <section className="max-w-4xl mx-auto px-6 py-16 space-y-6">
            <p className="text-xs text-slate-500 dark:text-slate-400">About YAHIVO</p>
            <h1 className="font-display text-4xl font-bold tracking-tight text-slate-950 dark:text-white">
              Engineered for disciplined, cross-border e-commerce teams.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              YAHIVO bridges Shopify merchants across the Middle East, Europe, and North America with reliable AI automation. We built the platform around three non-negotiable engineering principles: server-side security for all credentials, strict truthfulness in AI customer replies and profit analytics, and mandatory human authorization before spending advertising budgets or processing refunds.
            </p>
          </section>
        )}

        {page === 'contact' && (
          <section className="max-w-2xl mx-auto px-6 py-16 space-y-8">
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">Contact Us</p>
              <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
                Speak with our commerce engineering team.
              </h1>
            </div>
            <form onSubmit={handleContactSubmit} className="rounded-xl border border-slate-200 dark:border-slate-800 p-6 bg-white dark:bg-slate-900 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">Work Email</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="contact-store" className="block text-xs font-medium text-slate-700 dark:text-slate-300">Shopify Store URL</label>
                <input
                  id="contact-store"
                  type="text"
                  placeholder="www.yahivo.com"
                  value={contactForm.storeUrl}
                  onChange={(e) => setContactForm({ ...contactForm, storeUrl: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="contact-msg" className="block text-xs font-medium text-slate-700 dark:text-slate-300">How can we help?</label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  required
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              {contactStatus && (
                <p className="text-xs text-blue-700 dark:text-blue-400">{contactStatus}</p>
              )}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 transition-colors"
              >
                Send Inquiry
              </button>
            </form>
          </section>
        )}

        {page === 'faq' && (
          <section className="max-w-3xl mx-auto px-6 py-16 space-y-8">
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">Frequently Asked Questions</p>
              <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
                Security, approvals, integrations, and billing.
              </h1>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              {FAQ_ITEMS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q} className="py-5">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="w-full flex items-center justify-between gap-4 text-left font-medium text-slate-950 dark:text-white"
                    >
                      <span>{item.q}</span>
                      {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </button>
                    {open && (
                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {page === 'privacy' && (
          <section className="max-w-3xl mx-auto px-6 py-16 space-y-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">Privacy Policy</h1>
            <p>Effective Date: November 30, 2026</p>
            <p>
              YAHIVO enforces strict multi-tenant data isolation in Firestore and server-side storage. Merchant credentials and OAuth tokens are encrypted at rest using AES-256-GCM and are never exposed in client-side JavaScript bundles.
            </p>
            <p>
              Customer communications across WhatsApp, Instagram, Messenger, and Website Chat are processed strictly under merchant authorization, honoring opt-out preferences, WhatsApp 24-hour customer service windows, and Shopify Protected Customer Data requirements.
            </p>
          </section>
        )}

        {page === 'terms' && (
          <section className="max-w-3xl mx-auto px-6 py-16 space-y-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">Terms &amp; Conditions</h1>
            <p>Effective Date: November 30, 2026</p>
            <p>
              New subscriptions include a 7-day free trial. Prior to enrollment, YAHIVO displays the plan price ($19.99 Starter, $49.99 Professional, or $99.99 Business monthly, or configured annual billing), renewal date, monthly AI usage allowance, and one-click cancellation rights through Stripe Billing Portal.
            </p>
            <p>
              Merchants retain full control and legal responsibility over approved advertising campaigns, pricing updates, and customer refunds. YAHIVO enforces mandatory human review gates prior to live ad publication or financial mutations.
            </p>
          </section>
        )}

        {page === 'auth' && (
          <section className="max-w-md mx-auto px-6 py-16">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 space-y-6">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950">
                {(['login', 'register', 'trial'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setAuthTab(tab)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                      authTab === tab
                        ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {tab === 'trial' ? '7-Day Free Trial' : tab}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                  {authTab === 'login'
                    ? 'Sign in to YAHIVO'
                    : authTab === 'register'
                      ? 'Create your workspace account'
                      : 'Start your 7-day free trial'}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Authenticate securely with Google (Firebase Auth) or explore the interactive Yahivo demonstration workspace immediately.
                </p>
              </div>

              <button
                type="button"
                disabled={authBusy}
                onClick={onGoogleSignIn}
                className="w-full py-2.5 px-4 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-50 transition-colors"
              >
                {authBusy ? 'Signing in with Google…' : 'Continue with Google (Firebase Auth)'}
              </button>

              {authError && (
                <p className="text-xs text-red-600 dark:text-red-400">{authError}</p>
              )}

              <div className="relative flex items-center py-1">
                <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
                <span className="px-3 text-xs text-slate-400">or launch guided onboarding</span>
                <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
              </div>

              <form onSubmit={handleTrialFormSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label htmlFor="trial-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Work Email
                  </label>
                  <input
                    id="trial-email"
                    type="email"
                    required
                    value={trialEmail}
                    onChange={(e) => setTrialEmail(e.target.value)}
                    placeholder="founder@yourstore.com"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="trial-store" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Shopify Store Domain
                  </label>
                  <input
                    id="trial-store"
                    type="text"
                    required
                    value={trialStore}
                    onChange={(e) => setTrialStore(e.target.value)}
                    placeholder="www.yahivo.com"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                {trialError && <p className="text-xs text-red-600 dark:text-red-400">{trialError}</p>}
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Continue to 10-Step Onboarding
                </button>
              </form>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-2">
                <p className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                  <span>
                    7-day free trial begins upon activation. Renews at selected plan rate ($19.99–$99.99/mo) unless canceled beforehand.
                  </span>
                </p>
                <button
                  type="button"
                  onClick={onEnterDemoDashboard}
                  className="text-blue-700 dark:text-blue-400 font-medium hover:underline"
                >
                  Skip straight to Yahivo Demo Dashboard →
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          <div className="col-span-2 md:col-span-1 space-y-2">
            <p className="font-display text-base font-bold text-slate-950 dark:text-white">{t(lang, 'brand')}</p>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              Multi-tenant AI e-commerce management SaaS for Shopify stores. Demonstration store: www.yahivo.com.
            </p>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Platform</p>
            <div className="flex flex-col items-start gap-1.5 text-slate-600 dark:text-slate-400">
              <button type="button" onClick={() => navigate('features')} className="hover:text-slate-950 dark:hover:text-white">Features</button>
              <button type="button" onClick={() => navigate('integrations')} className="hover:text-slate-950 dark:hover:text-white">Integrations</button>
              <button type="button" onClick={() => navigate('ad_studio')} className="hover:text-slate-950 dark:hover:text-white">AI Advertising Studio</button>
              <button type="button" onClick={() => navigate('customer_service')} className="hover:text-slate-950 dark:hover:text-white">AI Customer Service</button>
              <button type="button" onClick={() => navigate('pricing')} className="hover:text-slate-950 dark:hover:text-white">Pricing</button>
            </div>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Company</p>
            <div className="flex flex-col items-start gap-1.5 text-slate-600 dark:text-slate-400">
              <button type="button" onClick={() => navigate('about')} className="hover:text-slate-950 dark:hover:text-white">About Us</button>
              <button type="button" onClick={() => navigate('contact')} className="hover:text-slate-950 dark:hover:text-white">Contact Us</button>
              <button type="button" onClick={() => navigate('faq')} className="hover:text-slate-950 dark:hover:text-white">FAQ</button>
            </div>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Legal &amp; Access</p>
            <div className="flex flex-col items-start gap-1.5 text-slate-600 dark:text-slate-400">
              <button type="button" onClick={() => navigate('privacy')} className="hover:text-slate-950 dark:hover:text-white">Privacy Policy</button>
              <button type="button" onClick={() => navigate('terms')} className="hover:text-slate-950 dark:hover:text-white">Terms &amp; Conditions</button>
              <button type="button" onClick={onEnterDemoDashboard} className="text-blue-700 dark:text-blue-400 font-medium hover:underline">Open Demo Dashboard</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

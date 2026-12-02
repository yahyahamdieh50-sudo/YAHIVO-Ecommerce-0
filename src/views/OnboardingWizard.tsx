import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import type { AIAgentMode, AIProviderId, PlanConfig, WorkspaceConfig } from '../types/saas';

interface OnboardingWizardProps {
  workspace: WorkspaceConfig;
  plans: PlanConfig[];
  onComplete: (patch: Partial<WorkspaceConfig>) => void;
  onExit: () => void;
  onGoogleSignIn: () => Promise<void>;
  isSignedIn: boolean;
}

const STEPS = [
  'Register Account',
  'Business Workspace',
  'Connect Shopify Store',
  'Synchronize Catalog & Orders',
  'Social & Ad Channels',
  'AI Provider Setup',
  'Policies & Brand Voice',
  'Customer Service Mode',
  'First Ad Campaign Brief',
  'Activate 7-Day Free Trial',
];

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  workspace,
  plans,
  onComplete,
  onExit,
  onGoogleSignIn,
  isSignedIn,
}) => {
  const [step, setStep] = useState(0);
  const [businessName, setBusinessName] = useState(workspace.businessName);
  const [storeDomain, setStoreDomain] = useState(workspace.storeDomain);
  const [aiProvider, setAiProvider] = useState<AIProviderId>(workspace.aiProvider);
  const [aiMode, setAiMode] = useState<AIAgentMode>(workspace.aiMode);
  const [shippingPolicy, setShippingPolicy] = useState(workspace.shippingPolicy);
  const [returnPolicy, setReturnPolicy] = useState(workspace.returnPolicy);
  const [brandVoice, setBrandVoice] = useState(workspace.brandVoice);
  const [selectedPlan, setSelectedPlan] = useState<'starter' | 'professional' | 'business'>(workspace.planTier);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [campaignGoal, setCampaignGoal] = useState('Product Launch — Meridian Steel Watch 40mm');
  const [acceptedTrialTerms, setAcceptedTrialTerms] = useState(true);

  const handleTryShopifySync = async () => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await fetch('/api/shopify/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopDomain: storeDomain }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSyncMessage(json.error || 'Shopify credentials not configured yet — you can skip and use the Yahivo demonstration catalog.');
      } else {
        setSyncMessage(`Synced ${json.products?.length || 0} products and ${json.orders?.length || 0} orders from ${json.shopDomain}.`);
      }
    } catch {
      setSyncMessage('Unable to reach server sync endpoint. You can skip and configure Shopify later.');
    } finally {
      setSyncing(false);
    }
  };

  const activePlan = plans.find((p) => p.id === selectedPlan) || plans[1];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-10 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Guided Business Onboarding · Step {step + 1} of {STEPS.length}
            </p>
            <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white mt-0.5">
              {STEPS[step]}
            </h1>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
          >
            Exit to Dashboard
          </button>
        </div>

        {/* Clean horizontal step progress bar */}
        <div className="grid grid-cols-10 gap-1.5" aria-label="Onboarding progress">
          {STEPS.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(i)}
              aria-label={`Step ${i + 1}: ${label}`}
              className={`h-2 rounded-full transition-colors ${
                i <= step ? 'bg-blue-700' : 'bg-slate-200 dark:bg-slate-800'
              }`}
            />
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-6">
          {step === 0 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Sign in with Google to persist your workspace in Firestore with verified multi-tenant isolation, or continue in demonstration mode.
              </p>
              {isSignedIn ? (
                <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400 font-medium">
                  <Check className="w-4 h-4" /> Account authenticated via Firebase Auth.
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onGoogleSignIn}
                  className="px-5 py-2.5 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
                >
                  Sign in with Google
                </button>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="ob-biz" className="block text-xs font-medium">Business Name</label>
                <input
                  id="ob-biz"
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="ob-domain" className="block text-xs font-medium">Primary Storefront URL</label>
                <input
                  id="ob-domain"
                  type="text"
                  value={storeDomain}
                  onChange={(e) => setStoreDomain(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Enter your <span className="font-mono">*.myshopify.com</span> store domain. Live Storefront &amp; Admin API access requires server-side <span className="font-mono">SHOPIFY_STORE_DOMAIN</span>, <span className="font-mono">SHOPIFY_STOREFRONT_ACCESS_TOKEN</span>, and <span className="font-mono">SHOPIFY_ADMIN_ACCESS_TOKEN</span> secrets (where native Tapstitch fulfillment syncs automatically). You can skip this step now and explore using the Yahivo demonstration dataset.
              </p>
              <input
                type="text"
                aria-label="Shopify myshopify domain"
                value={storeDomain}
                onChange={(e) => setStoreDomain(e.target.value)}
                placeholder="your-store.myshopify.com"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Test live synchronization of products, variants, orders, and permitted customer records from Shopify.
              </p>
              <button
                type="button"
                disabled={syncing}
                onClick={handleTryShopifySync}
                className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-medium"
              >
                {syncing ? 'Testing Shopify Admin API…' : 'Run Live Shopify Sync Check'}
              </button>
              {syncMessage && (
                <p className="text-xs text-slate-700 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50 dark:bg-slate-950">
                  {syncMessage}
                </p>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <p>
                Connect WhatsApp Business Cloud API, Instagram Business, Facebook Messenger, Meta Ads Manager, and Snapchat Marketing API anytime inside the Integrations Center.
              </p>
              <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <li>· WhatsApp Cloud API — Requires verified Meta Business Portfolio &amp; System User Token</li>
                <li>· Meta Ads Manager — Campaigns remain blocked from live spending without explicit human approval</li>
                <li>· Snapchat Marketing API — Ad campaigns supported; 1:1 messaging requires official partner permission</li>
              </ul>
            </div>
          )}

          {step === 5 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {([
                ['auto', 'Automatic Selection', 'Routes to configured server AI provider (Gemini active by default).'],
                ['gemini', 'Google Gemini', 'Server-side @google/genai (gemini-4-hydrogen).'],
                ['openai', 'OpenAI (ChatGPT)', 'Requires server OPENAI_API_KEY secret.'],
                ['anthropic', 'Anthropic (Claude)', 'Requires server ANTHROPIC_API_KEY secret.'],
              ] as const).map(([id, title, desc]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAiProvider(id)}
                  className={`text-left rounded-lg border p-4 transition-colors ${
                    aiProvider === id
                      ? 'border-blue-700 bg-blue-50/50 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">{title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{desc}</p>
                </button>
              ))}
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="ob-ship" className="block text-xs font-medium">Shipping Policy</label>
                <textarea
                  id="ob-ship"
                  rows={2}
                  value={shippingPolicy}
                  onChange={(e) => setShippingPolicy(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="ob-ret" className="block text-xs font-medium">Return &amp; Refund Policy</label>
                <textarea
                  id="ob-ret"
                  rows={2}
                  value={returnPolicy}
                  onChange={(e) => setReturnPolicy(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="ob-voice" className="block text-xs font-medium">Brand Tone &amp; Guidelines</label>
                <textarea
                  id="ob-voice"
                  rows={2}
                  value={brandVoice}
                  onChange={(e) => setBrandVoice(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {([
                ['manual', 'Manual Mode', 'AI drafts suggested replies for human review before sending.'],
                ['hybrid', 'Hybrid Mode', 'AI answers routine inquiries; escalates refunds and complaints.'],
                ['automatic', 'Automatic Mode', 'AI replies automatically within catalog and policy guardrails.'],
              ] as const).map(([id, title, desc]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAiMode(id)}
                  className={`text-left rounded-lg border p-4 ${
                    aiMode === id ? 'border-blue-700 bg-blue-50/50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{desc}</p>
                </button>
              ))}
            </div>
          )}

          {step === 8 && (
            <div className="space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Define your first AI Advertising Studio brief. It will be saved as a Draft for mandatory human review—never published automatically.
              </p>
              <input
                type="text"
                aria-label="First campaign focus"
                value={campaignGoal}
                onChange={(e) => setCampaignGoal(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
          )}

          {step === 9 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {plans.filter((p) => p.enabled).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlan(p.id)}
                    className={`text-left rounded-lg border p-4 ${
                      selectedPlan === p.id ? 'border-blue-700 bg-blue-50/50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <p className="text-sm font-semibold">{p.name}</p>
                    <p className="text-lg font-display font-bold tabular-nums mt-1">${p.monthlyPriceUsd.toFixed(2)}/mo</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{p.aiMonthlyCredits.toLocaleString()} AI credits</p>
                  </button>
                ))}
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
                <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-700" /> Clear Trial &amp; Renewal Disclosure
                </p>
                <p>
                  Selected plan: <strong>{activePlan.name}</strong> at <strong>${activePlan.monthlyPriceUsd.toFixed(2)}/month</strong> after a <strong>{activePlan.trialDays}-day free trial</strong> ending <strong>December 7, 2026</strong>. Reminder emails are sent 48 hours before renewal, and you may cancel anytime in Billing.
                </p>
              </div>
              <label className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={acceptedTrialTerms}
                  onChange={(e) => setAcceptedTrialTerms(e.target.checked)}
                />
                <span>I acknowledge the 7-day trial duration, renewal pricing, AI usage limits, and cancellation policy.</span>
              </label>
            </div>
          )}

          {/* Step Controls */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <div className="flex items-center gap-3">
              {step >= 2 && step <= 8 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                  className="px-3.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Skip for now
                </button>
              )}

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800"
                >
                  Next Step <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!acceptedTrialTerms}
                  onClick={() =>
                    onComplete({
                      businessName: businessName.trim() || 'Yahivo',
                      storeDomain: storeDomain.trim() || 'www.yahivo.com',
                      aiProvider,
                      aiMode,
                      shippingPolicy,
                      returnPolicy,
                      brandVoice,
                      planTier: selectedPlan,
                      aiMonthlyLimit: activePlan.aiMonthlyCredits,
                      subscriptionStatus: 'trialing',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-blue-700 text-white text-sm font-semibold hover:bg-blue-800 disabled:opacity-40"
                >
                  Activate 7-Day Trial &amp; Open Dashboard
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

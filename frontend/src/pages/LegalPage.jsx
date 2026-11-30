import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, RefreshCw, ShieldCheck } from 'lucide-react';
import Footer from '../components/layout/Footer';
import Navbar from '../components/layout/Navbar';

const EFFECTIVE_DATE = 'November 30, 2026';

const LEGAL_DOCUMENTS = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How VoicedIn collects, uses, isolates, and protects your account and invoicing data.',
    icon: ShieldCheck,
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you register or use VoicedIn, we collect your name, email address, authentication method (salted password hash or verified Google identity token), and the business profile, client contacts, invoice items, and payment records you enter to generate invoices.',
      },
      {
        heading: '2. Google Sign-In Data',
        body: 'If you sign in with Google, VoicedIn verifies the signed Google ID token on our server and stores only your Google account subject identifier, verified email address, display name, and profile avatar URL for authentication. VoicedIn does not access your Gmail, Drive, or Contacts.',
      },
      {
        heading: '3. Data Storage, Tenant Isolation & Security',
        body: 'All application data is stored in PostgreSQL and private object storage accessed strictly through VoicedIn’s authenticated backend API—the browser never connects directly to the database. Every business profile, client, invoice, export, and share record is scoped to your authenticated user account and protected over HTTPS with signed JWT session tokens.',
      },
      {
        heading: '4. Your Rights & Data Portability',
        body: 'You retain ownership of your business and invoice records. You can export your invoices in PDF, CSV, or Excel format inside the app, revoke public invoice share links, or request account assistance through the in-app Subscription support channel.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Clear terms governing Demo and Premium access to VoicedIn invoicing tools.',
    icon: FileText,
    sections: [
      {
        heading: '1. Scope of Service',
        body: 'VoicedIn provides browser-based invoice drafting, client memory, invoice numbering, PDF/CSV/Excel exports, public invoice view links, and payment status tracking on an “as-is” and “as-available” basis.',
      },
      {
        heading: '2. Demo vs. Premium Accounts',
        body: 'New accounts start in Demo mode, which permits up to 3 demo invoices and includes a demo watermark on generated exports. Premium subscriptions unlock unlimited invoices, template selection, exports, and watermark-free PDFs at the in-app plan price (currently ₹49/month).',
      },
      {
        heading: '3. Accuracy of Invoices & GST Compliance',
        body: 'You are solely responsible for verifying invoice calculations, GSTIN details, HSN/SAC tax rates, customer billing information, payment instructions, and all tax or statutory filings required under Indian GST law or other applicable regulations. VoicedIn is software tooling, not a chartered accountant or tax advisor.',
      },
      {
        heading: '4. Public Share Links & Acceptable Use',
        body: 'When you generate a public share link for an invoice, anyone holding that token URL can view that invoice until disabled. You agree not to upload unlawful content, abuse API rate limits, or attempt to access another tenant’s data. To the maximum extent permitted by law, VoicedIn’s total liability for any claim is limited to the subscription fees actually paid by you for the active billing period.',
      },
    ],
  },
  refunds: {
    title: 'Refund Policy',
    subtitle: 'Transparent rules for UPI-verified ₹49/month subscriptions and cancellations.',
    icon: RefreshCw,
    sections: [
      {
        heading: '1. No Auto-Debit or Surprise Renewals',
        body: 'VoicedIn Premium (₹49/month) is activated manually after you complete a UPI/QR transfer and submit a verification request inside your Subscription page. We do not store cards or set up recurring automatic debits, so you will never be charged unexpectedly when a period ends.',
      },
      {
        heading: '2. Cancellations',
        body: 'Because there is no automatic renewal, you may stop using Premium at any time simply by choosing not to renew for the next 30-day cycle. Your existing invoices and account data remain preserved in your account.',
      },
      {
        heading: '3. Duplicate Payments & Unactivated Requests',
        body: 'If you accidentally send a duplicate UPI payment, transfer an incorrect amount, or your Premium access is not activated within 24 hours of submitting confirmation from the Subscription page, report the issue using your registered account email and UPI UTR/reference number via the Subscription support details inside the app. Verified duplicate or unactivated payments are refunded to the source UPI ID within 5–7 business days.',
      },
      {
        heading: '4. Completed Activations',
        body: 'Once a ₹49 monthly Premium cycle has been activated for your account, that digital subscription fee is generally non-refundable except in cases of duplicate charge or verified extended service outage.',
      },
    ],
  },
};

export default function LegalPage({ type = 'privacy' }) {
  const doc = LEGAL_DOCUMENTS[type] || LEGAL_DOCUMENTS.privacy;
  const Icon = doc.icon;

  useEffect(() => {
    if (window.scrollY > 0) {
      window.scrollTo(0, 0);
    }
  }, [type]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="flex-1 pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-10">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-11 h-11 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{doc.title}</h1>
                <p className="text-sm text-slate-500 mt-1">{doc.subtitle}</p>
                <p className="text-xs text-slate-400 mt-2">Last updated: {EFFECTIVE_DATE}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pb-6 mb-8 border-b border-slate-100">
              {[
                { key: 'privacy', label: 'Privacy Policy', to: '/privacy' },
                { key: 'terms', label: 'Terms of Service', to: '/terms' },
                { key: 'refunds', label: 'Refund Policy', to: '/refunds' },
              ].map((tab) => (
                <Link
                  key={tab.key}
                  to={tab.to}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    type === tab.key
                      ? 'bg-primary-500 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>

            <div className="space-y-7">
              {doc.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="text-base font-semibold text-slate-900 mb-2">{section.heading}</h2>
                  <p className="text-sm leading-relaxed text-slate-600">{section.body}</p>
                </section>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

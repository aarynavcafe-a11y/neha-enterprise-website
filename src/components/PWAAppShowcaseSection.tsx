import React from 'react';
import { CheckCircle2, Monitor, ShieldCheck, Smartphone, WifiOff, Zap } from 'lucide-react';
import type { Language } from '../types.ts';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { SafeImage } from './SafeImage';
import { PWAInstallButton } from './PWAInstallButton';

interface PWAAppShowcaseSectionProps {
  lang: Language;
}

export const PWAAppShowcaseSection: React.FC<PWAAppShowcaseSectionProps> = ({ lang }) => {
  const { isInstalled } = usePWAInstall();

  const highlights =
    lang === 'hi'
      ? [
          {
            icon: Zap,
            title: 'होम स्क्रीन से तुरंत लॉन्च',
            desc: 'Play Store या बड़े डाउनलोड के बिना Android फोन और Windows PC पर तुरंत इंस्टॉल करें।',
          },
          {
            icon: WifiOff,
            title: 'ऑफ़लाइन सेवा एक्सेस',
            desc: 'इंटरनेट धीमा या बंद होने पर भी सभी 50 सेवाओं की जानकारी और स्थानीय अनुरोध उपलब्ध।',
          },
          {
            icon: Smartphone,
            title: 'नेटिव मोबाइल ऐप अनुभव',
            desc: 'फुल-स्क्रीन स्टैंडअलोन व्यू और एक हाथ से आसान 5-टैब बॉटम नेविगेशन बार।',
          },
          {
            icon: ShieldCheck,
            title: 'सुरक्षित HTTPS डोमेन',
            desc: 'आधिकारिक डोमेन nehaenterpriselkh.in पर तेज़ और सुरक्षित डिजिटल प्लेटफ़ॉर्म।',
          },
        ]
      : [
          {
            icon: Zap,
            title: 'Instant Home Screen Launch',
            desc: 'Install directly on Android phones, tablets, and Windows PCs with zero app-store wait.',
          },
          {
            icon: WifiOff,
            title: 'Offline Ready Architecture',
            desc: 'Browse all 50 digital services, documents checklists, and saved requests even offline.',
          },
          {
            icon: Smartphone,
            title: 'Native Android Feel',
            desc: 'Standalone full-screen display mode with thumb-friendly 5-tab mobile bottom navigation.',
          },
          {
            icon: ShieldCheck,
            title: 'Verified HTTPS Platform',
            desc: 'Engineered for secure, fast performance on https://nehaenterpriselkh.in.',
          },
        ];

  return (
    <section
      id="mobile-app"
      className="relative overflow-hidden border-b border-slate-200/80 bg-[#050C24] py-16 text-white sm:py-22 dark:border-cyan-500/15"
    >
      <div
        aria-hidden="true"
        className="bg-tech-grid pointer-events-none absolute inset-0 opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.22),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.28),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Prominent 3D Device Showcase */}
          <div className="lg:col-span-5">
            <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#081538]/90 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.9)] backdrop-blur-xl">
              <div
                aria-hidden="true"
                className="h-0.5 w-full bg-gradient-to-r from-[#22D3EE] via-[#2563EB] to-transparent"
              />
              <SafeImage
                src="/src/assets/images/mobile_pwa_app_showcase_3d_1795842849906.jpg"
                alt="NEHA ENTERPRISE Progressive Web App running on modern smartphone and Windows laptop"
                fallbackTitle="NEHA ENTERPRISE Mobile & Desktop App"
                className="aspect-[4/3] w-full flex-1 object-cover lg:aspect-auto lg:h-full"
              />
              <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#040A1E]/95 px-5 py-4 text-xs text-cyan-200/90">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Smartphone className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                  <span>Android · iOS</span>
                </span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Monitor className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                  <span>Windows Chrome / Edge</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right: Native App Pitch & Prominent Install CTA */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-cyan-300 sm:text-sm">
              {lang === 'hi'
                ? 'मोबाइल व डेस्कटॉप ऐप (PWA)'
                : 'NEHA ENTERPRISE Mobile & Desktop App'}
            </p>
            <h2
              className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {lang === 'hi'
                ? 'NEHA ऐप अपने फोन और कंप्यूटर पर इंस्टॉल करें'
                : 'Carry All 50 Digital Services Right on Your Home Screen'}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100/85 sm:text-base">
              {lang === 'hi'
                ? 'एक क्लिक में हमारी वेबसाइट को एक तेज़, हल्के और ऑफ़लाइन-सक्षम ऐप के रूप में इंस्टॉल करें — Android मोबाइल, टैबलेट और Windows डेस्कटॉप के लिए पूरी तरह तैयार।'
                : 'Install nehaenterpriselkh.in directly as a lightweight standalone application with instant launch, offline service lookup, and smooth touch navigation.'}
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-cyan-400/15 bg-white/[0.04] p-4 backdrop-blur-md transition-colors hover:border-cyan-400/35"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-display text-sm font-semibold text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-blue-100/75">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {isInstalled ? (
                <div className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-400/15 px-5 text-sm font-semibold text-cyan-200">
                  <CheckCircle2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                  <span>
                    {lang === 'hi'
                      ? 'NEHA ऐप आपके डिवाइस पर इंस्टॉल है'
                      : 'NEHA App Is Installed on This Device'}
                  </span>
                </div>
              ) : (
                <PWAInstallButton lang={lang} variant="hero" />
              )}

              <span className="font-mono-num text-xs text-cyan-200/75">
                https://nehaenterpriselkh.in
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

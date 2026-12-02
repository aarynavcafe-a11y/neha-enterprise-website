import React, { useState } from 'react';
import { Award, BadgeCheck, Briefcase, Building2, Check, Compass, Copy, GraduationCap, MapPin, MessageCircle, Phone, ShieldCheck, Target } from 'lucide-react';
import type { BusinessCredentials, Language } from '../types.ts';
import { BUSINESS_INFO } from '../data/translations';
import { DEFAULT_BUSINESS_CREDENTIALS } from '../services/credentialsApi';
import { buildWhatsAppUrl } from '../utils/storage';
import { SafeImage } from './SafeImage';

interface ProprietorSectionProps {
  lang: Language;
  credentials?: BusinessCredentials;
}

const PROPRIETOR_CONTENT = {
  en: {
    kicker: 'About the Proprietor',
    sectionTitle: 'Leadership & Legacy Since 2005',
    name: 'Chandan Kumar Sinha',
    role: 'Founder & Proprietor – NEHA ENTERPRISE, LAUKAHA',
    descriptors: 'Digital Services Professional · Computer Educationist · Entrepreneur',
    sinceLabel: 'Established 02 October 2005',
    journeyTitle: 'A Journey of Trust, Technology & Digital Empowerment Since 2005',
    leadParagraph:
      'Chandan Kumar Sinha is the Founder and Proprietor of NEHA ENTERPRISE, Laukaha, established on 2nd October 2005. With over two decades of professional experience in computer operations, digital services, data management, customer support and computer education, he has been dedicated to bringing essential digital services closer to people.',
    paragraphs: [
      'His vision is to make digital technology and online government services accessible, affordable and convenient for everyone, especially people in rural and underserved areas.',
      'Through NEHA ENTERPRISE, he aims to provide reliable digital assistance, online application services, documentation support, printing solutions, computer education, technical support and doorstep digital services under one platform.',
    ],
    educationTitle: 'Educational Qualifications',
    education: [
      'MCA – Master of Computer Applications',
      'PGDCA – Post Graduate Diploma in Computer Applications',
      'MA – English',
      'MA – Music',
    ],
    experienceTitle: 'Professional Experience',
    experience: [
      {
        num: '01',
        text: 'Over 20 years of experience in computer operations and digital service management.',
      },
      {
        num: '02',
        text: 'Extensive experience in online applications, documentation, data entry and customer assistance.',
      },
      {
        num: '03',
        text: 'Experience in computer education, digital literacy and student skill development.',
      },
      {
        num: '04',
        text: 'Involvement in social welfare, personality development and educational initiatives.',
      },
    ],
    visionTitle: 'Our Vision',
    visionDesc:
      'To bridge the digital divide by providing accessible, affordable and reliable digital services to every individual, particularly in rural communities.',
    missionTitle: 'Our Mission',
    missionDesc:
      'To empower people through technology, digital literacy, quality services and customer-oriented support.',
    connectLabel: 'Connect with Founder’s Desk',
    callBtn: 'Call 9709310643',
    whatsappBtn: 'WhatsApp',
    closingBanner: 'NEHA ENTERPRISE – Your Trusted Digital Partner Since 2005.',
    closingSub: 'हर जरूरत का डिजिटल समाधान, भरोसे के साथ हर कदम।',
  },
  hi: {
    kicker: 'संस्थापक एवं प्रोपराइटर परिचय',
    sectionTitle: '2005 से विश्वसनीय नेतृत्व एवं डिजिटल सेवा',
    name: 'चंदन कुमार सिन्हा',
    role: 'संस्थापक एवं प्रोपराइटर – NEHA ENTERPRISE, लौकहा',
    descriptors: 'अनुभवी डिजिटल सेवा विशेषज्ञ · कंप्यूटर शिक्षक · उद्यमी',
    sinceLabel: 'स्थापना: 02 अक्टूबर 2005',
    journeyTitle: '2005 से विश्वास, तकनीक और डिजिटल सशक्तिकरण की यात्रा',
    leadParagraph:
      'चंदन कुमार सिन्हा NEHA ENTERPRISE, लौकहा के संस्थापक एवं प्रोपराइटर हैं। 2 अक्टूबर 2005 को स्थापित इस प्रतिष्ठान के माध्यम से वे पिछले दो दशकों से अधिक समय से कंप्यूटर, डिजिटल सेवाओं, ऑनलाइन आवेदन, दस्तावेजीकरण, कंप्यूटर शिक्षा एवं तकनीकी सहायता के क्षेत्र में अपनी सेवाएँ प्रदान कर रहे हैं।',
    paragraphs: [
      'उनका उद्देश्य ग्रामीण एवं पिछड़े क्षेत्रों के लोगों तक डिजिटल तकनीक और आवश्यक सरकारी एवं गैर-सरकारी ऑनलाइन सेवाओं को सरल, सुलभ एवं किफायती तरीके से पहुँचाना है।',
      'वे डिजिटल साक्षरता, शिक्षा, कौशल विकास और सामाजिक सशक्तिकरण को भी विशेष महत्व देते हैं।',
    ],
    educationTitle: 'शैक्षणिक योग्यताएँ',
    education: [
      'MCA – मास्टर ऑफ कंप्यूटर एप्लीकेशन्स',
      'PGDCA – पोस्ट ग्रेजुएट डिप्लोमा इन कंप्यूटर एप्लीकेशन्स',
      'MA – अंग्रेज़ी (English)',
      'MA – संगीत (Music)',
    ],
    experienceTitle: 'व्यावसायिक अनुभव',
    experience: [
      {
        num: '01',
        text: 'कंप्यूटर संचालन और डिजिटल सेवा प्रबंधन में 20 वर्षों से अधिक का अनुभव।',
      },
      {
        num: '02',
        text: 'ऑनलाइन आवेदन, दस्तावेजीकरण, डेटा एंट्री एवं ग्राहक सहायता में व्यापक अनुभव।',
      },
      {
        num: '03',
        text: 'कंप्यूटर शिक्षा, डिजिटल साक्षरता और छात्र कौशल विकास में सक्रिय योगदान।',
      },
      {
        num: '04',
        text: 'सामाजिक कल्याण, व्यक्तित्व विकास एवं शैक्षणिक पहलों में सहभागिता।',
      },
    ],
    visionTitle: 'हमारा दृष्टिकोण',
    visionDesc:
      'ग्रामीण एवं पिछड़े क्षेत्रों के प्रत्येक व्यक्ति तक सरल, सुलभ, किफायती और विश्वसनीय डिजिटल सेवाएँ पहुँचाकर डिजिटल दूरी को कम करना।',
    missionTitle: 'हमारा संकल्प',
    missionDesc:
      'हर व्यक्ति तक डिजिटल सुविधा, हर घर तक तकनीकी सहायता — तकनीक, डिजिटल साक्षरता और ग्राहक-केंद्रित सेवा के माध्यम से सशक्तिकरण।',
    connectLabel: 'सीधा संपर्क करें',
    callBtn: 'कॉल: 9709310643',
    whatsappBtn: 'व्हाट्सएप',
    closingBanner: 'हमारा संकल्प – हर व्यक्ति तक डिजिटल सुविधा, हर घर तक तकनीकी सहायता।',
    closingSub: 'NEHA ENTERPRISE – हर जरूरत का डिजिटल समाधान, भरोसे के साथ हर कदम।',
  },
};

export const ProprietorSection: React.FC<ProprietorSectionProps> = ({
  lang,
  credentials = DEFAULT_BUSINESS_CREDENTIALS,
}) => {
  const c = PROPRIETOR_CONTENT[lang];
  const [copiedField, setCopiedField] = useState<'udyam' | 'csc' | null>(null);

  const handleCopyCredential = async (field: 'udyam' | 'csc', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const founderWhatsappUrl = buildWhatsAppUrl(
    BUSINESS_INFO.whatsappNumber,
    lang === 'en'
      ? 'Namaste Chandan ji, I visited the Neha Enterprise, Laukaha website and would like to inquire about your services.'
      : 'नमस्ते चंदन जी, मैंने नेहा एंटरप्राइज, लौकहा की वेबसाइट देखी और मुझे आपकी सेवाओं के बारे में जानकारी चाहिए।'
  );

  return (
    <section
      id="proprietor"
      className="border-b border-slate-200/80 bg-[#F7FAFF] py-16 sm:py-22 dark:border-blue-950/80 dark:bg-[#050B18]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wide text-[#0891B2] sm:text-sm dark:text-cyan-300">
            {c.kicker}
          </p>
          <h2
            className="mt-2 font-display text-2xl font-bold tracking-tight text-[#050C24] sm:text-3xl lg:text-4xl dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            {c.sectionTitle}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Executive Glass Portrait Column */}
          <aside className="lg:col-span-4">
            <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_22px_55px_-28px_rgba(5,12,36,0.25)] dark:border-cyan-500/15 dark:bg-[#0A1530]">
              <div
                aria-hidden="true"
                className="h-1 w-full bg-gradient-to-r from-[#0B1E4B] via-[#2563EB] to-[#22D3EE]"
              />
              <div className="overflow-hidden bg-slate-100 dark:bg-[#050C24]">
                <SafeImage
                  src="/src/assets/images/proprietor_portrait_1795775923909.jpg"
                  alt="Chandan Kumar Sinha — Founder & Proprietor of NEHA ENTERPRISE, Laukaha"
                  fallbackTitle="Chandan Kumar Sinha"
                  className="aspect-[3/4] w-full object-cover object-top"
                />
              </div>

              <div className="p-6">
                <p className="font-mono-num text-xs font-semibold text-[#0891B2] dark:text-cyan-300">
                  {c.sinceLabel}
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#0A1A40] dark:text-white">
                  {c.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {c.role}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {c.descriptors}
                </p>

                {/* Educational Qualifications */}
                <div className="mt-5 border-t border-slate-200/80 pt-5 dark:border-blue-900/60">
                  <div className="flex items-center gap-2">
                    <GraduationCap
                      className="h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-sky-400"
                      aria-hidden="true"
                    />
                    <h4 className="font-display text-sm font-semibold text-[#0A1A40] dark:text-white">
                      {c.educationTitle}
                    </h4>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {c.education.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                      >
                        <Award
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0891B2] dark:text-cyan-300"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Direct Contact Buttons */}
                <div className="mt-5 border-t border-slate-200/80 pt-5 dark:border-cyan-500/15">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {c.connectLabel}
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <a
                      href={`tel:${BUSINESS_INFO.phonePrimary}`}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#050C24] transition-colors hover:border-cyan-400 hover:bg-cyan-50/50 dark:border-cyan-500/20 dark:bg-[#050C24] dark:text-slate-100 dark:hover:bg-[#102247]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
                      <span className="font-mono-num">{c.callBtn}</span>
                    </a>
                    <a
                      href={founderWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-3 text-xs font-semibold text-white transition-opacity hover:opacity-95"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-cyan-200" aria-hidden="true" />
                      <span>{c.whatsappBtn}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Executive Narrative, Experience, Vision & Mission */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_20px_50px_-28px_rgba(15,37,87,0.16)] sm:p-8 dark:border-blue-900/60 dark:bg-[#0C1832]">
              <h3
                className="font-display text-xl font-bold tracking-tight text-[#0A1A40] sm:text-2xl dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                {c.journeyTitle}
              </h3>

              <div className="mt-5 space-y-4">
                <p className="text-base leading-relaxed font-medium text-slate-800 sm:text-[17px] dark:text-slate-100">
                  {c.leadParagraph}
                </p>
                {c.paragraphs.map((para) => (
                  <p
                    key={para}
                    className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300"
                  >
                    {para}
                  </p>
                ))}
              </div>

              {/* Professional Experience */}
              <div className="mt-8 border-t border-slate-200/80 pt-7 dark:border-blue-900/60">
                <div className="flex items-center gap-2.5">
                  <Briefcase
                    className="h-5 w-5 shrink-0 text-[#1D4ED8] dark:text-sky-400"
                    aria-hidden="true"
                  />
                  <h4 className="font-display text-lg font-semibold text-[#0A1A40] dark:text-white">
                    {c.experienceTitle}
                  </h4>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {c.experience.map((item) => (
                    <div
                      key={item.num}
                      className="rounded-2xl border border-slate-200/80 bg-[#F7FAFF] p-4 dark:border-blue-900/50 dark:bg-[#081228]"
                    >
                      <span className="font-mono-num text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                        {item.num}.
                      </span>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vision & Mission */}
              <div className="mt-6 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-blue-200/70 bg-blue-50/50 p-5 dark:border-blue-800/50 dark:bg-blue-950/35">
                  <div className="flex items-center gap-2">
                    <Compass
                      className="h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-cyan-300"
                      aria-hidden="true"
                    />
                    <h4 className="font-display text-base font-semibold text-[#050C24] dark:text-white">
                      {c.visionTitle}
                    </h4>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {c.visionDesc}
                  </p>
                </div>

                <div className="rounded-2xl border border-cyan-200/80 bg-cyan-50/50 p-5 dark:border-cyan-500/25 dark:bg-cyan-950/30">
                  <div className="flex items-center gap-2">
                    <Target
                      className="h-4 w-4 shrink-0 text-[#0891B2] dark:text-cyan-300"
                      aria-hidden="true"
                    />
                    <h4 className="font-display text-base font-semibold text-[#050C24] dark:text-white">
                      {c.missionTitle}
                    </h4>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {c.missionDesc}
                  </p>
                </div>
              </div>

              {/* Institutional Signature Banner */}
              <div className="mt-6 rounded-2xl border border-cyan-400/25 bg-gradient-to-r from-[#050E26] via-[#0B2256] to-[#0E4B7A] px-6 py-5 text-white">
                <p className="font-display text-base font-semibold tracking-tight text-white">
                  {c.closingBanner}
                </p>
                <p className="mt-1 text-xs font-medium text-cyan-200">{c.closingSub}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Business Registration & Credentials Section */}
        <div
          id="business-credentials"
          className="mt-12 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_22px_55px_-28px_rgba(5,12,36,0.2)] sm:p-8 dark:border-cyan-500/20 dark:bg-[#0A1530]"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 md:flex-row md:items-end dark:border-cyan-500/15">
            <div>
              <p className="text-xs font-semibold tracking-wide text-[#0891B2] uppercase dark:text-cyan-300">
                {lang === 'hi'
                  ? 'व्यवसाय पंजीकरण एवं पहचान विवरण'
                  : 'Business Registration & Credentials'}
              </p>
              <h3
                className="mt-1.5 font-display text-xl font-bold tracking-tight text-[#050C24] sm:text-2xl dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                {lang === 'hi'
                  ? 'पंजीकृत उद्यम विवरण (Verified Enterprise Details)'
                  : 'Registered Enterprise Credentials'}
              </h3>
            </div>
            <div className="text-xs text-slate-600 md:text-right dark:text-slate-300">
              <p className="font-display text-sm font-bold text-[#050C24] dark:text-white">
                {credentials.businessName}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-slate-600 dark:text-cyan-200/85">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0891B2] dark:text-cyan-300" aria-hidden="true" />
                <span>{credentials.businessLocation}</span>
              </p>
            </div>
          </div>

          {/* Two Separate Responsive Credential Cards */}
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Card 1: Prominent Udyam Registration Card */}
            <div className="relative overflow-hidden rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-[#050E26] via-[#0B1E4B] to-[#113173] p-6 text-white shadow-[0_18px_45px_-24px_rgba(8,145,178,0.45)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#22D3EE] via-[#38BDF8] to-[#1D4ED8]"
              />
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-300/30 bg-cyan-400/15 text-cyan-200">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold tracking-wide text-cyan-300 uppercase">
                      {lang === 'hi' ? 'प्रमुख उद्यम पंजीकरण' : 'MSME Enterprise Registration'}
                    </p>
                    <h4 className="font-display text-base font-bold text-white sm:text-lg">
                      {lang === 'hi' ? 'उद्यम पंजीकरण संख्या (Udyam)' : 'Udyam Registration'}
                    </h4>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyCredential('udyam', credentials.udyamRegistrationNumber)}
                  aria-label={
                    lang === 'hi' ? 'उद्यम पंजीकरण संख्या कॉपी करें' : 'Copy Udyam Registration Number'
                  }
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-cyan-300/30 bg-white/10 px-2.5 text-[11px] font-semibold text-cyan-100 transition-colors hover:bg-white/20"
                >
                  {copiedField === 'udyam' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'कॉपी हुआ' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'कॉपी' : 'Copy'}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-5 rounded-xl border border-cyan-300/25 bg-[#040B1D]/70 px-4 py-3.5">
                <p className="text-[11px] font-medium text-cyan-200/80">
                  {lang === 'hi' ? 'उद्यम पंजीकरण संख्या' : 'Udyam Registration Number'}
                </p>
                <p className="font-mono-num mt-1 break-all font-display text-xl font-bold tracking-wide text-white sm:text-2xl">
                  {credentials.udyamRegistrationNumber}
                </p>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-2 border-t border-white/10 pt-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-blue-200/75">{lang === 'hi' ? 'व्यवसाय का नाम' : 'Business Name'}</dt>
                  <dd className="mt-0.5 font-semibold text-white">{credentials.businessName}</dd>
                </div>
                <div>
                  <dt className="text-blue-200/75">{lang === 'hi' ? 'स्थान' : 'Business Location'}</dt>
                  <dd className="mt-0.5 font-semibold text-cyan-100">{credentials.businessLocation}</dd>
                </div>
              </dl>
            </div>

            {/* Card 2: Separate CSC Registration / VLE ID Card */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-[#F7FAFF] p-6 dark:border-cyan-500/25 dark:bg-[#071128]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2]"
              />
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-[#0891B2] dark:text-cyan-300">
                    <BadgeCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold tracking-wide text-[#0891B2] uppercase dark:text-cyan-300">
                      {lang === 'hi' ? 'सीएससी पंजीकरण विवरण' : 'Digital Service Centre ID'}
                    </p>
                    <h4 className="font-display text-base font-bold text-[#050C24] sm:text-lg dark:text-white">
                      {lang === 'hi' ? 'CSC पंजीकरण / VLE ID' : 'CSC Registration'}
                    </h4>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopyCredential('csc', credentials.cscVleId)}
                  aria-label={
                    lang === 'hi' ? 'CSC VLE ID कॉपी करें' : 'Copy CSC Registration / VLE ID'
                  }
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-[11px] font-semibold text-slate-700 transition-colors hover:border-[#0891B2] hover:text-[#0891B2] dark:border-cyan-500/25 dark:bg-[#0B1938] dark:text-cyan-200"
                >
                  {copiedField === 'csc' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'कॉपी हुआ' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{lang === 'hi' ? 'कॉपी' : 'Copy'}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-5 rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 dark:border-cyan-500/20 dark:bg-[#050C24]">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {lang === 'hi' ? 'CSC रजिस्ट्रेशन / VLE ID' : 'CSC Registration / VLE ID'}
                </p>
                <p className="font-mono-num mt-1 break-all font-display text-xl font-bold tracking-wide text-[#0B1E4B] sm:text-2xl dark:text-cyan-200">
                  {credentials.cscVleId}
                </p>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-2 border-t border-slate-200/80 pt-4 text-xs sm:grid-cols-2 dark:border-cyan-500/15">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? 'केंद्र का नाम' : 'Enterprise Name'}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#050C24] dark:text-white">
                    {credentials.businessName}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? 'केंद्र का स्थान' : 'Service Location'}
                  </dt>
                  <dd className="mt-0.5 font-semibold text-slate-700 dark:text-slate-200">
                    {credentials.businessLocation}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Transparent Non-Government Independence Notice */}
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-cyan-500/15 dark:bg-[#071128] dark:text-slate-300">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-[#0891B2] dark:text-cyan-300"
              aria-hidden="true"
            />
            <span>
              {lang === 'hi'
                ? `${credentials.businessName} एक स्वतंत्र निजी डिजिटल सेवा उद्यम है। उपरोक्त पंजीकरण संख्याएँ ग्राहक पारदर्शिता के लिए दी गई हैं और किसी सरकारी स्वामित्व, साझेदारी या सरकारी अनुमोदन का दावा नहीं करती हैं।`
                : `${credentials.businessName} is an independent private digital service enterprise. The registration identifiers above are shared strictly for customer transparency and do not claim government ownership, partnership, or endorsement.`}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import type { Language } from '../types.ts';
import { SERVICES } from '../data/services';
import { BUSINESS_INFO, TRANSLATIONS } from '../data/translations';
import { buildWhatsAppUrl, isValidIndianPhone } from '../utils/storage';

interface ContactSectionProps {
  lang: Language;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang].contact;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedService, setSelectedService] = useState(SERVICES[0].id);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedPayload, setSubmittedPayload] = useState<{
    name: string;
    phone: string;
    serviceNameEn: string;
    serviceNameHi: string;
    message: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setError(t.validationName);
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setError(t.validationPhone);
      return;
    }
    if (trimmedMessage.length < 5) {
      setError(t.validationMessage);
      return;
    }

    const svc = SERVICES.find((s) => s.id === selectedService);
    setError('');
    setSubmittedPayload({
      name: trimmedName,
      phone: phone.replace(/\D/g, ''),
      serviceNameEn: svc ? svc.name.en : 'General Digital Service',
      serviceNameHi: svc ? svc.name.hi : 'सामान्य डिजिटल सेवा',
      message: trimmedMessage,
    });
  };

  const directWhatsappLink = buildWhatsAppUrl(
    BUSINESS_INFO.whatsappNumber,
    lang === 'en'
      ? 'Namaste Neha Enterprise, Laukaha. I need information about your digital services.'
      : 'नमस्ते नेहा एंटरप्राइज, लौकहा। मुझे आपकी डिजिटल सेवाओं की जानकारी चाहिए।'
  );

  const inquiryWhatsappLink = submittedPayload
    ? buildWhatsAppUrl(
        BUSINESS_INFO.whatsappNumber,
        lang === 'hi'
          ? `नमस्ते नेहा एंटरप्राइज, लौकहा।\nनाम: ${submittedPayload.name}\nमोबाइल: ${submittedPayload.phone}\nसेवा: ${submittedPayload.serviceNameHi}\nसंदेश: ${submittedPayload.message}`
          : `Namaste Neha Enterprise, Laukaha.\nName: ${submittedPayload.name}\nPhone: ${submittedPayload.phone}\nService: ${submittedPayload.serviceNameEn}\nMessage: ${submittedPayload.message}`
      )
    : directWhatsappLink;

  return (
    <section
      id="contact"
      className="relative border-b border-slate-200/80 bg-[#F7FAFF] py-16 sm:py-22 dark:border-blue-950/80 dark:bg-[#050B18]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#0891B2] sm:text-sm dark:text-cyan-300">
            {t.kicker}
          </p>
          <h2
            className="mt-2 font-display text-2xl font-bold tracking-tight text-[#050C24] sm:text-3xl lg:text-4xl dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            {t.title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            {t.subtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Direct Call, WhatsApp, Email, Address */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* WhatsApp Priority Card */}
            <div className="relative overflow-hidden rounded-3xl border border-cyan-400/25 bg-gradient-to-br from-[#050E26] via-[#0B2256] to-[#0E4B7A] p-6 text-white shadow-[0_24px_60px_-28px_rgba(5,12,36,0.55)]">
              <div
                aria-hidden="true"
                className="bg-tech-grid pointer-events-none absolute inset-0 opacity-25"
              />
              <div className="relative">
                <div className="flex items-center gap-2.5">
                  <MessageCircle className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold">{t.whatsappTitle}</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-blue-100/90">{t.whatsappDesc}</p>
                <a
                  href={directWhatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#06B6D4] to-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.whatsappBtn}</span>
                </a>
              </div>
            </div>

            {/* Structured Contact Details */}
            <div className="divide-y divide-slate-200/80 rounded-3xl border border-slate-200/90 bg-white/95 shadow-[0_20px_50px_-30px_rgba(15,37,87,0.2)] dark:divide-blue-900/60 dark:border-blue-900/60 dark:bg-[#0C1832]">
              <div className="flex items-start gap-3.5 p-4 sm:p-5">
                <Phone
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8] dark:text-sky-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.callTitle}
                  </p>
                  <div className="font-mono-num mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-semibold text-[#0A1A40] dark:text-white">
                    <a
                      href={`tel:${BUSINESS_INFO.phonePrimary}`}
                      className="hover:text-[#1D4ED8] hover:underline dark:hover:text-sky-300"
                    >
                      +91 {BUSINESS_INFO.phonePrimary}
                    </a>
                    <span aria-hidden="true" className="text-slate-400">
                      /
                    </span>
                    <a
                      href={`tel:${BUSINESS_INFO.phoneSecondary}`}
                      className="hover:text-[#1D4ED8] hover:underline dark:hover:text-sky-300"
                    >
                      +91 {BUSINESS_INFO.phoneSecondary}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 sm:p-5">
                <Mail
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8] dark:text-sky-400"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.emailTitle}
                  </p>
                  <a
                    href={`mailto:${BUSINESS_INFO.email}`}
                    className="mt-1 block break-all text-sm font-semibold text-[#0A1A40] hover:text-[#1D4ED8] hover:underline dark:text-white dark:hover:text-sky-300"
                  >
                    {BUSINESS_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 sm:p-5">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#0891B2] dark:text-cyan-300"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.addressTitle}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#0A1A40] dark:text-white">
                    {BUSINESS_INFO.fullName}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {lang === 'en' ? BUSINESS_INFO.locationEn : BUSINESS_INFO.locationHi}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 sm:p-5">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8] dark:text-sky-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.hoursTitle}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                    {lang === 'en' ? BUSINESS_INFO.hoursEn : BUSINESS_INFO.hoursHi}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Validated Inquiry Form */}
          <div className="rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-[0_20px_50px_-30px_rgba(15,37,87,0.2)] sm:p-8 lg:col-span-7 dark:border-blue-900/60 dark:bg-[#0C1832]">
            {submittedPayload ? (
              <div className="flex h-full flex-col justify-center py-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-[#0A1A40] dark:text-white">
                  {t.successTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {t.successDesc}
                </p>

                <div className="mt-5 rounded-2xl border border-slate-200/90 bg-slate-50/90 p-4 text-xs text-slate-700 dark:border-blue-900/60 dark:bg-[#081228] dark:text-slate-300">
                  <p>
                    <span className="font-semibold">{submittedPayload.name}</span> ·{' '}
                    <span className="font-mono-num">{submittedPayload.phone}</span>
                  </p>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    {lang === 'en' ? submittedPayload.serviceNameEn : submittedPayload.serviceNameHi}
                  </p>
                  <p className="mt-2">{submittedPayload.message}</p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={inquiryWhatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F2557] to-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
                  >
                    <MessageCircle className="h-4 w-4 text-amber-300" aria-hidden="true" />
                    <span>{t.sendWhatsappBtn}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedPayload(null);
                      setName('');
                      setPhone('');
                      setMessage('');
                    }}
                    className="inline-flex min-h-[46px] cursor-pointer items-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-blue-900/70 dark:text-slate-200 dark:hover:bg-blue-950"
                  >
                    {t.newMessageBtn}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h3 className="font-display text-xl font-bold text-[#0A1A40] dark:text-white">
                  {t.formTitle}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t.formSubtitle}</p>

                {error && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
                  >
                    {error}
                  </div>
                )}

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {t.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {t.phoneLabel}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      inputMode="numeric"
                      required
                      maxLength={14}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.phonePlaceholder}
                      className="font-mono-num mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="contact-service"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.serviceLabel}
                  </label>
                  <select
                    id="contact-service"
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100 dark:focus:border-sky-400"
                  >
                    {SERVICES.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.name[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {t.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    maxLength={500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.messagePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] dark:border-blue-900/70 dark:bg-[#081228] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400"
                  />
                </div>

                <div className="mt-5">
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1E4B] via-[#1D4ED8] to-[#0891B2] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-transform duration-150 hover:-translate-y-0.5 sm:w-auto"
                  >
                    <Send className="h-4 w-4 text-cyan-200" aria-hidden="true" />
                    <span>{t.submitBtn}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

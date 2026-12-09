import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { SERVICES, SITE_META } from '../data/content';

interface ContactProps {
  preselectedService: string;
  onNotify: (title: string, description: string) => void;
}

interface FormState {
  name: string;
  company: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

type SubmitPhase = 'idle' | 'submitting' | 'success';

const PARTICLE_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

export const Contact: React.FC<ContactProps> = ({
  preselectedService,
  onNotify,
}) => {
  const [form, setForm] = useState<FormState>({
    name: '',
    company: '',
    email: '',
    phone: '',
    service: SERVICES[0].title,
    message: '',
  });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>(
    {},
  );
  const [shakeKey, setShakeKey] = useState(0);
  const [phase, setPhase] = useState<SubmitPhase>('idle');

  useEffect(() => {
    if (!preselectedService) return;
    const match = SERVICES.find(
      (s) =>
        s.title.toLowerCase().includes(preselectedService.toLowerCase()) ||
        preselectedService.toLowerCase().includes(s.title.toLowerCase()),
    );
    if (match) {
      setForm((prev) => ({ ...prev, service: match.title }));
    }
  }, [preselectedService]);

  const validateField = (field: keyof FormState, value: string): string => {
    const trimmed = value.trim();
    if (field === 'name') {
      return trimmed.length < 2 ? 'Please enter your full name.' : '';
    }
    if (field === 'company') {
      return trimmed.length < 2 ? 'Please enter your organisation or ministry.' : '';
    }
    if (field === 'email') {
      return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
        ? 'Please enter a valid business email.'
        : '';
    }
    if (field === 'phone') {
      return trimmed.length < 7 ? 'Please enter a valid contact phone number.' : '';
    }
    if (field === 'message') {
      return trimmed.length < 12
        ? 'Please share a brief overview of your project scope (min. 12 characters).'
        : '';
    }
    return '';
  };

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  };

  const handleBlur = (field: keyof FormState) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, form[field]) }));
  };

  const isFieldValid = (field: keyof FormState) =>
    touched[field] && !errors[field] && form[field].trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fields: (keyof FormState)[] = [
      'name',
      'company',
      'email',
      'phone',
      'message',
    ];
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    const nextTouched: Record<string, boolean> = {};

    fields.forEach((f) => {
      nextTouched[f] = true;
      const err = validateField(f, form[f]);
      if (err) nextErrors[f] = err;
    });

    setTouched(nextTouched);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setShakeKey((k) => k + 1);
      return;
    }

    setPhase('submitting');
    window.setTimeout(() => {
      setPhase('success');
      onNotify(
        'Proposal Request Submitted',
        `Thank you, ${form.name}. Our Muscat estimating team will respond within one business day.`,
      );
      window.setTimeout(() => {
        setForm({
          name: '',
          company: '',
          email: '',
          phone: '',
          service: SERVICES[0].title,
          message: '',
        });
        setTouched({});
        setErrors({});
        setPhase('idle');
      }, 3200);
    }, 950);
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[#0A0A0A] py-24 sm:py-32 topo-pattern"
    >
      <div
        aria-hidden="true"
        className="animate-orb pointer-events-none absolute -bottom-24 right-0 h-[420px] w-[420px] rounded-full bg-[#FFC400]/10 blur-[140px]"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="max-w-2xl"
        >
          <p className="text-xs font-semibold tracking-[0.2em] text-[#FFC400] uppercase">
            Contact &amp; Tenders
          </p>
          <h2
            className="mt-4 font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Request a Proposal or Technical Consultation.
          </h2>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Interactive Glass Proposal Form */}
          <motion.div
            key={shakeKey}
            animate={
              shakeKey > 0 ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }
            }
            transition={{ duration: 0.35 }}
            className="glass-panel rounded-[24px] p-6 sm:p-8 lg:col-span-7"
          >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Floating Label Input: Name */}
                <div className="relative">
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    onBlur={() => handleBlur('name')}
                    placeholder=" "
                    aria-invalid={Boolean(errors.name)}
                    className={`peer w-full rounded-xl border bg-white/[0.04] px-4 pt-6 pb-2.5 pr-10 text-sm text-white transition-all focus:border-[#FFC400] focus:shadow-[0_0_22px_rgba(255,196,0,0.18)] focus:outline-none ${
                      errors.name ? 'border-white/50' : 'border-white/15'
                    }`}
                  />
                  <label
                    htmlFor="contact-name"
                    className="pointer-events-none absolute top-2 left-4 text-[11px] font-medium text-white/55 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-[#FFC400]"
                  >
                    Full Name *
                  </label>
                  {isFieldValid('name') && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-4 right-3.5 text-[#FFC400]"
                    >
                      <Check className="h-4 w-4" />
                    </motion.span>
                  )}
                  {errors.name && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-[#FFC400]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Floating Label Input: Company */}
                <div className="relative">
                  <input
                    id="contact-company"
                    type="text"
                    value={form.company}
                    onChange={(e) => handleChange('company', e.target.value)}
                    onBlur={() => handleBlur('company')}
                    placeholder=" "
                    aria-invalid={Boolean(errors.company)}
                    className={`peer w-full rounded-xl border bg-white/[0.04] px-4 pt-6 pb-2.5 pr-10 text-sm text-white transition-all focus:border-[#FFC400] focus:shadow-[0_0_22px_rgba(255,196,0,0.18)] focus:outline-none ${
                      errors.company ? 'border-white/50' : 'border-white/15'
                    }`}
                  />
                  <label
                    htmlFor="contact-company"
                    className="pointer-events-none absolute top-2 left-4 text-[11px] font-medium text-white/55 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-[#FFC400]"
                  >
                    Company / Authority *
                  </label>
                  {isFieldValid('company') && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-4 right-3.5 text-[#FFC400]"
                    >
                      <Check className="h-4 w-4" />
                    </motion.span>
                  )}
                  {errors.company && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-[#FFC400]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {errors.company}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Floating Label Input: Email */}
                <div className="relative">
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    onBlur={() => handleBlur('email')}
                    placeholder=" "
                    aria-invalid={Boolean(errors.email)}
                    className={`peer w-full rounded-xl border bg-white/[0.04] px-4 pt-6 pb-2.5 pr-10 text-sm text-white transition-all focus:border-[#FFC400] focus:shadow-[0_0_22px_rgba(255,196,0,0.18)] focus:outline-none ${
                      errors.email ? 'border-white/50' : 'border-white/15'
                    }`}
                  />
                  <label
                    htmlFor="contact-email"
                    className="pointer-events-none absolute top-2 left-4 text-[11px] font-medium text-white/55 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-[#FFC400]"
                  >
                    Business Email *
                  </label>
                  {isFieldValid('email') && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-4 right-3.5 text-[#FFC400]"
                    >
                      <Check className="h-4 w-4" />
                    </motion.span>
                  )}
                  {errors.email && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-[#FFC400]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Floating Label Input: Phone */}
                <div className="relative">
                  <input
                    id="contact-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    onBlur={() => handleBlur('phone')}
                    placeholder=" "
                    aria-invalid={Boolean(errors.phone)}
                    className={`peer w-full rounded-xl border bg-white/[0.04] px-4 pt-6 pb-2.5 pr-10 text-sm text-white transition-all focus:border-[#FFC400] focus:shadow-[0_0_22px_rgba(255,196,0,0.18)] focus:outline-none ${
                      errors.phone ? 'border-white/50' : 'border-white/15'
                    }`}
                  />
                  <label
                    htmlFor="contact-phone"
                    className="pointer-events-none absolute top-2 left-4 text-[11px] font-medium text-white/55 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-[#FFC400]"
                  >
                    Phone Number *
                  </label>
                  {isFieldValid('phone') && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-4 right-3.5 text-[#FFC400]"
                    >
                      <Check className="h-4 w-4" />
                    </motion.span>
                  )}
                  {errors.phone && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-[#FFC400]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              {/* Service Dropdown */}
              <div className="relative">
                <label
                  htmlFor="contact-service"
                  className="pointer-events-none absolute top-2 left-4 text-[11px] font-medium text-[#FFC400]"
                >
                  Engineering Service Discipline
                </label>
                <select
                  id="contact-service"
                  value={form.service}
                  onChange={(e) => handleChange('service', e.target.value)}
                  className="w-full appearance-none rounded-xl border border-white/15 bg-[#121212] px-4 pt-6 pb-2.5 text-sm text-white transition-all focus:border-[#FFC400] focus:shadow-[0_0_22px_rgba(255,196,0,0.18)] focus:outline-none"
                >
                  {SERVICES.map((s) => (
                    <option key={s.id} value={s.title} className="bg-[#111111]">
                      {s.title}
                    </option>
                  ))}
                  <option
                    value="Tender Prequalification / General Inquiry"
                    className="bg-[#111111]"
                  >
                    Tender Prequalification / General Inquiry
                  </option>
                </select>
              </div>

              {/* Floating Label Textarea: Message */}
              <div className="relative">
                <textarea
                  id="contact-message"
                  rows={4}
                  value={form.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  onBlur={() => handleBlur('message')}
                  placeholder=" "
                  aria-invalid={Boolean(errors.message)}
                  className={`peer w-full resize-none rounded-xl border bg-white/[0.04] px-4 pt-6 pb-3 text-sm text-white transition-all focus:border-[#FFC400] focus:shadow-[0_0_22px_rgba(255,196,0,0.18)] focus:outline-none ${
                    errors.message ? 'border-white/50' : 'border-white/15'
                  }`}
                />
                <label
                  htmlFor="contact-message"
                  className="pointer-events-none absolute top-2 left-4 text-[11px] font-medium text-white/55 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-[#FFC400]"
                >
                  Project Location, Governorate &amp; Scope Summary *
                </label>
                {errors.message && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-[#FFC400]">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.message}
                  </p>
                )}
              </div>

              {/* Morphing Submit Button with Yellow Particle Burst */}
              <div className="relative flex items-center justify-between gap-4 pt-2">
                <p className="text-xs text-white/50">
                  Direct tender desk:{' '}
                  <span className="text-white/80">{SITE_META.tendersEmail}</span>
                </p>

                <div className="relative">
                  {phase === 'success' && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center"
                    >
                      {PARTICLE_ANGLES.map((deg) => {
                        const rad = (deg * Math.PI) / 180;
                        return (
                          <motion.span
                            key={deg}
                            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                            animate={{
                              x: Math.cos(rad) * 58,
                              y: Math.sin(rad) * 58,
                              opacity: 0,
                              scale: 0.3,
                            }}
                            transition={{ duration: 0.65, ease: 'easeOut' }}
                            className="absolute h-2 w-2 rounded-full bg-[#FFC400]"
                          />
                        );
                      })}
                    </div>
                  )}

                  <motion.button
                    type="submit"
                    disabled={phase !== 'idle'}
                    layout
                    data-cursor="magnetic"
                    className={`inline-flex h-12 items-center justify-center gap-2 rounded-full font-display text-sm font-semibold transition-all duration-300 ${
                      phase === 'submitting'
                        ? 'w-12 bg-[#FFC400] text-[#0A0A0A]'
                        : phase === 'success'
                          ? 'px-7 bg-[#FFC400] text-[#0A0A0A] yellow-glow'
                          : 'px-8 bg-[#FFC400] text-[#0A0A0A] hover:bg-[#FFD84D] hover:shadow-[0_0_32px_rgba(255,196,0,0.35)] active:scale-[0.98]'
                    }`}
                  >
                    {phase === 'submitting' ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : phase === 'success' ? (
                      <>
                        <Check className="h-4 w-4 stroke-[3]" />
                        <span>Proposal Sent</span>
                      </>
                    ) : (
                      <span>Submit Inquiry</span>
                    )}
                  </motion.button>
                </div>
              </div>
            </form>
          </motion.div>

          {/* Right: Office Details + Stylized Muscat Topographic SVG Map */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div className="glass-panel flex items-start gap-4 rounded-[20px] p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFC400]/12 text-[#FFC400]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#FFC400] uppercase">
                    Muscat Headquarters
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-white/80">
                    {SITE_META.addressLine1}
                    <br />
                    {SITE_META.addressLine2}
                    <br />
                    {SITE_META.addressLine3}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="glass-panel flex items-start gap-3.5 rounded-[20px] p-5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFC400]/12 text-[#FFC400]">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-[#FFC400] uppercase">
                      Telephone
                    </p>
                    <p className="mt-1 text-sm font-medium text-white tabular-nums">
                      {SITE_META.phoneDisplay}
                    </p>
                  </div>
                </div>

                <div className="glass-panel flex items-start gap-3.5 rounded-[20px] p-5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFC400]/12 text-[#FFC400]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-[#FFC400] uppercase">
                      Email
                    </p>
                    <a
                      href={`mailto:${SITE_META.tendersEmail}`}
                      className="mt-1 block truncate text-sm font-medium text-white hover:text-[#FFC400]"
                    >
                      {SITE_META.tendersEmail}
                    </a>
                  </div>
                </div>
              </div>

              <div className="glass-panel flex items-center gap-4 rounded-[20px] px-5 py-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFC400]/12 text-[#FFC400]">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-[#FFC400] uppercase">
                    Working Hours
                  </p>
                  <p className="mt-0.5 text-sm text-white/80">
                    {SITE_META.workingHours}
                  </p>
                </div>
              </div>
            </div>

            {/* Stylized Dark Topographic Muscat Map (SVG/CSS, no external map embed) */}
            <div className="glass-panel relative h-56 overflow-hidden rounded-[22px] p-5">
              <svg
                viewBox="0 0 460 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute inset-0 h-full w-full"
                aria-label="Stylised map showing ORD Engineering headquarters in Al Ghubrah, Muscat, Oman"
              >
                <rect width="460" height="220" fill="#0F0F0F" />
                {/* Sea of Oman coastline curve */}
                <path
                  d="M0 38 C110 56, 220 26, 330 48 C390 60, 425 46, 460 54 L460 0 L0 0 Z"
                  fill="#151515"
                />
                <path
                  d="M0 38 C110 56, 220 26, 330 48 C390 60, 425 46, 460 54"
                  stroke="rgba(255,196,0,0.3)"
                  strokeWidth="1.2"
                />
                {/* Arterial highway lines (Sultan Qaboos St & Muscat Expressway) */}
                <path
                  d="M-10 105 C115 95, 225 112, 340 94 C395 85, 430 92, 470 86"
                  stroke="rgba(255,196,0,0.55)"
                  strokeWidth="2.2"
                />
                <path
                  d="M-10 162 C110 148, 240 168, 365 142 C415 132, 445 138, 470 132"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="1.6"
                />
                <path
                  d="M235 42 L222 220"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                {/* Hajar foothills contours */}
                <path
                  d="M0 198 C95 178, 185 206, 295 184 C365 170, 415 190, 460 176"
                  stroke="rgba(255,255,255,0.08)"
                />
                {/* Glowing HQ Pin */}
                <circle cx="232" cy="102" r="24" fill="rgba(255,196,0,0.14)" />
                <circle
                  cx="232"
                  cy="102"
                  r="13"
                  fill="rgba(255,196,0,0.22)"
                  stroke="#FFC400"
                  strokeWidth="1.5"
                />
                <circle cx="232" cy="102" r="5" fill="#FFC400" />
              </svg>

              <div className="relative z-10 flex h-full flex-col justify-between pointer-events-none">
                <div className="flex items-center justify-between text-[11px] font-medium text-white/50">
                  <span>Sea of Oman</span>
                  <span className="tabular-nums">23.5880° N, 58.3829° E</span>
                </div>
                <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#FFC400]/35 bg-[#0A0A0A]/90 px-3.5 py-2">
                  <span className="h-2 w-2 rounded-full bg-[#FFC400]" />
                  <span className="font-display text-xs font-semibold text-white">
                    ORD Engineering HQ · Al Ghubrah, Muscat
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

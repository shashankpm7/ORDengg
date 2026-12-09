import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, MapPin } from 'lucide-react';
import { CAREER_OPENINGS, CareerRole } from '../data/content';
import { Modal } from './Modal';
import { MagneticButton } from './MagneticButton';

interface CareersProps {
  onNotify: (title: string, description: string) => void;
}

export const Careers: React.FC<CareersProps> = ({ onNotify }) => {
  const [selectedRole, setSelectedRole] = useState<CareerRole | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [applicantNote, setApplicantNote] = useState('');
  const [formError, setFormError] = useState('');

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicantEmail)) {
      setFormError('Please provide your full name and a valid email address.');
      return;
    }
    const roleTitle = selectedRole?.title ?? 'Open Position';
    setSelectedRole(null);
    setApplicantName('');
    setApplicantEmail('');
    setApplicantPhone('');
    setApplicantNote('');
    setFormError('');
    onNotify(
      'Application Received',
      `Your interest for ${roleTitle} has been logged with ORD Engineering HR in Muscat.`,
    );
  };

  return (
    <section
      id="careers"
      className="relative overflow-hidden bg-[#161616] py-24 sm:py-32 topo-pattern"
    >
      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#FFC400] uppercase">
              Careers at ORD Engineering
            </p>
            <h2
              className="mt-4 font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Build Landmark Infrastructure Across Oman.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/65">
            We recruit disciplined civil engineers, site supervisors, QA/QC specialists, and HSE leaders who take pride in precision field execution. Omani nationals are strongly encouraged to apply.
          </p>
        </motion.div>

        <div className="mt-12 space-y-4">
          {CAREER_OPENINGS.map((role, idx) => (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="group glass-panel flex flex-col justify-between gap-5 rounded-[20px] p-6 transition-all duration-300 hover:border-[#FFC400]/55 hover:bg-white/[0.06] sm:flex-row sm:items-center sm:px-8"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-white/55">
                  <span className="font-semibold text-[#FFC400]">
                    {role.department}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#FFC400]/80" />
                    {role.location}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{role.type}</span>
                </div>

                <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-white transition-colors group-hover:text-[#FFC400]">
                  {role.title}
                </h3>
                <p className="mt-1.5 max-w-2xl text-sm text-white/65">
                  {role.summary}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="hidden text-xs font-medium text-white/50 md:inline-block">
                  {role.experience}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setSelectedRole(role);
                  }}
                  data-cursor="magnetic"
                  className="inline-flex items-center gap-2 rounded-full border border-[#FFC400]/50 bg-[#FFC400]/10 px-5 py-2.5 font-display text-xs font-semibold text-[#FFC400] whitespace-nowrap transition-all duration-300 group-hover:bg-[#FFC400] group-hover:px-7 group-hover:text-[#0A0A0A]"
                >
                  <span>Apply</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Role Application Modal */}
      <Modal
        isOpen={Boolean(selectedRole)}
        onClose={() => setSelectedRole(null)}
        title={selectedRole?.title ?? ''}
        subtitle={
          selectedRole
            ? `${selectedRole.department} · ${selectedRole.location} · ${selectedRole.type}`
            : ''
        }
      >
        {selectedRole && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <h4 className="font-display text-xs font-semibold tracking-wider text-[#FFC400] uppercase">
                Key Requirements
              </h4>
              <ul className="mt-3 space-y-2.5">
                {selectedRole.requirements.map((req, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-white/75"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC400]" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="career-name"
                    className="block text-xs font-medium text-white/70"
                  >
                    Full Name *
                  </label>
                  <input
                    id="career-name"
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Eng. Abdullah Al Hinai"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#FFC400] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="career-email"
                    className="block text-xs font-medium text-white/70"
                  >
                    Email Address *
                  </label>
                  <input
                    id="career-email"
                    type="email"
                    required
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#FFC400] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="career-phone"
                  className="block text-xs font-medium text-white/70"
                >
                  Phone Number (Oman / GCC)
                </label>
                <input
                  id="career-phone"
                  type="tel"
                  value={applicantPhone}
                  onChange={(e) => setApplicantPhone(e.target.value)}
                  placeholder="+968 9XXX XXXX"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#FFC400] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="career-note"
                  className="block text-xs font-medium text-white/70"
                >
                  Brief Summary of Civil Experience
                </label>
                <textarea
                  id="career-note"
                  rows={3}
                  value={applicantNote}
                  onChange={(e) => setApplicantNote(e.target.value)}
                  placeholder="Years of experience, key projects delivered, notice period..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#FFC400] focus:outline-none"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#FFC400]">{formError}</p>
              )}

              <div className="flex justify-end pt-2">
                <MagneticButton type="submit" variant="primary" size="md" showArrow>
                  Submit Application
                </MagneticButton>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </section>
  );
};

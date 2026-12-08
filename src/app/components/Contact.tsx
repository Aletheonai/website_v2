import { Check } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { type InterestId, interestFromUrl, interests, onInterestChosen } from '../interest';
import { contactEmail } from '../links';
import { Section } from './Section';

const emptyForm = { name: '', email: '', company: '', message: '' };

type FormData = typeof emptyForm;
type FormErrors = Partial<Record<keyof FormData, string>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_MESSAGE = 20;

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!data.name.trim()) errors.name = 'Enter your name.';
  if (!emailPattern.test(data.email)) errors.email = 'Enter a valid email address, like name@company.com.';
  if (data.message.trim().length < MIN_MESSAGE) errors.message = 'Add a little more detail (at least 20 characters).';
  return errors;
}

const SEND_FAILED = `Your message couldn't be sent. Email us at ${contactEmail} instead.`;

// The message prompt follows the topic the visitor picked.
const placeholders: Record<InterestId | 'none', string> = {
  none: 'What are you working on?',
  eon: 'Which calls should Eon make? Roughly how many a week?',
  training: 'Who would attend, and what should they be able to do afterwards?',
  audit: 'Which teams, tools or processes should we look at?',
  agents: 'Which task should an agent take off your team’s plate?',
  other: 'What are you working on?',
};

export function Contact() {
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  // A link like "/?topic=eon#contact" opens the form with that topic chosen.
  const [interest, setInterest] = useState<InterestId | null>(() => interestFromUrl());
  const [sentTo, setSentTo] = useState<string | null>(null);
  const successRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => onInterestChosen(setInterest), []);
  useEffect(() => {
    if (sentTo) successRef.current?.focus();
  }, [sentTo]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const found = validate(formData);
    setErrors(found);
    const firstInvalid = (Object.keys(found) as Array<keyof FormData>)[0];
    if (firstInvalid) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      console.error('Contact form is not configured: set the VITE_EMAILJS_* environment variables.');
      toast.error(SEND_FAILED);
      return;
    }

    const interestLabel = interests.find((i) => i.id === interest)?.label ?? 'Not specified';

    try {
      setIsSubmitting(true);
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: formData.name,
          from_email: formData.email,
          company: formData.company || 'Not provided',
          interest: interestLabel,
          // Also in the message body, so it arrives even if the email template has no {{interest}} field.
          message: `Interested in: ${interestLabel}\n\n${formData.message}`,
        },
        { publicKey }
      );
      setSentTo(formData.email);
      setFormData(emptyForm);
      setInterest(null);
    } catch (err) {
      // 401 means bad EmailJS credentials; 403 means this origin is not an allowed referrer.
      console.error('EmailJS error:', err);
      toast.error(SEND_FAILED);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (errors[name as keyof FormData]) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
  };

  const fieldProps = (name: keyof FormData) => ({
    id: name,
    name,
    value: formData[name],
    onChange: handleChange,
    className: 'field',
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  const errorFor = (name: keyof FormData) =>
    errors[name] && (
      <p id={`${name}-error`} className="field-error">
        {errors[name]}
      </p>
    );

  const messageLength = formData.message.trim().length;

  return (
    <Section id="contact" labelledBy="contact-title" innerClassName="grid gap-12 lg:grid-cols-12 lg:gap-x-8">
      <div className="lg:col-span-4">
        <p className="eyebrow">Contact</p>
        <h2 id="contact-title" className="h-section mt-4">
          Tell us what you need
        </h2>
        <p className="lead mt-6">We reply within one business day, then set up a call or a demo.</p>

        <dl className="hairlines mt-10">
          <div className="py-4">
            <dt className="fine">Email</dt>
            <dd className="mt-0.5">
              <a href={`mailto:${contactEmail}`} className="link">
                {contactEmail}
              </a>
            </dd>
          </div>
          <div className="py-4">
            <dt className="fine">Where we work</dt>
            <dd className="mt-0.5">Remote and on-site, worldwide</dd>
          </div>
        </dl>
      </div>

      <div className="lg:col-span-7 lg:col-start-6">
        <div className="card">
          {sentTo ? (
            <div
              ref={successRef}
              tabIndex={-1}
              className="flex min-h-[32rem] flex-col items-start justify-center outline-none"
            >
              <span className="status status-ok">
                <Check aria-hidden="true" />
                Sent
              </span>
              <h3 className="h-card mt-5">Thank you for your message</h3>
              <p className="mt-2 max-w-md text-muted">We&apos;ll reply to {sentTo} within one business day.</p>
              <button type="button" onClick={() => setSentTo(null)} className="btn btn-secondary mt-8">
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="grid gap-6 sm:grid-cols-2" aria-label="Contact form">
              <fieldset className="sm:col-span-2">
                <legend className="field-label">
                  Topic <span className="font-normal text-faint">(optional)</span>
                </legend>
                <div className="mt-1 flex flex-wrap gap-2">
                  {interests.map((option) => {
                    const checked = interest === option.id;
                    return (
                      <label
                        key={option.id}
                        className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-control border px-3.5 text-small transition-colors duration-200 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-royal ${
                          checked
                            ? 'border-royal bg-royal text-white'
                            : 'border-line-strong bg-page text-text hover:border-text'
                        }`}
                      >
                        <input
                          type="radio"
                          name="interest"
                          value={option.id}
                          checked={checked}
                          onChange={() => setInterest(option.id)}
                          className="sr-only"
                        />
                        {checked && <Check className="-ml-0.5 h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />}
                        {option.label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="name" className="field-label">
                  Name
                </label>
                <input type="text" autoComplete="name" required {...fieldProps('name')} />
                {errorFor('name')}
              </div>

              <div>
                <label htmlFor="email" className="field-label">
                  Work email
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="name@company.com"
                  {...fieldProps('email')}
                />
                {errorFor('email')}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="company" className="field-label">
                  Company <span className="font-normal text-faint">(optional)</span>
                </label>
                <input type="text" autoComplete="organization" {...fieldProps('company')} />
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="message" className="field-label">
                    Message
                  </label>
                  <span className="fine tabular-nums" aria-hidden="true">
                    {messageLength >= MIN_MESSAGE ? '' : `${MIN_MESSAGE - messageLength} more characters`}
                  </span>
                </div>
                <textarea
                  required
                  rows={5}
                  placeholder={placeholders[interest ?? 'none']}
                  {...fieldProps('message')}
                  className="field resize-y"
                />
                {errorFor('message')}
              </div>

              <div className="sm:col-span-2">
                <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-lg w-full sm:w-auto">
                  {isSubmitting ? 'Sending…' : 'Send message'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}

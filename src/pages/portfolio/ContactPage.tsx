import { useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, ExternalLink, Info, Mail, MapPin } from 'lucide-react';
import { Badge, Button, Card, Input, SectionHeading, Textarea } from '../../components/ui';
import { OWNER_PROFILE, SOCIAL_LINKS } from '../../data/portfolioData';

/**
 * Public Contact page with editable social placeholders and an honest local/demo form.
 */
export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedDemo, setSubmittedDemo] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSubmittedDemo(false);

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError('Please complete all fields before submitting.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmittedDemo(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <main className="x47-container x47-section space-y-12">
      <section className="space-y-4 border-b border-warm-charcoal/12 pb-10">
        <Badge variant="crimson">Connect</Badge>
        <SectionHeading
          title="Contact"
          description="Reach out via verified profile links or test the local contact form interface."
        />
      </section>

      <section className="grid gap-8 lg:grid-cols-12">
        {/* Profile & Social Placeholders */}
        <div className="space-y-6 lg:col-span-5">
          <Card surface="cream" padding="lg" className="space-y-5">
            <div>
              <h2 className="font-serif text-2xl font-medium text-warm-charcoal">
                {OWNER_PROFILE.name}
              </h2>
              <p className="mt-1 text-sm text-warm-muted">{OWNER_PROFILE.role}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-warm-muted">
                <MapPin className="h-3.5 w-3.5 text-warm-crimson" aria-hidden="true" />
                {OWNER_PROFILE.location}
              </p>
            </div>

            <div className="space-y-3 border-t border-warm-charcoal/12 pt-4">
              <p className="text-xs font-medium uppercase tracking-wider text-warm-muted">
                Direct Contact &amp; Profiles
              </p>
              <div className="rounded-xl border border-warm-charcoal/10 bg-warm-white/80 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-warm-charcoal">
                    <Mail className="h-3.5 w-3.5 text-warm-crimson" aria-hidden="true" />
                    Email
                  </span>
                  <a
                    href={`mailto:${OWNER_PROFILE.email}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-warm-crimson hover:underline"
                  >
                    <span>{OWNER_PROFILE.email}</span>
                  </a>
                </div>
              </div>
              {SOCIAL_LINKS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-warm-charcoal/10 bg-warm-white/80 px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-warm-charcoal">{item.label}</span>
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-warm-crimson hover:underline"
                      >
                        <span>Open</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <Badge variant="neutral">Placeholder</Badge>
                    )}
                  </div>
                  {!item.url && (
                    <p className="mt-1 text-xs text-warm-muted">{item.placeholderNote}</p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Local / Demo Contact Form */}
        <div className="lg:col-span-7">
          <Card surface="white" padding="lg" className="space-y-6">
            <div className="flex items-start gap-3 rounded-xl border border-warm-charcoal/12 bg-warm-cream/65 px-4 py-3 text-xs leading-relaxed text-warm-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-warm-crimson" aria-hidden="true" />
              <span>
                <strong>Local / Demo Form:</strong> This static frontend has no backend mail
                delivery service configured. Submitting validates your inputs locally and does not
                transmit an email externally.
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Your Name"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <Input
                label="Subject"
                placeholder="Inquiry topic"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />

              <Textarea
                label="Message"
                placeholder="Write your message here…"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />

              {error && (
                <p role="alert" className="text-xs font-medium text-warm-crimson">
                  {error}
                </p>
              )}

              {submittedDemo && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-900/20 bg-emerald-900/10 px-4 py-3 text-xs text-emerald-900"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Form validated locally (demo mode). No external message was sent because no
                    delivery backend is configured.
                  </span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" size="lg">
                  Validate Demo Message
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </section>
    </main>
  );
}

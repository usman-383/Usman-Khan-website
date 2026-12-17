import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, GraduationCap, MapPin } from 'lucide-react';
import { Badge, Button, Card, SectionHeading } from '../../components/ui';
import { OWNER_PROFILE } from '../../data/portfolioData';

/**
 * Public Education page displaying Usman Khan's verified academic program.
 */
export function EducationPage() {
  return (
    <main className="x47-container x47-section space-y-12">
      <section className="space-y-4 border-b border-warm-charcoal/12 pb-10">
        <Badge variant="crimson">Academic Background</Badge>
        <SectionHeading
          title="Education"
          description="Formal degree program and institution details."
        />
      </section>

      <section aria-label="Degree details" className="max-w-3xl">
        <Card surface="white" padding="lg" className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-warm-charcoal/12 bg-warm-cream text-warm-crimson">
                <GraduationCap className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-medium text-warm-charcoal sm:text-3xl">
                  {OWNER_PROFILE.education}
                </h2>
                <p className="mt-1 text-base text-warm-muted">{OWNER_PROFILE.institution}</p>
              </div>
            </div>
            <Badge variant="cream">Enrolled {OWNER_PROFILE.enrollmentYear}</Badge>
          </div>

          <div className="grid gap-4 border-t border-warm-charcoal/10 pt-5 text-sm sm:grid-cols-2">
            <div className="flex items-center gap-2.5 text-warm-muted">
              <Calendar className="h-4 w-4 text-warm-crimson" aria-hidden="true" />
              <span>
                Enrollment Year:{' '}
                <strong className="font-medium text-warm-charcoal">
                  {OWNER_PROFILE.enrollmentYear}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-warm-muted">
              <MapPin className="h-4 w-4 text-warm-crimson" aria-hidden="true" />
              <span>
                Location:{' '}
                <strong className="font-medium text-warm-charcoal">
                  {OWNER_PROFILE.location}
                </strong>
              </span>
            </div>
          </div>
        </Card>
      </section>

      <section className="flex flex-wrap items-center gap-3">
        <Link to="/projects">
          <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
            Explore Projects
          </Button>
        </Link>
        <Link to="/about">
          <Button variant="outline">About &amp; Skills</Button>
        </Link>
      </section>
    </main>
  );
}

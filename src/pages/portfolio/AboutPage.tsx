import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Layers, Target } from 'lucide-react';
import { SkillsSection } from '../../components/portfolio/SkillsSection';
import { Badge, Button, Card, CardHeader, CardTitle, SectionHeading } from '../../components/ui';
import { OWNER_PROFILE } from '../../data/portfolioData';

const ABOUT_PILLARS = [
  {
    id: 'interests',
    title: 'Software Development Interests',
    icon: Layers,
    body: 'I enjoy building structured, readable user interfaces—especially cross-platform mobile interfaces with Flutter and Dart—while strengthening core problem-solving skills in C++, JavaScript, and Python.',
  },
  {
    id: 'journey',
    title: 'Learning Journey',
    icon: Compass,
    body: `Currently pursuing ${OWNER_PROFILE.education} at ${OWNER_PROFILE.institution} (enrolled ${OWNER_PROFILE.enrollmentYear}), combining university coursework with hands-on Flutter app practice.`,
  },
  {
    id: 'goals',
    title: 'Professional Goals',
    icon: Target,
    body: 'Grow into a dependable Software Developer by mastering software engineering fundamentals, clean UI architecture, version control workflows, and maintainable codebases.',
  },
];

/**
 * Public About page including personal introduction and Skills section.
 */
export function AboutPage() {
  return (
    <main className="x47-container x47-section space-y-16">
      {/* Intro */}
      <section className="grid gap-8 border-b border-warm-charcoal/12 pb-12 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Badge variant="crimson">About · {OWNER_PROFILE.brand}</Badge>
          <h1 className="font-serif text-4xl font-medium tracking-tight text-warm-charcoal sm:text-5xl">
            {OWNER_PROFILE.name}
          </h1>
          <p className="text-base leading-relaxed text-warm-muted sm:text-lg">
            {OWNER_PROFILE.intro}
          </p>
        </div>

        <div className="lg:col-span-4">
          <Card surface="cream" padding="md" className="space-y-3 text-sm">
            <div className="flex justify-between gap-3 border-b border-warm-charcoal/10 pb-2.5">
              <span className="text-warm-muted">Role</span>
              <span className="font-medium text-warm-charcoal">{OWNER_PROFILE.role}</span>
            </div>
            <div className="flex justify-between gap-3 border-b border-warm-charcoal/10 pb-2.5">
              <span className="text-warm-muted">Degree</span>
              <span className="font-medium text-warm-charcoal">{OWNER_PROFILE.education}</span>
            </div>
            <div className="flex justify-between gap-3 border-b border-warm-charcoal/10 pb-2.5">
              <span className="text-warm-muted">Institution</span>
              <span className="font-medium text-warm-charcoal">IMSciences, Peshawar</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-warm-muted">Location</span>
              <span className="font-medium text-warm-charcoal">{OWNER_PROFILE.location}</span>
            </div>
          </Card>
        </div>
      </section>

      {/* Focus Pillars */}
      <section className="space-y-8 border-b border-warm-charcoal/12 pb-14">
        <SectionHeading
          eyebrow="Background"
          title="Interests, Learning & Goals"
        />
        <div className="grid gap-6 md:grid-cols-3">
          {ABOUT_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.id} surface="white" padding="lg" className="space-y-3">
                <CardHeader className="mb-1">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-warm-charcoal/12 bg-warm-cream text-warm-crimson">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <CardTitle className="text-base">{pillar.title}</CardTitle>
                  </div>
                </CardHeader>
                <p className="text-sm leading-relaxed text-warm-muted">{pillar.body}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Skills Section */}
      <SkillsSection />

      {/* Next CTA */}
      <section className="border-t border-warm-charcoal/12 pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-warm-muted">
            Explore the five Flutter applications in my portfolio.
          </p>
          <Link to="/projects">
            <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
              View Projects
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}

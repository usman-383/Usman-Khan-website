import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ProjectCard } from '../../components/portfolio/ProjectCard';
import { Badge, Button, SectionHeading } from '../../components/ui';
import { FLUTTER_PROJECTS } from '../../data/portfolioData';

/**
 * Public Projects page showcasing the five approved Flutter applications.
 */
export function ProjectsPage() {
  return (
    <main className="x47-container x47-section space-y-12">
      <section className="space-y-4 border-b border-warm-charcoal/12 pb-10">
        <Badge variant="crimson">Flutter Portfolio</Badge>
        <SectionHeading
          title="Projects"
          description="Five Flutter applications built with Dart, focusing on clean mobile layouts, interactive state, and core UI patterns."
          action={
            <Link to="/contact">
              <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Get in Touch
              </Button>
            </Link>
          }
        />
      </section>

      <section aria-label="Flutter projects list">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FLUTTER_PROJECTS.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
    </main>
  );
}

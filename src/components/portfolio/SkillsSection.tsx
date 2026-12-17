import { Code2, Wrench } from 'lucide-react';
import { SKILL_CATEGORIES } from '../../data/portfolioData';
import { Card, CardHeader, CardTitle, SectionHeading } from '../ui';

const CATEGORY_ICONS = {
  languages: Code2,
  'frameworks-tools': Wrench,
} as const;

/**
 * Clean visual skills layout without invented proficiency percentages.
 */
export function SkillsSection() {
  return (
    <section aria-labelledby="skills-heading" className="space-y-8">
      <SectionHeading
        eyebrow="Technical Stack"
        title="Skills & Tools"
        description="Languages, frameworks, and development tools I work with across coursework and mobile UI development."
      />

      <div className="grid gap-6 md:grid-cols-2">
        {SKILL_CATEGORIES.map((category) => {
          const Icon =
            CATEGORY_ICONS[category.id as keyof typeof CATEGORY_ICONS] ?? Code2;

          return (
            <Card key={category.id} surface="white" padding="lg">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-warm-charcoal/12 bg-warm-cream text-warm-crimson">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <CardTitle>{category.title}</CardTitle>
                </div>
              </CardHeader>

              <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {category.items.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-xl border border-warm-charcoal/10 bg-warm-bg/70 px-3.5 py-2.5 text-center text-sm font-medium text-warm-charcoal"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

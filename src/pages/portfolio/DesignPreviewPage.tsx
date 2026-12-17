import { useState } from 'react';
import { ArrowRight, BookOpen, FileText, Plus, Sparkles } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  LoadingState,
  SectionHeading,
  Select,
  Textarea,
} from '../../components/ui';

const PALETTE_SWATCHES = [
  { name: 'Warm Background', hex: '#F7F5F0', className: 'bg-warm-bg border border-warm-charcoal/15' },
  { name: 'Cream Surface', hex: '#EEEAE2', className: 'bg-warm-cream border border-warm-charcoal/15' },
  { name: 'Charcoal', hex: '#242321', className: 'bg-warm-charcoal' },
  { name: 'Muted Gray', hex: '#77736D', className: 'bg-warm-muted' },
  { name: 'Deep Crimson', hex: '#8F3038', className: 'bg-warm-crimson' },
  { name: 'Pure White', hex: '#FFFFFF', className: 'bg-warm-white border border-warm-charcoal/15' },
];

/**
 * Interactive preview of the X-47 Warm Minimalism design system components.
 */
export function DesignPreviewPage() {
  const [sampleInput, setSampleInput] = useState('');
  const [sampleSelect, setSampleSelect] = useState('flutter');

  return (
    <main className="x47-container x47-section space-y-16">
      {/* Header */}
      <section className="border-b border-warm-charcoal/15 pb-10">
        <Badge variant="crimson">Phase 2 · Design System</Badge>
        <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-warm-charcoal sm:text-5xl">
          Usman-khan Warm Minimalism
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-warm-muted">
          Editorial typography, warm off-white surfaces, thin rules, and restrained crimson accents
          shared across the public portfolio and academic workspace.
        </p>
      </section>

      {/* Colors */}
      <section className="space-y-6">
        <SectionHeading
          eyebrow="Palette"
          title="Color Tokens"
          description="Core surface, ink, and accent tokens defined in Tailwind and CSS variables."
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {PALETTE_SWATCHES.map((swatch) => (
            <Card key={swatch.hex} padding="sm" surface="white">
              <div className={`h-16 w-full rounded-xl ${swatch.className}`} />
              <div className="mt-3">
                <p className="text-xs font-medium text-warm-charcoal">{swatch.name}</p>
                <p className="mt-0.5 font-mono text-xs text-warm-muted">{swatch.hex}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Typography */}
      <section className="space-y-6">
        <SectionHeading
          eyebrow="Typography"
          title="Editorial Type Scale"
          description="Newsreader serif for display headings paired with Inter for interface clarity."
        />
        <Card surface="white" padding="lg" className="space-y-5">
          <div>
            <span className="text-xs uppercase tracking-widest text-warm-muted">Display / Serif</span>
            <p className="mt-1 font-serif text-3xl font-medium tracking-tight text-warm-charcoal sm:text-4xl">
              Software crafted with calm precision.
            </p>
          </div>
          <div className="x47-rule pt-5">
            <span className="text-xs uppercase tracking-widest text-warm-muted">Body / Sans</span>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-warm-muted sm:text-base">
              Generous whitespace, crisp contrast, and predictable hierarchy keep both portfolio
              reading and daily academic note-taking effortless across desktop, tablet, and mobile.
            </p>
          </div>
        </Card>
      </section>

      {/* Buttons & Badges */}
      <section className="space-y-6">
        <SectionHeading
          eyebrow="Actions & Status"
          title="Buttons & Badges"
          description="Pill buttons in primary charcoal, cream secondary, restrained crimson accent, and outline variants."
        />
        <Card surface="white" padding="lg" className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Primary Action
            </Button>
            <Button variant="accent" leftIcon={<Sparkles className="h-4 w-4" />}>
              Crimson Accent
            </Button>
            <Button variant="secondary">Secondary Cream</Button>
            <Button variant="outline" leftIcon={<Plus className="h-4 w-4" />}>
              Outline
            </Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Delete</Button>
          </div>

          <div className="x47-rule flex flex-wrap items-center gap-3 pt-5">
            <Button size="sm" variant="outline">
              Small
            </Button>
            <Button size="md" variant="primary">
              Medium
            </Button>
            <Button size="lg" variant="primary">
              Large
            </Button>
            <Button size="md" variant="primary" isLoading>
              Saving…
            </Button>
          </div>

          <div className="x47-rule flex flex-wrap items-center gap-2 pt-5">
            <Badge variant="neutral">Flutter</Badge>
            <Badge variant="cream">BS Software Engineering</Badge>
            <Badge variant="crimson">In Progress</Badge>
            <Badge variant="success">Completed</Badge>
            <Badge variant="warning">Pending</Badge>
          </div>
        </Card>
      </section>

      {/* Cards */}
      <section className="space-y-6">
        <SectionHeading
          eyebrow="Surfaces"
          title="Reusable Cards"
          description="Three surface levels with thin borders and subtle hover transitions."
          action={
            <Button size="sm" variant="outline" leftIcon={<BookOpen className="h-3.5 w-3.5" />}>
              View Action
            </Button>
          }
        />
        <div className="grid gap-5 md:grid-cols-3">
          <Card surface="white" interactive>
            <CardHeader>
              <CardTitle>White Card</CardTitle>
              <Badge variant="neutral">Default</Badge>
            </CardHeader>
            <CardDescription>
              Used for project showcases, subject records, and primary content blocks.
            </CardDescription>
          </Card>

          <Card surface="cream" interactive>
            <CardHeader>
              <CardTitle>Cream Card</CardTitle>
              <Badge variant="crimson">Featured</Badge>
            </CardHeader>
            <CardDescription>
              Warm cream surface for callouts, academic summaries, and secondary panels.
            </CardDescription>
          </Card>

          <Card surface="subtle" interactive>
            <CardHeader>
              <CardTitle>Subtle Card</CardTitle>
              <Badge variant="cream">Muted</Badge>
            </CardHeader>
            <CardDescription>
              Translucent light surface for secondary metadata and nested workspace blocks.
            </CardDescription>
          </Card>
        </div>
      </section>

      {/* Form Inputs */}
      <section className="space-y-6">
        <SectionHeading
          eyebrow="Forms"
          title="Inputs, Selects & Textareas"
          description="Consistent heights, accessible labels, helper text, and crimson validation states."
        />
        <Card surface="white" padding="lg">
          <div className="grid gap-5 md:grid-cols-2">
            <Input
              label="Subject Title"
              placeholder="e.g. Object-Oriented Programming"
              value={sampleInput}
              onChange={(e) => setSampleInput(e.target.value)}
              helperText="Stored locally in your browser workspace."
            />
            <Select
              label="Primary Focus"
              value={sampleSelect}
              onChange={(e) => setSampleSelect(e.target.value)}
              options={[
                { value: 'flutter', label: 'Flutter & Dart' },
                { value: 'cpp', label: 'C++ Fundamentals' },
                { value: 'web', label: 'JavaScript & Web' },
              ]}
            />
            <Input
              label="Email (Error Example)"
              defaultValue="invalid-email"
              error="Please enter a valid email address."
            />
            <div className="md:col-span-2">
              <Textarea
                label="Lecture Notes"
                placeholder="Write concise notes, formulas, or key takeaways…"
                rows={3}
              />
            </div>
          </div>
        </Card>
      </section>

      {/* Loading & Empty States */}
      <section className="space-y-6">
        <SectionHeading
          eyebrow="Feedback States"
          title="Loading & Empty States"
          description="Calm, readable placeholders when loading IndexedDB files or viewing empty collections."
        />
        <div className="grid gap-5 md:grid-cols-2">
          <LoadingState label="Loading academic records from IndexedDB…" />
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="No course outlines uploaded yet"
            description="Upload a PDF syllabus and link it to one of your subjects to keep it organized."
            action={
              <Button size="sm" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />}>
                Upload Outline
              </Button>
            }
          />
        </div>
      </section>
    </main>
  );
}

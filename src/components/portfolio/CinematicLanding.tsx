import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Code2, GraduationCap, Mail, Smartphone } from 'lucide-react';
import { Badge, Button, Card } from '../ui';
import { useAuth } from '../../contexts/AuthContext';
import { FLUTTER_PROJECTS, OWNER_PROFILE, SKILL_CATEGORIES } from '../../data/portfolioData';
import { CinematicPreloader } from './CinematicPreloader';

const PRELOADER_SESSION_KEY = 'usman_khan_preloader_seen';
const FRAME_EASE = 0.115;
const DRIFT_PX = 20;

const CHAPTERS = [
  { id: 0, label: '01 · Profile', inStart: 0.0, inEnd: 0.06, outStart: 0.25, outEnd: 0.31, target: 0.0 },
  { id: 1, label: '02 · Flutter Apps', inStart: 0.33, inEnd: 0.39, outStart: 0.61, outEnd: 0.67, target: 0.5 },
  { id: 2, label: '03 · Workspace', inStart: 0.69, inEnd: 0.75, outStart: 1.0, outEnd: 1.05, target: 1.0 },
] as const;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Original 3-chapter scroll-driven editorial landing page for Usman-khan.
 * Combines a Warm Minimalism animated backdrop, asymmetric developer cards,
 * live Flutter app showcase, and bottom chapter navigation bar.
 */
export function CinematicLanding() {
  const { isAuthenticated } = useAuth();
  const workspaceRoute = isAuthenticated ? '/workspace' : '/login';

  const alreadySeen =
    typeof window !== 'undefined' &&
    window.sessionStorage.getItem(PRELOADER_SESSION_KEY) === '1';

  const [preloaderVisible, setPreloaderVisible] = useState(!alreadySeen);
  const [loadPct, setLoadPct] = useState(alreadySeen ? 100 : 0);
  const [loadNote, setLoadNote] = useState('Initializing portfolio stage…');
  const [activeChapter, setActiveChapter] = useState(0);
  const [scrollRatio, setScrollRatio] = useState(0);

  const chapterRefs = useRef<Array<HTMLElement | null>>([null, null, null]);
  const progressRef = useRef({
    current: 0,
    dismissed: alreadySeen,
  });

  const dismissPreloader = useCallback(() => {
    if (progressRef.current.dismissed) return;
    progressRef.current.dismissed = true;
    setLoadPct(100);
    setLoadNote('Ready');
    try {
      window.sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    window.setTimeout(() => setPreloaderVisible(false), 180);
  }, []);

  // Smooth timed preloader progression
  useEffect(() => {
    if (progressRef.current.dismissed) return;
    let pct = 0;
    const interval = window.setInterval(() => {
      pct = Math.min(100, pct + 14);
      setLoadPct(pct);
      if (pct >= 100) {
        window.clearInterval(interval);
        dismissPreloader();
      }
    }, 90);

    return () => window.clearInterval(interval);
  }, [dismissPreloader]);

  // Scroll-interpolated chapter transitions
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const target = clamp(window.scrollY / maxScroll, 0, 1);

      progressRef.current.current += (target - progressRef.current.current) * FRAME_EASE;
      if (Math.abs(target - progressRef.current.current) < 0.0002) {
        progressRef.current.current = target;
      }

      const p = progressRef.current.current;
      setScrollRatio(p);

      let currentIdx = 0;
      for (let i = 0; i < CHAPTERS.length; i += 1) {
        const ch = CHAPTERS[i];
        const el = chapterRefs.current[i];
        if (!el) continue;

        const fadeIn = i === 0 && p <= ch.inEnd ? 1 : smoothstep(ch.inStart, ch.inEnd, p);
        const fadeOut =
          i === CHAPTERS.length - 1 ? 1 : 1 - smoothstep(ch.outStart, ch.outEnd, p);
        const alpha = clamp(Math.min(fadeIn, fadeOut), 0, 1);

        const ty = (1 - fadeIn) * DRIFT_PX - (i === CHAPTERS.length - 1 ? 0 : (1 - fadeOut) * DRIFT_PX);
        el.style.opacity = alpha.toFixed(4);
        el.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0)`;
        el.style.visibility = alpha > 0.01 ? 'visible' : 'hidden';

        const interactive = alpha > 0.55;
        el.style.pointerEvents = interactive ? 'auto' : 'none';
        el.setAttribute('aria-hidden', interactive ? 'false' : 'true');

        if (alpha > 0.35) {
          currentIdx = i;
        }
      }
      setActiveChapter(currentIdx);

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const jumpToChapter = (index: number) => {
    const ch = CHAPTERS[index];
    if (!ch) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: ch.target * maxScroll, behavior: 'smooth' });
  };

  // Subtle scroll-linked parallax for the warm architectural glow
  const glowShiftX = (scrollRatio * 18 - 9).toFixed(1);
  const glowShiftY = (scrollRatio * -14 + 7).toFixed(1);

  return (
    <>
      <CinematicPreloader
        visible={preloaderVisible}
        progress={loadPct}
        statusNote={loadNote}
        onSkip={dismissPreloader}
      />

      <div className="relative h-[420vh]" aria-label="Usman-khan editorial landing">
        {/* Warm Architectural Canvas Backdrop (distinct from reference video) */}
        <div
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-warm-bg"
          aria-hidden="true"
        >
          <div
            className="absolute inset-0 transition-transform duration-300 ease-out"
            style={{
              transform: `translate3d(${glowShiftX}%, ${glowShiftY}%, 0)`,
              background:
                'radial-gradient(circle 42vw at 78% 28%, rgba(143,48,56,0.08), transparent 70%), radial-gradient(circle 48vw at 18% 76%, rgba(238,234,226,0.95), transparent 72%)',
            }}
          />
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(36,35,33,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(36,35,33,0.04) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />
        </div>

        {/* Fixed Asymmetric Chapters */}
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center px-4 pb-20 pt-20 sm:px-8">
          {/* Chapter 1 — Identity & Engineering Snapshot */}
          <section
            ref={(el) => {
              chapterRefs.current[0] = el;
            }}
            className="x47-container absolute grid items-center gap-8 lg:grid-cols-12"
          >
            <div className="space-y-6 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="crimson">{OWNER_PROFILE.brand}</Badge>
                <span className="text-xs uppercase tracking-[0.12em] text-warm-muted">
                  {OWNER_PROFILE.location}
                </span>
              </div>
              <h1 className="font-serif text-4xl font-medium leading-[1.03] tracking-tight text-warm-charcoal sm:text-6xl">
                {OWNER_PROFILE.name}
              </h1>
              <p className="text-lg font-medium text-warm-crimson sm:text-xl">
                {OWNER_PROFILE.role}
              </p>
              <p className="max-w-xl text-sm leading-relaxed text-warm-muted sm:text-base">
                {OWNER_PROFILE.intro}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link to="/projects">
                  <Button variant="primary" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    Explore Projects
                  </Button>
                </Link>
                <Link to={workspaceRoute}>
                  <Button variant="outline" size="lg" leftIcon={<BookOpen className="h-4 w-4" />}>
                    Academic Workspace
                  </Button>
                </Link>
              </div>
            </div>

            <div className="hidden lg:col-span-5 lg:block">
              <Card surface="white" padding="lg" className="space-y-5">
                <div className="flex items-center justify-between border-b border-warm-charcoal/10 pb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-warm-muted">
                    <GraduationCap className="h-4 w-4 text-warm-crimson" />
                    Academic Profile
                  </span>
                  <Badge variant="cream">{OWNER_PROFILE.enrollmentYear}</Badge>
                </div>
                <div className="space-y-1">
                  <p className="font-serif text-xl font-medium text-warm-charcoal">
                    {OWNER_PROFILE.education}
                  </p>
                  <p className="text-sm text-warm-muted">{OWNER_PROFILE.institution}</p>
                </div>
                <div className="space-y-2 border-t border-warm-charcoal/10 pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-warm-muted">
                    <Code2 className="h-3.5 w-3.5 text-warm-crimson" />
                    Core Stack
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SKILL_CATEGORIES[0].items.slice(0, 4).map((lang) => (
                      <Badge key={lang} variant="neutral">
                        {lang}
                      </Badge>
                    ))}
                    <Badge variant="crimson">Flutter</Badge>
                  </div>
                </div>
              </Card>
            </div>
          </section>

          {/* Chapter 2 — Five Flutter Builds */}
          <section
            ref={(el) => {
              chapterRefs.current[1] = el;
            }}
            className="x47-container invisible absolute space-y-6 opacity-0"
            aria-hidden="true"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <Badge variant="crimson">02 · Mobile Development</Badge>
                <h2 className="mt-3 font-serif text-3xl font-medium tracking-tight text-warm-charcoal sm:text-5xl">
                  Five Flutter Applications
                </h2>
              </div>
              <Link to="/projects">
                <Button variant="outline" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  View Full Showcase
                </Button>
              </Link>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              {FLUTTER_PROJECTS.map((project) => (
                <Link key={project.id} to="/projects" className="block">
                  <Card surface="white" interactive padding="md" className="h-full space-y-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-warm-cream text-warm-crimson">
                      <Smartphone className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="font-serif text-lg font-medium text-warm-charcoal">
                      {project.name}
                    </h3>
                    <p className="line-clamp-3 text-xs leading-relaxed text-warm-muted">
                      {project.shortDescription}
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          {/* Chapter 3 — Workspace & Contact */}
          <section
            ref={(el) => {
              chapterRefs.current[2] = el;
            }}
            className="x47-container invisible absolute grid items-center gap-8 opacity-0 lg:grid-cols-12"
            aria-hidden="true"
          >
            <div className="space-y-5 lg:col-span-7">
              <Badge variant="crimson">03 · Workspace &amp; Connect</Badge>
              <h2 className="font-serif text-3xl font-medium tracking-tight text-warm-charcoal sm:text-5xl">
                Study Organized.
                <br />
                Always Accessible.
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-warm-muted sm:text-base">
                Alongside the public portfolio, Usman-khan includes a browser-local academic
                workspace for university subjects, PDF course outlines, lecture notes, assignments,
                and JSON/ZIP backups.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link to={workspaceRoute}>
                  <Button variant="primary" size="lg" leftIcon={<BookOpen className="h-4 w-4" />}>
                    Open Workspace
                  </Button>
                </Link>
                <Link to="/contact">
                  <Button variant="outline" size="lg" leftIcon={<Mail className="h-4 w-4" />}>
                    Contact Me
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
              {[
                { title: 'Subjects & Outlines', desc: 'Courses linked with IndexedDB PDFs' },
                { title: 'PDF Library', desc: 'Slides, past papers, and study docs' },
                { title: 'Lecture Notes', desc: 'Searchable notes with edit history' },
                { title: 'JSON & ZIP Backups', desc: 'Independent export and restore' },
              ].map((card) => (
                <Card key={card.title} surface="cream" padding="md" className="space-y-1">
                  <p className="text-sm font-medium text-warm-charcoal">{card.title}</p>
                  <p className="text-xs text-warm-muted">{card.desc}</p>
                </Card>
              ))}
            </div>
          </section>
        </div>

        {/* Bottom Editorial Chapter Bar (replaces reference right-side dot meter) */}
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-warm-charcoal/12 bg-warm-bg/85 backdrop-blur-md">
          <div className="relative h-[2px] w-full bg-warm-charcoal/10">
            <div
              className="absolute inset-y-0 left-0 bg-warm-crimson transition-all duration-100"
              style={{ width: `${(scrollRatio * 100).toFixed(1)}%` }}
            />
          </div>
          <div className="x47-container flex items-center justify-between gap-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpToChapter(ch.id)}
                  className={`rounded-pill px-3 py-1 font-medium transition-colors ${
                    activeChapter === ch.id
                      ? 'bg-warm-charcoal text-warm-white'
                      : 'text-warm-muted hover:bg-warm-cream hover:text-warm-charcoal'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>
            <span className="hidden text-warm-muted sm:inline">
              Scroll to transition chapters
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

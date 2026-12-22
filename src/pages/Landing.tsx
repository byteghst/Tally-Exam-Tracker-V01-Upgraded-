import { BarChart3, CalendarDays, ClipboardList, Clock, Github, Instagram, Mail, MoonStar, Send, AtSign, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonVariantClasses } from '@/components/ui/Button';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { OmrHero } from '@/components/features/landing/OmrHero';
import { collaborators, developer } from '@/lib/siteInfo';
import { useAuthStore } from '@/store/authStore';

const FEATURES = [
  { icon: ClipboardList, title: 'Exam ledger', text: 'Daily, weekly and monthly exams with your own marking rules.' },
  { icon: Clock, title: 'Live countdowns', text: 'Time left for every exam and deadline.' },
  { icon: BarChart3, title: 'Score trends', text: 'Track progress and save monthly reports.' },
  { icon: CalendarDays, title: 'Calendar', text: 'Your month and each day’s agenda.' },
  { icon: MoonStar, title: 'Prayer times', text: 'District-wise times, tracker and reminders.' },
  { icon: WifiOff, title: 'Works offline', text: 'Changes sync when you reconnect.' }
];

const APK_URL = 'https://github.com/byteghst/Tally-Exam-Tracker-V01-Upgraded-/releases/latest/download/tally.apk';

const cta = '  inline-flex h-12 items-center justify-center gap-2 rounded-control px-6 text-sm font-semibold';
const nav = 'rounded-full px-3 py-2 text-sm font-semibold text-ink-muted hover:text-ink';

export function Landing() {
  const signedIn = useAuthStore((s) => Boolean(s.session));
  const links = [
    { label: 'Email', icon: Mail, href: developer.email && `mailto:${developer.email}?subject=${encodeURIComponent('About Tally')}` },
    { label: 'Telegram', icon: Send, href: developer.telegram },
    { label: 'Threads', icon: AtSign, href: developer.threads },
    { label: 'Instagram', icon: Instagram, href: developer.instagram },
    { label: 'GitHub', icon: Github, href: developer.github }
  ].filter((l) => l.href);

  return (
    <div className="min-h-dvh bg-surface text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 pb-3 pt-safe-top">
        <Link to="/welcome" className="flex items-center gap-2.5">
          <BrandLogo height={52} />
        </Link>
        <nav className="flex items-center gap-1">
          <a href="#developer" className={`${nav} hidden sm:block`}>Developer</a>
          {collaborators.length > 0 && <a href="#collaborations" className={`${nav} hidden sm:block`}>Collaborations</a>}
          {signedIn ? (
            <Link to="/dashboard" className={`${cta} ${buttonVariantClasses.primary}`}>Open app</Link>
          ) : (
            <>
              <Link to="/login" className={nav}>Sign in</Link>
              <Link to="/login?mode=signup" className={`${cta} ${buttonVariantClasses.primary}`}>Sign up</Link>
            </>
          )}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <section className="grid items-center gap-10 py-8 text-center md:py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:py-20 lg:text-left">
          <div className="flex flex-col items-center lg:items-start">
          <h1 className="max-w-3xl font-serif text-[2.75rem] font-semibold leading-[1.05] tracking-tight md:text-[4.5rem]">
            Every exam, <span className="marker">counted.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-ink-muted">
            Your exams, scores and deadlines in one place, on the web and Android.
          </p>
          <div className="mt-8 flex w-full max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center lg:justify-start">
            <Link to={signedIn ? '/dashboard' : '/login?mode=signup'} className={`${cta} ${buttonVariantClasses.primary}`}>
              {signedIn ? 'Open app' : 'Get started'}
            </Link>
            <a href={APK_URL} className={`${cta} ${buttonVariantClasses.outlined}`}>Download for Android</a>
          </div>
          </div>
          <OmrHero />
        </section>

        <section aria-labelledby="features">
          <h2 id="features" className="font-serif text-[1.75rem] leading-[1.2]">What Tally does</h2>
          <ul className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-border bg-border lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="bg-surface-raised p-4 sm:p-6">
                <f.icon className="h-5 w-5 text-accent" aria-hidden />
                <h3 className="mt-3 text-base font-semibold leading-snug">{f.title}</h3>
                <p className="mt-1 text-sm text-ink-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="developer" aria-labelledby="developer-title" className="scroll-mt-6 py-20">
          <h2 id="developer-title" className="font-serif text-[1.75rem] leading-[1.2]">The developer</h2>
          <div className="sheet-paper mt-6 flex flex-col items-center gap-6 p-6 text-center md:flex-row md:gap-10 md:p-8 md:text-left">
            {developer.photo && (
              <img
                src={`${import.meta.env.BASE_URL}${developer.photo}`}
                alt={developer.name}
                width={800}
                height={800}
                loading="lazy"
                className="aspect-square h-auto w-full max-w-[16rem] shrink-0 rounded-card object-cover"
              />
            )}
            <div>
              <p className="font-serif text-[1.625rem] font-semibold leading-[1.2]">{developer.name}</p>
              <p className="mt-1 text-sm font-semibold text-accent">{developer.role}</p>
              {developer.bio && <p className="mx-auto mt-4 max-w-sm text-ink-muted md:mx-0">{developer.bio}</p>}
              <ul className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
                {links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      aria-label={l.label}
                      title={l.label}
                      {...(l.label === 'Email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                      className={`grid h-11 w-11 place-items-center rounded-full ${buttonVariantClasses.secondary}`}
                    >
                      <l.icon className="h-5 w-5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {collaborators.length > 0 && (
          <section id="collaborations" className="scroll-mt-6 pb-20">
            <h2 className="font-serif text-[1.75rem] leading-[1.2]">Collaborations</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {collaborators.map((c) => (
                <li key={c.name} className="sheet-paper p-6">
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-base font-semibold leading-snug text-accent">{c.name}</a>
                  ) : (
                    <p className="text-base font-semibold leading-snug">{c.name}</p>
                  )}
                  <p className="mt-1 text-sm text-ink-muted">{c.role}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <footer className="pb-safe-bottom text-center text-sm text-ink-muted">
        <p className="py-6">© {new Date().getFullYear()} Tally</p>
      </footer>
    </div>
  );
}

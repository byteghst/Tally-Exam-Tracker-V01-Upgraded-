import { BarChart3, CalendarDays, ClipboardList, Clock, Github, Instagram, Mail, MoonStar, Send, AtSign, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonVariantClasses } from '@/components/ui/Button';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { TallyStrokes } from '@/components/ui/TallyStrokes';
import { collaborators, developer } from '@/lib/siteInfo';
import { useAuthStore } from '@/store/authStore';

const FEATURES = [
  { icon: ClipboardList, title: 'Exam ledger', text: 'Record daily, weekly and monthly exams, with negative marking handled by your own scoring templates.' },
  { icon: Clock, title: 'Live countdowns', text: 'See exactly how long is left before the next exam or deadline.' },
  { icon: BarChart3, title: 'Score trends', text: 'Compare results over time and download a monthly report.' },
  { icon: CalendarDays, title: 'Calendar', text: 'Every exam on a month grid, with a clear agenda for each day.' },
  { icon: MoonStar, title: 'Prayer times', text: 'Daily prayer windows by Bangladeshi district, with a tracker and reminders.' },
  { icon: WifiOff, title: 'Works offline', text: 'Keep going without a connection. Changes sync when you are back.' }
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
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 pb-3 pt-safe-top">
        <Link to="/welcome" className="flex items-center gap-2.5">
          <BrandLogo height={52} />
        </Link>
        <nav className="flex items-center gap-1">
          <a href="#developer" className={`${nav} hidden sm:block`}>Developer</a>
          <a href="#collaborations" className={`${nav} hidden sm:block`}>Collaborations</a>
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

      <main className="mx-auto max-w-5xl px-5">
        <section className="py-14 md:py-24">
          <p className="eyebrow">A manual-first exam tracker</p>
          <h1 className="mt-3 max-w-3xl font-serif text-[2.25rem] leading-[1.12] md:text-[3.5rem] leading-[1.05]">
            Every exam, <span className="marker">counted.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink-muted">
            Tally keeps your exams, scores and deadlines in one place, on the web and on Android. You enter the data yourself; nothing is guessed by AI.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={signedIn ? '/dashboard' : '/login?mode=signup'} className={`${cta} ${buttonVariantClasses.primary}`}>
              {signedIn ? 'Open app' : 'Get started'}
            </Link>
            <a href={APK_URL} className={`${cta} ${buttonVariantClasses.outlined}`}>Download for Android</a>
          </div>
          <TallyStrokes value={23} className="mt-12" />
        </section>

        <section aria-labelledby="features">
          <h2 id="features" className="font-serif text-[1.75rem] leading-[1.2]">What Tally does</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="sheet-paper p-6">
                <f.icon className="h-6 w-6 text-accent" aria-hidden />
                <h3 className="mt-4 text-base font-semibold leading-snug">{f.title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="developer" className="scroll-mt-6 pt-20">
          <h2 className="font-serif text-[1.75rem] leading-[1.2]">The developer</h2>
          <div className="sheet-paper mt-6 flex flex-col items-center gap-6 p-8 text-center md:flex-row md:text-left">
            {developer.photo ? (
              <img src={`${import.meta.env.BASE_URL}${developer.photo}`} alt={developer.name} className="h-28 w-28 rounded-full object-cover ring-4 ring-accent-soft" />
            ) : (
              <span aria-hidden className="grid h-28 w-28 shrink-0 place-items-center rounded-full bg-accent-soft font-serif text-5xl text-ink">
                {developer.name.charAt(0).toUpperCase()}
              </span>
            )}
            <div>
              <p className="font-serif text-[1.5rem] leading-[1.25]">{developer.name}</p>
              <p className="text-sm text-ink-muted">{developer.role}</p>
              {developer.bio && <p className="mt-3 max-w-lg">{developer.bio}</p>}
              <ul className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
                {links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} {...(l.label === 'Email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })} className={`${cta} ${buttonVariantClasses.secondary}`}>
                      <l.icon className="h-4 w-4" aria-hidden />
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="collaborations" className="scroll-mt-6 py-20">
          <h2 className="font-serif text-[1.75rem] leading-[1.2]">Collaborations</h2>
          {collaborators.length === 0 ? (
            <p className="mt-4 text-ink-muted">Collaborations will be listed here.</p>
          ) : (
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
          )}
        </section>
      </main>

      <footer className="pb-safe-bottom text-center text-sm text-ink-muted">
        <p className="py-6">© {new Date().getFullYear()} Tally</p>
      </footer>
    </div>
  );
}

import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/GlassCard';
import { TallyMark } from '@/components/ui/TallyMark';
import { Rise, SplitWords, Stagger } from '@/components/motion/Reveal';
import { useAuthStore } from '@/store/authStore';

export function Login() {
  const { session, initializing, signIn, signUp } = useAuthStore();
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (initializing) return null;
  if (session) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      if (mode === 'signIn') {
        const res = await signIn(email.trim(), password);
        if (res.error) setError(res.error);
      } else {
        const res = await signUp(email.trim(), password);
        if (res.error) setError(res.error);
        else if (res.needsEmailConfirm) {
          setNotice('Account created. Check your email to confirm, then sign in.');
          setMode('signIn');
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-dvh overflow-hidden bg-surface">
      <span aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-[42%_58%_55%_45%] bg-tertiary-container opacity-70" style={{ animation: 'blob-drift 16s ease-in-out infinite' }} />
      <span aria-hidden className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-[55%_45%_40%_60%] bg-secondary-container opacity-70" style={{ animation: 'blob-drift 20s ease-in-out infinite reverse' }} />
      <Stagger className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-12" stagger={0.1}>
        <Rise>
          <TallyMark size={56} />
        </Rise>

        <h1 className="mt-10 font-serif text-[clamp(3.5rem,18vw,5.5rem)] font-bold leading-[0.92] tracking-tight text-ink">
          <SplitWords text={mode === 'signIn' ? 'Welcome back.' : 'Let’s begin.'} />
        </h1>

        <Rise as="p" className="mt-4 text-title-lg font-medium text-ink-muted">
          {mode === 'signIn' ? 'Sign in to sync across your devices.' : 'Create an account to get started.'}
        </Rise>

        <Rise className="mt-8">
          <GlassCard variant="elevated" className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Password"
                type="password"
                autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {error && <p className="text-sm text-danger">{error}</p>}
              {notice && <p className="text-sm font-medium text-forest">{notice}</p>}
              <Button type="submit" size="lg" className="w-full" loading={submitting}>
                {submitting ? 'Please wait…' : mode === 'signIn' ? 'Sign in' : 'Create account'}
              </Button>
            </form>
          </GlassCard>

          <Button
            type="button"
            variant="ghost"
            className="mt-3 w-full"
            onClick={() => {
              setMode(mode === 'signIn' ? 'signUp' : 'signIn');
              setError(null);
              setNotice(null);
            }}
          >
            {mode === 'signIn' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </Button>
        </Rise>
      </Stagger>
    </div>
  );
}

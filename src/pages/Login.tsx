import { useState } from 'react';
import { ScoreMountain } from '@/components/features/auth/ScoreMountain';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { TallyMark } from '@/components/ui/TallyMark';
import { useAuthStore } from '@/store/authStore';

export function Login() {
  const { session, initializing, signIn, signUp } = useAuthStore();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<'signIn' | 'signUp'>(params.get('mode') === 'signup' ? 'signUp' : 'signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

  const isSignIn = mode === 'signIn';

  return (
    <div className="min-h-dvh overflow-x-clip bg-surface deskphone:min-h-0 deskphone:[zoom:2.4] wide:grid wide:grid-cols-[1.15fr_1fr]">
      <header className="flex flex-col overflow-hidden bg-[#141B45] wide:min-h-dvh">
        <div className="px-6 pt-[calc(env(safe-area-inset-top,0px)+1.5rem)] wide:px-[10%] wide:pt-12">
          <div className="flex items-center gap-3">
            <TallyMark size={44} animate />
            <span className="font-serif text-2xl text-white">Tally</span>
          </div>
          <h1 className="mt-5 font-serif text-[2rem] leading-tight text-white min-[380px]:text-[2.25rem] wide:mt-16 wide:text-[clamp(2.5rem,4.5vw,4.5rem)]">
            {isSignIn ? 'Welcome back.' : 'Start climbing.'}
          </h1>
          <p className="mt-2 text-sm text-white/75 wide:text-lg">
            {isSignIn ? 'Sign in to sync across your devices.' : 'Create an account to track every exam.'}
          </p>
        </div>
        <ScoreMountain className="mt-auto block h-auto w-full shrink-0 pt-2" />
      </header>

      <main className="relative -mt-6 rounded-t-[2rem] bg-surface px-6 pb-8 pt-6 wide:mt-0 wide:flex wide:flex-col wide:justify-center wide:rounded-none wide:px-10">
        <div className="mx-auto w-full max-w-sm">
          <div role="group" aria-label="Account" className="relative grid grid-cols-2 rounded-full bg-surface-container-highest p-1">
            <span
              aria-hidden
              className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-accent transition-transform duration-300 ease-out motion-reduce:transition-none ${isSignIn ? '' : 'translate-x-full'}`}
            />
            {(['signIn', 'signUp'] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => {
                  setMode(m);
                  setError(null);
                  setNotice(null);
                }}
                className={`relative h-11 rounded-full text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${mode === m ? 'text-accent-on' : 'text-ink-muted'}`}
              >
                <span className="relative">{m === 'signIn' ? 'Sign in' : 'Sign up'}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isSignIn ? 'current-password' : 'new-password'}
                minLength={6}
                required
                className="w-full pr-16"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute bottom-0 right-1 h-14 px-3 text-sm font-semibold text-accent-ink"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {!isSignIn && <p className="text-sm text-ink-muted">Use at least 6 characters.</p>}
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            {notice && <p role="status" className="text-sm font-medium text-forest">{notice}</p>}
            <Button type="submit" size="lg" className="w-full" loading={submitting}>
              {submitting ? 'Please wait…' : isSignIn ? 'Sign in' : 'Create account'}
            </Button>
          </form>
          <Link to="/welcome" className="mt-6 block text-center text-sm font-semibold text-accent-ink">
            About Tally
          </Link>
        </div>
      </main>
    </div>
  );
}

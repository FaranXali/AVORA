import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowUpRight, Eye, EyeOff, Loader2, ShieldCheck, AlertCircle } from 'lucide-react'
import { AvoraLogo } from '../components/ui/AvoraLogo'
import { SectionLabel } from '../components/ui/SectionLabel'
import { useAuth } from '../hooks/useAuth'

const SEEDED_ROLES = [
  { role: 'Admin', email: 'maya@urbanthreads.demo' },
  { role: 'Marketing Manager', email: 'kabir@urbanthreads.demo' },
  { role: 'Sales Rep', email: 'nina@urbanthreads.demo' },
]

export function LoginPage() {
  const { isAuthenticated, isCheckingSession, sessionError, login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [title, setTitle] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const redirectTo = location.state?.from?.pathname || '/'

  useEffect(() => {
    document.title = mode === 'login' ? 'Sign in · AVORA' : 'Create account · AVORA'
  }, [mode])

  if (!isCheckingSession && isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      if (mode === 'login') {
        await login({ email: email.trim(), password })
      } else {
        await register({
          name: name.trim(),
          email: email.trim(),
          password,
          ...(title.trim() ? { title: title.trim() } : {}),
        })
      }
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err?.message || 'Authentication failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
  }

  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-[#FFF9F5] lg:grid-cols-12">
      {/* Left editorial dark brand panel */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-[#171717] bg-dot-ink p-8 text-[#FFF9F5] sm:p-12 lg:col-span-5 xl:col-span-5">
        <div className="relative z-10">
          <AvoraLogo theme="dark" />
        </div>

        <div className="relative z-10 my-12 lg:my-0">
          <SectionLabel variant="coral">Urban Threads Workspace</SectionLabel>
          <h1 className="mt-5 text-[36px] font-extrabold leading-[1.03] tracking-[-0.04em] sm:text-[46px] xl:text-[52px]">
            Marketing,
            <br />
            in motion<span className="text-[#FF5738]">.</span>
          </h1>
          <p className="mt-4 max-w-md text-[15px] font-medium leading-relaxed text-[#FFF9F5]/68">
            Sign in with your team account to access campaigns, content approvals, sales leads, and budget pacing — protected by server-managed sessions and role permissions.
          </p>

          {/* Reference-inspired coral editorial card */}
          <div className="mt-8 rounded-2xl bg-[#FF5738] bg-dot-coral p-5 text-[#171717]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-[#171717]/80">
                Seeded Team Roles
              </span>
              <ShieldCheck className="h-4 w-4 text-[#171717]" />
            </div>
            <ul className="mt-3 divide-y divide-[#171717]/15 text-[12px]">
              {SEEDED_ROLES.map((item) => (
                <li key={item.email} className="flex items-center justify-between gap-2 py-2">
                  <span className="font-bold">{item.role}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login')
                      setEmail(item.email)
                      setError('')
                    }}
                    className="font-semibold text-[#171717]/80 underline-offset-2 transition-colors hover:text-[#171717] hover:underline"
                  >
                    {item.email}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 text-[11px] font-semibold text-[#171717]/75">
              Click an email above to prefill. Passwords are configured via backend seed.
            </p>
          </div>
        </div>

        <p className="relative z-10 text-[12px] font-medium text-[#FFF9F5]/45">
          Milestone 2 · Express + PostgreSQL + Prisma Auth
        </p>
      </aside>

      {/* Right clean cream authentication panel */}
      <main className="flex flex-col items-center justify-center bg-dot-editorial-soft px-5 py-12 sm:px-10 lg:col-span-7 xl:col-span-7">
        <div className="w-full max-w-[460px] rounded-2xl border border-[#171717]/12 bg-[#FFFFFF] p-6 sm:p-9">
          {/* Mode switcher */}
          <div className="flex items-center justify-between gap-4 border-b border-[#171717]/10 pb-5">
            <div>
              <h2 className="text-[26px] font-extrabold tracking-[-0.03em] text-[#171717]">
                {mode === 'login' ? 'Welcome back.' : 'Join workspace.'}
              </h2>
              <p className="mt-1 text-[13px] font-medium text-[#171717]/60">
                {mode === 'login'
                  ? 'Enter your credentials to open AVORA.'
                  : 'New accounts start with Sales Rep permissions.'}
              </p>
            </div>
          </div>

          <div
            className="mt-5 grid grid-cols-2 rounded-full border border-[#171717]/10 bg-[#FFF9F5] p-1"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`rounded-full py-2 text-[12px] font-extrabold transition-colors ${
                mode === 'login'
                  ? 'bg-[#171717] text-[#FFF9F5]'
                  : 'text-[#171717]/60 hover:text-[#171717]'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => switchMode('register')}
              className={`rounded-full py-2 text-[12px] font-extrabold transition-colors ${
                mode === 'register'
                  ? 'bg-[#171717] text-[#FFF9F5]'
                  : 'text-[#171717]/60 hover:text-[#171717]'
              }`}
            >
              Create account
            </button>
          </div>

          {(error || sessionError) && (
            <div
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FF5738]/35 bg-[#FF5738]/10 px-4 py-3 text-[13px] font-semibold text-[#171717]"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5738]" />
              <span>{error || sessionError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
                  >
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Mehta"
                    className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-3 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/35"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-title"
                    className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
                  >
                    Job title <span className="font-medium normal-case text-[#171717]/42">(optional)</span>
                  </label>
                  <input
                    id="auth-title"
                    type="text"
                    autoComplete="organization-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Sales Representative"
                    className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-3 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/35"
                  />
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
              >
                Work email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@urbanthreads.demo"
                className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-3 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/35"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'register' ? 8 : 1}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'At least 8 characters with a number' : 'Enter your password'}
                  className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] py-3 pl-4 pr-11 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/35"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#171717]/50 transition-colors hover:text-[#171717]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-3.5 text-[14px] font-bold text-[#FFF9F5] transition-colors duration-200 hover:bg-[#FF5738] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Sign in to AVORA' : 'Create account'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] font-medium leading-relaxed text-[#171717]/48">
            Sessions are stored server-side in PostgreSQL using HttpOnly cookies. Passwords are hashed with bcrypt and never exposed.
          </p>
        </div>
      </main>
    </div>
  )
}

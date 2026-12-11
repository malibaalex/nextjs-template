"use client"

import { useState, type FormEvent } from "react"
import { ArrowRight } from "lucide-react"

type AuthMode = "signin" | "signup"

type AuthFormProps = {
  mode: AuthMode
  submitting: boolean
  error: string
  onModeChange: (mode: AuthMode) => void
  onSubmit: (input: {
    email: string
    fullName?: string
    password: string
  }) => Promise<void>
}

const AuthForm = ({
  mode,
  submitting,
  error,
  onModeChange,
  onSubmit,
}: AuthFormProps) => {
  const [email, setEmail] = useState("")
  const [fullName, setFullName] = useState("")
  const [password, setPassword] = useState("")

  const isSignUp = mode === "signup"

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    await onSubmit({
      email,
      ...(isSignUp ? { fullName } : {}),
      password,
    })

    setPassword("")
  }

  return (
    <main className="grid h-dvh grid-rows-[auto_1fr] overflow-hidden bg-[#f8f7f4] text-neutral-950 md:grid-cols-2 md:grid-rows-1">
      {/* Welcome */}
      <section className="flex min-h-0 flex-col justify-center bg-[#f1efe9] px-6 py-5 sm:px-10 md:px-12 lg:px-16">
        <p className="font-serif text-xl tracking-tight sm:text-2xl">
          Nextjs Template
        </p>

        <div className="mt-5 md:mt-0 md:flex-1 md:flex md:flex-col md:justify-center">
          <h1 className="font-serif text-3xl leading-tight tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            Welcome
            <br />
            <span className="italic text-neutral-500">to your space.</span>
          </h1>

          <p className="mt-3 max-w-sm text-xs leading-5 text-neutral-600 sm:text-sm sm:leading-6 md:mt-6">
            A simple, secure place to manage your account and access your
            workspace.
          </p>
        </div>

        <p className="hidden text-xs text-neutral-400 md:block">
          © {new Date().getFullYear()} Atelier
        </p>
      </section>

      {/* Authentication */}
      <section className="flex min-h-0 items-center justify-center px-6 py-4 sm:px-10 md:px-12 lg:px-20">
        <div className="w-full max-w-sm">
          <div className="mb-5 sm:mb-8">
            <h2 className="font-serif text-2xl tracking-tight sm:text-3xl">
              {isSignUp ? "Create an account" : "Welcome back"}
            </h2>

            <p className="mt-2 text-xs leading-5 text-neutral-500 sm:text-sm">
              {isSignUp
                ? "Enter your details to get started."
                : "Sign in to continue to your account."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1.5 block text-xs font-medium"
                >
                  Full name
                </label>

                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Your full name"
                  className="h-11 w-full border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-neutral-900"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-medium"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="h-11 w-full border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-neutral-900"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-medium"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                autoComplete={isSignUp ? "new-password" : "current-password"}
                required
                minLength={isSignUp ? 8 : 1}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="h-11 w-full border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-neutral-900"
              />

              {isSignUp && (
                <p className="mt-1.5 text-[11px] text-neutral-400">
                  At least 12 characters.
                </p>
              )}
            </div>

            {error && (
              <p role="alert" className="text-xs text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 bg-neutral-950 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"
            >
              {submitting
                ? "Please wait..."
                : isSignUp
                  ? "Create account"
                  : "Sign in"}

              {!submitting && <ArrowRight size={15} />}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-neutral-500 sm:text-sm">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setPassword("")
                onModeChange(isSignUp ? "signin" : "signup")
              }}
              className="font-medium text-neutral-950 underline underline-offset-4"
            >
              {isSignUp ? "Sign in" : "Create account"}
            </button>
          </p>
        </div>
      </section>
    </main>
  )
}

export default AuthForm

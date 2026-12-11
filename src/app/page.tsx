"use client"

import { useEffect, useState } from "react"
import {
  AuthApiError,
  getCurrentUser,
  refreshSession,
  signIn,
  signOut,
  signUp,
  type AuthUser,
} from "@/features/auth/auth-client"
import AuthForm from "@/components/auth/auth-form"
import Dashboard from "@/components/dashboard/dashboard"

type AuthMode = "signin" | "signup"

const HomePage = () => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [mode, setMode] = useState<AuthMode>("signin")
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    const initialize = async () => {
      try {
        const currentUser = await getCurrentUser()

        if (active) setUser(currentUser)
      } catch (err) {
        if (err instanceof AuthApiError && err.status === 401) {
          try {
            await refreshSession()
            const currentUser = await getCurrentUser()

            if (active) setUser(currentUser)
          } catch {
            // No valid session. Show the sign-in form without an error.
            if (active) setUser(null)
          }
        } else {
          // This is a session initialization failure, not a login failure.
          if (active) setUser(null)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void initialize()

    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (input: {
    email: string
    fullName?: string
    password: string
  }) => {
    setSubmitting(true)
    setError("")

    try {
      const authenticatedUser =
        mode === "signup"
          ? await signUp({
              email: input.email,
              fullName: input.fullName!,
              password: input.password,
            })
          : await signIn({
              email: input.email,
              password: input.password,
            })

      setUser(authenticatedUser)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleSignOut = async () => {
    setSubmitting(true)
    setError("")

    try {
      await signOut()
      setUser(null)
      setMode("signin")
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign out. Please try again.",
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main className="grid h-dvh place-items-center overflow-hidden bg-[#f8f7f4]">
        <p className="text-sm text-neutral-500">Loading...</p>
      </main>
    )
  }

  if (user) {
    return (
      <Dashboard
        user={user}
        submitting={submitting}
        error={error}
        onSignOut={handleSignOut}
      />
    )
  }

  return (
    <AuthForm
      mode={mode}
      submitting={submitting}
      error={error}
      onModeChange={setMode}
      onSubmit={handleSubmit}
    />
  )
}

export default HomePage

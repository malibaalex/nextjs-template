"use client"

import { LogOut } from "lucide-react"
import type { AuthUser } from "@/features/auth/auth-client"

type DashboardProps = {
  user: AuthUser
  submitting: boolean
  error: string
  onSignOut: () => Promise<void>
}

const Dashboard = ({ user, submitting, error, onSignOut }: DashboardProps) => {
  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-[#f8f7f4] text-neutral-950">
      <header className="flex shrink-0 items-center justify-between border-b border-neutral-200 px-5 py-4 sm:px-10">
        <p className="font-serif text-2xl">Nextjs Template.</p>

        <button
          type="button"
          onClick={onSignOut}
          disabled={submitting}
          className="flex items-center gap-2 text-xs font-medium text-neutral-600 transition hover:text-neutral-950 disabled:opacity-50"
        >
          <LogOut size={15} />
          {submitting ? "Signing out..." : "Sign out"}
        </button>
      </header>

      <section className="flex min-h-0 flex-1 items-center justify-center px-5 py-6 sm:px-10">
        <div className="w-full max-w-xl">
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
            Dashboard
          </p>

          <h1 className="mt-3 font-serif text-3xl sm:text-5xl">
            Welcome, {user.fullName}.
          </h1>

          <div className="mt-8 border border-neutral-200 bg-white">
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <span className="text-sm text-neutral-500">Full name</span>
              <span className="text-sm font-medium">{user.fullName}</span>
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-neutral-200 px-5 py-4">
              <span className="text-sm text-neutral-500">Email</span>
              <span className="break-all text-right text-sm font-medium">
                {user.email}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <span className="text-sm text-neutral-500">Status</span>
              <span className="text-sm font-medium">{user.status}</span>
            </div>

            <div className="flex items-center justify-between px-5 py-4">
              <span className="text-sm text-neutral-500">Created</span>
              <span className="text-sm font-medium">
                {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 text-xs text-red-600">
              {error}
            </p>
          )}
        </div>
      </section>
    </main>
  )
}

export default Dashboard

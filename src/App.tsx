import { useEffect, useState } from "react"
import type { Session } from "@supabase/supabase-js"

import {
  HashRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom"

import { supabase } from "@/lib/supabase"

import Login from "@/pages/Login"
import Dashboard from "@/pages/Dashboard"
import ModulePage from "@/pages/ModulePage"
import AppLayout from "@/components/AppLayout"

import Transactions from "@/pages/Transactions"
import Accounts from "@/pages/Accounts"
import Categories from "@/pages/Categories"
import Calendar from "@/pages/Calendar"

import { modules } from "@/config/navigation"

const implementedModules = [
  "transactions",
  "accounts",
  "categories",
  "calendar",
]

export default function App() {
  const [session, setSession] =
    useState<Session | null>(null)

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    supabase.auth.getSession()
      .then(({ data }) => {
        if (active) {
          setSession(data.session)
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        if (active) {
          setSession(currentSession)
          setLoading(false)
        }
      }
    )

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        Loading Wealth Tracker...
      </div>
    )
  }

  if (!session) return <Login />

  return (
    <HashRouter key={session.user.id}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />

          <Route
            path="transactions"
            element={<Transactions />}
          />

          <Route
            path="accounts"
            element={<Accounts />}
          />

          <Route
            path="categories"
            element={<Categories />}
          />

          <Route
            path="calendar"
            element={<Calendar />}
          />

          {modules
            .filter(module =>
              !implementedModules.includes(module.path)
            )
            .map(module => (
              <Route
                key={module.path}
                path={module.path}
                element={
                  <ModulePage
                    title={module.title}
                    description={module.description}
                  />
                }
              />
            ))}

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Route>
      </Routes>
    </HashRouter>
  )
}

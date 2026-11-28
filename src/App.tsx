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

const modules = [
  {
    path: "purchases",
    title: "Purchases",
    description: "Manage purchases, bills and warranties.",
  },
  {
    path: "stocks",
    title: "Stocks",
    description: "Track your stock investments and returns.",
  },
  {
    path: "mutual-funds",
    title: "Mutual Funds",
    description: "Track SIPs, units, NAV and fund performance.",
  },
  {
    path: "etfs",
    title: "ETFs",
    description: "Manage your exchange-traded fund investments.",
  },
  {
    path: "metals",
    title: "Gold & Silver",
    description: "Track physical precious metal purchases.",
  },
  {
    path: "documents",
    title: "Documents",
    description: "Manage your private bills and invoices.",
  },
  {
    path: "settings",
    title: "Settings",
    description: "Manage preferences and data backups.",
  },
]

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session)
        setLoading(false)
      }
    }).catch(() => {
      if (active) setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setSession(session)
        setLoading(false)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading Wealth Tracker...
      </div>
    )
  }

  if (!session) {
    return <Login />
  }

  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />

          {modules.map((module) => (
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

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

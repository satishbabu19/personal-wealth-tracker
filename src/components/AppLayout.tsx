import { useState } from "react"
import {
  NavLink,
  Outlet,
  useLocation,
  Link,
} from "react-router-dom"

import {
  Wallet,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Eye,
  EyeOff,
  LogOut,
  House,
  ArrowLeftRight,
  Plus,
  PieChart,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { usePreferences } from "@/contexts/preferences"

import {
  dashboardItem,
  navigationGroups,
  modules,
} from "@/config/navigation"

export default function AppLayout() {
  const {
    theme,
    setTheme,
    privacy,
    setPrivacy,
    collapsed,
    setCollapsed,
  } = usePreferences()

  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  const pageTitle =
    modules.find(
      item => "/" + item.path === location.pathname
    )?.title || "Dashboard"

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) window.alert(error.message)
  }

  function navigation(compact: boolean) {
    const DashboardIcon = dashboardItem.icon

    return (
      <nav className="flex flex-col gap-1">
        <NavLink
          to="/"
          end
          title="Dashboard"
          aria-label="Dashboard"
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            "ios-nav-item " + (isActive ? "active" : "")
          }
        >
          <DashboardIcon className="size-5 shrink-0" />
          {!compact && <span>Dashboard</span>}
        </NavLink>

        {navigationGroups.map(group => (
          <div key={group.title} className="mt-4">
            {!compact && (
              <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {group.title}
              </p>
            )}

            {group.items.map(item => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={"/" + item.path}
                  title={item.title}
                  aria-label={item.title}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    "ios-nav-item " +
                    (isActive ? "active" : "")
                  }
                >
                  <Icon className="size-5 shrink-0" />
                  {!compact && (
                    <span>{item.title}</span>
                  )}
                </NavLink>
              )
            })}
          </div>
        ))}
      </nav>
    )
  }

  return (
    <div className="flex min-h-dvh bg-background">
      <aside
        className={
          "ios-sidebar sticky top-0 hidden h-dvh " +
          "shrink-0 flex-col overflow-y-auto p-3 " +
          "transition-[width] duration-200 md:flex " +
          (collapsed ? "w-20" : "w-64")
        }
      >
        <div className="mb-5 flex items-center gap-3 px-2 py-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Wallet className="size-5" />
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <p className="font-semibold">Wealth</p>
              <p className="text-xs text-muted-foreground">
                Personal finance
              </p>
            </div>
          )}
        </div>

        {navigation(collapsed)}

        <div className="mt-auto pt-6">
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => void signOut()}
            aria-label="Sign out"
          >
            <LogOut className="size-5" />
            {!collapsed && "Sign out"}
          </Button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="ios-glass sticky top-0 z-30 flex min-h-16 items-center justify-between gap-2 border-b px-4">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex"
              onClick={() => setCollapsed(!collapsed)}
              aria-label="Toggle sidebar"
            >
              {collapsed
                ? <PanelLeftOpen />
                : <PanelLeftClose />}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu />
            </Button>

            <h1 className="truncate text-sm font-semibold sm:text-base">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <select
              aria-label="Colour theme"
              value={theme}
              onChange={event =>
                setTheme(
                  event.target.value as
                    "light" | "dark" | "system"
                )
              }
              className="rounded-lg border bg-card p-2 text-xs"
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setPrivacy(!privacy)}
              aria-label="Toggle financial privacy"
              aria-pressed={privacy}
              title="Hide or show financial amounts"
            >
              {privacy ? <EyeOff /> : <Eye />}
            </Button>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] p-4 pb-28 md:p-6">
          <Outlet />
        </main>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            className="absolute inset-0 bg-black/40"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />

          <aside className="ios-glass relative flex h-full w-[85%] max-w-xs flex-col overflow-y-auto border-r p-4">
            <div className="mb-5 flex items-center justify-between">
              <span className="font-semibold">Wealth</span>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X />
              </Button>
            </div>

            {navigation(false)}

            <Button
              variant="ghost"
              className="mt-6 justify-start"
              onClick={() => void signOut()}
            >
              <LogOut /> Sign out
            </Button>
          </aside>
        </div>
      )}

      <div className="ios-glass ios-bottom-nav fixed inset-x-3 z-40 flex items-center justify-around rounded-[28px] border p-2 md:hidden">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            "flex flex-col items-center gap-1 text-[10px] " +
            (isActive ? "text-primary" : "text-muted-foreground")
          }
        >
          <House className="size-5" />
          Home
        </NavLink>

        <NavLink
          to="/transactions"
          className={({ isActive }) =>
            "flex flex-col items-center gap-1 text-[10px] " +
            (isActive ? "text-primary" : "text-muted-foreground")
          }
        >
          <ArrowLeftRight className="size-5" />
          Activity
        </NavLink>

        <Link
          to="/transactions?new=1"
          aria-label="Add transaction"
          className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground"
        >
          <Plus className="size-6" />
        </Link>

        <NavLink
          to="/portfolio"
          className={({ isActive }) =>
            "flex flex-col items-center gap-1 text-[10px] " +
            (isActive ? "text-primary" : "text-muted-foreground")
          }
        >
          <PieChart className="size-5" />
          Wealth
        </NavLink>

        <button
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center gap-1 text-[10px] text-muted-foreground"
        >
          <Menu className="size-5" />
          More
        </button>
      </div>
    </div>
  )
}

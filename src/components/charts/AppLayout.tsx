import { useEffect, useState } from "react"
import {
  LayoutDashboard,
  Receipt,
  ChartCandlestick,
  ChartPie,
  ChartNoAxesCombined,
  Coins,
  FolderOpen,
  Settings,
  Wallet,
  Moon,
  Sun,
  LogOut,
  Menu,
} from "lucide-react"

import { NavLink, Outlet } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const navigation = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "Purchases", path: "/purchases", icon: Receipt },
  { name: "Stocks", path: "/stocks", icon: ChartCandlestick },
  { name: "Mutual Funds", path: "/mutual-funds", icon: ChartPie },
  { name: "ETFs", path: "/etfs", icon: ChartNoAxesCombined },
  { name: "Gold & Silver", path: "/metals", icon: Coins },
  { name: "Documents", path: "/documents", icon: FolderOpen },
  { name: "Settings", path: "/settings", icon: Settings },
]

function Navigation({
  onNavigate,
}: {
  onNavigate?: () => void
}) {
  return (
    <nav className="space-y-1">
      {navigation.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === "/"}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
              isActive
                ? "bg-accent text-accent-foreground font-medium"
                : "text-muted-foreground hover:bg-accent"
            }`
          }
        >
          <item.icon className="h-4 w-4" />
          {item.name}
        </NavLink>
      ))}
    </nav>
  )
}

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [logoutError, setLogoutError] = useState("")

  const [dark, setDark] = useState(
    () => localStorage.getItem("wealth-theme") === "dark"
  )

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    localStorage.setItem(
      "wealth-theme",
      dark ? "dark" : "light"
    )
  }, [dark])

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) setLogoutError(error.message)
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex min-h-screen">

        {!collapsed && (
          <aside className="hidden w-64 shrink-0 border-r bg-sidebar p-4 md:block">
            <div className="mb-8 flex items-center gap-3 px-2">
              <Wallet className="h-6 w-6" />
              <span className="font-semibold">Wealth Tracker</span>
            </div>

            <p className="mb-3 px-3 text-xs text-muted-foreground">
              WORKSPACE
            </p>

            <Navigation />
          </aside>
        )}

        <div className="min-w-0 flex-1">

          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background px-4">

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="hidden md:inline-flex"
                aria-label="Toggle sidebar"
                onClick={() => setCollapsed(!collapsed)}
              >
                <Menu className="h-5 w-5" />
              </Button>

              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    aria-label="Open navigation"
                  >
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>

                <SheetContent side="left">
                  <SheetHeader>
                    <SheetTitle>Wealth Tracker</SheetTitle>
                  </SheetHeader>

                  <div className="p-4">
                    <Navigation onNavigate={() => setOpen(false)} />
                  </div>
                </SheetContent>
              </Sheet>

              <span className="text-sm font-medium">
                Personal Finance
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Toggle dark mode"
                onClick={() => setDark(!dark)}
              >
                {dark ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                aria-label="Sign out"
                onClick={signOut}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </header>

          <main className="p-4 md:p-6">
            {logoutError && (
              <p role="alert" className="mb-4 text-destructive">
                {logoutError}
              </p>
            )}
            <Outlet />
          </main>

        </div>
      </div>
    </div>
  )
}

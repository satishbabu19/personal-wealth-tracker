import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react"
import type { ReactNode } from "react"

type Theme = "light" | "dark" | "system"

type Preferences = {
  theme: Theme
  setTheme: (value: Theme) => void
  privacy: boolean
  setPrivacy: (value: boolean) => void
  collapsed: boolean
  setCollapsed: (value: boolean) => void
}

const PreferencesContext =
  createContext<Preferences | null>(null)

export function PreferencesProvider({
  children,
}: {
  children: ReactNode
}) {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("wealth-theme")
    return saved === "light" || saved === "dark"
      ? saved
      : "system"
  })

  const [privacy, setPrivacy] = useState(
    () => localStorage.getItem("wealth-privacy") === "true"
  )

  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem("wealth-sidebar") === "true"
  )

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-color-scheme: dark)"
    )

    const apply = () => {
      const dark =
        theme === "dark" ||
        (theme === "system" && media.matches)

      document.documentElement.classList.toggle(
        "dark", dark
      )
    }

    apply()
    localStorage.setItem("wealth-theme", theme)

    media.addEventListener("change", apply)

    return () => {
      media.removeEventListener("change", apply)
    }
  }, [theme])

  useEffect(() => {
    localStorage.setItem(
      "wealth-privacy", String(privacy)
    )

    document.documentElement.dataset.privacy =
      String(privacy)
  }, [privacy])

  useEffect(() => {
    localStorage.setItem(
      "wealth-sidebar", String(collapsed)
    )
  }, [collapsed])

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        setTheme,
        privacy,
        setPrivacy,
        collapsed,
        setCollapsed,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const context = useContext(PreferencesContext)

  if (!context) {
    throw new Error("PreferencesProvider is missing")
  }

  return context
}

import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/sora"
import "./index.css"
import "./ios.css"
import { PreferencesProvider } from "@/contexts/preferences"
import App from "./App.tsx"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PreferencesProvider>
      <App />
    </PreferencesProvider>
  </StrictMode>
)

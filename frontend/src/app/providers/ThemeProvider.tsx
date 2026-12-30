import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { load } from "@tauri-apps/plugin-store";
// Available user preferences
export type ThemePreference = "light" | "dark" | "system";

// Actual themes applied to the interface
type ActiveTheme = "light" | "dark";

interface ThemeContextType {
  theme: ThemePreference;
  activeTheme: ActiveTheme;
  setTheme: (theme: ThemePreference) => Promise<void>;
  isReady: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemePreference>("system");
  const [activeTheme, setActiveTheme] = useState<ActiveTheme>("light");
  const [isReady, setIsReady] = useState(false);

  // Load the saved preference from Tauri Store
  useEffect(() => {
    let mounted = true;

    async function initializeTheme() {
      try {
        const store = await load("settings.json", {
          defaults: {
            theme: "system",
          },
          autoSave: true,
        });

        const savedTheme = await store.get<ThemePreference>("theme");

        if (
          mounted &&
          (savedTheme === "light" ||
            savedTheme === "dark" ||
            savedTheme === "system")
        ) {
          setThemeState(savedTheme);
        }
      } catch (error) {
        console.error("Failed to load theme preference:", error);
      } finally {
        if (mounted) {
          setIsReady(true);
        }
      }
    }

    initializeTheme();

    return () => {
      mounted = false;
    };
  }, []);

  // Resolve the actual theme
    useEffect(() => {
    const mediaQuery = window.matchMedia(
    "(prefers-color-scheme: dark)"
    );

    const updateActiveTheme = () => {
    const resolvedTheme: ActiveTheme =
        theme === "system"
        ? mediaQuery.matches
            ? "dark"
            : "light"
        : theme;

    setActiveTheme(resolvedTheme);

    document.documentElement.setAttribute(
        "data-theme",
        resolvedTheme
    );
    };

    updateActiveTheme();

    // Listen for Windows appearance changes
    mediaQuery.addEventListener("change", updateActiveTheme);

    return () => {
    mediaQuery.removeEventListener("change", updateActiveTheme);
    };
    }, [theme]);

  // Update and persist the user's preference
    const setTheme = useCallback(async (newTheme: ThemePreference) => {
    setThemeState(newTheme);

    try {
    const store = await load("settings.json", {
        autoSave: true,
    });

    await store.set("theme", newTheme);
    await store.save();
    } catch (error) {
    console.error("Failed to save theme preference:", error);
    }
    }, []);

    return (
    <ThemeContext.Provider
    value={{
        theme,
        activeTheme,
        setTheme,
        isReady,
    }}
    >
        {children}
    </ThemeContext.Provider>
    );
}

// Custom hook for consuming the theme context
export function useTheme() {
    const context = useContext(ThemeContext);

    if (!context) {
    throw new Error(
        "useTheme must be used within a ThemeProvider"
    );
    }

    return context;
}

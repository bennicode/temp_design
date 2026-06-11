"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { allTranslations, type Language } from "@/lib/i18n"
import { useSearchParams } from "next/navigation" // Import useSearchParams

interface TranslationContextType {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: string) => string // Changed to accept any string key
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined)

export const TranslationProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>("en")
  const searchParams = useSearchParams() // Initialize useSearchParams

  useEffect(() => {
    const urlLang = searchParams.get("lang") as Language // Get language from URL
    if (urlLang && urlLang in allTranslations) {
      setLanguage(urlLang)
    } else {
      const browserLang = navigator.language.split("-")[0] as Language
      if (browserLang in allTranslations) {
        setLanguage(browserLang)
      } else {
        setLanguage("en") // Fallback language
      }
    }
  }, [searchParams]) // Depend on searchParams

  const t = (key: string): string => {
    const keys = key.split(".")
    let current: any = allTranslations[language]

    for (const k of keys) {
      if (current && typeof current === "object" && k in current) {
        current = current[k]
      } else {
        console.warn(`Missing translation for key: ${key} in language: ${language}`)
        return key // Return the key itself if not found
      }
    }
    return typeof current === "string" ? current : key // Ensure a string is returned
  }

  return <TranslationContext.Provider value={{ language, setLanguage, t }}>{children}</TranslationContext.Provider>
}

export const useTranslation = (): TranslationContextType => {
  const context = useContext(TranslationContext)
  if (!context) {
    throw new Error("useTranslation must be used within a TranslationProvider")
  }
  return context
}

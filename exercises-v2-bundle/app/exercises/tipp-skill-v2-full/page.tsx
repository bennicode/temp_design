import { Suspense } from "react"
import { TippSkillV2Module } from "@/components/exercises/tipp-skill-v2-module"
import { TranslationProvider } from "@/hooks/use-translation"

export default function TippSkillV2FullscreenPage() {
  return (
    <main className="min-h-screen w-full">
      <Suspense fallback={<div>Loading TIPP Skill v2 module...</div>}>
        <TranslationProvider>
          <TippSkillV2Module fullscreen />
        </TranslationProvider>
      </Suspense>
    </main>
  )
}

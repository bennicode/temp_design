import { Suspense } from "react"
import { StopSkillV2Module } from "@/components/exercises/stop-skill-v2-module"
import { TranslationProvider } from "@/hooks/use-translation"

export default function StopSkillV2FullscreenPage() {
  return (
    <main className="min-h-screen w-full">
      <Suspense fallback={<div>Loading STOP Skill v2 module...</div>}>
        <TranslationProvider>
          <StopSkillV2Module />
        </TranslationProvider>
      </Suspense>
    </main>
  )
}

import { Suspense } from "react"
import { FiveFourThreeTwoOneV2Module } from "@/components/exercises/five-four-three-two-one-v2-module"
import { TranslationProvider } from "@/hooks/use-translation"

export default function FiveFourThreeTwoOneV2FullscreenPage() {
  return (
    <main className="min-h-screen w-full">
      <Suspense fallback={<div>Loading 5-4-3-2-1 v2 module...</div>}>
        <TranslationProvider>
          <FiveFourThreeTwoOneV2Module />
        </TranslationProvider>
      </Suspense>
    </main>
  )
}

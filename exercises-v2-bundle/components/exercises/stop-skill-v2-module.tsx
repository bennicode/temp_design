"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/hooks/use-translation"
import { Button } from "@/components/ui/button"
import { ArrowRight, ArrowLeft, Check } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { allTranslations } from "@/lib/i18n"
import type { TippV2Step } from "@/lib/i18n/types"
import { StopScene } from "@/components/exercises/stop-v2/stop-scene"
import { StepBackScene } from "@/components/exercises/stop-v2/step-back-scene"
import { ObserveScene } from "@/components/exercises/stop-v2/observe-scene"
import { ProceedScene } from "@/components/exercises/stop-v2/proceed-scene"

const INK = "#2F3336"
const CANVAS_BG = "#FFF9EA"

type StepKey = "intro" | "stop" | "stepBack" | "observe" | "proceed"

const STEPS: StepKey[] = ["intro", "stop", "stepBack", "observe", "proceed"]

/**
 * Interactive fullscreen STOP skill (v2). STOP is a momentary crisis-pause
 * skill, so there are no real-life countdowns — each scene IS the rehearsal,
 * and the success card carries a "next time for real" anchor instead.
 */
export function StopSkillV2Module() {
  const { t, language } = useTranslation()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [sceneDone, setSceneDone] = useState(false)

  const hapticLabelRef = useRef<HTMLLabelElement>(null)
  const triggerHapticFeedback = () => hapticLabelRef.current?.click()

  const tr = allTranslations[language].stopSkillV2
  const stepKey = STEPS[currentStep]
  const stepData: TippV2Step | null = stepKey === "intro" ? null : tr.steps[stepKey]

  useEffect(() => {
    if (stepKey === "intro") {
      setSceneDone(false)
      const timer = setTimeout(() => setSceneDone(true), 3000)
      return () => clearTimeout(timer)
    }
    setSceneDone(false)
  }, [currentStep, stepKey])

  const handleSceneDone = useCallback(() => setSceneDone(true), [])

  const handleNext = () => {
    triggerHapticFeedback()
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      router.push("/end")
    }
  }

  const handleBack = () => {
    triggerHapticFeedback()
    if (currentStep > 0) setCurrentStep(currentStep - 1)
  }

  const renderScene = () => {
    switch (stepKey) {
      case "stop":
        return <StopScene onDone={handleSceneDone} holdLabel={tr.labels.holdStill} />
      case "stepBack":
        return <StepBackScene onDone={handleSceneDone} />
      case "observe":
        return (
          <ObserveScene
            onDone={handleSceneDone}
            insideLabel={tr.labels.inside}
            outsideLabel={tr.labels.outside}
            insideItems={tr.labels.observations.inside}
            outsideItems={tr.labels.observations.outside}
          />
        )
      case "proceed":
        return <ProceedScene onDone={handleSceneDone} tooFastLabel={tr.labels.tooFast} steadyLabel={tr.labels.steady} />
      default:
        return null
    }
  }

  return (
    <div className="exercise-surface fixed inset-0 overflow-hidden font-sans" style={{ background: CANVAS_BG }}>
      {/* Hidden elements for haptic feedback */}
      <input type="checkbox" id="haptic-switch-stop-v2" switch="true" style={{ display: "none" }} />
      <label htmlFor="haptic-switch-stop-v2" ref={hapticLabelRef} style={{ display: "none" }}></label>

      {/* Scene / intro fills the whole screen */}
      <AnimatePresence initial={false} mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="absolute inset-0"
        >
          {stepKey === "intro" ? (
            <div className="h-full w-full flex flex-col px-6">
              <IntroStep title={tr.intro.title} subtitle={tr.intro.subtitle} hint={tr.intro.hint} />
            </div>
          ) : (
            <div className="absolute inset-0 pt-28 pb-20 px-2 md:px-8">{renderScene()}</div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Top overlay: back, dots, then a single bold title line */}
      <div className="absolute top-0 inset-x-0 z-20 pointer-events-none">
        <div className="flex items-center justify-between px-4 pt-4">
          <div className="w-10">
            {currentStep > 0 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                className="pointer-events-auto w-10 h-10 rounded-full text-brand-text hover:bg-brand-text/10"
                aria-label={t("common.buttons.back")}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            {STEPS.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-colors ${
                  currentStep === index ? "bg-brand-text" : "bg-brand-text/20"
                }`}
              />
            ))}
          </div>
          <div className="w-10" />
        </div>
        {stepData && (
          <div className="flex flex-col items-center text-center px-8 mt-2">
            <div className="flex items-center gap-2.5">
              <div
                className="flex items-center justify-center w-8 h-8 rounded-lg border-2 text-base font-bold text-white shrink-0"
                style={{ borderColor: INK, background: INK }}
              >
                {stepData.letter}
              </div>
              <h1 className="text-xl md:text-2xl font-bold text-brand-text leading-tight">{stepData.title}</h1>
            </div>
            {/* Instruction only while playing — disappears once done to keep the screen calm */}
            <AnimatePresence>
              {!sceneDone && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-brand-text/60 text-sm md:text-base leading-relaxed mt-1.5 max-w-sm"
                >
                  {stepData.instruction}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Bottom overlay after completion: success + real-life anchor */}
      <AnimatePresence>
        {sceneDone && stepData && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.4 }}
            className="absolute bottom-24 inset-x-0 z-20 flex justify-center px-6 pointer-events-none"
          >
            <div
              className="max-w-sm w-full rounded-2xl border-2 px-4 py-3 shadow-lg backdrop-blur-sm"
              style={{ borderColor: INK, background: "rgba(255,255,255,0.88)" }}
            >
              <div className="flex items-center gap-2 text-sm font-bold mb-1" style={{ color: "#558B2F" }}>
                <span
                  className="flex items-center justify-center w-5 h-5 rounded-full text-white shrink-0"
                  style={{ background: "#558B2F" }}
                >
                  <Check className="w-3.5 h-3.5" />
                </span>
                {stepData.success}
              </div>
              <p className="text-brand-text text-sm font-semibold leading-relaxed">{stepData.realLife}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continue button */}
      <div className="absolute bottom-0 right-0 z-30 p-6">
        <Button
          size="icon"
          onClick={handleNext}
          disabled={!sceneDone}
          className="w-14 h-14 bg-brand-dark text-white rounded-full hover:bg-brand-dark/90 disabled:bg-brand-light-gray disabled:text-status-not-started-text transition-all duration-300"
          aria-label={t("common.buttons.continue")}
        >
          <ArrowRight className="w-6 h-6" />
        </Button>
      </div>
    </div>
  )
}

function IntroStep({ title, subtitle, hint }: { title: string; subtitle: string; hint: string }) {
  const letters = title.split("")
  return (
    <div className="flex-grow flex flex-col items-center justify-center text-center max-w-md w-full mx-auto">
      <div className="flex gap-2.5 mb-8">
        {letters.map((letter, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 24, rotate: -6 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ delay: 0.25 + i * 0.18, type: "spring", stiffness: 260, damping: 16 }}
            className="flex items-center justify-center w-14 h-14 md:w-20 md:h-20 rounded-2xl border-2 text-2xl md:text-4xl font-bold text-white shadow-lg"
            style={{ borderColor: INK, background: INK }}
          >
            {letter}
          </motion.div>
        ))}
      </div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.5 }}
        className="text-brand-text text-lg md:text-xl leading-relaxed mb-4"
      >
        {subtitle}
      </motion.p>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        className="text-brand-text/60 text-sm md:text-base font-semibold uppercase tracking-wider"
      >
        {hint}
      </motion.p>
    </div>
  )
}

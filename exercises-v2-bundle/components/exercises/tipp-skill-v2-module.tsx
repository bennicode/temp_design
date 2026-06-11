"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/hooks/use-translation"
import { Button } from "@/components/ui/button"
import { ArrowRight, ArrowLeft, Check } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { allTranslations } from "@/lib/i18n"
import type { TippV2Step } from "@/lib/i18n/types"
import { ColdWaterScene } from "@/components/exercises/tipp-v2/cold-water-scene"
import { IntenseExerciseScene } from "@/components/exercises/tipp-v2/intense-exercise-scene"
import { PacedBreathingScene } from "@/components/exercises/tipp-v2/paced-breathing-scene"
import { MuscleRelaxScene } from "@/components/exercises/tipp-v2/muscle-relax-scene"

const INK = "#2F3336"
const CANVAS_BG = "#FFF9EA"

type StepKey = "intro" | "temperature" | "exercise" | "breathing" | "relax"

const STEPS: StepKey[] = ["intro", "temperature", "exercise", "breathing", "relax"]

// Real-life countdown (seconds) that starts once the mini-scene is completed
const REAL_LIFE_COUNTDOWN: Partial<Record<StepKey, number>> = {
  temperature: 30,
  exercise: 30,
  relax: 30,
}

export function TippSkillV2Module({ fullscreen = false }: { fullscreen?: boolean }) {
  const { t, language } = useTranslation()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [sceneDone, setSceneDone] = useState(false)
  const [countdown, setCountdown] = useState(0)

  const hapticLabelRef = useRef<HTMLLabelElement>(null)
  const triggerHapticFeedback = () => hapticLabelRef.current?.click()

  const tr = allTranslations[language].tippSkillV2
  const stepKey = STEPS[currentStep]
  const stepData: TippV2Step | null = stepKey === "intro" ? null : tr.steps[stepKey]

  // Intro unlocks after a short read delay; scene steps unlock via onDone (+ countdown)
  useEffect(() => {
    setCountdown(0)
    if (stepKey === "intro") {
      setSceneDone(false)
      const timer = setTimeout(() => setSceneDone(true), 3000)
      return () => clearTimeout(timer)
    }
    setSceneDone(false)
  }, [currentStep, stepKey])

  // Real-life countdown ticks after the scene is done
  useEffect(() => {
    if (countdown <= 0) return
    const interval = setInterval(() => setCountdown((prev) => Math.max(0, prev - 1)), 1000)
    return () => clearInterval(interval)
  }, [countdown > 0])

  const handleSceneDone = useCallback(() => {
    setSceneDone(true)
    const seconds = REAL_LIFE_COUNTDOWN[STEPS[currentStep]]
    if (seconds) setCountdown(seconds)
  }, [currentStep])

  const canContinue = sceneDone && countdown === 0

  const handleNext = () => {
    triggerHapticFeedback()
    if (currentStep < STEPS.length - 1) {
      setDirection(1)
      setCurrentStep(currentStep + 1)
    } else {
      router.push("/end")
    }
  }

  const handleBack = () => {
    triggerHapticFeedback()
    if (currentStep > 0) {
      setDirection(-1)
      setCurrentStep(currentStep - 1)
    }
  }

  const variants = {
    enter: (dir: number) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir < 0 ? "100%" : "-100%", opacity: 0 }),
  }

  const renderScene = () => {
    switch (stepKey) {
      case "temperature":
        return <ColdWaterScene onDone={handleSceneDone} />
      case "exercise":
        return <IntenseExerciseScene onDone={handleSceneDone} tapLabel={tr.labels.tapPrompt} />
      case "breathing":
        return (
          <PacedBreathingScene onDone={handleSceneDone} inLabel={tr.labels.breatheIn} outLabel={tr.labels.breatheOut} />
        )
      case "relax":
        return (
          <MuscleRelaxScene
            onDone={handleSceneDone}
            groupLabels={tr.labels.muscleGroups}
            tenseLabel={tr.labels.tense}
            releaseLabel={tr.labels.release}
          />
        )
      default:
        return null
    }
  }

  if (fullscreen) {
    return (
      <div className="exercise-surface fixed inset-0 overflow-hidden font-sans" style={{ background: CANVAS_BG }}>
        {/* Hidden elements for haptic feedback */}
        <input type="checkbox" id="haptic-switch-v2-fs" switch="true" style={{ display: "none" }} />
        <label htmlFor="haptic-switch-v2-fs" ref={hapticLabelRef} style={{ display: "none" }}></label>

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

        {/* Bottom overlay after completion: success + real-life prompt */}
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
            disabled={!canContinue}
            className="w-14 h-14 bg-brand-dark text-white rounded-full hover:bg-brand-dark/90 disabled:bg-brand-light-gray disabled:text-status-not-started-text transition-all duration-300"
            aria-label={t("common.buttons.continue")}
          >
            {sceneDone && countdown > 0 ? (
              <span className="text-sm tabular-nums">{countdown}s</span>
            ) : (
              <ArrowRight className="w-6 h-6" />
            )}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="exercise-surface w-full min-h-screen px-6 pt-0 pb-6 md:px-8 md:pt-4 md:pb-8 flex flex-col font-sans bg-brand-warm-bg">
      {/* Hidden elements for haptic feedback */}
      <input type="checkbox" id="haptic-switch-v2" switch="true" style={{ display: "none" }} />
      <label htmlFor="haptic-switch-v2" ref={hapticLabelRef} style={{ display: "none" }}></label>

      {/* Top bar: back button + progress dots */}
      <div className="flex items-center justify-between pt-4">
        {currentStep > 0 ? (
          <Button
            variant="ghost"
            onClick={handleBack}
            className="flex items-center min-h-[44px] px-0 text-brand-text font-bold hover:bg-transparent hover:text-brand-text/80"
            aria-label={t("common.buttons.back")}
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            {t("common.buttons.back")}
          </Button>
        ) : (
          <div />
        )}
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
      </div>

      <div className="flex-grow flex flex-col pb-24 relative overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={currentStep}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="flex-grow flex flex-col"
          >
            {stepKey === "intro" ? (
              <IntroStep title={tr.intro.title} subtitle={tr.intro.subtitle} hint={tr.intro.hint} />
            ) : (
              stepData && (
                <div className="flex-grow flex flex-col max-w-md w-full mx-auto pt-4">
                  {/* Letter badge + title */}
                  <div className="flex items-center gap-3 mb-1.5">
                    <div
                      className="flex items-center justify-center w-10 h-10 rounded-xl border-2 text-xl font-bold text-white shrink-0"
                      style={{ borderColor: INK, background: INK }}
                    >
                      {stepData.letter}
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-brand-text leading-tight">{stepData.title}</h1>
                  </div>
                  {/* Instruction */}
                  <p className="text-brand-text/70 text-sm md:text-base leading-relaxed mb-3">{stepData.instruction}</p>

                  {/* Scene canvas */}
                  <div
                    className="w-full rounded-xl border-2 overflow-hidden shadow-lg"
                    style={{ borderColor: INK, aspectRatio: "16 / 11" }}
                  >
                    {renderScene()}
                  </div>

                  {/* Post-completion: success + real-life prompt */}
                  <div className="min-h-[84px] mt-3">
                    <AnimatePresence>
                      {sceneDone && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4 }}
                          className="space-y-2"
                        >
                          <div className="flex items-center gap-2 text-sm font-bold" style={{ color: "#558B2F" }}>
                            <span
                              className="flex items-center justify-center w-5 h-5 rounded-full text-white"
                              style={{ background: "#558B2F" }}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </span>
                            {stepData.success}
                          </div>
                          <p className="text-brand-text text-sm md:text-base font-semibold leading-relaxed">
                            {stepData.realLife}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Continue button */}
      <div className="fixed bottom-0 left-0 right-0 flex justify-end p-6 z-10 bg-transparent pointer-events-none">
        <Button
          size="icon"
          onClick={handleNext}
          disabled={!canContinue}
          className="w-14 h-14 bg-brand-dark text-white rounded-full hover:bg-brand-dark/90 disabled:bg-brand-light-gray disabled:text-status-not-started-text transition-all duration-300 pointer-events-auto"
          aria-label={t("common.buttons.continue")}
        >
          {sceneDone && countdown > 0 ? (
            <span className="text-sm tabular-nums">{countdown}s</span>
          ) : (
            <ArrowRight className="w-6 h-6" />
          )}
        </Button>
      </div>
    </div>
  )
}

function IntroStep({ title, subtitle, hint }: { title: string; subtitle: string; hint: string }) {
  const letters = title.split("")
  const letterMeanings = ["Temperature", "Intense exercise", "Paced breathing", "Progressive relaxation"]
  return (
    <div className="flex-grow flex flex-col items-center justify-center text-center max-w-md w-full mx-auto">
      <div className="flex gap-2.5 mb-8">
        {letters.map((letter, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 24, rotate: -6 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ delay: 0.25 + i * 0.18, type: "spring", stiffness: 260, damping: 16 }}
            className="flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-2xl border-2 text-3xl md:text-4xl font-bold text-white shadow-lg"
            style={{ borderColor: INK, background: INK }}
            title={letterMeanings[i]}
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

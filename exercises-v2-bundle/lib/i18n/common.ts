import type { CommonTranslations, Language } from "./types"

export const commonTranslations: Record<Language, CommonTranslations> = {
  en: {
    buttons: {
      continue: "Continue",
      releaseThought: "Release thought",
      back: "Back",
      iTriedIt: "✅ I tried it – Continue",
    },
    homepage: {
      title: "Choose an Exercise",
      mindfulnessIntro: "Mindfulness Introduction",
      thoughtRelease: "Thought Release Exercise",
      stopSkill: "STOP Skill Exercise",
      newExercise: "New Exercise (Coming Soon)",
      tippSkill: "TIPP Skill Exercise",
      tippSkillV2: "TIPP Skill v2 (Interactive)",
      tippSkillV2Full: "TIPP Skill v2 — Fullscreen (Test)",
      fiveFourThreeTwoOne: "5-4-3-2-1 Grounding Technique", // New exercise
      stopSkillV2Full: "STOP Skill v2 — Fullscreen (Interactive)",
      fiveFourThreeTwoOneV2Full: "5-4-3-2-1 v2 — Fullscreen (Interactive)",
    },
  },
  de: {
    buttons: {
      continue: "Weiter",
      releaseThought: "Gedanken loslassen",
      back: "Zurück",
      iTriedIt: "✅ Ich habe es versucht – Weiter",
    },
    homepage: {
      title: "Wähle eine Übung",
      mindfulnessIntro: "Einführung in Achtsamkeit",
      thoughtRelease: "Gedankenloslassen-Übung",
      stopSkill: "STOP-Fähigkeit Übung",
      newExercise: "Neue Übung (Bald verfügbar)",
      tippSkill: "TIPP-Fähigkeit Übung",
      tippSkillV2: "TIPP-Fähigkeit v2 (Interaktiv)",
      tippSkillV2Full: "TIPP-Fähigkeit v2 — Vollbild (Test)",
      fiveFourThreeTwoOne: "5-4-3-2-1 Erdungstechnik", // New exercise
      stopSkillV2Full: "STOPP-Methode v2 — Vollbild (Interaktiv)",
      fiveFourThreeTwoOneV2Full: "5-4-3-2-1 v2 — Vollbild (Interaktiv)",
    },
  },
}

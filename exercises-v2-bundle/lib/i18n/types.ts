export type Language = "en" | "de"

export interface SliderStep {
  text: string
  emoji: string
}

// Base interface for page content that might be common across modules
export interface PageContent {
  icon?: string // Made optional as not all pages might have it
  title: string
  content: string[]
  extra?: {
    list?: string[]
    note?: string
    exercise?: {
      prompt: string
      instruction: string
    }
    sliderSteps?: SliderStep[]
    choiceButtons?: {
      recentSituation: string
      momentRightNow: string
    }
    choiceQuestion?: string
    checkboxCount?: number // New: number of checkboxes for this page
    checkboxLabels?: string[] // New: labels for checkboxes if different from "Thing X"
  }
  delaySeconds?: number // Made optional as some pages might not have a delay for button enablement
}

// Interfaces for specific exercise content structures
export interface MindfulnessIntroTranslations {
  pages: PageContent[]
}

export interface ThoughtReleaseTranslations {
  exercise: {
    sliderInstruction: string
    releaseInstruction: string
  }
  pageTitle: string
  pageContent: string[]
}

export interface StopSkillTranslations {
  pages: PageContent[]
}

export interface NewExerciseTranslations {
  title: string
  description: string
  cta: string
}

// Add the new interface for TippSkillTranslations
export interface TippSkillTranslations {
  pages: PageContent[]
}

// Interfaces for the interactive TIPP Skill v2
export interface TippV2Step {
  letter: string
  title: string
  instruction: string
  realLife: string
  success: string
}

export interface TippSkillV2Translations {
  intro: {
    title: string
    subtitle: string
    hint: string
  }
  steps: {
    temperature: TippV2Step
    exercise: TippV2Step
    breathing: TippV2Step
    relax: TippV2Step
  }
  labels: {
    breatheIn: string
    breatheOut: string
    hold: string
    tense: string
    release: string
    tapPrompt: string
    done: string
    tryIt: string
    muscleGroups: string[]
  }
}

// New interface for 5-4-3-2-1 Grounding Technique
export interface FiveFourThreeTwoOneTranslations {
  pages: PageContent[]
}

// Interfaces for the interactive STOP Skill v2 (reuses the TippV2Step shape)
export interface StopSkillV2Translations {
  intro: {
    title: string
    subtitle: string
    hint: string
  }
  steps: {
    stop: TippV2Step
    stepBack: TippV2Step
    observe: TippV2Step
    proceed: TippV2Step
  }
  labels: {
    holdStill: string
    stopped: string
    inside: string
    outside: string
    tooFast: string
    steady: string
    observations: {
      inside: string[]
      outside: string[]
    }
  }
}

// Interfaces for the interactive 5-4-3-2-1 Grounding v2
export interface FiveFourThreeTwoOneV2Translations {
  intro: {
    title: string
    subtitle: string
    hint: string
  }
  steps: {
    see: TippV2Step
    touch: TippV2Step
    hear: TippV2Step
    smell: TippV2Step
    taste: TippV2Step
    closing: TippV2Step
  }
  labels: {
    takeYourTime: string
    tapWhenFound: string
    breatheIn: string
    breatheOut: string
  }
}

export type CommonTranslations = {}

export interface CombinedTranslations {
  common: CommonTranslations
  mindfulnessIntro: MindfulnessIntroTranslations
  thoughtRelease: ThoughtReleaseTranslations
  stopSkill: StopSkillTranslations
  newExercise: NewExerciseTranslations
  tippSkill: TippSkillTranslations
  tippSkillV2: TippSkillV2Translations
  fiveFourThreeTwoOne: FiveFourThreeTwoOneTranslations // Added new translation
  stopSkillV2: StopSkillV2Translations
  fiveFourThreeTwoOneV2: FiveFourThreeTwoOneV2Translations
}

import type { Language, TippSkillV2Translations } from "./types"

export const tippSkillV2Translations: Record<Language, TippSkillV2Translations> = {
  en: {
    intro: {
      title: "TIPP",
      subtitle: "When emotions get too intense, your body can calm you faster than your thoughts.",
      hint: "Four quick body-based skills. Learn them by doing.",
    },
    steps: {
      temperature: {
        letter: "T",
        title: "Temperature",
        instruction: "Tap to turn on the cold water, then swipe your hands up — and let the water run over your wrists.",
        realLife: "Now for real: run cold water over your wrists for a few seconds.",
        success: "Cooled down",
      },
      exercise: {
        letter: "I",
        title: "Intense exercise",
        instruction: "Tap fast to get the body moving — keep the energy up!",
        realLife: "Now for real: 30 seconds of jumping jacks, running in place, or shaking it out.",
        success: "Energy shifted",
      },
      breathing: {
        letter: "P",
        title: "Paced breathing",
        instruction: "Breathe with the circle. In through the nose, out through the mouth.",
        realLife: "Slow exhales tell your nervous system it's safe.",
        success: "Breath settled",
      },
      relax: {
        letter: "P",
        title: "Muscle relaxation",
        instruction: "Press and hold to tense each muscle group — release to let go.",
        realLife: "Now for real: tense your hands, shoulders or jaw for 5 seconds — then let go completely.",
        success: "Tension released",
      },
    },
    labels: {
      breatheIn: "Breathe in",
      breatheOut: "Breathe out",
      hold: "Hold",
      tense: "Press & hold",
      release: "Release...",
      tapPrompt: "Tap! Tap! Tap!",
      done: "Done",
      tryIt: "Try it now",
      muscleGroups: ["Hands", "Shoulders", "Jaw"],
    },
  },
  de: {
    intro: {
      title: "TIPP",
      subtitle: "Wenn Gefühle zu intensiv werden, kann dein Körper dich schneller beruhigen als deine Gedanken.",
      hint: "Vier schnelle körperbasierte Skills. Lerne sie durchs Tun.",
    },
    steps: {
      temperature: {
        letter: "T",
        title: "Temperatur",
        instruction: "Tippe, um das kalte Wasser aufzudrehen — wische dann deine Hände nach oben und lass das Wasser über deine Handgelenke laufen.",
        realLife: "Jetzt in echt: Lass ein paar Sekunden kaltes Wasser über deine Handgelenke laufen.",
        success: "Abgekühlt",
      },
      exercise: {
        letter: "I",
        title: "Intensive Bewegung",
        instruction: "Tippe schnell, um den Körper in Bewegung zu bringen — halte die Energie hoch!",
        realLife: "Jetzt in echt: 30 Sekunden Hampelmänner, auf der Stelle laufen oder ausschütteln.",
        success: "Energie verändert",
      },
      breathing: {
        letter: "P",
        title: "Bewusstes Atmen",
        instruction: "Atme mit dem Kreis. Durch die Nase ein, durch den Mund aus.",
        realLife: "Langsames Ausatmen signalisiert deinem Nervensystem Sicherheit.",
        success: "Atem beruhigt",
      },
      relax: {
        letter: "P",
        title: "Muskelentspannung",
        instruction: "Drücke und halte, um jede Muskelgruppe anzuspannen — lass los zum Entspannen.",
        realLife: "Jetzt in echt: Spanne deine Hände, Schultern oder deinen Kiefer 5 Sekunden an — und lass dann ganz los.",
        success: "Anspannung gelöst",
      },
    },
    labels: {
      breatheIn: "Einatmen",
      breatheOut: "Ausatmen",
      hold: "Halten",
      tense: "Drücken & halten",
      release: "Loslassen...",
      tapPrompt: "Tipp! Tipp! Tipp!",
      done: "Geschafft",
      tryIt: "Probier es jetzt",
      muscleGroups: ["Hände", "Schultern", "Kiefer"],
    },
  },
}

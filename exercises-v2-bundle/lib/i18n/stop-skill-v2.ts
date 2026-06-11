import type { Language, StopSkillV2Translations } from "./types"

export const stopSkillV2Translations: Record<Language, StopSkillV2Translations> = {
  en: {
    intro: {
      title: "STOP",
      subtitle: "When the urge to react takes over, one pause can change everything.",
      hint: "Four small moves. Learn them by doing.",
    },
    steps: {
      stop: {
        letter: "S",
        title: "Stop",
        instruction: "Everything is racing. Press and hold completely still — and let it all come to a stop.",
        realLife: "Next time you feel the urge to react: freeze for one moment. Don't move a muscle.",
        success: "Stopped",
      },
      stepBack: {
        letter: "T",
        title: "Take a step back",
        instruction: "The problem feels huge up close. Swipe down to take a step back from it.",
        realLife: "In real life: step back, leave the room, or take one deep breath of distance.",
        success: "Distance gained",
      },
      observe: {
        letter: "O",
        title: "Observe",
        instruction: "Tap each point to notice it — what's happening inside you and around you.",
        realLife: "Just notice. No judging, no fixing — facts only.",
        success: "Noticed",
      },
      proceed: {
        letter: "P",
        title: "Proceed mindfully",
        instruction: "Trace the path to your goal — slowly. Rushing won't work here.",
        realLife: "Then act with awareness: what move helps — and what makes it worse?",
        success: "Proceeded mindfully",
      },
    },
    labels: {
      holdStill: "Hold still...",
      stopped: "Stillness",
      inside: "Inside",
      outside: "Outside",
      tooFast: "Too fast — slow down",
      steady: "Nice and steady",
      observations: {
        inside: ["My heartbeat", "My thoughts", "My breath"],
        outside: ["The light", "The sounds", "The ground"],
      },
    },
  },
  de: {
    intro: {
      title: "STOPP",
      subtitle: "Wenn der Drang zu reagieren übernimmt, kann eine Pause alles verändern.",
      hint: "Vier kleine Schritte. Lerne sie durchs Tun.",
    },
    steps: {
      stop: {
        letter: "S",
        title: "Stopp",
        instruction: "Alles rast. Drücke und halte ganz still — und lass alles zum Stillstand kommen.",
        realLife: "Wenn du das nächste Mal den Drang spürst zu reagieren: Halte einen Moment inne. Beweg dich nicht.",
        success: "Gestoppt",
      },
      stepBack: {
        letter: "T",
        title: "Tritt einen Schritt zurück",
        instruction: "Von Nahem wirkt das Problem riesig. Wische nach unten, um einen Schritt zurückzutreten.",
        realLife: "Im echten Leben: Tritt zurück, verlass kurz den Raum oder nimm einen tiefen Atemzug Abstand.",
        success: "Abstand gewonnen",
      },
      observe: {
        letter: "O",
        title: "Beobachte",
        instruction: "Tippe auf jeden Punkt, um ihn wahrzunehmen — was in dir und um dich herum passiert.",
        realLife: "Nur wahrnehmen. Nicht bewerten, nicht reparieren — nur Fakten.",
        success: "Wahrgenommen",
      },
      proceed: {
        letter: "P",
        title: "Mache achtsam weiter",
        instruction: "Zeichne den Weg zu deinem Ziel nach — langsam. Hetzen funktioniert hier nicht.",
        realLife: "Dann handle bewusst: Welcher Schritt hilft — und was macht es schlimmer?",
        success: "Achtsam weitergemacht",
      },
    },
    labels: {
      holdStill: "Halte still...",
      stopped: "Stille",
      inside: "Innen",
      outside: "Außen",
      tooFast: "Zu schnell — langsamer",
      steady: "Schön gleichmäßig",
      observations: {
        inside: ["Mein Herzschlag", "Meine Gedanken", "Mein Atem"],
        outside: ["Das Licht", "Die Geräusche", "Der Boden"],
      },
    },
  },
}

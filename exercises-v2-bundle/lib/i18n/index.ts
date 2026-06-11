import { commonTranslations } from "./common"
import { tippSkillV2Translations } from "./tipp-skill-v2"
import { stopSkillV2Translations } from "./stop-skill-v2"
import { fiveFourThreeTwoOneV2Translations } from "./five-four-three-two-one-v2"
import {
  Language,
  type CommonTranslations,
  type TippSkillV2Translations,
  type StopSkillV2Translations,
  type FiveFourThreeTwoOneV2Translations,
} from "./types"

export interface BundledTranslations {
  common: CommonTranslations
  tippSkillV2: TippSkillV2Translations
  stopSkillV2: StopSkillV2Translations
  fiveFourThreeTwoOneV2: FiveFourThreeTwoOneV2Translations
}

export const allTranslations: Record<Language, BundledTranslations> = {
  en: {
    common: commonTranslations.en,
    tippSkillV2: tippSkillV2Translations.en,
    stopSkillV2: stopSkillV2Translations.en,
    fiveFourThreeTwoOneV2: fiveFourThreeTwoOneV2Translations.en,
  },
  de: {
    common: commonTranslations.de,
    tippSkillV2: tippSkillV2Translations.de,
    stopSkillV2: stopSkillV2Translations.de,
    fiveFourThreeTwoOneV2: fiveFourThreeTwoOneV2Translations.de,
  },
}

export { Language }

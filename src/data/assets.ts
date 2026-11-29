import type { SuspectId } from './mysteryCanonical';

export const GAME_IMAGES = {
  schoolNightRain: '/src/assets/images/school_night_rain_1795944704194.jpg',
  nexusCore: '/src/assets/images/nexus_prototype_core_1795944705965.jpg',
  suspects: {
    alex: '/src/assets/images/suspect_alex_morgan_1795944704564.jpg',
    sarah: '/src/assets/images/suspect_sarah_williams_1795944704974.jpg',
    ryan: '/src/assets/images/suspect_ryan_cooper_1795944704926.jpg',
    emma: '/src/assets/images/suspect_emma_carter_1795944706928.jpg',
  } satisfies Record<SuspectId, string>,
} as const;

import type { RoomId, SuspectId } from '../data/mysteryCanonical';

export interface WorldProp {
  x: number;
  y: number;
  w: number;
  h: number;
  kind:
    | 'lab_bench'
    | 'nexus_pedestal'
    | 'cabinet'
    | 'bookshelf'
    | 'study_desk'
    | 'computer_desk'
    | 'server_rack'
    | 'cctv_console'
    | 'breaker_panel'
    | 'lockers'
    | 'noticeboard'
    | 'vent_grate'
    | 'water_tank'
    | 'hvac_unit'
    | 'parapet_rail';
  label?: string;
}

export interface WorldClueSpot {
  evidenceId: string;
  x: number;
  y: number;
  label: string;
}

export interface WorldDoor {
  targetRoom: RoomId;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  spawnX: number;
  spawnY: number;
  orientation: 'north' | 'south' | 'east' | 'west';
}

export interface WorldSuspectSpot {
  suspectId: SuspectId;
  x: number;
  y: number;
  shirtColor: number;
  hairColor: number;
}

export interface RoomLayout {
  id: RoomId;
  floorPrimary: number;
  floorSecondary: number;
  wallColor: number;
  accentColor: number;
  hasRainWindows: boolean;
  isOutdoorRain?: boolean;
  props: WorldProp[];
  clues: WorldClueSpot[];
  doors: WorldDoor[];
  suspects: WorldSuspectSpot[];
}

export const WORLD_WIDTH = 800;
export const WORLD_HEIGHT = 520;
export const WALL_THICKNESS = 44;

export const ROOM_LAYOUTS: Record<RoomId, RoomLayout> = {
  science_lab: {
    id: 'science_lab',
    floorPrimary: 0x16141c,
    floorSecondary: 0x1b1822,
    wallColor: 0x261d24,
    accentColor: 0xb91c1c,
    hasRainWindows: true,
    props: [
      { x: 320, y: 185, w: 160, h: 64, kind: 'nexus_pedestal', label: 'NEXUS Containment Bench' },
      { x: 110, y: 120, w: 130, h: 48, kind: 'lab_bench', label: 'Diagnostic Console' },
      { x: 560, y: 120, w: 130, h: 48, kind: 'lab_bench', label: 'Badge Reader & Terminal' },
      { x: 100, y: 360, w: 110, h: 52, kind: 'cabinet', label: 'Instrument Locker' },
      { x: 590, y: 360, w: 110, h: 52, kind: 'cabinet', label: 'Prototype Storage' },
    ],
    clues: [
      { evidenceId: 'ev_02', x: 400, y: 215, label: 'Empty NEXUS Storage Case' },
      { evidenceId: 'ev_13', x: 175, y: 145, label: 'Calibration Test Bench' },
      { evidenceId: 'ev_03', x: 625, y: 145, label: 'Access-Card Log Terminal' },
      { evidenceId: 'ev_01', x: 685, y: 260, label: 'Broken Laboratory Lock' },
    ],
    doors: [
      {
        targetRoom: 'main_corridor',
        x: 736,
        y: 222,
        w: 28,
        h: 76,
        label: 'To Main Corridor',
        spawnX: 115,
        spawnY: 260,
        orientation: 'east',
      },
    ],
    suspects: [],
  },

  main_corridor: {
    id: 'main_corridor',
    floorPrimary: 0x141217,
    floorSecondary: 0x1a171f,
    wallColor: 0x241c21,
    accentColor: 0xd97706,
    hasRainWindows: true,
    props: [
      { x: 150, y: 66, w: 160, h: 36, kind: 'lockers', label: 'Student Lockers' },
      { x: 500, y: 66, w: 130, h: 34, kind: 'noticeboard', label: 'Maintenance Noticeboard' },
      { x: 250, y: 416, w: 96, h: 34, kind: 'vent_grate', label: 'Corridor Floor Vent' },
      { x: 470, y: 416, w: 140, h: 36, kind: 'lockers', label: 'Faculty Archive Lockers' },
    ],
    clues: [
      { evidenceId: 'ev_11', x: 565, y: 84, label: 'Maintenance Request #77-B' },
      { evidenceId: 'ev_09', x: 298, y: 432, label: 'Corridor Vent Grating' },
      { evidenceId: 'ev_10', x: 120, y: 225, label: 'Threshold Note (Lab Door)' },
    ],
    doors: [
      {
        targetRoom: 'science_lab',
        x: 36,
        y: 222,
        w: 28,
        h: 76,
        label: 'Science Laboratory',
        spawnX: 680,
        spawnY: 260,
        orientation: 'west',
      },
      {
        targetRoom: 'rooftop',
        x: 362,
        y: 36,
        w: 76,
        h: 28,
        label: 'Rooftop Stairs',
        spawnX: 400,
        spawnY: 425,
        orientation: 'north',
      },
      {
        targetRoom: 'computer_lab',
        x: 736,
        y: 120,
        w: 28,
        h: 72,
        label: 'Computer Lab',
        spawnX: 115,
        spawnY: 260,
        orientation: 'east',
      },
      {
        targetRoom: 'library',
        x: 736,
        y: 328,
        w: 28,
        h: 72,
        label: 'School Library',
        spawnX: 115,
        spawnY: 260,
        orientation: 'east',
      },
      {
        targetRoom: 'security_room',
        x: 362,
        y: 456,
        w: 76,
        h: 28,
        label: 'Security Control Room',
        spawnX: 400,
        spawnY: 110,
        orientation: 'south',
      },
    ],
    suspects: [],
  },

  computer_lab: {
    id: 'computer_lab',
    floorPrimary: 0x111419,
    floorSecondary: 0x161b22,
    wallColor: 0x1c222b,
    accentColor: 0xf59e0b,
    hasRainWindows: true,
    props: [
      { x: 190, y: 125, w: 165, h: 48, kind: 'computer_desk', label: 'Workstations 01-03' },
      { x: 460, y: 125, w: 175, h: 48, kind: 'computer_desk', label: 'Terminal #04 (Alex)' },
      { x: 190, y: 315, w: 165, h: 48, kind: 'computer_desk', label: 'Workstations 05-07' },
      { x: 575, y: 300, w: 110, h: 90, kind: 'server_rack', label: 'Compute Cluster Rack' },
    ],
    clues: [
      { evidenceId: 'ev_06', x: 545, y: 148, label: 'Terminal #04 Login History' },
    ],
    doors: [
      {
        targetRoom: 'main_corridor',
        x: 36,
        y: 222,
        w: 28,
        h: 76,
        label: 'To Main Corridor',
        spawnX: 680,
        spawnY: 156,
        orientation: 'west',
      },
    ],
    suspects: [
      {
        suspectId: 'alex',
        x: 520,
        y: 205,
        shirtColor: 0x374151,
        hairColor: 0x1f1916,
      },
    ],
  },

  library: {
    id: 'library',
    floorPrimary: 0x181212,
    floorSecondary: 0x1f1716,
    wallColor: 0x2b1d19,
    accentColor: 0xd97706,
    hasRainWindows: true,
    props: [
      { x: 170, y: 105, w: 180, h: 46, kind: 'bookshelf', label: 'Ethics Archive Stacks' },
      { x: 470, y: 105, w: 180, h: 46, kind: 'bookshelf', label: 'AI Research Periodicals' },
      { x: 210, y: 345, w: 130, h: 56, kind: 'study_desk', label: 'Sign-In & Check Desk' },
      { x: 510, y: 325, w: 150, h: 64, kind: 'study_desk', label: 'Archive Search Terminal' },
    ],
    clues: [
      { evidenceId: 'ev_04', x: 275, y: 372, label: 'Library Attendance Record' },
      { evidenceId: 'ev_05', x: 585, y: 356, label: 'Archive Terminal (Deleted PDF)' },
    ],
    doors: [
      {
        targetRoom: 'main_corridor',
        x: 36,
        y: 222,
        w: 28,
        h: 76,
        label: 'To Main Corridor',
        spawnX: 680,
        spawnY: 364,
        orientation: 'west',
      },
    ],
    suspects: [
      {
        suspectId: 'sarah',
        x: 565,
        y: 265,
        shirtColor: 0x14532d,
        hairColor: 0x1c1412,
      },
    ],
  },

  security_room: {
    id: 'security_room',
    floorPrimary: 0x111216,
    floorSecondary: 0x17181d,
    wallColor: 0x201e26,
    accentColor: 0xdc2626,
    hasRainWindows: false,
    props: [
      { x: 170, y: 165, w: 185, h: 58, kind: 'cctv_console', label: 'CCTV Master Console' },
      { x: 530, y: 175, w: 145, h: 52, kind: 'breaker_panel', label: 'Junction Box B & UPS' },
      { x: 160, y: 355, w: 140, h: 58, kind: 'server_rack', label: 'Security Tape Vault' },
    ],
    clues: [
      { evidenceId: 'ev_07', x: 262, y: 192, label: 'CCTV Recording Log' },
      { evidenceId: 'ev_08', x: 602, y: 200, label: 'Emergency Power Report' },
    ],
    doors: [
      {
        targetRoom: 'main_corridor',
        x: 362,
        y: 36,
        w: 76,
        h: 28,
        label: 'To Main Corridor',
        spawnX: 400,
        spawnY: 405,
        orientation: 'north',
      },
      {
        targetRoom: 'rooftop',
        x: 736,
        y: 222,
        w: 28,
        h: 76,
        label: 'Service Ladder (Rooftop)',
        spawnX: 675,
        spawnY: 260,
        orientation: 'east',
      },
    ],
    suspects: [
      {
        suspectId: 'ryan',
        x: 390,
        y: 265,
        shirtColor: 0x365314,
        hairColor: 0x261d17,
      },
    ],
  },

  rooftop: {
    id: 'rooftop',
    floorPrimary: 0x12151c,
    floorSecondary: 0x171b24,
    wallColor: 0x1e222d,
    accentColor: 0xf59e0b,
    hasRainWindows: false,
    isOutdoorRain: true,
    props: [
      { x: 130, y: 115, w: 115, h: 90, kind: 'water_tank', label: 'Rooftop Water Tank' },
      { x: 520, y: 120, w: 145, h: 78, kind: 'hvac_unit', label: 'HVAC Exhaust Duct' },
      { x: 250, y: 66, w: 230, h: 16, kind: 'parapet_rail', label: 'North Parapet' },
    ],
    clues: [
      { evidenceId: 'ev_12', x: 188, y: 165, label: 'Water Tank Underside' },
      { evidenceId: 'ev_14', x: 592, y: 160, label: 'HVAC Vent Seal' },
    ],
    doors: [
      {
        targetRoom: 'main_corridor',
        x: 362,
        y: 456,
        w: 76,
        h: 28,
        label: 'Stairwell (Corridor)',
        spawnX: 400,
        spawnY: 110,
        orientation: 'south',
      },
      {
        targetRoom: 'security_room',
        x: 736,
        y: 222,
        w: 28,
        h: 76,
        label: 'Service Ladder (Security)',
        spawnX: 675,
        spawnY: 260,
        orientation: 'east',
      },
    ],
    suspects: [
      {
        suspectId: 'emma',
        x: 375,
        y: 160,
        shirtColor: 0xe5e7eb,
        hairColor: 0x92400e,
      },
    ],
  },
};

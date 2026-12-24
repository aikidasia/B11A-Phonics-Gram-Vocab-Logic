export type ChannelId = 'P' | 'I' | 'E';

export interface ChannelMeta {
  id: ChannelId;
  number: number;
  name: string;
  shortHint: string;
  colorHex: number;
  colorCss: string;
  glowCss: string;
  dialAngleDeg: number;
}

export const CHANNELS: Record<ChannelId, ChannelMeta> = {
  P: {
    id: 'P',
    number: 1,
    name: 'PERSUADE',
    shortHint: 'Convince / Act',
    colorHex: 0xff4d8d,
    colorCss: '#ff4d8d',
    glowCss: '#ff8fb8',
    dialAngleDeg: -38,
  },
  I: {
    id: 'I',
    number: 2,
    name: 'INFORM',
    shortHint: 'Facts / Steps',
    colorHex: 0x00d9ff,
    colorCss: '#00d9ff',
    glowCss: '#82eeff',
    dialAngleDeg: 0,
  },
  E: {
    id: 'E',
    number: 3,
    name: 'ENTERTAIN',
    shortHint: 'Fun / Story',
    colorHex: 0xffb703,
    colorCss: '#ffb703',
    glowCss: '#ffe082',
    dialAngleDeg: 38,
  },
};

export const CHANNEL_ORDER: ChannelId[] = ['P', 'I', 'E'];

export interface ScriptCardData {
  id: string;
  format: string;
  headline: string;
  body: string;
  purposes: ChannelId[];
  isHybrid: boolean;
  clueLabel: string;
  explanation: string;
  minShift: number;
}

export interface ShiftConfig {
  shiftNumber: number;
  title: string;
  scriptCount: number;
  beltSpeedPxPerSec: number;
  spawnIntervalSec: number;
  hybridChance: number;
}

export interface GameStats {
  score: number;
  highScore: number;
  streak: number;
  bestStreak: number;
  lives: number;
  maxLives: number;
  correctCount: number;
  wrongCount: number;
  hybridsSpotted: number;
  shift: number;
  shiftProgress: number;
  shiftGoal: number;
  endless: boolean;
}

export type ScreenMode = 'title' | 'playing' | 'gameover' | 'victory';

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    highScore: number;
    lives: number;
    streak: number;
    shift: number;
    activeScriptId: string | null;
    activeScriptPurposes: ChannelId[];
    isHybridActive: boolean;
    player: {
      dialChannel: ChannelId;
      muted: boolean;
    };
  };
  sim(seconds: number): void;
  startGame(endless?: boolean): void;
  routeChannel(channel: ChannelId): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

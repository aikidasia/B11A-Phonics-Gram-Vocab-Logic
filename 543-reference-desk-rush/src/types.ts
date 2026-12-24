export type ScreenState = 'title' | 'playing' | 'gameover';

export type FeatureType =
  | 'toc'
  | 'index'
  | 'glossary'
  | 'caption'
  | 'sidebar'
  | 'diagram';

export type BookView = 'toc' | 'page' | 'index' | 'glossary';

export type DiagramType =
  | 'ocean_zones'
  | 'volcano_cross'
  | 'rainforest_layers'
  | 'solar_orbits';

export interface DiagramHotspot {
  id: string;
  label: string;
  value: string;
  xPct: number;
  yPct: number;
}

export interface SidebarItem {
  id: string;
  title: string;
  text: string;
}

export interface EncyclopediaPage {
  pageNumber: number;
  sectionId: 'oceans' | 'volcanoes' | 'rainforest' | 'space';
  sectionTitle: string;
  subheading: string;
  tabColor: string;
  accentLight: string;
  illustrationSrc: string;
  illustrationAlt: string;
  bodyParagraphs: string[];
  caption: {
    id: string;
    figureCode: string;
    text: string;
  };
  sidebarTitle: string;
  sidebarItems: SidebarItem[];
  diagram: {
    id: string;
    title: string;
    svgType: DiagramType;
    hotspots: DiagramHotspot[];
  };
}

export interface GlossaryEntry {
  id: string;
  term: string;
  pronunciation: string;
  definition: string;
  pageRef: number;
}

export interface IndexEntry {
  id: string;
  topic: string;
  pageNumber: number;
  sectionId: EncyclopediaPage['sectionId'];
}

export interface FactQuery {
  id: string;
  reporterName: string;
  prompt: string;
  targetFeature: FeatureType;
  targetAnswerId: string;
  fastToolLabel: string;
  marginTip: string;
  timeLimit: number;
  pointsBase: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  highScore: number;
  lives: number;
  stress: number;
  maxStress: number;
  timeLeft: number;
  queryIndex: number;
  totalQueries: number;
  correctCount: number;
  wrongCount: number;
  currentView: BookView;
  currentPage: number;
  activeQueryId: string | null;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(): void;
  navigate(target: string): void;
  submitFact(answerId: string): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}

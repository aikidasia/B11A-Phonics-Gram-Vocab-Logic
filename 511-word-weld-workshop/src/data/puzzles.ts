import type { CompoundRecipe, ScenarioDef, WordDef } from '../types';

export const BASE_WORDS: Record<string, WordDef> = {
  sun:     { id: 'sun',     label: 'sun',     accent: '#f59e0b' },
  flower:  { id: 'flower',  label: 'flower',  accent: '#ec4899' },
  rain:    { id: 'rain',    label: 'rain',    accent: '#3b82f6' },
  coat:    { id: 'coat',    label: 'coat',    accent: '#eab308' },
  snow:    { id: 'snow',    label: 'snow',    accent: '#38bdf8' },
  man:     { id: 'man',     label: 'man',     accent: '#8b5cf6' },
  flash:   { id: 'flash',   label: 'flash',   accent: '#facc15' },
  light:   { id: 'light',   label: 'light',   accent: '#fbbf24' },
  pan:     { id: 'pan',     label: 'pan',     accent: '#64748b' },
  cake:    { id: 'cake',    label: 'cake',    accent: '#f472b6' },
  bird:    { id: 'bird',    label: 'bird',    accent: '#0ea5e9' },
  house:   { id: 'house',   label: 'house',   accent: '#ef4444' },
  sail:    { id: 'sail',    label: 'sail',    accent: '#e2e8f0' },
  boat:    { id: 'boat',    label: 'boat',    accent: '#d97706' },
  bow:     { id: 'bow',     label: 'bow',     accent: '#ef4444' },
  star:    { id: 'star',    label: 'star',    accent: '#f59e0b' },
  fish:    { id: 'fish',    label: 'fish',    accent: '#fb923c' },
  cup:     { id: 'cup',     label: 'cup',     accent: '#14b8a6' },
  hat:     { id: 'hat',     label: 'hat',     accent: '#6366f1' },
  ball:    { id: 'ball',    label: 'ball',    accent: '#ef4444' },
  fire:    { id: 'fire',    label: 'fire',    accent: '#f97316' },
  moon:    { id: 'moon',    label: 'moon',    accent: '#fde047' },
  butter:  { id: 'butter',  label: 'butter',  accent: '#fcd34d' },
  fly:     { id: 'fly',     label: 'fly',     accent: '#22c55e' },
  dog:     { id: 'dog',     label: 'dog',     accent: '#b45309' },
  tree:    { id: 'tree',    label: 'tree',    accent: '#16a34a' },
  glasses: { id: 'glasses', label: 'glasses', accent: '#0284c7' },
  drop:    { id: 'drop',    label: 'drop',    accent: '#38bdf8' },
  flake:   { id: 'flake',   label: 'flake',   accent: '#7dd3fc' },
  gold:    { id: 'gold',    label: 'gold',    accent: '#eab308' },
  bowl:    { id: 'bowl',    label: 'bowl',    accent: '#06b6d4' },
  jelly:   { id: 'jelly',   label: 'jelly',   accent: '#a855f7' },
  tea:     { id: 'tea',     label: 'tea',     accent: '#84cc16' },
};

export const COMPOUND_RECIPES: CompoundRecipe[] = [
  // Primary 10 target compounds
  { id: 'sunflower',  wordA: 'sun',    wordB: 'flower',  label: 'sunflower',  funFact: 'Turns to follow the sun!' },
  { id: 'raincoat',   wordA: 'rain',   wordB: 'coat',    label: 'raincoat',   funFact: 'Keeps you cozy and dry!' },
  { id: 'snowman',    wordA: 'snow',   wordB: 'man',     label: 'snowman',    funFact: 'Built from stacked snowballs!' },
  { id: 'flashlight', wordA: 'flash',  wordB: 'light',   label: 'flashlight', funFact: 'Shines a bright beam in the dark!' },
  { id: 'pancake',    wordA: 'pan',    wordB: 'cake',    label: 'pancake',    funFact: 'Flipped golden on a griddle!' },
  { id: 'birdhouse',  wordA: 'bird',   wordB: 'house',   label: 'birdhouse',  funFact: 'A snug nest box for feathered friends!' },
  { id: 'sailboat',   wordA: 'sail',   wordB: 'boat',    label: 'sailboat',   funFact: 'Glides using wind power!' },
  { id: 'rainbow',    wordA: 'rain',   wordB: 'bow',     label: 'rainbow',    funFact: 'Sunlight shining through raindrops!' },
  { id: 'starfish',   wordA: 'star',   wordB: 'fish',    label: 'starfish',   funFact: 'A five-armed ocean explorer!' },
  { id: 'cupcake',    wordA: 'cup',    wordB: 'cake',    label: 'cupcake',    funFact: 'A mini treat baked in a cup!' },

  // Bonus real compounds players can discover from distractors
  { id: 'snowball',   wordA: 'snow',   wordB: 'ball',    label: 'snowball',   funFact: 'Ready for a friendly snow toss!' },
  { id: 'fireman',    wordA: 'fire',   wordB: 'man',     label: 'fireman',    funFact: 'A brave helper with a hose!' },
  { id: 'firehouse',  wordA: 'fire',   wordB: 'house',   label: 'firehouse',  funFact: 'Home of the shiny red fire truck!' },
  { id: 'fireball',   wordA: 'fire',   wordB: 'ball',    label: 'fireball',   funFact: 'A blazing hot sphere of flame!' },
  { id: 'sunhat',     wordA: 'sun',    wordB: 'hat',     label: 'sunhat',     funFact: 'Shades your eyes on sunny days!' },
  { id: 'starlight',  wordA: 'star',   wordB: 'light',   label: 'starlight',  funFact: 'Twinkling glow from the night sky!' },
  { id: 'moonlight',  wordA: 'moon',   wordB: 'light',   label: 'moonlight',  funFact: 'Silvery glow on a quiet night!' },
  { id: 'sunlight',   wordA: 'sun',    wordB: 'light',   label: 'sunlight',   funFact: 'Warm rays that help plants grow!' },
  { id: 'butterfly',  wordA: 'butter', wordB: 'fly',     label: 'butterfly',  funFact: 'Flutters on colorful wings!' },
  { id: 'doghouse',   wordA: 'dog',    wordB: 'house',   label: 'doghouse',   funFact: 'A comfy kennel for a pup!' },
  { id: 'treehouse',  wordA: 'tree',   wordB: 'house',   label: 'treehouse',  funFact: 'A secret fort up in the branches!' },
  { id: 'sunglasses', wordA: 'sun',    wordB: 'glasses', label: 'sunglasses', funFact: 'Cool shades for bright days!' },
  { id: 'raindrop',   wordA: 'rain',   wordB: 'drop',    label: 'raindrop',   funFact: 'Plip-plop from a fluffy cloud!' },
  { id: 'snowflake',  wordA: 'snow',   wordB: 'flake',   label: 'snowflake',  funFact: 'Every crystal has six sides!' },
  { id: 'goldfish',   wordA: 'gold',   wordB: 'fish',    label: 'goldfish',   funFact: 'A bright orange swimmer!' },
  { id: 'fishbowl',   wordA: 'fish',   wordB: 'bowl',    label: 'fishbowl',   funFact: 'A round glass home for fish!' },
  { id: 'jellyfish',  wordA: 'jelly',  wordB: 'fish',    label: 'jellyfish',  funFact: 'Floats gently in the ocean!' },
  { id: 'teacup',     wordA: 'tea',    wordB: 'cup',     label: 'teacup',     funFact: 'A cozy mug for warm tea!' },
];

export const SCENARIOS: ScenarioDef[] = [
  {
    id: 'sunflower',
    targetCompound: 'sunflower',
    wordA: 'sun',
    wordB: 'flower',
    clue: 'A tall bright bloom that loves the sunshine!',
    solvedText: 'SUNFLOWER welded! The garden is blooming!',
    tokens: ['sun', 'flower', 'star', 'fish', 'rain', 'cup'],
  },
  {
    id: 'raincoat',
    targetCompound: 'raincoat',
    wordA: 'rain',
    wordB: 'coat',
    clue: 'Keep dry when storm clouds pour!',
    solvedText: 'RAINCOAT welded! Stay snug and dry!',
    tokens: ['rain', 'coat', 'sun', 'bow', 'hat', 'snow'],
  },
  {
    id: 'snowman',
    targetCompound: 'snowman',
    wordA: 'snow',
    wordB: 'man',
    clue: 'A chilly winter buddy made of snowballs!',
    solvedText: 'SNOWMAN welded! Ready for winter fun!',
    tokens: ['snow', 'man', 'ball', 'fire', 'bird', 'house'],
  },
  {
    id: 'flashlight',
    targetCompound: 'flashlight',
    wordA: 'flash',
    wordB: 'light',
    clue: 'A handy beam to light up a dark cave!',
    solvedText: 'FLASHLIGHT welded! The hidden treasure shines!',
    tokens: ['flash', 'light', 'star', 'moon', 'sun', 'flower'],
  },
  {
    id: 'pancake',
    targetCompound: 'pancake',
    wordA: 'pan',
    wordB: 'cake',
    clue: 'A warm, fluffy breakfast stack with syrup!',
    solvedText: 'PANCAKE welded! Delicious breakfast is served!',
    tokens: ['pan', 'cake', 'cup', 'butter', 'fly', 'rain'],
  },
  {
    id: 'birdhouse',
    targetCompound: 'birdhouse',
    wordA: 'bird',
    wordB: 'house',
    clue: 'A cozy wooden home up in a tree!',
    solvedText: 'BIRDHOUSE welded! Tweet-tweet, home sweet home!',
    tokens: ['bird', 'house', 'dog', 'tree', 'sail', 'boat'],
  },
  {
    id: 'sailboat',
    targetCompound: 'sailboat',
    wordA: 'sail',
    wordB: 'boat',
    clue: 'Catch the ocean breeze across the waves!',
    solvedText: 'SAILBOAT welded! Anchors aweigh!',
    tokens: ['sail', 'boat', 'star', 'fish', 'sun', 'glasses'],
  },
  {
    id: 'rainbow',
    targetCompound: 'rainbow',
    wordA: 'rain',
    wordB: 'bow',
    clue: 'A colorful arc across the sky after a shower!',
    solvedText: 'RAINBOW welded! All six colors glow!',
    tokens: ['rain', 'bow', 'drop', 'coat', 'snow', 'flake'],
  },
  {
    id: 'starfish',
    targetCompound: 'starfish',
    wordA: 'star',
    wordB: 'fish',
    clue: 'A five-armed sea friend on the ocean floor!',
    solvedText: 'STARFISH welded! Wiggling on the seabed!',
    tokens: ['star', 'fish', 'gold', 'bowl', 'jelly', 'cup'],
  },
  {
    id: 'cupcake',
    targetCompound: 'cupcake',
    wordA: 'cup',
    wordB: 'cake',
    clue: 'A sweet mini birthday treat with frosting!',
    solvedText: 'CUPCAKE welded! Time to make a wish!',
    tokens: ['cup', 'cake', 'pan', 'tea', 'butter', 'fly'],
  },
];

export function findRecipe(wordA: string, wordB: string): CompoundRecipe | null {
  return COMPOUND_RECIPES.find((r) => r.wordA === wordA && r.wordB === wordB) ?? null;
}

export function findReversedRecipe(wordA: string, wordB: string): CompoundRecipe | null {
  return COMPOUND_RECIPES.find((r) => r.wordA === wordB && r.wordB === wordA) ?? null;
}

const SILLY_QUIPS = [
  'BZZT! Silly blueprint — try another pair!',
  'POOF! Wacky gizmo — let’s test two other words!',
  'CLANK! Funny contraption — try a different weld!',
  'WHOOPS! Goofy gadget — check the blueprint clue!',
];

export function getSillyQuip(wordA: string, wordB: string, attempt: number): string {
  const quip = SILLY_QUIPS[attempt % SILLY_QUIPS.length];
  return `"${wordA}${wordB}"? ${quip}`;
}

// Goal-den Moment reflection prompts
export const REFLECTION_PROMPTS = [
  "What made this possible?",
  "How do you feel right now?",
  "Who helped you achieve this?",
  "What would you tell yourself from the start?",
  "What surprised you most about this journey?",
  "What was the hardest part?",
  "What did you learn about yourself?",
  "How will you celebrate this win?",
  "What advice would you give to someone starting this goal?",
  "What will you do differently next time?",
  "What moment are you most proud of?",
  "How has achieving this changed you?",
] as const;

// Get a random reflection prompt
export function getRandomPrompt(): string {
  const index = Math.floor(Math.random() * REFLECTION_PROMPTS.length);
  return REFLECTION_PROMPTS[index];
}

// Visual Themes
export interface Theme {
  id: string;
  name: string;
  primary: string;
  accent: string;
  background: string;
  foreground: string;
  card: string;
  border: string;
  muted: string;
  isDark: boolean;
}

export const THEMES: Theme[] = [
  {
    id: "classic-noir",
    name: "Classic Noir",
    primary: "#171717",
    accent: "#525252",
    background: "#fafafa",
    foreground: "#171717",
    card: "#ffffff",
    border: "#e5e5e5",
    muted: "#737373",
    isDark: false,
  },
  {
    id: "rose-gold",
    name: "Rose Gold",
    primary: "#b76e79",
    accent: "#e8c4c4",
    background: "#fdf8f8",
    foreground: "#4a3033",
    card: "#ffffff",
    border: "#f4e4e4",
    muted: "#9d7a7a",
    isDark: false,
  },
  {
    id: "ocean-breeze",
    name: "Ocean Breeze",
    primary: "#0369a1",
    accent: "#7dd3fc",
    background: "#f0f9ff",
    foreground: "#0c4a6e",
    card: "#ffffff",
    border: "#bae6fd",
    muted: "#64748b",
    isDark: false,
  },
  {
    id: "forest-moss",
    name: "Forest Moss",
    primary: "#166534",
    accent: "#86efac",
    background: "#f0fdf4",
    foreground: "#14532d",
    card: "#ffffff",
    border: "#bbf7d0",
    muted: "#4d7c5c",
    isDark: false,
  },
  {
    id: "midnight-luxe",
    name: "Midnight Luxe",
    primary: "#a78bfa",
    accent: "#7c3aed",
    background: "#0f0f1a",
    foreground: "#e2e8f0",
    card: "#1a1a2e",
    border: "#2d2d44",
    muted: "#94a3b8",
    isDark: true,
  },
];

export const DEFAULT_THEME_ID = "classic-noir";

export function getThemeById(id: string): Theme {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

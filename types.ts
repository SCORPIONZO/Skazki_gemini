export interface StoryParams {
  heroName: string;
  heroType: string; // e.g., "Boy", "Girl", "Kitten", "Dragon"
  theme: string; // e.g., "Space Adventure", "Forest Magic"
  ageGroup: string;
  moral: string;
  withAudio: boolean;
}

export interface GeneratedStory {
  title: string;
  content: string; // Markdown content
  imageUrl?: string;
  audioUrl?: string; // Blob URL
}

export enum AppState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING', // Simplified state for parallel execution
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export const HERO_TYPES = [
  { id: 'boy', label: 'Мальчик', emoji: '👦' },
  { id: 'girl', label: 'Девочка', emoji: '👧' },
  { id: 'kitten', label: 'Котенок', emoji: '🐱' },
  { id: 'puppy', label: 'Щенок', emoji: '🐶' },
  { id: 'dragon', label: 'Дракончик', emoji: '🐲' },
  { id: 'robot', label: 'Робот', emoji: '🤖' },
];

export const THEMES = [
  { id: 'adventure', label: 'Приключение', emoji: '🗺️', prompt: 'exciting adventure' },
  { id: 'magic', label: 'Магия', emoji: '✨', prompt: 'magical fantasy' },
  { id: 'space', label: 'Космос', emoji: '🚀', prompt: 'space exploration' },
  { id: 'friendship', label: 'Дружба', emoji: '🤝', prompt: 'story about friendship' },
  { id: 'bedtime', label: 'На ночь', emoji: '🌙', prompt: 'calm bedtime story' },
];

export const AGES = [
  { id: '3-5', label: '3-5 лет' },
  { id: '6-8', label: '6-8 лет' },
  { id: '9-12', label: '9-12 лет' },
];
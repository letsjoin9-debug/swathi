export enum Screen {
  HOME = 'HOME',
  CHAT = 'CHAT',
  WELLNESS = 'WELLNESS',
  TOOLS = 'TOOLS',
  PROFILE = 'PROFILE',
  LANGUAGE = 'LANGUAGE',
  PREMIUM = 'PREMIUM',
  REMINDERS = 'REMINDERS'
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  translation?: string;
  audio?: string; // base64
  timestamp: number;
  tags?: string[];
}

export interface Recipe {
  name: string;
  steps: string[];
  time: string;
  calories: string;
}

export interface ProductPrice {
  bestPrice: string;
  secondBestPrice: string;
  localEstimate: string;
  recommendation: string;
  url?: string;
}

export interface FoodNutrition {
  type: 'food' | 'condition';
  calories?: string;
  vitamins?: string[];
  minerals?: string[];
  bestTime?: string;
  warnings?: string;
  recommendedFoods?: string[];
  uses?: string;
  benefits?: string;
  healthTips: string;
  suggestions: string;
  teluguScript: string;
}

export enum MoodType {
  HAPPY = 'Happy',
  SAD = 'Sad',
  ANGRY = 'Angry',
  CALM = 'Calm',
  STRESSED = 'Stressed'
}

export interface MoodLog {
  id: string;
  mood: MoodType;
  date: string;
  time?: string;
}

export interface Task {
  id: string;
  text: string;
  type: 'habit' | 'wellness' | 'language' | 'gratitude';
  completed: boolean;
  date: string;
}

export interface Reminder {
  id: string;
  title: string;
  time: string;
  date: string;
  repeat: string;
  active: boolean;
  type: 'task' | 'greeting';
  recipient?: string;
  sender?: string;
  tone?: string;
  generatedMessages?: string[];
  occasion?: string;
}

export interface UserProfile {
  name: string;
  age: number;
  targetLanguage: string;
  learningLanguage?: string | null;
  isPremium: boolean;
  mobile?: string;
  isLoggedIn?: boolean;
}
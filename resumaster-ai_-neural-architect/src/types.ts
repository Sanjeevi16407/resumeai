export type Tone = 'Professional' | 'Creative' | 'Corporate' | 'Entry-level';
export type Template = 'Modern' | 'Classic' | 'Minimalist' | 'Executive' | 'Corporate';

export interface ResumeData {
  content: string;
  markdown: string;
  tone: Tone;
  template: Template;
}

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

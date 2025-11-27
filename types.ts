import React from 'react';

export interface Annotation {
  id: string;
  type: 'idea' | 'tip' | 'audio' | 'structure' | 'vocabulary';
  content: string;
  title?: string;
  vocabData?: Vocabulary;
}

export interface Vocabulary {
  word: string;
  phonetic: string;
  definition: string;
  vietnamese: string;
  audioId?: string;
  audioUrl?: string; // Added field for direct audio links
}

export interface Section {
  id: string;
  title: string;
  content: React.ReactNode;
}

export interface Question {
  id: string;
  text: string;
  annotationIds?: string[];
}
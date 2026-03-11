export type QuestionType = "TEXT" | "MULTIPLE" | "RATING";

export interface Question {
  id: string;
  surveyId: string;
  text: string;
  type: QuestionType;
  position: number;
  options?: string[];
}

export interface Survey {
  id: string;
  title: string;
  description: string;
  active: boolean;
  questions?: Question[];
}

export interface Answer {
  questionId: string;
  value: string | number;
}

export interface Response {
  id: string;
  surveyId: string;
  answers?: Answer[];
}
export type QuestionType = "TEXT" | "MULTIPLE" | "RATING";

export interface Question {
  id: number;
  surveyId: number;
  text: string;
  type: QuestionType;
  position: number;
}

export interface Survey {
  id: number;
  title: string;
  description: string;
  active: boolean;
  questions?: Question[];
}

export interface Answer {
  questionId: number;
  value: string | number;
}

export interface Response {
  id: number;
  surveyId: number;
  answers?: Answer[];
}
import { db } from "../../db";
import type { Question, QuestionType } from "../../types/survey";

interface CreateQuestionInput {
  survey_id: string;
  text: string;
  type: QuestionType;
  position: number;
  options?: string[];
}

interface QuestionOptionRow {
  id: string;
  question_id: string;
  value: string;
  position: number;
}

export async function createQuestion(data: CreateQuestionInput): Promise<Question> {
  const result = await db.query<Question>(
    `INSERT INTO questions (survey_id, text, type, position)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [data.survey_id, data.text, data.type, data.position]
  );

  const question = result[0];

  if (data.type === "MULTIPLE" && Array.isArray(data.options)) {
    let optionPosition = 1;
    for (const optionValue of data.options) {
      await db.query(
        `INSERT INTO question_options (question_id, value, position)
         VALUES ($1, $2, $3)`,
        [question.id, optionValue, optionPosition]
      );
      optionPosition++;
    }
  }

  return question; // db.query devuelve array de filas
}

export async function getQuestionOptions(questionId: string): Promise<QuestionOptionRow[]> {
  const result = await db.query<QuestionOptionRow>(
    `SELECT id, question_id, value, position
     FROM question_options
     WHERE question_id = $1
     ORDER BY position`,
    [questionId]
  );

  return result;
}

export async function getQuestionsBySurvey(surveyId: string): Promise<Question[]> {
  const result = await db.query<Question>(
    `SELECT id, survey_id, text, type, position
     FROM questions
     WHERE survey_id = $1
     ORDER BY position`,
    [surveyId]
  );

  const questions = await Promise.all(
    result.map(async (question) => {
      if (question.type === "MULTIPLE") {
        const options = await getQuestionOptions(question.id);
        return {
          ...question,
          options: options.map(opt => opt.value),
        };
      }
      return question;
    })
  );

  return questions;
}

export async function deleteQuestionsBySurvey(surveyId: string): Promise<void> {
  await db.query(
    `DELETE FROM questions
     WHERE survey_id = $1`,
    [surveyId]
  );
}

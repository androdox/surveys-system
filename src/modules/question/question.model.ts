import { db } from "../../db";
import type { Question, QuestionType } from "../../types/survey";

interface CreateQuestionInput {
  survey_id: number;
  text: string;
  type: QuestionType;
  position: number;
}

// Crear una pregunta
export async function createQuestion(data: CreateQuestionInput): Promise<Question> {
  const result = await db.query<Question>(
    `INSERT INTO questions (survey_id, text, type, position)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [data.survey_id, data.text, data.type, data.position]
  );

  return result[0]; // db.query devuelve array de filas
}

// Obtener preguntas por surveyId
export async function getQuestionsBySurvey(surveyId: number): Promise<Question[]> {
  const result = await db.query<Question>(
    `SELECT id, survey_id, text, type, position
     FROM questions
     WHERE survey_id = $1
     ORDER BY position`,
    [surveyId]
  );

  return result;
}

// Eliminar preguntas de una encuesta
export async function deleteQuestionsBySurvey(surveyId: number): Promise<void> {
  await db.query(
    `DELETE FROM questions
     WHERE survey_id = $1`,
    [surveyId]
  );
}
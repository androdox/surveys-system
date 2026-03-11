import { db } from "../../db";

export interface CreateAnswerInput {
  response_id: number;
  question_id: number;
  value_text?: string;
  value_number?: number;
}

export async function createAnswer(data: CreateAnswerInput) {
  const result = await db.query(
    `INSERT INTO answers (response_id, question_id, value_text, value_number)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [data.response_id, data.question_id, data.value_text, data.value_number]
  );

  return result[0];
}

export async function getAnswersByResponse(responseId: number) {
  const result = await db.query(
    `SELECT id, response_id, question_id, value_text, value_number
     FROM answers
     WHERE response_id = $1`,
    [responseId]
  );

  return result;
}
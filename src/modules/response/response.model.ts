import { db } from "../../db";

export interface ResponseRow {
  id: number;
  survey_id: number;
  submitted_at: Date;
}

interface CreateResponseInput {
  survey_id: number;
}

export async function createResponse(data: CreateResponseInput): Promise<ResponseRow> {
  const result = await db.query<ResponseRow>(
    `INSERT INTO responses (survey_id)
     VALUES ($1)
     RETURNING *`,
    [data.survey_id]
  );

  return result[0];
}

export async function getResponsesBySurvey(surveyId: number): Promise<ResponseRow[]> {
  const result = await db.query<ResponseRow>(
    `SELECT id, survey_id, submitted_at
     FROM responses
     WHERE survey_id = $1`,
    [surveyId]
  );

  return result;
}
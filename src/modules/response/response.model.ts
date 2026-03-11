import { db } from "../../db";

export interface ResponseRow {
  id: string;
  survey_id: string;
  submitted_at: Date;
}

interface CreateResponseInput {
  survey_id: string;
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

export async function getResponsesBySurvey(surveyId: string): Promise<ResponseRow[]> {
  const result = await db.query<ResponseRow>(
    `SELECT id, survey_id, submitted_at
     FROM responses
     WHERE survey_id = $1`,
    [surveyId]
  );

  return result;

}
export async function deleteResponsesBySurvey(surveyId: string): Promise<void> {
  const result = await db.query(
    `DELETE FROM responses
     WHERE survey_id = $1`,   
    [surveyId]
  );      
}
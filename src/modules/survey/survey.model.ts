import { db } from "../../db";
import type { Survey } from "../../types/survey";

interface CreateSurveyInput {
  title: string;
  description: string;
  active: boolean;
}

interface UpdateSurveyInput {
  title: string;
  description: string;
  active: boolean;
}

// Crear una encuesta
export async function createSurvey(data: CreateSurveyInput): Promise<Survey> {
  const result = await db.query<Survey>(
    `INSERT INTO surveys (title, description, active)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [data.title, data.description, data.active]
  );

  return result[0];
}

// Obtener todas las encuestas
export async function getAllSurveys(): Promise<Survey[]> {
  const result = await db.query<Survey>(
    `SELECT id, title, description, active FROM surveys`
  );

  return result;
}

// Obtener encuesta por id
export async function getSurveyById(id: number): Promise<Survey | null> {
  const result = await db.query<Survey>(
    `SELECT id, title, description, active
     FROM surveys
     WHERE id = $1`,
    [id]
  );

  return result[0] ?? null;
}

// Actualizar encuesta
export async function updateSurvey(id: number, data: UpdateSurveyInput): Promise<Survey> {
  const result = await db.query<Survey>(
    `UPDATE surveys
     SET title = $1,
         description = $2,
         active = $3
     WHERE id = $4
     RETURNING *`,
    [data.title, data.description, data.active, id]
  );

  return result[0];
}

// Eliminar encuesta
export async function deleteSurvey(id: number): Promise<Survey> {
  const result = await db.query<Survey>(
    `DELETE FROM surveys
     WHERE id = $1
     RETURNING *`,
    [id]
  );

  return result[0];
}
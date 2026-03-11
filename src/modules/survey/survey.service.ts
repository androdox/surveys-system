import * as surveyModel from "./survey.model";
import * as questionModel from "../question/question.model";
import * as responseModel from "../response/response.model";
import type { Survey, Question, QuestionType } from "../../types/survey";

interface CreateSurveyInput {
  title: string;
  description: string;
  questions: { text: string; type: QuestionType; options?: string[] }[];
}

interface UpdateSurveyInput {
  title: string;
  description: string;
  questions: { text: string; type: QuestionType; options?: string[] }[];
}

// Obtener todas las encuestas con sus preguntas
export async function fetchAllSurveys(): Promise<Survey[]> {
  try {
    const surveys = await surveyModel.getAllSurveys();

    for (const survey of surveys) {
      const questions = await questionModel.getQuestionsBySurvey(survey.id);
      survey.questions = questions;
    }

    return surveys;
  } catch (error: any) {
    console.error("Error fetching surveys:", error.message);
    throw new Error("Could not fetch surveys");
  }
}

// Crear encuesta con preguntas
export async function createSurvey(data: CreateSurveyInput): Promise<Survey> {
  try {
    const { title, description, questions } = data;

    const survey = await surveyModel.createSurvey({ title, description, active: true });

    let position = 1;
    for (const q of questions) {
      await questionModel.createQuestion({
        survey_id: survey.id,
        text: q.text,
        type: q.type,
        position,
        options: q.options,
      });
      position++;
    }

    return survey;
  } catch (error: any) {
    console.error("Error creating survey:", error.message);
    throw new Error("Could not create survey");
  }
}

// Actualizar encuesta y preguntas
export async function updateSurvey(id: string, data: UpdateSurveyInput): Promise<Survey | null> {
  try {
    const { title, description, questions } = data;

    const survey = await surveyModel.updateSurvey(id, { title, description, active: true });
    if (!survey) return null;

    // Eliminar preguntas anteriores
    await questionModel.deleteQuestionsBySurvey(id);

    // Eliminar respuestas asociadas a la encuesta
    await responseModel.deleteResponsesBySurvey(id);

    let position = 1;
    for (const q of questions) {
      await questionModel.createQuestion({
        survey_id: id,
        text: q.text,
        type: q.type,
        position,
        options: q.options,
      });
      position++;
    }

    return survey;
  } catch (error: any) {
    console.error("Error updating survey:", error.message);
    throw new Error("Could not update survey");
  }
}

// Eliminar encuesta
export async function deleteSurvey(id: string): Promise<Survey> {
  try {
    const survey = await surveyModel.deleteSurvey(id);
    return survey;
  } catch (error: any) {
    console.error("Error deleting survey:", error.message);
    throw new Error("Could not delete survey");
  }
}

// Activar/Desactivar encuesta
export async function toggleSurvey(id: string): Promise<Survey | null> {
  try {
    const survey = await surveyModel.getSurveyById(id);
    if (!survey) return null;

    const updated = await surveyModel.updateSurvey(id, {
      title: survey.title,
      description: survey.description,
      active: !survey.active,
    });

    return updated;
  } catch (error: any) {
    console.error("Error toggling survey:", error.message);
    throw new Error("Could not toggle survey");
  }
}
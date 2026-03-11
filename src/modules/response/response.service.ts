import * as responseModel from "./response.model";
import * as answerModel from "../answer/answer.model";

export interface AnswerInput {
  questionId: number;
  value: string | number;
}

export interface SaveResponseInput {
  surveyId: number;
  answers: AnswerInput[];
}

// Guardar respuestas de una encuesta
export async function saveResponse(data: SaveResponseInput) {
  try {
    const { surveyId, answers } = data;

    const response = await responseModel.createResponse({ survey_id: surveyId });

    for (const answer of answers) {
      const answerData: answerModel.CreateAnswerInput = {
        response_id: response.id,
        question_id: answer.questionId,
        value_text: typeof answer.value === "string" ? answer.value : undefined,
        value_number: typeof answer.value === "number" ? answer.value : undefined,
      };

      await answerModel.createAnswer(answerData);
    }

    return response;
  } catch (error: any) {
    console.error("Error saving response:", error.message);
    throw new Error("Could not save response");
  }
}

// Obtener todas las respuestas de una encuesta
export async function getResponsesBySurvey(surveyId: number) {
  try {
    const responses = await responseModel.getResponsesBySurvey(surveyId);
    return responses;
  } catch (error: any) {
    console.error("Error retrieving responses:", error.message);
    throw new Error("Could not retrieve responses");
  }
}
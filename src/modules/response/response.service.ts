import * as responseModel from "./response.model";
import * as answerModel from "../answer/answer.model";
import type { Response, Answer } from "../../types/survey";

export interface AnswerInput {
  questionId: string;
  value: string | number;
}

export interface SaveResponseInput {
  surveyId: string;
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

// Obtener todas las respuestas de una encuesta con sus respuestas
export async function getResponsesBySurvey(surveyId: string): Promise<Response[]> {
  try {
    const responses = await responseModel.getResponsesBySurvey(surveyId);

    // Para cada respuesta, obtener sus respuestas individuales
    const responsesWithAnswers = await Promise.all(
      responses.map(async (response) => {
        const answers = await answerModel.getAnswersByResponse(response.id);

        // Convertir las respuestas del modelo a la interfaz de tipos
        const formattedAnswers: Answer[] = answers.map((answer) => ({
          questionId: answer.question_id,
          value: answer.value_text || answer.value_number || "",
        }));

        return {
          id: response.id,
          surveyId: response.survey_id,
          answers: formattedAnswers,
        };
      })
    );

    return responsesWithAnswers;
  } catch (error: any) {
    console.error("Error retrieving responses:", error.message);
    throw new Error("Could not retrieve responses");
  }
}
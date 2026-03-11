import { Request, Response } from "express";
import * as responseService from "./response.service";

interface SubmitResponseBody {
  surveyId: number;
  answers: { questionId: number; value: string | number }[];
}

// Endpoint para enviar una respuesta
export async function submitResponse(req: Request<{}, {}, SubmitResponseBody>, res: Response) {
  try {
    const { surveyId, answers } = req.body;

    if (!surveyId || !answers || answers.length === 0) {
      return res.status(400).json({
        error: {
          code: 400,
          message: "surveyId and answers are required",
        },
      });
    }

    const responseSaved = await responseService.saveResponse({ surveyId, answers });

    res.status(201).json(responseSaved);
  } catch (error: any) {
    console.error("Error saving response:", error.message);
    res.status(500).json({
      error: {
        code: 500,
        message: "Error saving response",
        details: error.message,
      },
    });
  }
}

// Endpoint para obtener todas las respuestas de una encuesta
export async function getResponsesBySurvey(req: Request<{ surveyId: string }>, res: Response) {
  try {
    const { surveyId } = req.params;

    if (!surveyId) {
      return res.status(400).json({
        error: {
          code: 400,
          message: "surveyId is required",
        },
      });
    }

    const responses = await responseService.getResponsesBySurvey(Number(surveyId));

    res.status(200).json(responses);
  } catch (error: any) {
    console.error("Error retrieving responses:", error.message);
    res.status(500).json({
      error: {
        code: 500,
        message: "Error retrieving responses",
        details: error.message,
      },
    });
  }
}
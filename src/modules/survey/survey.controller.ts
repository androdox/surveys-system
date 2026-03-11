import type { Request, Response } from "express";
import * as surveyService from "./survey.service";

// Obtener todas las encuestas
export async function getSurveys(req: Request, res: Response) {
  try {
    const surveys = await surveyService.fetchAllSurveys();
    res.status(200).json(surveys);
  } catch (error: any) {
    console.error("Error retrieving surveys:", error.message);
    res.status(500).json({
      error: {
        code: 500,
        message: "Error retrieving surveys",
        details: error.message,
      },
    });
  }
}

// Crear encuesta
export async function createSurvey(req: Request, res: Response) {
  try {
    const { title, description, questions } = req.body;

    if (!title || !questions || questions.length === 0) {
      return res.status(400).json({
        error: {
          code: 400,
          message: "Survey title and questions are required",
        },
      });
    }

    const newSurvey = await surveyService.createSurvey(req.body);
    res.status(201).json(newSurvey);
  } catch (error: any) {
    console.error("Error creating survey:", error.message);
    res.status(500).json({
      error: {
        code: 500,
        message: "Error creating survey",
        details: error.message,
      },
    });
  }
}

// Actualizar encuesta
export async function updateSurvey(req: Request, res: Response) {
  try {
    const id = req.params.id;
    if (!id || Array.isArray(id)) {
      return res.status(400).json({
        error: { code: 400, message: "Survey ID is required" },
      });
    }

    const updatedSurvey = await surveyService.updateSurvey(id, req.body);
    if (!updatedSurvey) {
      return res.status(404).json({
        error: { code: 404, message: `Survey with ID ${id} not found` },
      });
    }

    res.status(200).json(updatedSurvey);
  } catch (error: any) {
    console.error("Error updating survey:", error.message);
    res.status(500).json({
      error: { code: 500, message: "Error updating survey", details: error.message },
    });
  }
}

// Eliminar encuesta
export async function deleteSurvey(req: Request, res: Response) {
  try {
    const id = req.params.id;
    if (!id || Array.isArray(id)) {
      return res.status(400).json({
        error: { code: 400, message: "Survey ID is required" },
      });
    }

    const deletedSurvey = await surveyService.deleteSurvey(id);
    if (!deletedSurvey) {
      return res.status(404).json({
        error: { code: 404, message: `Survey with ID ${id} not found` },
      });
    }

    res.status(200).json({ message: `Survey with ID ${id} deleted successfully` });
  } catch (error: any) {
    console.error("Error deleting survey:", error.message);
    res.status(500).json({
      error: { code: 500, message: "Error deleting survey", details: error.message },
    });
  }
}

// Activar/Desactivar encuesta
export async function toggleSurvey(req: Request, res: Response) {
  try {
    const id = String(req.params.id);
    const survey = await surveyService.toggleSurvey(id);

    if (!survey) {
      return res.status(404).json({
        error: { code: 404, message: `Survey with ID ${id} not found` },
      });
    }

    res.status(200).json(survey);
  } catch (error: any) {
    console.error("Error toggling survey:", error.message);
    res.status(500).json({
      error: { code: 500, message: "Error toggling survey", details: error.message },
    });
  }
}
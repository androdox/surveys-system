import { Request, Response } from 'express';
import * as surveyController from './survey.controller';
import * as surveyService from './survey.service';

jest.mock('./survey.service', () => ({
  fetchAllSurveys: jest.fn(),
  createSurvey: jest.fn(),
  updateSurvey: jest.fn(),
  deleteSurvey: jest.fn(),
}));

describe('Survey Controller', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('getSurveys', () => {
    it('should fetch all surveys successfully', async () => {
      const mockSurveys = [
        { id: 'survey-uuid-1', title: 'Survey 1', description: 'Description 1', active: true },
        { id: 'survey-uuid-2', title: 'Survey 2', description: 'Description 2', active: false },
      ];

      (surveyService.fetchAllSurveys as jest.Mock).mockResolvedValue(mockSurveys);

      await surveyController.getSurveys(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(mockSurveys);
    });

    it('should handle errors when fetching surveys', async () => {
      const error = new Error('Database error');
      (surveyService.fetchAllSurveys as jest.Mock).mockRejectedValue(error);

      await surveyController.getSurveys(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            code: 500,
            message: 'Error retrieving surveys',
          }),
        })
      );
    });
  });

  describe('createSurvey', () => {
    it('should create a survey successfully', async () => {
      mockRequest.body = {
        title: 'New Survey',
        description: 'Description',
        questions: [{ text: 'Q1', type: 'TEXT' }],
      };

      const mockCreatedSurvey = {
        id: 'survey-uuid-1',
        ...mockRequest.body,
        active: true,
      };

      (surveyService.createSurvey as jest.Mock).mockResolvedValue(mockCreatedSurvey);

      await surveyController.createSurvey(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(mockCreatedSurvey);
    });

    it('should return 400 if title is missing', async () => {
      mockRequest.body = {
        description: 'Description',
        questions: [],
      };

      await surveyController.createSurvey(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            code: 400,
            message: 'Survey title and questions are required',
          }),
        })
      );
    });

    it('should return 400 if questions array is empty', async () => {
      mockRequest.body = {
        title: 'Survey',
        description: 'Description',
        questions: [],
      };

      await surveyController.createSurvey(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should handle service errors', async () => {
      mockRequest.body = {
        title: 'Survey',
        description: 'Description',
        questions: [{ text: 'Q1', type: 'TEXT' }],
      };

      (surveyService.createSurvey as jest.Mock).mockRejectedValue(
        new Error('Service error')
      );

      await surveyController.createSurvey(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
    });
  });

  describe('updateSurvey', () => {
    it('should update a survey successfully', async () => {
      mockRequest.params = { id: 'survey-uuid-1' };
      mockRequest.body = {
        title: 'Updated Survey',
        description: 'Updated',
        questions: [{ text: 'Q1', type: 'TEXT' }],
      };

      const mockUpdatedSurvey = {
        id: 'survey-uuid-1',
        ...mockRequest.body,
      };

      (surveyService.updateSurvey as jest.Mock).mockResolvedValue(mockUpdatedSurvey);

      await surveyController.updateSurvey(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(mockUpdatedSurvey);
    });

    it('should return 400 if ID is missing', async () => {
      mockRequest.params = {};
      mockRequest.body = {};

      await surveyController.updateSurvey(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should return 404 if survey not found', async () => {
      mockRequest.params = { id: 'survey-uuid-1' };
      mockRequest.body = {
        title: 'Updated',
        description: 'Updated',
        questions: [],
      };

      (surveyService.updateSurvey as jest.Mock).mockResolvedValue(null);

      await surveyController.updateSurvey(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
    });
  });

  describe('deleteSurvey', () => {
    it('should delete a survey successfully', async () => {
      mockRequest.params = { id: 'survey-uuid-1' };

      (surveyService.deleteSurvey as jest.Mock).mockResolvedValue({
        id: 'survey-uuid-1',
      });

      await surveyController.deleteSurvey(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('deleted successfully'),
        })
      );
    });

    it('should return 400 if ID is missing', async () => {
      mockRequest.params = {};

      await surveyController.deleteSurvey(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should return 404 if survey not found', async () => {
      mockRequest.params = { id: 'survey-uuid-1' };

      (surveyService.deleteSurvey as jest.Mock).mockResolvedValue(null);

      await surveyController.deleteSurvey(
        mockRequest as Request,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(404);
    });
  });
});

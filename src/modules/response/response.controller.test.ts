import { Request, Response } from 'express';
import * as responseController from './response.controller';
import * as responseService from './response.service';

jest.mock('./response.service', () => ({
  saveResponse: jest.fn(),
  getResponsesBySurvey: jest.fn(),
}));

describe('Response Controller', () => {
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

  describe('submitResponse', () => {
    it('should submit a response successfully', async () => {
      mockRequest.body = {
        surveyId: 'survey-uuid-1',
        answers: [
          { questionId: 'question-uuid-1', value: 'Good' },
          { questionId: 'question-uuid-2', value: 5 },
        ],
      };

      const mockSavedResponse = {
        id: 'response-uuid-1',
        survey_id: 'survey-uuid-1',
        submitted_at: new Date(),
      };

      (responseService.saveResponse as jest.Mock).mockResolvedValue(mockSavedResponse);

      await responseController.submitResponse(
        mockRequest as any,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(mockSavedResponse);
      expect(responseService.saveResponse).toHaveBeenCalledWith({
        surveyId: 'survey-uuid-1',
        answers: [
          { questionId: 'question-uuid-1', value: 'Good' },
          { questionId: 'question-uuid-2', value: 5 },
        ],
      });
    });

    it('should return 400 if surveyId is missing', async () => {
      mockRequest.body = {
        answers: [{ questionId: 'question-uuid-1', value: 'Good' }],
      };

      await responseController.submitResponse(
        mockRequest as any,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            code: 400,
            message: 'surveyId and answers are required',
          }),
        })
      );
    });

    it('should return 400 if answers array is empty', async () => {
      mockRequest.body = {
        surveyId: 'survey-uuid-1',
        answers: [],
      };

      await responseController.submitResponse(
        mockRequest as any,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should return 400 if answers is missing', async () => {
      mockRequest.body = {
        surveyId: 'survey-uuid-1',
      };

      await responseController.submitResponse(
        mockRequest as any,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
    });

    it('should handle service errors', async () => {
      mockRequest.body = {
        surveyId: 'survey-uuid-1',
        answers: [{ questionId: 'question-uuid-1', value: 'Good' }],
      };

      (responseService.saveResponse as jest.Mock).mockRejectedValue(
        new Error('Service error')
      );

      await responseController.submitResponse(
        mockRequest as any,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            code: 500,
            message: 'Error saving response',
          }),
        })
      );
    });
  });

  describe('getResponsesBySurvey', () => {
    it('should fetch responses by survey ID successfully', async () => {
      mockRequest.params = { surveyId: 'survey-uuid-1' };

      const mockResponses = [
        {
          id: 'response-uuid-1',
          surveyId: 'survey-uuid-1',
          answers: [
            { questionId: 'question-uuid-1', value: 'Good' },
            { questionId: 'question-uuid-2', value: 5 },
          ],
        },
      ];

      (responseService.getResponsesBySurvey as jest.Mock).mockResolvedValue(
        mockResponses
      );

      await responseController.getResponsesBySurvey(
        mockRequest as any,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(mockResponses);
      expect(responseService.getResponsesBySurvey).toHaveBeenCalledWith(
        'survey-uuid-1'
      );
    });

    it('should return 400 if surveyId is missing', async () => {
      mockRequest.params = {};

      await responseController.getResponsesBySurvey(
        mockRequest as any,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            code: 400,
            message: 'surveyId is required',
          }),
        })
      );
    });

    it('should return empty array if no responses found', async () => {
      mockRequest.params = { surveyId: 'survey-uuid-1' };

      (responseService.getResponsesBySurvey as jest.Mock).mockResolvedValue([]);

      await responseController.getResponsesBySurvey(
        mockRequest as any,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith([]);
    });

    it('should handle service errors', async () => {
      mockRequest.params = { surveyId: 'survey-uuid-1' };

      (responseService.getResponsesBySurvey as jest.Mock).mockRejectedValue(
        new Error('Service error')
      );

      await responseController.getResponsesBySurvey(
        mockRequest as any,
        mockResponse as Response
      );

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            code: 500,
            message: 'Error retrieving responses',
          }),
        })
      );
    });
  });
});

import * as responseServices from './response.service';
import * as responseModel from './response.model';
import * as answerModel from '../answer/answer.model';

jest.mock('./response.model', () => ({
  createResponse: jest.fn(),
  getResponsesBySurvey: jest.fn(),
  deleteResponsesBySurvey: jest.fn(),
}));

jest.mock('../answer/answer.model', () => ({
  createAnswer: jest.fn(),
  getAnswersByResponse: jest.fn(),
}));

describe('Response Services', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('saveResponse', () => {
    it('should save response successfully', async () => {
      const responseData = {
        surveyId: 'survey-uuid-1',
        answers: [{ questionId: 'question-uuid-1', value: 'Good' }],
      };

      const createdResponse = {
        id: 'response-uuid-1',
        survey_id: 'survey-uuid-1',
        submitted_at: new Date(),
      };

      (responseModel.createResponse as jest.Mock).mockResolvedValue(createdResponse);
      (answerModel.createAnswer as jest.Mock).mockResolvedValue({});

      const result = await responseServices.saveResponse(responseData);

      expect(result).toEqual(createdResponse);
      expect(responseModel.createResponse).toHaveBeenCalledWith({
        survey_id: 'survey-uuid-1',
      });
      expect(answerModel.createAnswer).toHaveBeenCalled();
    });

    it('should save response with multiple answers', async () => {
      const responseData = {
        surveyId: 'survey-uuid-1',
        answers: [
          { questionId: 'question-uuid-1', value: 'Good' },
          { questionId: 'question-uuid-2', value: 8 },
          { questionId: 'question-uuid-3', value: 'Excellent' },
        ],
      };

      const createdResponse = {
        id: 'response-uuid-1',
        survey_id: 'survey-uuid-1',
      };

      (responseModel.createResponse as jest.Mock).mockResolvedValue(createdResponse);
      (answerModel.createAnswer as jest.Mock).mockResolvedValue({});

      const result = await responseServices.saveResponse(responseData);

      expect(result).toEqual(createdResponse);
      expect(answerModel.createAnswer).toHaveBeenCalledTimes(3);
    });

    it('should throw error if saving response fails', async () => {
      (responseModel.createResponse as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await expect(
        responseServices.saveResponse({
          surveyId: 'survey-uuid-1',
          answers: [],
        })
      ).rejects.toThrow('Could not save response');
    });
  });

  describe('getResponsesBySurvey', () => {
    it('should fetch responses with answers successfully', async () => {
      const mockResponses = [
        {
          id: 'response-uuid-1',
          survey_id: 'survey-uuid-1',
          submitted_at: new Date(),
        },
        {
          id: 'response-uuid-2',
          survey_id: 'survey-uuid-1',
          submitted_at: new Date(),
        },
      ];

      const mockAnswers1 = [
        {
          id: 'answer-uuid-1',
          response_id: 'response-uuid-1',
          question_id: 'question-uuid-1',
          value_text: 'Good',
          value_number: null,
        },
      ];

      const mockAnswers2 = [
        {
          id: 'answer-uuid-2',
          response_id: 'response-uuid-2',
          question_id: 'question-uuid-2',
          value_text: null,
          value_number: 8,
        },
      ];

      (responseModel.getResponsesBySurvey as jest.Mock).mockResolvedValue(
        mockResponses
      );
      (answerModel.getAnswersByResponse as jest.Mock)
        .mockResolvedValueOnce(mockAnswers1)
        .mockResolvedValueOnce(mockAnswers2);

      const result = await responseServices.getResponsesBySurvey('survey-uuid-1');

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 'response-uuid-1',
        surveyId: 'survey-uuid-1',
        answers: [{ questionId: 'question-uuid-1', value: 'Good' }],
      });
      expect(result[1]).toEqual({
        id: 'response-uuid-2',
        surveyId: 'survey-uuid-1',
        answers: [{ questionId: 'question-uuid-2', value: 8 }],
      });
    });

    it('should throw error if fetching responses fails', async () => {
      (responseModel.getResponsesBySurvey as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await expect(
        responseServices.getResponsesBySurvey('survey-uuid-1')
      ).rejects.toThrow('Could not retrieve responses');
    });
  });
});
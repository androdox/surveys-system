const responseServices = require('./response.service');
const responseModel = require('./response.model');
const answerModel = require('../answer/answer.model');

jest.mock('./response.model', () => ({
  createResponse: jest.fn(),
  getResponsesBySurvey: jest.fn(),
}));

jest.mock('../answer/answer.model', () => ({
  createAnswer: jest.fn(),
}));

describe('Response Services', () => {

  describe('saveResponse', () => {

    it('should save response successfully', async () => {

      const responseData = {
        surveyId: 1,
        answers: [
          { questionId: 1, value: "Good" }
        ]
      };

      const createdResponse = {
        rows: [{ id: 10 }]
      };

      responseModel.createResponse.mockResolvedValue(createdResponse);
      answerModel.createAnswer.mockResolvedValue({});

      const result =
        await responseServices.saveResponse(responseData);

      expect(result).toEqual(createdResponse.rows[0]);
      expect(responseModel.createResponse).toHaveBeenCalled();

    });

    it('should throw error if saving response fails', async () => {

      responseModel.createResponse.mockRejectedValue(new Error('Database error'));

      await expect(
        responseServices.saveResponse({
          surveyId: 1,
          answers: []
        })
      ).rejects.toThrow('Could not save response');

    });

  });

  describe('getResponsesBySurvey', () => {

    it('should fetch responses successfully', async () => {

      const mockResponses = {
        rows: [
          { id: 1, survey_id: 1 },
          { id: 2, survey_id: 1 }
        ]
      };

      responseModel.getResponsesBySurvey.mockResolvedValue(mockResponses);

      const result =
        await responseServices.getResponsesBySurvey(1);

      expect(result).toEqual(mockResponses.rows);
      expect(responseModel.getResponsesBySurvey).toHaveBeenCalledWith(1);

    });

    it('should throw error if fetching responses fails', async () => {

      responseModel.getResponsesBySurvey.mockRejectedValue(new Error('Database error'));

      await expect(
        responseServices.getResponsesBySurvey(1)
      ).rejects.toThrow('Could not retrieve responses');

    });

  });

});
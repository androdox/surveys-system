const surveyServices = require('./survey.service');
const surveyModel = require('./survey.model');
const questionModel = require('../question/question.model');

jest.mock('./survey.model', () => ({
  getAllSurveys: jest.fn(),
  createSurvey: jest.fn(),
  updateSurvey: jest.fn(),
  deleteSurvey: jest.fn(),
  getSurveyById: jest.fn(),
}));

jest.mock('../question/question.model', () => ({
  getQuestionsBySurvey: jest.fn(),
  createQuestion: jest.fn(),
  deleteQuestionsBySurvey: jest.fn(),
}));

describe('Survey Services', () => {

  describe('fetchAllSurveys', () => {

    it('should fetch surveys successfully', async () => {

      const mockSurveys = {
        rows: [
          { id: 1, title: 'Survey 1' },
          { id: 2, title: 'Survey 2' }
        ]
      };

      surveyModel.getAllSurveys.mockResolvedValue(mockSurveys);

      questionModel.getQuestionsBySurvey.mockResolvedValue({
        rows: []
      });

      const result = await surveyServices.fetchAllSurveys();

      expect(result).toEqual(mockSurveys.rows);
      expect(surveyModel.getAllSurveys).toHaveBeenCalledTimes(1);

    });

    it('should throw error if fetching surveys fails', async () => {

      surveyModel.getAllSurveys.mockRejectedValue(new Error('Database error'));

      await expect(
        surveyServices.fetchAllSurveys()
      ).rejects.toThrow('Could not fetch surveys');

    });

  });

  describe('createSurvey', () => {

    it('should create survey successfully', async () => {

      const surveyData = {
        title: 'Customer Survey',
        description: 'Feedback',
        questions: [
          { text: 'How was service?', type: 'TEXT' }
        ]
      };

      const createdSurvey = {
        rows: [{ id: 1, title: 'Customer Survey' }]
      };

      surveyModel.createSurvey.mockResolvedValue(createdSurvey);
      questionModel.createQuestion.mockResolvedValue({});

      const result = await surveyServices.createSurvey(surveyData);

      expect(result).toEqual(createdSurvey.rows[0]);
      expect(surveyModel.createSurvey).toHaveBeenCalled();

    });

    it('should throw error if creating survey fails', async () => {

      surveyModel.createSurvey.mockRejectedValue(new Error('Database error'));

      await expect(
        surveyServices.createSurvey({
          title: 'Survey',
          questions: []
        })
      ).rejects.toThrow('Could not create survey');

    });

  });

  describe('updateSurvey', () => {

    it('should update survey successfully', async () => {

      const updatedSurvey = {
        rows: [{ id: 1, title: 'Updated Survey' }],
        rowCount: 1
      };

      surveyModel.updateSurvey.mockResolvedValue(updatedSurvey);
      questionModel.deleteQuestionsBySurvey.mockResolvedValue({});
      questionModel.createQuestion.mockResolvedValue({});

      const result = await surveyServices.updateSurvey(1, {
        title: 'Updated Survey',
        questions: []
      });

      expect(result).toEqual(updatedSurvey.rows[0]);
      expect(surveyModel.updateSurvey).toHaveBeenCalled();

    });

    it('should return null if survey not found', async () => {

      surveyModel.updateSurvey.mockResolvedValue({
        rows: [],
        rowCount: 0
      });

      const result = await surveyServices.updateSurvey(1, {});

      expect(result).toBeNull();

    });

  });

  describe('deleteSurvey', () => {

    it('should delete survey successfully', async () => {

      surveyModel.deleteSurvey.mockResolvedValue({
        rows: [{ id: 1 }]
      });

      const result = await surveyServices.deleteSurvey(1);

      expect(result).toEqual({ id: 1 });
      expect(surveyModel.deleteSurvey).toHaveBeenCalledWith(1);

    });

    it('should throw error if deleting survey fails', async () => {

      surveyModel.deleteSurvey.mockRejectedValue(new Error('Database error'));

      await expect(
        surveyServices.deleteSurvey(1)
      ).rejects.toThrow('Could not delete survey');

    });

  });

});
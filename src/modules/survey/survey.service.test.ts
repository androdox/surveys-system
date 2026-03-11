import * as surveyServices from './survey.service';
import * as surveyModel from './survey.model';
import * as questionModel from '../question/question.model';
import * as responseModel from '../response/response.model';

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

jest.mock('../response/response.model', () => ({
  deleteResponsesBySurvey: jest.fn(),
}));

describe('Survey Services', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('fetchAllSurveys', () => {
    it('should fetch surveys successfully', async () => {
      const mockSurveys = [
        {
          id: 'survey-uuid-1',
          title: 'Survey 1',
          description: 'Description 1',
          active: true,
        },
        {
          id: 'survey-uuid-2',
          title: 'Survey 2',
          description: 'Description 2',
          active: false,
        },
      ];

      const mockQuestions = [
        {
          id: 'question-uuid-1',
          surveyId: 'survey-uuid-1',
          text: 'Q1',
          type: 'TEXT',
          position: 1,
        },
      ];

      (surveyModel.getAllSurveys as jest.Mock).mockResolvedValue(mockSurveys);
      (questionModel.getQuestionsBySurvey as jest.Mock)
        .mockResolvedValueOnce(mockQuestions)
        .mockResolvedValueOnce([]);

      const result = await surveyServices.fetchAllSurveys();

      expect(result).toHaveLength(2);
      expect(result[0].questions).toEqual(mockQuestions);
      expect(surveyModel.getAllSurveys).toHaveBeenCalledTimes(1);
    });

    it('should throw error if fetching surveys fails', async () => {
      (surveyModel.getAllSurveys as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await expect(surveyServices.fetchAllSurveys()).rejects.toThrow(
        'Could not fetch surveys'
      );
    });
  });

  describe('createSurvey', () => {
    it('should create survey successfully', async () => {
      const surveyData = {
        title: 'Customer Survey',
        description: 'Feedback',
        questions: [{ text: 'How was service?', type: 'TEXT' as const }],
      };

      const createdSurvey = {
        id: 'survey-uuid-1',
        title: 'Customer Survey',
        description: 'Feedback',
        active: true,
      };

      (surveyModel.createSurvey as jest.Mock).mockResolvedValue(createdSurvey);
      (questionModel.createQuestion as jest.Mock).mockResolvedValue({});

      const result = await surveyServices.createSurvey(surveyData);

      expect(result).toEqual(createdSurvey);
      expect(surveyModel.createSurvey).toHaveBeenCalled();
      expect(questionModel.createQuestion).toHaveBeenCalled();
    });

    it('should throw error if creating survey fails', async () => {
      (surveyModel.createSurvey as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await expect(
        surveyServices.createSurvey({
          title: 'Survey',
          description: 'Desc',
          questions: [],
        })
      ).rejects.toThrow('Could not create survey');
    });
  });

  describe('updateSurvey', () => {
    it('should update survey successfully', async () => {
      const surveyId = 'survey-uuid-1';
      const surveyData = {
        title: 'Updated Survey',
        description: 'Updated Description',
        questions: [{ text: 'Q1', type: 'TEXT' as const }],
      };

      const updatedSurvey = {
        id: surveyId,
        title: 'Updated Survey',
        description: 'Updated Description',
        active: true,
      };

      (surveyModel.updateSurvey as jest.Mock).mockResolvedValue(updatedSurvey);
      (responseModel.deleteResponsesBySurvey as jest.Mock).mockResolvedValue(
        undefined
      );
      (questionModel.deleteQuestionsBySurvey as jest.Mock).mockResolvedValue(
        undefined
      );
      (questionModel.createQuestion as jest.Mock).mockResolvedValue({});

      const result = await surveyServices.updateSurvey(surveyId, surveyData);

      expect(result).toEqual(updatedSurvey);
      expect(responseModel.deleteResponsesBySurvey).toHaveBeenCalledWith(surveyId);
      expect(questionModel.deleteQuestionsBySurvey).toHaveBeenCalledWith(surveyId);
      expect(questionModel.createQuestion).toHaveBeenCalled();
    });

    it('should return null if survey not found', async () => {
      (surveyModel.updateSurvey as jest.Mock).mockResolvedValue(null);

      const result = await surveyServices.updateSurvey('survey-uuid-1', {
        title: 'Updated',
        description: 'Updated',
        questions: [],
      });

      expect(result).toBeNull();
    });

    it('should throw error if updating survey fails', async () => {
      (surveyModel.updateSurvey as jest.Mock).mockResolvedValue({
        id: 'survey-uuid-1',
        title: 'Updated',
        description: 'Updated',
        active: true,
      });
      (responseModel.deleteResponsesBySurvey as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await expect(
        surveyServices.updateSurvey('survey-uuid-1', {
          title: 'Updated',
          description: 'Updated',
          questions: [],
        })
      ).rejects.toThrow('Could not update survey');
    });
  });

  describe('deleteSurvey', () => {
    it('should delete survey successfully', async () => {
      const deletedSurvey = {
        id: 'survey-uuid-1',
        title: 'Deleted Survey',
        description: 'Deleted',
        active: true,
      };

      (surveyModel.deleteSurvey as jest.Mock).mockResolvedValue(deletedSurvey);

      const result = await surveyServices.deleteSurvey('survey-uuid-1');

      expect(result).toEqual(deletedSurvey);
      expect(surveyModel.deleteSurvey).toHaveBeenCalledWith('survey-uuid-1');
    });

    it('should throw error if deleting survey fails', async () => {
      (surveyModel.deleteSurvey as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await expect(surveyServices.deleteSurvey('survey-uuid-1')).rejects.toThrow(
        'Could not delete survey'
      );
    });
  });

  describe('toggleSurvey', () => {
    it('should toggle survey status successfully', async () => {
      const currentSurvey = {
        id: 'survey-uuid-1',
        title: 'Survey',
        description: 'Desc',
        active: true,
      };

      const toggledSurvey = {
        ...currentSurvey,
        active: false,
      };

      (surveyModel.getSurveyById as jest.Mock).mockResolvedValue(currentSurvey);
      (surveyModel.updateSurvey as jest.Mock).mockResolvedValue(toggledSurvey);

      const result = await surveyServices.toggleSurvey('survey-uuid-1');

      expect(result).toEqual(toggledSurvey);
      expect(surveyModel.updateSurvey).toHaveBeenCalled();
    });

    it('should return null if survey not found', async () => {
      (surveyModel.getSurveyById as jest.Mock).mockResolvedValue(null);

      const result = await surveyServices.toggleSurvey('survey-uuid-1');

      expect(result).toBeNull();
    });

    it('should throw error if toggling survey fails', async () => {
      (surveyModel.getSurveyById as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await expect(surveyServices.toggleSurvey('survey-uuid-1')).rejects.toThrow(
        'Could not toggle survey'
      );
    });
  });
});
import * as surveyModel from './survey.model';
import { db } from '../../db';

jest.mock('../../db', () => ({
  db: {
    query: jest.fn(),
  },
}));

describe('Survey Model', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createSurvey', () => {
    it('should create a survey successfully', async () => {
      const mockSurvey = {
        id: 'survey-uuid-1',
        title: 'Customer Satisfaction Survey',
        description: 'Please rate our service',
        active: true,
      };

      (db.query as jest.Mock).mockResolvedValue([mockSurvey]);

      const result = await surveyModel.createSurvey({
        title: 'Customer Satisfaction Survey',
        description: 'Please rate our service',
        active: true,
      });

      expect(result).toEqual(mockSurvey);
      expect(db.query).toHaveBeenCalledWith(
        `INSERT INTO surveys (title, description, active)
     VALUES ($1, $2, $3)
     RETURNING *`,
        ['Customer Satisfaction Survey', 'Please rate our service', true]
      );
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database error');
      (db.query as jest.Mock).mockRejectedValue(dbError);

      await expect(
        surveyModel.createSurvey({
          title: 'Test Survey',
          description: 'Test',
          active: true,
        })
      ).rejects.toThrow(dbError);
    });
  });

  describe('getAllSurveys', () => {
    it('should fetch all surveys successfully', async () => {
      const mockSurveys = [
        {
          id: 'survey-uuid-1',
          title: 'Survey 1',
          description: 'First survey',
          active: true,
        },
        {
          id: 'survey-uuid-2',
          title: 'Survey 2',
          description: 'Second survey',
          active: false,
        },
      ];

      (db.query as jest.Mock).mockResolvedValue(mockSurveys);

      const result = await surveyModel.getAllSurveys();

      expect(result).toEqual(mockSurveys);
      expect(db.query).toHaveBeenCalledWith(
        `SELECT id, title, description, active FROM surveys`
      );
    });

    it('should return empty array if no surveys found', async () => {
      (db.query as jest.Mock).mockResolvedValue([]);

      const result = await surveyModel.getAllSurveys();

      expect(result).toEqual([]);
    });
  });

  describe('getSurveyById', () => {
    it('should fetch survey by ID successfully', async () => {
      const mockSurvey = {
        id: 'survey-uuid-1',
        title: 'Customer Survey',
        description: 'Feedback survey',
        active: true,
      };

      (db.query as jest.Mock).mockResolvedValue([mockSurvey]);

      const result = await surveyModel.getSurveyById('survey-uuid-1');

      expect(result).toEqual(mockSurvey);
      expect(db.query).toHaveBeenCalledWith(
        `SELECT id, title, description, active
     FROM surveys
     WHERE id = $1`,
        ['survey-uuid-1']
      );
    });

    it('should return null if survey not found', async () => {
      (db.query as jest.Mock).mockResolvedValue([]);

      const result = await surveyModel.getSurveyById('survey-uuid-1');

      expect(result).toBeNull();
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database error');
      (db.query as jest.Mock).mockRejectedValue(dbError);

      await expect(
        surveyModel.getSurveyById('survey-uuid-1')
      ).rejects.toThrow(dbError);
    });
  });

  describe('updateSurvey', () => {
    it('should update a survey successfully', async () => {
      const mockUpdatedSurvey = {
        id: 'survey-uuid-1',
        title: 'Updated Survey',
        description: 'Updated description',
        active: false,
      };

      (db.query as jest.Mock).mockResolvedValue([mockUpdatedSurvey]);

      const result = await surveyModel.updateSurvey('survey-uuid-1', {
        title: 'Updated Survey',
        description: 'Updated description',
        active: false,
      });

      expect(result).toEqual(mockUpdatedSurvey);
      expect(db.query).toHaveBeenCalledWith(
        `UPDATE surveys
     SET title = $1,
         description = $2,
         active = $3
     WHERE id = $4
     RETURNING *`,
        ['Updated Survey', 'Updated description', false, 'survey-uuid-1']
      );
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database error');
      (db.query as jest.Mock).mockRejectedValue(dbError);

      await expect(
        surveyModel.updateSurvey('survey-uuid-1', {
          title: 'Test',
          description: 'Test',
          active: true,
        })
      ).rejects.toThrow(dbError);
    });
  });

  describe('deleteSurvey', () => {
    it('should delete a survey successfully', async () => {
      const mockDeletedSurvey = {
        id: 'survey-uuid-1',
        title: 'Deleted Survey',
        description: 'This survey was deleted',
        active: true,
      };

      (db.query as jest.Mock).mockResolvedValue([mockDeletedSurvey]);

      const result = await surveyModel.deleteSurvey('survey-uuid-1');

      expect(result).toEqual(mockDeletedSurvey);
      expect(db.query).toHaveBeenCalledWith(
        `DELETE FROM surveys
     WHERE id = $1
     RETURNING *`,
        ['survey-uuid-1']
      );
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database error');
      (db.query as jest.Mock).mockRejectedValue(dbError);

      await expect(
        surveyModel.deleteSurvey('survey-uuid-1')
      ).rejects.toThrow(dbError);
    });
  });
});

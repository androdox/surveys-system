import * as responseModel from './response.model';
import { db } from '../../db';

jest.mock('../../db', () => ({
  db: {
    query: jest.fn(),
  },
}));

describe('Response Model', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createResponse', () => {
    it('should create a response successfully', async () => {
      const mockResponse = {
        id: 'response-uuid-1',
        survey_id: 'survey-uuid-1',
        submitted_at: new Date('2026-03-11'),
      };

      (db.query as jest.Mock).mockResolvedValue([mockResponse]);

      const result = await responseModel.createResponse({
        survey_id: 'survey-uuid-1',
      });

      expect(result).toEqual(mockResponse);
      expect(db.query).toHaveBeenCalledWith(
        `INSERT INTO responses (survey_id)
     VALUES ($1)
     RETURNING *`,
        ['survey-uuid-1']
      );
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database error');
      (db.query as jest.Mock).mockRejectedValue(dbError);

      await expect(
        responseModel.createResponse({ survey_id: 'survey-uuid-1' })
      ).rejects.toThrow(dbError);
    });
  });

  describe('getResponsesBySurvey', () => {
    it('should fetch responses by survey ID successfully', async () => {
      const mockResponses = [
        {
          id: 'response-uuid-1',
          survey_id: 'survey-uuid-1',
          submitted_at: new Date('2026-03-10'),
        },
        {
          id: 'response-uuid-2',
          survey_id: 'survey-uuid-1',
          submitted_at: new Date('2026-03-11'),
        },
      ];

      (db.query as jest.Mock).mockResolvedValue(mockResponses);

      const result = await responseModel.getResponsesBySurvey('survey-uuid-1');

      expect(result).toEqual(mockResponses);
      expect(db.query).toHaveBeenCalledWith(
        `SELECT id, survey_id, submitted_at
     FROM responses
     WHERE survey_id = $1`,
        ['survey-uuid-1']
      );
    });

    it('should return empty array if no responses found', async () => {
      (db.query as jest.Mock).mockResolvedValue([]);

      const result = await responseModel.getResponsesBySurvey('survey-uuid-1');

      expect(result).toEqual([]);
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database error');
      (db.query as jest.Mock).mockRejectedValue(dbError);

      await expect(
        responseModel.getResponsesBySurvey('survey-uuid-1')
      ).rejects.toThrow(dbError);
    });
  });

  describe('deleteResponsesBySurvey', () => {
    it('should delete responses by survey ID', async () => {
      (db.query as jest.Mock).mockResolvedValue([]);

      await responseModel.deleteResponsesBySurvey('survey-uuid-1');

      expect(db.query).toHaveBeenCalledWith(
        `DELETE FROM responses
     WHERE survey_id = $1`,
        ['survey-uuid-1']
      );
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database error');
      (db.query as jest.Mock).mockRejectedValue(dbError);

      await expect(
        responseModel.deleteResponsesBySurvey('survey-uuid-1')
      ).rejects.toThrow(dbError);
    });
  });
});

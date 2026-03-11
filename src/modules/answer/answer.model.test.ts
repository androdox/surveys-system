import * as answerModel from './answer.model';
import { db } from '../../db';

jest.mock('../../db', () => ({
  db: {
    query: jest.fn(),
  },
}));

describe('Answer Model', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createAnswer', () => {
    it('should create an answer successfully', async () => {
      const mockAnswer = {
        id: 'uuid-123',
        response_id: 'response-uuid-1',
        question_id: 'question-uuid-1',
        value_text: 'Good service',
        value_number: null,
      };

      (db.query as jest.Mock).mockResolvedValue([mockAnswer]);

      const result = await answerModel.createAnswer({
        response_id: 'response-uuid-1',
        question_id: 'question-uuid-1',
        value_text: 'Good service',
      });

      expect(result).toEqual(mockAnswer);
      expect(db.query).toHaveBeenCalledWith(
        `INSERT INTO answers (response_id, question_id, value_text, value_number)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
        ['response-uuid-1', 'question-uuid-1', 'Good service', undefined]
      );
    });

    it('should create an answer with numeric value', async () => {
      const mockAnswer = {
        id: 'uuid-124',
        response_id: 'response-uuid-1',
        question_id: 'question-uuid-2',
        value_text: null,
        value_number: 8,
      };

      (db.query as jest.Mock).mockResolvedValue([mockAnswer]);

      const result = await answerModel.createAnswer({
        response_id: 'response-uuid-1',
        question_id: 'question-uuid-2',
        value_number: 8,
      });

      expect(result).toEqual(mockAnswer);
      expect(db.query).toHaveBeenCalled();
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database error');
      (db.query as jest.Mock).mockRejectedValue(dbError);

      await expect(
        answerModel.createAnswer({
          response_id: 'response-uuid-1',
          question_id: 'question-uuid-1',
          value_text: 'Test',
        })
      ).rejects.toThrow(dbError);
    });
  });

  describe('getAnswersByResponse', () => {
    it('should fetch answers by response ID successfully', async () => {
      const mockAnswers = [
        {
          id: 'answer-uuid-1',
          response_id: 'response-uuid-1',
          question_id: 'question-uuid-1',
          value_text: 'Good',
          value_number: null,
        },
        {
          id: 'answer-uuid-2',
          response_id: 'response-uuid-1',
          question_id: 'question-uuid-2',
          value_text: null,
          value_number: 5,
        },
      ];

      (db.query as jest.Mock).mockResolvedValue(mockAnswers);

      const result = await answerModel.getAnswersByResponse('response-uuid-1');

      expect(result).toEqual(mockAnswers);
      expect(db.query).toHaveBeenCalledWith(
        `SELECT id, response_id, question_id, value_text, value_number
     FROM answers
     WHERE response_id = $1`,
        ['response-uuid-1']
      );
    });

    it('should return empty array if no answers found', async () => {
      (db.query as jest.Mock).mockResolvedValue([]);

      const result = await answerModel.getAnswersByResponse('response-uuid-1');

      expect(result).toEqual([]);
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database error');
      (db.query as jest.Mock).mockRejectedValue(dbError);

      await expect(
        answerModel.getAnswersByResponse('response-uuid-1')
      ).rejects.toThrow(dbError);
    });
  });
});

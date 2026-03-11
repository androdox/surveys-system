import * as questionModel from './question.model';
import { db } from '../../db';

jest.mock('../../db', () => ({
  db: {
    query: jest.fn(),
  },
}));

describe('Question Model', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createQuestion', () => {
    it('should create a simple text question', async () => {
      const mockQuestion = {
        id: 'question-uuid-1',
        survey_id: 'survey-uuid-1',
        text: 'What is your feedback?',
        type: 'TEXT',
        position: 1,
      };

      (db.query as jest.Mock).mockResolvedValue([mockQuestion]);

      const result = await questionModel.createQuestion({
        survey_id: 'survey-uuid-1',
        text: 'What is your feedback?',
        type: 'TEXT',
        position: 1,
      });

      expect(result).toEqual(mockQuestion);
      expect(db.query).toHaveBeenCalledWith(
        `INSERT INTO questions (survey_id, text, type, position)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
        ['survey-uuid-1', 'What is your feedback?', 'TEXT', 1]
      );
    });

    it('should create a multiple choice question with options', async () => {
      const mockQuestion = {
        id: 'question-uuid-2',
        survey_id: 'survey-uuid-1',
        text: 'Choose an option',
        type: 'MULTIPLE',
        position: 2,
      };

      (db.query as jest.Mock)
        .mockResolvedValueOnce([mockQuestion])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce([]);

      const result = await questionModel.createQuestion({
        survey_id: 'survey-uuid-1',
        text: 'Choose an option',
        type: 'MULTIPLE',
        position: 2,
        options: ['Option A', 'Option B', 'Option C'],
      });

      expect(result).toEqual(mockQuestion);
      expect(db.query).toHaveBeenCalledTimes(4);
    });

    it('should create a rating question', async () => {
      const mockQuestion = {
        id: 'question-uuid-3',
        survey_id: 'survey-uuid-1',
        text: 'Rate your experience (1-5)',
        type: 'RATING',
        position: 3,
      };

      (db.query as jest.Mock).mockResolvedValue([mockQuestion]);

      const result = await questionModel.createQuestion({
        survey_id: 'survey-uuid-1',
        text: 'Rate your experience (1-5)',
        type: 'RATING',
        position: 3,
      });

      expect(result).toEqual(mockQuestion);
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database error');
      (db.query as jest.Mock).mockRejectedValue(dbError);

      await expect(
        questionModel.createQuestion({
          survey_id: 'survey-uuid-1',
          text: 'Test question',
          type: 'TEXT',
          position: 1,
        })
      ).rejects.toThrow(dbError);
    });
  });

  describe('getQuestionOptions', () => {
    it('should fetch question options successfully', async () => {
      const mockOptions = [
        {
          id: 'option-uuid-1',
          question_id: 'question-uuid-2',
          value: 'Option A',
          position: 1,
        },
        {
          id: 'option-uuid-2',
          question_id: 'question-uuid-2',
          value: 'Option B',
          position: 2,
        },
      ];

      (db.query as jest.Mock).mockResolvedValue(mockOptions);

      const result = await questionModel.getQuestionOptions('question-uuid-2');

      expect(result).toEqual(mockOptions);
      expect(db.query).toHaveBeenCalledWith(
        `SELECT id, question_id, value, position
     FROM question_options
     WHERE question_id = $1
     ORDER BY position`,
        ['question-uuid-2']
      );
    });

    it('should return empty array if no options found', async () => {
      (db.query as jest.Mock).mockResolvedValue([]);

      const result = await questionModel.getQuestionOptions('question-uuid-1');

      expect(result).toEqual([]);
    });
  });

  describe('getQuestionsBySurvey', () => {
    it('should fetch questions by survey ID', async () => {
      const mockQuestions = [
        {
          id: 'question-uuid-1',
          survey_id: 'survey-uuid-1',
          text: 'Text question',
          type: 'TEXT',
          position: 1,
        },
        {
          id: 'question-uuid-2',
          survey_id: 'survey-uuid-1',
          text: 'Multiple choice',
          type: 'MULTIPLE',
          position: 2,
        },
      ];

      (db.query as jest.Mock)
        .mockResolvedValueOnce(mockQuestions) // SELECT questions
        .mockResolvedValueOnce([ // getQuestionOptions for MULTIPLE question
          { id: 'opt-1', question_id: 'question-uuid-2', value: 'A', position: 1 },
        ]);

      const result = await questionModel.getQuestionsBySurvey('survey-uuid-1');

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual(mockQuestions[0]);
      expect(result[1].options).toContain('A');
    });

    it('should return empty array if no questions found', async () => {
      (db.query as jest.Mock).mockResolvedValueOnce([]);

      const result = await questionModel.getQuestionsBySurvey('survey-uuid-1');

      expect(result).toEqual([]);
    });
  });

  describe('deleteQuestionsBySurvey', () => {
    it('should delete questions by survey ID', async () => {
      (db.query as jest.Mock).mockResolvedValue([]);

      await questionModel.deleteQuestionsBySurvey('survey-uuid-1');

      expect(db.query).toHaveBeenCalledWith(
        `DELETE FROM questions
     WHERE survey_id = $1`,
        ['survey-uuid-1']
      );
    });

    it('should handle database errors', async () => {
      const dbError = new Error('Database error');
      (db.query as jest.Mock).mockRejectedValue(dbError);

      await expect(
        questionModel.deleteQuestionsBySurvey('survey-uuid-1')
      ).rejects.toThrow(dbError);
    });
  });
});

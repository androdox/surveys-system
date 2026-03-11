// src/index.ts
import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';

// Importa tus controladores y swagger specs
import { surveyController } from './modules/survey';
import { responseController } from './modules/response';

const app = express();
const port = 3000;

interface SurveyIdParam {
  surveyId: string;
}

app.use(express.json());

// Configuración de CORS
const allowedOrigins = ['http://localhost:3001'];
app.use(
  cors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('No permitido por CORS'));
      }
    },
    credentials: true,
  })
);

/*
========================
SURVEY ROUTES
========================
*/
app.get('/surveys', async (req: Request, res: Response) => {
  await surveyController.getSurveys(req, res);
});

app.post('/surveys', async (req: Request, res: Response) => {
  await surveyController.createSurvey(req, res);
});

app.put('/surveys/:id', async (req: Request, res: Response) => {
  await surveyController.updateSurvey(req, res);
});

app.delete('/surveys/:id', async (req: Request, res: Response) => {
  await surveyController.deleteSurvey(req, res);
});

app.patch('/surveys/:id/toggle', async (req: Request, res: Response) => {
  await surveyController.toggleSurvey(req, res);
});

/*
========================
RESPONSES ROUTES
========================
*/
app.post('/responses', async (req: Request, res: Response) => {
  await responseController.submitResponse(req, res);
});

app.get('/responses/:surveyId', async (req: Request<SurveyIdParam>, res: Response) => {
  await responseController.getResponsesBySurvey(req, res);
});

/*
========================
HEALTH CHECK
========================
*/
app.get('/', (req: Request, res: Response) => {
  res.json({ message: 'Survey API running' });
});

/*
========================
START SERVER
========================
*/
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
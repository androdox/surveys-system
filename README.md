# Surveys System

Un sistema de gestión de encuestas robusto construido con TypeScript, Express y PostgreSQL. Permite crear, administrar y responder encuestas con diferentes tipos de preguntas.

## 🎯 Características

- ✅ Crear encuestas con preguntas dinámicas
- ✅ Soporte para múltiples tipos de preguntas (TEXT, MULTIPLE, RATING)
- ✅ Opciones personalizables para preguntas de opción múltiple
- ✅ Recopilación de respuestas con validación
- ✅ Visualización de resultados por pregunta
- ✅ Suite completa de tests unitarios
- ✅ API RESTful documentada
- ✅ UUIDs para todos los IDs (seguridad y escalabilidad)

## 🏗️ Stack Tecnológico

### Backend
- **TypeScript** - Tipado estático
- **Express.js** - Framework web
- **PostgreSQL** - Base de datos relacional
- **Jest** - Testing framework
- **Node.js** - Runtime

### Frontend
- **React** - UI library
- **React Router** - Routing
- **Bootstrap** - Estilos

## 📦 Estructura de la Base de Datos

```
surveys (id UUID, title, description, active, created_at)
├── questions (id UUID, survey_id, text, type, position)
│   └── question_options (id UUID, question_id, value, position)
└── responses (id UUID, survey_id, submitted_at)
    └── answers (id UUID, response_id, question_id, value_text, value_number)
```

## 🚀 Instalación

### Requisitos
- Node.js 16+
- PostgreSQL 12+
- npm o yarn

### Pasos

1. **Clonar el repositorio**
```bash
git clone <url-repo>
cd surveys-system
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .envExample .env
```

Edita `.env` con tus credenciales de PostgreSQL:
```env
DB_USER=postgres
DB_HOST=localhost
DB_DATABASE=surveys_db
DB_PASSWORD=tu_contraseña
DB_PORT=5432
```

4. **Crear la base de datos**
```sql
CREATE DATABASE surveys_db;
```

5. **Ejecutar migraciones SQL**
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE surveys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  survey_id UUID NOT NULL,
  text TEXT NOT NULL,
  type VARCHAR(20) NOT NULL,
  position INTEGER NOT NULL,
  CONSTRAINT fk_survey FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE
);

CREATE TABLE question_options (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID NOT NULL,
  value TEXT NOT NULL,
  position INTEGER NOT NULL,
  CONSTRAINT fk_question_option FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

CREATE TABLE responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  survey_id UUID NOT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_response_survey FOREIGN KEY (survey_id) REFERENCES surveys(id) ON DELETE CASCADE
);

CREATE TABLE answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  response_id UUID NOT NULL,
  question_id UUID NOT NULL,
  value_text TEXT,
  value_number INTEGER,
  CONSTRAINT fk_answer_response FOREIGN KEY (response_id) REFERENCES responses(id) ON DELETE CASCADE,
  CONSTRAINT fk_answer_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);
```

## 💻 Uso

### Iniciar servidor de desarrollo
```bash
npm start
```

El servidor estará disponible en `http://localhost:3000`

### Correr tests
```bash
# Ejecutar tests una sola vez
npm test

# Modo watch (re-ejecutar al cambiar archivos)
npm run test:watch

# Con reporte de cobertura
npm run test:coverage
```

## 📡 API REST

### Encuestas

#### Crear una encuesta
```bash
POST /api/surveys
Content-Type: application/json

{
  "title": "Customer Satisfaction Survey",
  "description": "Please rate our service",
  "questions": [
    {
      "text": "How was your experience?",
      "type": "TEXT"
    },
    {
      "text": "Which product did you buy?",
      "type": "MULTIPLE",
      "options": ["Product A", "Product B", "Product C"]
    },
    {
      "text": "Rate us (1-5)",
      "type": "RATING"
    }
  ]
}
```

#### Obtener todas las encuestas
```bash
GET /api/surveys
```

#### Obtener una encuesta por ID
```bash
GET /api/surveys/:id
```

#### Actualizar una encuesta
```bash
PUT /api/surveys/:id
Content-Type: application/json

{
  "title": "Updated Title",
  "description": "Updated Description",
  "questions": [...]
}
```

#### Eliminar una encuesta
```bash
DELETE /api/surveys/:id
```

### Respuestas

#### Enviar una respuesta a una encuesta
```bash
POST /api/responses/submit
Content-Type: application/json

{
  "surveyId": "uuid-123",
  "answers": [
    {
      "questionId": "uuid-q1",
      "value": "Excellent service"
    },
    {
      "questionId": "uuid-q2",
      "value": "Product A"
    },
    {
      "questionId": "uuid-q3",
      "value": 5
    }
  ]
}
```

#### Obtener respuestas de una encuesta
```bash
GET /api/responses/:surveyId
```

Devuelve respuestas con sus respuestas individuales agrupadas.

## 📂 Estructura del Proyecto

```
src/
├── db.ts                          # Conexión a PostgreSQL
├── index.ts                       # Punto de entrada
├── types/
│   └── survey.ts                  # Tipos TypeScript
└── modules/
    ├── survey/
    │   ├── survey.model.ts
    │   ├── survey.service.ts
    │   ├── survey.controller.ts
    │   ├── *.test.ts
    │   └── index.ts
    ├── question/
    │   ├── question.model.ts
    │   └── *.test.ts
    ├── response/
    │   ├── response.model.ts
    │   ├── response.service.ts
    │   ├── response.controller.ts
    │   └── *.test.ts
    └── answer/
        ├── answer.model.ts
        └── *.test.ts
```

## 🧪 Testing

Suite completa con 40+ tests:
- ✅ **Models**: Testing de queries SQL
- ✅ **Services**: Testing de lógica de negocio  
- ✅ **Controllers**: Testing de endpoints HTTP

## 📝 Licencia

MIT - Libre para usar en proyectos personales y comerciales



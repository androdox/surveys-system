import 'dotenv/config';
import pkg from 'pg';
const { Client } = pkg;

type QueryParams = any[] | undefined;

class Database {
  private static instance: Database;
  private client: typeof Client.prototype;

  private constructor() {
    this.client = new Client({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_DATABASE,
      password: process.env.DB_PASSWORD,
      port: Number(process.env.DB_PORT),
    });

    console.log(`Conectando a la base de datos en host: ${this.client.host}`);

    this.client
      .connect()
      .then(() => console.log('Conectado a la base de datos'))
      .catch((err) => {
        console.error('Error de conexión a la base de datos', err.stack);
        process.exit(1);
      });
  }

  // Retornar la instancia única
  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  // Método para ejecutar consultas
  public async query<T = any>(queryText: string, params?: QueryParams): Promise<T[]> {
    try {
      const res = await this.client.query(queryText, params);
      return res.rows as T[];
    } catch (err: any) {
      console.error('Error al ejecutar la consulta', err.stack);
      throw new Error('Error al ejecutar la consulta');
    }
  }
}

// Exportamos la instancia única
export const db = Database.getInstance();
import 'reflect-metadata';
import express, { Application } from 'express';
import { initializeDatabase } from './database/connection.js';
import itemRoutes from './routes/item.routes.js';
import { errorHandler } from './middleware/errorHandler.middleware.js';
import { notFound } from './middleware/notFound.middleware.js';

const app: Application = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/items', itemRoutes);

app.use(notFound);
app.use(errorHandler);

const startServer = async (): Promise<void> => {
  try {
    await initializeDatabase();

    const listen = (port: number): void => {
      const server = app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
        console.log(`API Documentation:`);
        console.log(`GET    http://localhost:${port}/api/items`);
        console.log(`POST   http://localhost:${port}/api/items`);
        console.log(`GET    http://localhost:${port}/api/items/:id`);
        console.log(`PUT    http://localhost:${port}/api/items/:id`);
        console.log(`DELETE http://localhost:${port}/api/items/:id`);
      });

      server.on('error', (error: unknown) => {
        if (error && (error as { code?: string }).code === 'EADDRINUSE') {
          const nextPort = port + 1;
          console.warn(`Port ${port} in use. Trying ${nextPort}...`);
          listen(nextPort);
          return;
        }
        console.error('Failed to start server:', error);
        process.exit(1);
      });
    };

    listen(PORT);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();


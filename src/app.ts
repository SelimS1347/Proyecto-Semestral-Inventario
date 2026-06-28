import express from 'express';
import path from 'path';
import routes from './routes';
import { requestLogger } from './middleware/requestLogger';
import { AppError } from './errors/AppError';

const app = express();
const rutaPublic = path.join(path.resolve(import.meta.dir, '..'), 'public');

app.use(express.json());
app.use(requestLogger);
app.use(express.static(rutaPublic));

// Servicios web REST (respuestas en JSON)
app.use('/api', routes);

// Cualquier ruta que no sea /api sirve el frontend
app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(rutaPublic, 'index.html'));
});

// Manejo centralizado de errores
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
    }

    // Errores que vienen de los setters de las clases (validaciones POO)
    if (
        err.message.includes('no puede') ||
        err.message.includes('no es valido') ||
        err.message.includes('insuficiente') ||
        err.message.includes('obligatorio') ||
        err.message.includes('debe ser')
    ) {
        res.status(400).json({ error: err.message });
        return;
    }

    if (err.message.includes('no encontrado')) {
        res.status(404).json({ error: err.message });
        return;
    }

    console.error(err.stack);
    res.status(500).json({ error: 'Error interno del servidor' });
});

export default app;

import app from './app';
import { getDb, seedIfEmpty } from './config/db';

const PUERTO = Number(process.env.PORT) || 3000;

async function iniciarServidor() {
    try {
        await getDb();
        await seedIfEmpty();

        const servidor = app.listen(PUERTO, () => {
            console.log(`Server is running on http://localhost:${PUERTO}`);
        });

        servidor.on('error', (err: NodeJS.ErrnoException) => {
            if (err.code === 'EADDRINUSE') {
                console.error(
                    `\nEl puerto ${PUERTO} ya esta en uso.\n` +
                    `Prueba: lsof -ti :${PUERTO} | xargs kill -9\n` +
                    `O usa: PORT=3001 bun dev\n`
                );
            } else {
                console.error('Error al iniciar:', err.message);
            }
            process.exit(1);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

iniciarServidor();

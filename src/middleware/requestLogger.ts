import type { Request, Response, NextFunction } from 'express';

// Muestra en consola cada peticion que llega (util para demostrar concurrencia)
export function requestLogger(req: Request, _res: Response, next: NextFunction): void {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
}

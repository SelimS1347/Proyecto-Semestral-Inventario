import type { Request, Response, NextFunction, RequestHandler } from 'express';

// Evita poner try/catch en cada controlador, los errores van al handler global
export function asyncHandler(fn: RequestHandler): RequestHandler {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

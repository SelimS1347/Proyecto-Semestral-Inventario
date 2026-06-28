import type { Request, Response } from 'express';
import { ClientService } from '../services/ClientService';
import { asyncHandler } from '../middleware/asyncHandler';

const clientService = new ClientService();

export class ClientController {
    getAll = asyncHandler(async (_req: Request, res: Response) => {
        const clients = await clientService.getAllClients();
        res.json(clients);
    });

    getById = asyncHandler(async (req: Request, res: Response) => {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) {
            res.status(400).json({ error: 'ID invalido' });
            return;
        }
        const client = await clientService.getClientById(id);
        res.json(client);
    });

    create = asyncHandler(async (req: Request, res: Response) => {
        const { name, email } = req.body;
        if (!name || !email) {
            res.status(400).json({ error: 'Nombre y correo son obligatorios' });
            return;
        }
        const newClient = await clientService.createClient({ name, email });
        res.status(201).json(newClient);
    });
}

import type { Request, Response } from 'express';
import { SaleService } from '../services/SaleService';
import { asyncHandler } from '../middleware/asyncHandler';

const saleService = new SaleService();

export class SaleController {
    getAll = asyncHandler(async (_req: Request, res: Response) => {
        const sales = await saleService.getAllSales();
        res.json(sales);
    });

    getById = asyncHandler(async (req: Request, res: Response) => {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) {
            res.status(400).json({ error: 'ID invalido' });
            return;
        }
        const sale = await saleService.getSaleById(id);
        res.json(sale);
    });

    create = asyncHandler(async (req: Request, res: Response) => {
        const { clientId, items } = req.body;
        if (!clientId || !items || !Array.isArray(items)) {
            res.status(400).json({ error: 'clientId y la lista de productos son obligatorios' });
            return;
        }
        const newSale = await saleService.createSale(clientId, items);
        res.status(201).json(newSale);
    });
}

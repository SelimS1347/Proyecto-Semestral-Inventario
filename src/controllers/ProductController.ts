import type { Request, Response } from 'express';
import { ProductService } from '../services/ProductService';
import { asyncHandler } from '../middleware/asyncHandler';

const productService = new ProductService();

export class ProductController {
    getAll = asyncHandler(async (_req: Request, res: Response) => {
        const products = await productService.getAllProducts();
        res.json(products);
    });

    getById = asyncHandler(async (req: Request, res: Response) => {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) {
            res.status(400).json({ error: 'ID invalido' });
            return;
        }
        const product = await productService.getProductById(id);
        res.json(product);
    });

    create = asyncHandler(async (req: Request, res: Response) => {
        const { name, price, stock } = req.body;
        if (!name || price === undefined || stock === undefined) {
            res.status(400).json({ error: 'Nombre, precio y stock son obligatorios' });
            return;
        }
        const newProduct = await productService.createProduct({ name, price, stock });
        res.status(201).json(newProduct);
    });

    update = asyncHandler(async (req: Request, res: Response) => {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) {
            res.status(400).json({ error: 'ID invalido' });
            return;
        }
        const { name, price, stock } = req.body;
        const updatedProduct = await productService.updateProduct(id, { name, price, stock });
        res.json(updatedProduct);
    });

    delete = asyncHandler(async (req: Request, res: Response) => {
        const id = parseInt(req.params.id as string);
        if (isNaN(id)) {
            res.status(400).json({ error: 'ID invalido' });
            return;
        }
        await productService.deleteProduct(id);
        res.status(204).send();
    });
}

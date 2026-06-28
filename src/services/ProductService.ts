import { ProductRepository } from '../repositories/ProductRepository';
import { Product } from '../models/Product';
import { NotFoundError } from '../errors/AppError';
import type { IProduct } from '../interfaces';

export class ProductService {
    private repo = new ProductRepository();

    async getAllProducts(): Promise<IProduct[]> {
        const lista = await this.repo.findAll();
        return lista.map(p => p.toJSON());
    }

    async getProductById(id: number): Promise<IProduct> {
        const producto = await this.repo.findById(id);
        if (!producto) throw new NotFoundError('Producto');
        return producto.toJSON();
    }

    async createProduct(data: { name: string; price: number; stock: number }): Promise<IProduct> {
        const producto = new Product(data.name, data.price, data.stock);
        const creado = await this.repo.create(producto);
        return creado.toJSON();
    }

    async updateProduct(id: number, data: { name?: string; price?: number; stock?: number }): Promise<IProduct> {
        const producto = await this.repo.findById(id);
        if (!producto) throw new NotFoundError('Producto');

        if (data.name !== undefined) producto.name = data.name;
        if (data.price !== undefined) producto.price = data.price;
        if (data.stock !== undefined) producto.stock = data.stock;

        await this.repo.update(producto);
        return producto.toJSON();
    }

    async deleteProduct(id: number): Promise<void> {
        const producto = await this.repo.findById(id);
        if (!producto) throw new NotFoundError('Producto');
        await this.repo.delete(id);
    }
}

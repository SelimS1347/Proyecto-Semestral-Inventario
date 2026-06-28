import { getDb } from '../config/db';
import { Product } from '../models/Product';
import type { IProduct } from '../interfaces';
import type { IProductRepository } from '../interfaces/repositories';

export class ProductRepository implements IProductRepository {
    async findAll(): Promise<Product[]> {
        const db = await getDb();
        const rows = await db.all<IProduct[]>('SELECT * FROM products ORDER BY name');
        return rows.map(row => new Product(row.name, row.price, row.stock, row.id));
    }

    async findById(id: number): Promise<Product | null> {
        const db = await getDb();
        const row = await db.get<IProduct>('SELECT * FROM products WHERE id = ?', [id]);
        if (!row) return null;
        return new Product(row.name, row.price, row.stock, row.id);
    }

    async findLowStock(threshold: number = 5): Promise<Product[]> {
        const db = await getDb();
        const rows = await db.all<IProduct[]>(
            'SELECT * FROM products WHERE stock <= ? AND stock >= 0 ORDER BY stock ASC',
            [threshold]
        );
        return rows.map(row => new Product(row.name, row.price, row.stock, row.id));
    }

    async create(product: Product): Promise<Product> {
        const db = await getDb();
        const result = await db.run(
            'INSERT INTO products (name, price, stock) VALUES (?, ?, ?)',
            [product.name, product.price, product.stock]
        );
        product.id = result.lastID;
        return product;
    }

    async update(product: Product): Promise<void> {
        const db = await getDb();
        await db.run(
            'UPDATE products SET name = ?, price = ?, stock = ? WHERE id = ?',
            [product.name, product.price, product.stock, product.id]
        );
    }

    async delete(id: number): Promise<void> {
        const db = await getDb();
        await db.run('DELETE FROM products WHERE id = ?', [id]);
    }
}

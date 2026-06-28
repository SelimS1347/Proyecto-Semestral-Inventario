import { getDb } from '../config/db';
import { Sale, SaleItem } from '../models/Sale';
import { ValidationError } from '../errors/AppError';
import type { ISaleRepository } from '../interfaces/repositories';

// Evita mezclar transacciones cuando llegan varias ventas al mismo tiempo
let colaVentas: Promise<unknown> = Promise.resolve();

export class SaleRepository implements ISaleRepository {

    // Convierte filas de la BD en un objeto Sale con sus items
    private async armarVentaDesdeDb(fila: Record<string, unknown>): Promise<Sale> {
        const db = await getDb();
        const venta = new Sale(
            fila.client_id as number,
            fila.date as string,
            fila.total as number,
            [],
            fila.id as number
        );

        const filasItems = await db.all(
            'SELECT * FROM sale_items WHERE sale_id = ?',
            [venta.id]
        );

        for (const filaItem of filasItems) {
            venta.addItem(new SaleItem(
                filaItem.product_id,
                filaItem.quantity,
                filaItem.price,
                filaItem.sale_id,
                filaItem.id
            ));
        }

        return venta;
    }

    async findAll(): Promise<Sale[]> {
        const db = await getDb();
        const filas = await db.all('SELECT * FROM sales ORDER BY date DESC');
        const ventas: Sale[] = [];

        for (const fila of filas) {
            ventas.push(await this.armarVentaDesdeDb(fila));
        }
        return ventas;
    }

    async findById(id: number): Promise<Sale | null> {
        const db = await getDb();
        const fila = await db.get('SELECT * FROM sales WHERE id = ?', [id]);
        if (!fila) return null;
        return this.armarVentaDesdeDb(fila);
    }

    /**
     * Parte mas importante para concurrencia:
     * Usa BEGIN IMMEDIATE para bloquear la BD mientras se valida stock,
     * se descuenta inventario y se guarda la venta. Si algo falla, hace ROLLBACK.
     */
    async crearConTransaccion(venta: Sale): Promise<Sale> {
        const procesar = () => this.ejecutarTransaccion(venta);
        const operacion = colaVentas.then(procesar, procesar);
        colaVentas = operacion.catch(() => undefined);
        return operacion;
    }

    private async ejecutarTransaccion(venta: Sale): Promise<Sale> {
        const db = await getDb();

        await db.run('BEGIN IMMEDIATE');

        try {
            for (const item of venta.items) {
                const producto = await db.get<{ stock: number; name: string }>(
                    'SELECT stock, name FROM products WHERE id = ?',
                    [item.productId]
                );

                if (!producto) {
                    throw new ValidationError(`Producto con ID ${item.productId} no encontrado`);
                }

                if (producto.stock < item.quantity) {
                    throw new ValidationError(`Stock insuficiente para el producto ${producto.name}`);
                }

                await db.run(
                    'UPDATE products SET stock = stock - ? WHERE id = ?',
                    [item.quantity, item.productId]
                );
            }

            const resultado = await db.run(
                'INSERT INTO sales (client_id, date, total) VALUES (?, ?, ?)',
                [venta.clientId, venta.date, venta.total]
            );

            venta.id = resultado.lastID;

            for (const item of venta.items) {
                await db.run(
                    'INSERT INTO sale_items (sale_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
                    [venta.id, item.productId, item.quantity, item.price]
                );
                item.saleId = venta.id;
            }

            await db.run('COMMIT');
            return venta;
        } catch (error) {
            await db.run('ROLLBACK');
            throw error;
        }
    }
}

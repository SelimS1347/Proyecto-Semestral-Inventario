import request from 'supertest';
import app from '../../src/app';
import { getDb } from '../../src/config/db';
import fs from 'fs';
import path from 'path';

/**
 * Prueba de concurrencia: múltiples ventas simultáneas sobre el mismo producto
 * con stock limitado. El stock final nunca debe ser negativo.
 */
describe('Concurrencia en Ventas', () => {
    beforeAll(async () => {
        const db = await getDb();
        await db.exec('DROP TABLE IF EXISTS sale_items;');
        await db.exec('DROP TABLE IF EXISTS sales;');
        await db.exec('DROP TABLE IF EXISTS products;');
        await db.exec('DROP TABLE IF EXISTS clients;');

        const schema = fs.readFileSync(
            path.join(path.resolve(import.meta.dir, '../..'), 'db/schema.sql'),
            'utf8'
        );
        await db.exec(schema);
    });

    it('should handle concurrent sale requests without overselling stock', async () => {
        const clientRes = await request(app)
            .post('/api/clients')
            .send({ name: 'Concurrent Client', email: 'conc@test.com' });
        const productRes = await request(app)
            .post('/api/products')
            .send({ name: 'Limited Item', price: 10, stock: 3 });

        const clientId = clientRes.body.id;
        const productId = productRes.body.id;
        const initialStock = 3;

        const promises = Array.from({ length: 5 }, () =>
            request(app).post('/api/sales').send({
                clientId,
                items: [{ productId, quantity: 1 }]
            })
        );

        const results = await Promise.all(promises);
        const successes = results.filter(r => r.status === 201);
        const failures = results.filter(r => r.status === 400);

        // Invariante principal: nunca vender más unidades de las disponibles
        expect(successes.length).toBeLessThanOrEqual(initialStock);
        expect(successes.length + failures.length).toBe(5);
        expect(successes.length).toBeGreaterThanOrEqual(1);

        const finalProduct = await request(app).get(`/api/products/${productId}`);
        expect(finalProduct.body.stock).toBeGreaterThanOrEqual(0);
        expect(finalProduct.body.stock).toBe(initialStock - successes.length);
    });
});

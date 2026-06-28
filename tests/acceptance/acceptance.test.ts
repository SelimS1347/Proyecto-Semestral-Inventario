import request from 'supertest';
import app from '../../src/app';
import { getDb } from '../../src/config/db';
import fs from 'fs';
import path from 'path';

/**
 * Pruebas de aceptación (UAT): validan flujos completos del negocio
 * desde la perspectiva del usuario final / QA.
 */
describe('Pruebas de Aceptación (UAT)', () => {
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

    it('Flujo feliz: crear cliente, producto y venta con descuento de stock', async () => {
        const clientRes = await request(app)
            .post('/api/clients')
            .send({ name: 'Ana López', email: 'ana.lopez@example.com' });
        expect(clientRes.status).toBe(201);

        const productRes = await request(app)
            .post('/api/products')
            .send({ name: 'Tablet', price: 500, stock: 10 });
        expect(productRes.status).toBe(201);

        const saleRes = await request(app)
            .post('/api/sales')
            .send({
                clientId: clientRes.body.id,
                items: [{ productId: productRes.body.id, quantity: 2 }]
            });
        expect(saleRes.status).toBe(201);
        expect(saleRes.body.total).toBe(1000);

        const salesList = await request(app).get('/api/sales');
        expect(salesList.body.some((s: { id: number }) => s.id === saleRes.body.id)).toBe(true);

        const productCheck = await request(app).get(`/api/products/${productRes.body.id}`);
        expect(productCheck.body.stock).toBe(8);
    });

    it('Registro inválido: rechaza email con formato incorrecto', async () => {
        const res = await request(app)
            .post('/api/clients')
            .send({ name: 'Usuario Inválido', email: 'correo-falso' });
        expect(res.status).toBe(400);
    });

    it('Sobregiro de stock: impide venta cuando no hay inventario', async () => {
        const clientRes = await request(app)
            .post('/api/clients')
            .send({ name: 'Carlos Ruiz', email: 'carlos@example.com' });

        const productRes = await request(app)
            .post('/api/products')
            .send({ name: 'Auriculares', price: 50, stock: 0 });

        const saleRes = await request(app)
            .post('/api/sales')
            .send({
                clientId: clientRes.body.id,
                items: [{ productId: productRes.body.id, quantity: 1 }]
            });
        expect(saleRes.status).toBe(400);
        expect(saleRes.body.error).toMatch(/stock/i);
    });

    it('Frontend accesible: la página principal responde correctamente', async () => {
        const res = await request(app).get('/');
        expect(res.status).toBe(200);
        expect(res.text).toContain('InventarioPro');
    });

    it('Dashboard stats: retorna estadísticas agregadas', async () => {
        const res = await request(app).get('/api/stats/dashboard');
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('totalProducts');
        expect(res.body).toHaveProperty('totalRevenue');
        expect(res.body).toHaveProperty('lowStockProducts');
    });

    it('Health check: API responde estado ok', async () => {
        const res = await request(app).get('/api/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
    });
});

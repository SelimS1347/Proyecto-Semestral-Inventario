import request from 'supertest';
import app from '../../src/app';
import { getDb } from '../../src/config/db';
import fs from 'fs';
import path from 'path';

let server: any;

beforeAll(async () => {
    // Re-initialize a test database in memory if possible, 
    // but here we just reset the schema for simplicity
    const db = await getDb();
    
    // Drop existing tables
    await db.exec('DROP TABLE IF EXISTS sale_items;');
    await db.exec('DROP TABLE IF EXISTS sales;');
    await db.exec('DROP TABLE IF EXISTS products;');
    await db.exec('DROP TABLE IF EXISTS clients;');

    // Re-create schema
    const schemaPath = path.resolve(__dirname, '../../db/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await db.exec(schema);

    // Start server for tests
    server = app.listen(4000);
});

afterAll(async () => {
    server.close();
});

describe('Sales API (Integration Tests)', () => {
    let clientId: number;
    let productId: number;

    it('should create a client', async () => {
        const res = await request(app)
            .post('/api/clients')
            .send({ name: 'Test Client', email: 'test@client.com' });
        
        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('id');
        clientId = res.body.id;
    });

    it('should create a product', async () => {
        const res = await request(app)
            .post('/api/products')
            .send({ name: 'Test Product', price: 100, stock: 10 });
        
        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('id');
        productId = res.body.id;
    });

    it('should create a sale and deduct stock', async () => {
        const res = await request(app)
            .post('/api/sales')
            .send({
                clientId: clientId,
                items: [
                    { productId: productId, quantity: 2 }
                ]
            });
        
        expect(res.status).toBe(201);
        expect(res.body.total).toBe(200);

        // Verify stock was deducted
        const productRes = await request(app).get(`/api/products/${productId}`);
        expect(productRes.body.stock).toBe(8); // 10 - 2
    });

    it('should fail to create a sale if not enough stock', async () => {
        const res = await request(app)
            .post('/api/sales')
            .send({
                clientId: clientId,
                items: [
                    { productId: productId, quantity: 100 }
                ]
            });
        
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/Stock insuficiente/);
    });
});

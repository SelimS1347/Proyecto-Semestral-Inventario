import { getDb } from '../config/db';
import { Client } from '../models/Client';
import type { IClient } from '../interfaces';
import type { IClientRepository } from '../interfaces/repositories';

export class ClientRepository implements IClientRepository {
    async findAll(): Promise<Client[]> {
        const db = await getDb();
        const rows = await db.all<IClient[]>('SELECT * FROM clients ORDER BY name');
        return rows.map(row => new Client(row.name, row.email, row.id));
    }

    async findById(id: number): Promise<Client | null> {
        const db = await getDb();
        const row = await db.get<IClient>('SELECT * FROM clients WHERE id = ?', [id]);
        if (!row) return null;
        return new Client(row.name, row.email, row.id);
    }

    async create(client: Client): Promise<Client> {
        const db = await getDb();
        const result = await db.run(
            'INSERT INTO clients (name, email) VALUES (?, ?)',
            [client.name, client.email]
        );
        client.id = result.lastID;
        return client;
    }
}

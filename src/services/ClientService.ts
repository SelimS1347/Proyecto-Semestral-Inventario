import { ClientRepository } from '../repositories/ClientRepository';
import { Client } from '../models/Client';
import { NotFoundError } from '../errors/AppError';
import type { IClient } from '../interfaces';

export class ClientService {
    private repo = new ClientRepository();

    async getAllClients(): Promise<IClient[]> {
        const lista = await this.repo.findAll();
        return lista.map(c => c.toJSON());
    }

    async getClientById(id: number): Promise<IClient> {
        const cliente = await this.repo.findById(id);
        if (!cliente) throw new NotFoundError('Cliente');
        return cliente.toJSON();
    }

    async createClient(data: { name: string; email: string }): Promise<IClient> {
        const cliente = new Client(data.name, data.email);
        const creado = await this.repo.create(cliente);
        return creado.toJSON();
    }
}

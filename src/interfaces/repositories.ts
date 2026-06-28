import type { Product } from '../models/Product';
import type { Client } from '../models/Client';
import type { Sale } from '../models/Sale';

// Interfaces de los repositorios (visto en clase: contrato entre capas)
export interface IProductRepository {
    findAll(): Promise<Product[]>;
    findById(id: number): Promise<Product | null>;
    create(product: Product): Promise<Product>;
    update(product: Product): Promise<void>;
    delete(id: number): Promise<void>;
}

export interface IClientRepository {
    findAll(): Promise<Client[]>;
    findById(id: number): Promise<Client | null>;
    create(client: Client): Promise<Client>;
}

export interface ISaleRepository {
    findAll(): Promise<Sale[]>;
    findById(id: number): Promise<Sale | null>;
    crearConTransaccion(sale: Sale): Promise<Sale>;
}

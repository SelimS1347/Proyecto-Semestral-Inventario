import { ProductRepository } from '../repositories/ProductRepository';
import { ClientRepository } from '../repositories/ClientRepository';
import { SaleRepository } from '../repositories/SaleRepository';
import { Sale, SaleItem } from '../models/Sale';
import { NotFoundError, ValidationError } from '../errors/AppError';
import type { ISale } from '../interfaces';

export class SaleService {
    private repoVentas = new SaleRepository();
    private repoProductos = new ProductRepository();
    private repoClientes = new ClientRepository();

    async getAllSales(): Promise<ISale[]> {
        const ventas = await this.repoVentas.findAll();
        return ventas.map(v => v.toJSON());
    }

    async getSaleById(id: number): Promise<ISale> {
        const venta = await this.repoVentas.findById(id);
        if (!venta) throw new NotFoundError('Venta');
        return venta.toJSON();
    }

    async createSale(clientId: number, items: { productId: number; quantity: number }[]): Promise<ISale> {
        const cliente = await this.repoClientes.findById(clientId);
        if (!cliente) throw new NotFoundError('Cliente');

        if (items.length === 0) throw new ValidationError('La venta debe tener al menos un producto');

        const itemsVenta: SaleItem[] = [];

        // Validar que los productos existan antes de armar la venta
        for (const dato of items) {
            if (dato.quantity <= 0) {
                throw new ValidationError('La cantidad debe ser mayor a cero');
            }

            const producto = await this.repoProductos.findById(dato.productId);
            if (!producto) throw new NotFoundError(`Producto con ID ${dato.productId}`);

            itemsVenta.push(new SaleItem(producto.id as number, dato.quantity, producto.price));
        }

        const venta = new Sale(clientId, new Date().toISOString(), 0, itemsVenta);
        venta.calcularTotal();

        // El descuento de stock se hace dentro de la transaccion del repositorio
        const ventaCreada = await this.repoVentas.crearConTransaccion(venta);
        return ventaCreada.toJSON();
    }
}

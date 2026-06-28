import { ProductRepository } from '../repositories/ProductRepository';
import { ClientRepository } from '../repositories/ClientRepository';
import { SaleRepository } from '../repositories/SaleRepository';
import type { IProduct, ISale } from '../interfaces';

export interface EstadisticasDashboard {
    totalProducts: number;
    totalClients: number;
    totalSales: number;
    totalRevenue: number;
    lowStockProducts: IProduct[];
    recentSales: ISale[];
}

export class DashboardService {
    private repoProductos = new ProductRepository();
    private repoClientes = new ClientRepository();
    private repoVentas = new SaleRepository();

    async getStats(): Promise<EstadisticasDashboard> {
        // Promise.all para consultar en paralelo (concurrencia)
        const [productos, clientes, ventas] = await Promise.all([
            this.repoProductos.findAll(),
            this.repoClientes.findAll(),
            this.repoVentas.findAll()
        ]);

        const stockBajo = (await this.repoProductos.findLowStock(5))
            .map(p => p.toJSON());

        const ingresos = ventas.reduce((suma, v) => suma + v.total, 0);

        return {
            totalProducts: productos.length,
            totalClients: clientes.length,
            totalSales: ventas.length,
            totalRevenue: ingresos,
            lowStockProducts: stockBajo,
            recentSales: ventas.slice(0, 5).map(v => v.toJSON())
        };
    }
}

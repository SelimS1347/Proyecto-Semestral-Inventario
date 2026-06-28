import { Sale, SaleItem } from '../../src/models/Sale';

describe('Sale Model (Unit Tests)', () => {
    it('should calculate total correctly', () => {
        const items = [
            new SaleItem(1, 2, 100),
            new SaleItem(2, 1, 50)
        ];
        const sale = new Sale(1, new Date().toISOString(), 0, items);
        sale.calculateTotal();
        expect(sale.total).toBe(250);
    });

    it('should add items via addItem', () => {
        const sale = new Sale(1, new Date().toISOString());
        sale.addItem(new SaleItem(1, 3, 25));
        expect(sale.items).toHaveLength(1);
        expect(sale.items[0].quantity).toBe(3);
    });

    it('should serialize to JSON with items', () => {
        const sale = new Sale(1, '2026-01-01T00:00:00Z', 100, [
            new SaleItem(1, 1, 100, 1, 1)
        ], 1);
        const json = sale.toJSON();
        expect(json.clientId).toBe(1);
        expect(json.total).toBe(100);
        expect(json.items).toHaveLength(1);
    });
});

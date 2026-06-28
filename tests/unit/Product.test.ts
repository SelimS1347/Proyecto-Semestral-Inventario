import { Product } from '../../src/models/Product';

describe('Product Model (Unit Tests)', () => {
    it('should create a valid product', () => {
        const product = new Product("Laptop", 1000, 5);
        expect(product.name).toBe("Laptop");
        expect(product.price).toBe(1000);
        expect(product.stock).toBe(5);
    });

    it('should throw an error for negative price', () => {
        expect(() => {
            new Product("Laptop", -10, 5);
        }).toThrow('El precio no puede ser negativo');
    });

    it('should throw an error for negative stock', () => {
        expect(() => {
            new Product("Laptop", 1000, -5);
        }).toThrow('El stock no puede ser negativo');
    });

    it('should throw an error for empty name', () => {
        expect(() => {
            new Product("   ", 1000, 5);
        }).toThrow('El nombre no puede estar vacio');
    });

    it('should correctly set and get values after initialization', () => {
        const product = new Product("Laptop", 1000, 5);
        product.stock = 10;
        product.price = 1200;
        
        expect(product.stock).toBe(10);
        expect(product.price).toBe(1200);
    });
});

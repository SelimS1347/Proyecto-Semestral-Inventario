import type { IProduct } from '../interfaces';

// Modelo Producto con encapsulamiento (#atributos privados)
export class Product implements IProduct {
    #id?: number;
    #nombre!: string;
    #precio!: number;
    #stock!: number;

    constructor(nombre: string, precio: number, stock: number, id?: number) {
        this.name = nombre;
        this.price = precio;
        this.stock = stock;
        this.#id = id;
    }

    get id(): number | undefined { return this.#id; }
    set id(val: number | undefined) { this.#id = val; }

    get name(): string { return this.#nombre; }
    set name(val: string) {
        if (!val.trim()) throw new Error('El nombre no puede estar vacio');
        this.#nombre = val;
    }

    get price(): number { return this.#precio; }
    set price(val: number) {
        // Validacion en el setter (encapsulamiento POO)
        if (val < 0) throw new Error('El precio no puede ser negativo');
        this.#precio = val;
    }

    get stock(): number { return this.#stock; }
    set stock(val: number) {
        if (val < 0) throw new Error('El stock no puede ser negativo');
        this.#stock = val;
    }

    public toJSON(): IProduct {
        return {
            id: this.#id,
            name: this.#nombre,
            price: this.#precio,
            stock: this.#stock
        };
    }
}

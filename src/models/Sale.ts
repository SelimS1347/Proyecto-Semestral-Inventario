import { ISale, ISaleItem } from '../interfaces';

export class SaleItem implements ISaleItem {
    #id?: number;
    #saleId?: number;
    #productId: number;
    #cantidad: number;
    #precio: number;

    constructor(productId: number, cantidad: number, precio: number, saleId?: number, id?: number) {
        this.#productId = productId;
        this.#cantidad = cantidad;
        this.#precio = precio;
        this.#saleId = saleId;
        this.#id = id;
    }

    get id(): number | undefined { return this.#id; }
    get saleId(): number | undefined { return this.#saleId; }
    get productId(): number { return this.#productId; }
    get quantity(): number { return this.#cantidad; }
    get price(): number { return this.#precio; }
    set saleId(val: number | undefined) { this.#saleId = val; }

    public toJSON(): ISaleItem {
        return {
            id: this.#id,
            saleId: this.#saleId,
            productId: this.#productId,
            quantity: this.#cantidad,
            price: this.#precio
        };
    }
}

export class Sale implements ISale {
    #id?: number;
    #clientId: number;
    #fecha: string;
    #total: number;
    #items: SaleItem[];

    constructor(clientId: number, fecha: string, total: number = 0, items: SaleItem[] = [], id?: number) {
        this.#clientId = clientId;
        this.#fecha = fecha;
        this.#total = total;
        this.#items = items;
        this.#id = id;
    }

    get id(): number | undefined { return this.#id; }
    set id(val: number | undefined) { this.#id = val; }
    get clientId(): number { return this.#clientId; }
    get date(): string { return this.#fecha; }
    get total(): number { return this.#total; }
    set total(val: number) { this.#total = val; }
    get items(): SaleItem[] { return this.#items; }

    public addItem(item: SaleItem) {
        this.#items.push(item);
    }

    // Suma el total de todos los items de la venta
    public calcularTotal() {
        this.#total = this.#items.reduce((suma, item) => suma + (item.price * item.quantity), 0);
    }

    // Alias para no romper llamadas existentes
    public calculateTotal() {
        this.calcularTotal();
    }

    public toJSON(): ISale {
        return {
            id: this.#id,
            clientId: this.#clientId,
            date: this.#fecha,
            total: this.#total,
            items: this.#items.map(item => item.toJSON())
        };
    }
}

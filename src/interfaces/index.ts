export interface IProduct {
    id?: number;
    name: string;
    price: number;
    stock: number;
}

export interface IClient {
    id?: number;
    name: string;
    email: string;
}

export interface ISaleItem {
    id?: number;
    saleId?: number;
    productId: number;
    quantity: number;
    price: number;
}

export interface ISale {
    id?: number;
    clientId: number;
    date: string;
    total: number;
    items?: ISaleItem[];
}

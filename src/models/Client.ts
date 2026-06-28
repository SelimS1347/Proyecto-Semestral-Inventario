import type { IClient } from '../interfaces';

export class Client implements IClient {
    #id?: number;
    #nombre!: string;
    #email!: string;

    constructor(nombre: string, email: string, id?: number) {
        this.name = nombre;
        this.email = email;
        this.#id = id;
    }

    get id(): number | undefined { return this.#id; }
    set id(val: number | undefined) { this.#id = val; }

    get name(): string { return this.#nombre; }
    set name(val: string) {
        if (!val.trim()) throw new Error('El nombre no puede estar vacio');
        this.#nombre = val;
    }

    get email(): string { return this.#email; }
    set email(val: string) {
        const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!regexEmail.test(val)) throw new Error('El formato del correo no es valido');
        this.#email = val;
    }

    public toJSON(): IClient {
        return { id: this.#id, name: this.#nombre, email: this.#email };
    }
}

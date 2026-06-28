import { Client } from '../../src/models/Client';

describe('Client Model (Unit Tests)', () => {
    it('should create a valid client', () => {
        const client = new Client('Ana López', 'ana@example.com');
        expect(client.name).toBe('Ana López');
        expect(client.email).toBe('ana@example.com');
    });

    it('should throw an error for invalid email', () => {
        expect(() => new Client('Test', 'correo-invalido')).toThrow('El formato del correo no es valido');
    });

    it('should throw an error for empty name', () => {
        expect(() => new Client('   ', 'test@example.com')).toThrow('El nombre no puede estar vacio');
    });

    it('should serialize to JSON correctly', () => {
        const client = new Client('Carlos', 'carlos@example.com', 1);
        expect(client.toJSON()).toEqual({ id: 1, name: 'Carlos', email: 'carlos@example.com' });
    });
});

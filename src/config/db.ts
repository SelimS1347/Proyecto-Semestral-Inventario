import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';
import fs from 'fs';

let db: Database | null = null;
const rutaProyecto = path.resolve(import.meta.dir, '../..');

export async function getDb(): Promise<Database> {
    if (db) return db;

    const rutaDb = path.join(rutaProyecto, 'database.sqlite');

    db = await open({
        filename: rutaDb,
        driver: sqlite3.Database
    });

    // Configuracion para que aguante varias peticiones a la vez (tema de concurrencia)
    await db.exec('PRAGMA journal_mode = WAL;');
    await db.exec('PRAGMA foreign_keys = ON;');
    await db.exec('PRAGMA busy_timeout = 5000;');

    const rutaSchema = path.join(rutaProyecto, 'db/schema.sql');
    if (fs.existsSync(rutaSchema)) {
        const schema = fs.readFileSync(rutaSchema, 'utf8');
        await db.exec(schema);
    }

    return db;
}

export async function seedDb(): Promise<void> {
    const database = await getDb();
    const rutaSeed = path.join(rutaProyecto, 'db/seed.sql');
    if (fs.existsSync(rutaSeed)) {
        const seed = fs.readFileSync(rutaSeed, 'utf8');
        await database.exec(seed);
    }
}

// Si no hay productos, inserta los datos de ejemplo del seed.sql
export async function seedIfEmpty(): Promise<void> {
    const database = await getDb();
    const fila = await database.get<{ count: number }>('SELECT COUNT(*) as count FROM products');
    if (fila && fila.count === 0) {
        await seedDb();
        console.log('Base de datos inicializada con datos de ejemplo.');
    }
}

# Descripción Técnica del Sistema

## Justificación

Elegí un **Sistema de Gestión de Inventario y Ventas** porque es un caso práctico que se entiende fácil y permite aplicar casi todos los temas de POO: clases, interfaces, encapsulamiento, capas y servicios web.

No usé un ORM a propósito. Preferí mapear yo mismo las filas de SQLite a objetos con el patrón **Repository**, así las clases del dominio (`Product`, `Client`, `Sale`) controlan sus propias reglas.

## Arquitectura (capas)

```
Frontend (HTML/JS) -> Controladores -> Servicios -> Repositorios -> SQLite
                              ↓
                         JSON (REST)
```

1. **Modelos** (`src/models/`): Clases con atributos privados `#` y getters/setters con validación.
2. **Interfaces** (`src/interfaces/`): Contratos `IProduct`, `IClient`, etc. y de repositorios.
3. **Repositorios** (`src/repositories/`): Única capa que ejecuta SQL.
4. **Servicios** (`src/services/`): Reglas de negocio (ej. validar cliente antes de vender).
5. **Controladores** (`src/controllers/`): Reciben HTTP, llaman al servicio, responden JSON.
6. **Rutas** (`src/routes/`): 12 servicios web documentados en el README.

## Base de datos SQLite

### Como se crea

No hace falta instalar un servidor de base de datos. Al ejecutar `bun dev`:

1. Se crea el archivo `database.sqlite` en la raiz (si no existe).
2. Se ejecuta `db/schema.sql` para crear las 4 tablas.
3. Si no hay productos, se ejecuta `db/seed.sql` con datos de ejemplo.

La logica esta en `src/config/db.ts` (funciones `getDb()` y `seedIfEmpty()`).

### Tablas y relaciones

| Tabla | Proposito |
|-------|-----------|
| products | Inventario (nombre, precio, stock) |
| clients | Clientes (nombre, email unico) |
| sales | Ventas (cliente, fecha, total) |
| sale_items | Detalle de cada venta (producto, cantidad, precio) |

Las claves foraneas conectan ventas con clientes e items con productos.

### Mapeo SQL a clases POO

Los repositorios leen filas de SQLite y crean objetos `Product`, `Client`, `Sale`. No se usa ORM; el mapeo es manual en cada repositorio.

Detalle completo con diagrama ER en `docs/informe_final.md` seccion 4.5.

## Paquetes de terceros usados

| Paquete | Para qué |
|---------|----------|
| express | Servidor web y rutas REST |
| sqlite + sqlite3 | Base de datos local |
| jest + supertest | Pruebas unitarias e integración |
| typescript | Tipado e interfaces |

## Concurrencia

Node/Bun atiende varias peticiones en paralelo con `async/await`. Para que el stock no se corrompa, las ventas usan transacción `BEGIN IMMEDIATE` en `SaleRepository.crearConTransaccion()`. Además SQLite corre en modo WAL con `busy_timeout` de 5 segundos.

## Manejo de errores

- Clases `AppError`, `NotFoundError`, `ValidationError`
- Middleware `asyncHandler` para no repetir try/catch
- Handler global en `app.ts` que devuelve JSON con el código HTTP correcto

## Frontend

Interfaz web en `public/` que consume la misma API JSON. Incluye dashboard, CRUD de productos/clientes, punto de venta e historial de ventas.

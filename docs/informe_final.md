# INFORME FINAL DEL PROYECTO

**Materia:** Programacion Orientada a Objetos  
**Proyecto:** Sistema de Gestion de Inventario y Ventas (InventarioPro)  
**Tipo de entrega:** Proyecto individual  
**Estudiante:** Selim Sanchez 
**Fecha:** Junio 2026  
**Repositorio:** https://github.com/SelimS1347/Proyecto-Semestral-Inventario

---

## Tabla de contenido

1. [Introduccion](#1-introduccion)
2. [Justificacion de la eleccion del sistema](#2-justificacion-de-la-eleccion-del-sistema)
3. [Aplicaciones practicas](#3-aplicaciones-practicas)
4. [Descripcion tecnica y arquitectura](#4-descripcion-tecnica-y-arquitectura)
   - [4.5 Base de datos SQLite](#45-base-de-datos-sqlite-creacion-y-estructura)
5. [Diagrama de clases](#5-diagrama-de-clases)
6. [Servicios web REST (JSON)](#6-servicios-web-rest-json)
7. [Demostracion de la aplicacion](#7-demostracion-de-la-aplicacion)
8. [Pruebas de software](#8-pruebas-de-software)
9. [Errores encontrados y mitigados](#9-errores-encontrados-y-mitigados)
10. [Concurrencia](#10-concurrencia)
11. [Visualizacion del futuro](#11-visualizacion-del-futuro)
12. [Conclusion reflexiva](#12-conclusion-reflexiva)
13. [Anexos](#13-anexos)

---

## 1. Introduccion

Este informe documenta el desarrollo del **Sistema de Gestion de Inventario y Ventas**, proyecto integrador de la materia de Programacion Orientada a Objetos. El sistema permite administrar productos, clientes y ventas desde una interfaz web, respaldado por una API REST que serializa todas las respuestas en formato JSON.

El proyecto integra los contenidos de las cuatro unidades del curso: estructura del software, clases e interfaces, encapsulamiento con manejo de errores, servicios web y concurrencia en el procesamiento de solicitudes.

**Tecnologias utilizadas:**

| Tecnologia | Uso en el proyecto |
|------------|-------------------|
| TypeScript | Clases, interfaces y tipado estatico |
| Express | Servidor HTTP y rutas REST |
| SQLite | Persistencia de datos local |
| Bun | Ejecucion, pruebas e instalacion de paquetes |
| HTML/CSS/JS | Interfaz de usuario |
| Jest + Supertest | Pruebas automatizadas |

---

## 2. Justificacion de la eleccion del sistema

Se eligio un sistema de inventario y ventas porque:

1. Es un caso real que cualquier negocio pequeno necesita (tienda, ferreteria, libreria).
2. Permite demostrar POO con entidades claras: Producto, Cliente, Venta.
3. Obliga a manejar reglas de negocio concretas: no vender sin stock, validar emails, calcular totales.
4. Se presta para exponer servicios web independientes (CRUD de productos, registro de ventas, estadisticas).
5. Permite demostrar concurrencia cuando dos ventas intentan comprar el mismo producto al mismo tiempo.

Entre los sistemas de gestion planteados en la actividad inicial (inventario, ventas, recursos humanos), este cubre inventario y ventas en un solo modulo integrado, que fue el alcance definido para el proyecto.

---

## 3. Aplicaciones practicas

El sistema puede aplicarse en distintos contextos:

| Ambito | Uso |
|--------|-----|
| Comercio minorista | Control de stock y punto de venta en tiendas fisicas |
| Bodegas | Alertas de stock bajo para reabastecimiento |
| Emprendimientos | Registro de clientes y ventas sin software comercial costoso |
| Educacion | Demostracion de arquitectura en capas y POO |
| Servicios | Base para ampliar a facturacion o reportes contables |

La interfaz web permite usarlo desde un navegador sin instalar programas adicionales, y la API JSON permite conectar otros sistemas (app movil, Excel, etc.) en el futuro.

---

## 4. Descripcion tecnica y arquitectura

### 4.1 Patron de capas

El software sigue una arquitectura en N capas:

```
Frontend (HTML/JS) -> Controladores -> Servicios -> Repositorios -> SQLite
```

| Capa | Carpeta | Funcion |
|------|---------|---------|
| Modelos | src/models/ | Entidades con encapsulamiento (#campos privados) |
| Interfaces | src/interfaces/ | Contratos IProduct, IClient, ISale y repositorios |
| Repositorios | src/repositories/ | Consultas SQL y mapeo a objetos |
| Servicios | src/services/ | Reglas de negocio |
| Controladores | src/controllers/ | Recibir HTTP, responder JSON |
| Rutas | src/routes/ | Definicion de endpoints |

### 4.2 Programacion orientada a objetos aplicada

- **Encapsulamiento:** atributos privados con `#` y validacion en getters/setters (precio no negativo, email valido).
- **Interfaces:** IProduct, IClient, ISale definen el contrato de datos; los repositorios tienen interfaces propias.
- **Composicion:** una Venta (`Sale`) contiene varios `SaleItem`.
- **Separacion de responsabilidades:** el controlador no accede a la BD; solo el repositorio ejecuta SQL.
- **Manejo de errores:** clases AppError, NotFoundError, ValidationError con codigos HTTP.

### 4.3 Paquetes de terceros documentados

| Paquete | Version | Proposito |
|---------|---------|-----------|
| express | 5.x | Framework web |
| sqlite / sqlite3 | 5.x / 6.x | Base de datos |
| jest | 30.x | Framework de pruebas |
| supertest | 7.x | Pruebas HTTP |
| typescript | 5.x | Compilacion y tipos |

### 4.4 Diagrama de arquitectura

```mermaid
flowchart TB
    subgraph Frontend
        UI[Interfaz Web HTML/CSS/JS]
    end

    subgraph Backend
        R[Rutas /api]
        C[Controladores]
        S[Servicios]
        REP[Repositorios]
    end

    subgraph Datos
        DB[(SQLite)]
    end

    UI -->|fetch JSON| R
    R --> C
    C --> S
    S --> REP
    REP --> DB
```

### 4.5 Base de datos SQLite (creacion y estructura)

La rúbrica del proyecto pide definir la **estructura de gestion del sistema** y documentar los paquetes utilizados. Para la persistencia de datos se eligio **SQLite**, una base de datos relacional embebida que no requiere instalar un servidor aparte (como MySQL o PostgreSQL). Es ideal para un proyecto academico porque el archivo de la BD se genera automaticamente en la raiz del proyecto.

#### Por que SQLite

| Ventaja | Explicacion |
|---------|-------------|
| Sin servidor | Un solo archivo `database.sqlite` contiene toda la BD |
| Facil de entregar | Se incluye en el repositorio o se regenera al ejecutar |
| SQL estandar | Mismas consultas SELECT, INSERT, UPDATE que otras BD |
| Compatible con POO | Los repositorios mapean filas SQL a clases TypeScript |

#### Paquetes npm utilizados para SQLite

| Paquete | Funcion |
|---------|---------|
| `sqlite3` | Driver nativo que conecta Node/Bun con SQLite |
| `sqlite` | Wrapper que permite usar async/await sobre sqlite3 |

#### Como se crea la base de datos (paso a paso)

La BD **no se crea manualmente**. El proceso es automatico al iniciar el servidor:

1. El usuario ejecuta `bun dev` (o `bun start`).
2. `src/server.ts` llama a `getDb()` de `src/config/db.ts`.
3. Si no existe el archivo `database.sqlite`, SQLite lo crea en la raiz del proyecto.
4. Se ejecuta el script `db/schema.sql` que crea las tablas (si no existen).
5. Se activan configuraciones de concurrencia: WAL, foreign keys y busy_timeout.
6. Si la tabla `products` esta vacia, se ejecuta `db/seed.sql` con datos de ejemplo.

```
bun dev
   └── server.ts
         └── getDb()          → abre/crea database.sqlite
         └── seedIfEmpty()    → inserta datos de ejemplo si hace falta
```

Codigo relevante en `src/config/db.ts`:

```typescript
db = await open({
    filename: rutaDb,           // database.sqlite en la raiz
    driver: sqlite3.Database
});

await db.exec('PRAGMA journal_mode = WAL;');
await db.exec('PRAGMA foreign_keys = ON;');

const schema = fs.readFileSync('db/schema.sql', 'utf8');
await db.exec(schema);          // crea tablas
```

#### Estructura de tablas (`db/schema.sql`)

Se definieron **4 tablas** con relaciones de clave foranea:

| Tabla | Campos principales | Descripcion |
|-------|-------------------|-------------|
| `products` | id, name, price, stock | Catalogo de productos e inventario |
| `clients` | id, name, email (UNIQUE) | Clientes registrados |
| `sales` | id, client_id, date, total | Cabecera de cada venta |
| `sale_items` | id, sale_id, product_id, quantity, price | Detalle de productos por venta |

Script de creacion (extracto de `db/schema.sql`):

```sql
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    stock INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    total REAL NOT NULL,
    FOREIGN KEY (client_id) REFERENCES clients(id)
);

CREATE TABLE IF NOT EXISTS sale_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY (sale_id) REFERENCES sales(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);
```

#### Diagrama entidad-relacion

```mermaid
erDiagram
    CLIENTS ||--o{ SALES : realiza
    SALES ||--|{ SALE_ITEMS : contiene
    PRODUCTS ||--o{ SALE_ITEMS : incluye

    CLIENTS {
        int id PK
        string name
        string email UK
    }

    PRODUCTS {
        int id PK
        string name
        float price
        int stock
    }

    SALES {
        int id PK
        int client_id FK
        string date
        float total
    }

    SALE_ITEMS {
        int id PK
        int sale_id FK
        int product_id FK
        int quantity
        float price
    }
```

#### Datos iniciales (`db/seed.sql`)

Para probar la aplicacion sin crear datos a mano, existe un script de semilla con registros de ejemplo:

| Tipo | Registros incluidos |
|------|---------------------|
| Productos | Laptop Pro 15", Wireless Mouse, Mechanical Keyboard, 4K Monitor |
| Clientes | Juan Perez, Maria Garcia |

Comando manual para ejecutar el seed:

```bash
bun run seed
```

#### Relacion entre tablas SQL y clases POO

Los repositorios convierten filas de SQLite en objetos de las clases del dominio:

| Tabla SQL | Clase TypeScript | Repositorio |
|-----------|-----------------|-------------|
| products | Product | ProductRepository |
| clients | Client | ClientRepository |
| sales + sale_items | Sale + SaleItem | SaleRepository |

Ejemplo: cuando se ejecuta `SELECT * FROM products`, `ProductRepository` recorre cada fila y crea una instancia de `new Product(nombre, precio, stock, id)`.

#### Ubicacion de archivos de base de datos

```
Proyecto-Semestral-Inventario/
├── database.sqlite      ← archivo generado automaticamente (datos reales)
├── db/
│   ├── schema.sql       ← script de creacion de tablas
│   └── seed.sql         ← datos de ejemplo
└── src/config/db.ts     ← conexion y configuracion
```

---

## 5. Diagrama de clases

El diagrama completo en Mermaid.js se encuentra en `docs/class_diagram.md`. A continuacion la version resumida para este informe:

```mermaid
classDiagram
    direction TB

    class IProduct {
        <<interface>>
        +id?: number
        +name: string
        +price: number
        +stock: number
    }

    class Product {
        -#nombre: string
        -#precio: number
        -#stock: number
        +toJSON() IProduct
    }

    class Client {
        -#nombre: string
        -#email: string
        +toJSON() IClient
    }

    class Sale {
        -#clientId: number
        -#total: number
        -#items: SaleItem[]
        +calcularTotal()
        +toJSON() ISale
    }

    class SaleItem {
        -#productId: number
        -#cantidad: number
        -#precio: number
    }

    class ProductRepository {
        +findAll()
        +create()
        +update()
    }

    class SaleRepository {
        +crearConTransaccion()
    }

    class ProductService {
        +getAllProducts()
        +createProduct()
    }

    class SaleService {
        +createSale()
    }

    class ProductController {
        +getAll()
        +create()
    }

    IProduct <|.. Product
    ProductService --> ProductRepository
    SaleService --> SaleRepository
    ProductController --> ProductService
    Sale "1" *-- "many" SaleItem
```

Para renderizar el diagrama completo: copiar el contenido de `docs/class_diagram.md` en https://mermaid.live

---

## 6. Servicios web REST (JSON)

El sistema expone **12 servicios web** (minimo requerido: 8). Todas las peticiones y respuestas usan JSON.

### Productos (5)

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | /api/products | Listar productos |
| GET | /api/products/:id | Obtener uno por ID |
| POST | /api/products | Crear producto |
| PUT | /api/products/:id | Actualizar producto |
| DELETE | /api/products/:id | Eliminar producto |

### Clientes (3)

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | /api/clients | Listar clientes |
| GET | /api/clients/:id | Obtener uno por ID |
| POST | /api/clients | Crear cliente |

### Ventas (3)

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | /api/sales | Listar ventas |
| GET | /api/sales/:id | Detalle con items |
| POST | /api/sales | Registrar venta y descontar stock |

### Sistema (2)

| Metodo | Ruta | Descripcion |
|--------|------|-------------|
| GET | /api/stats/dashboard | Estadisticas y alertas de stock |
| GET | /api/health | Estado del servidor |

### Ejemplo de respuesta JSON (GET /api/stats/dashboard)

```json
{
  "totalProducts": 2,
  "totalClients": 2,
  "totalSales": 1,
  "totalRevenue": 1000,
  "lowStockProducts": [
    { "id": 2, "name": "Auriculares", "price": 50, "stock": 0 }
  ],
  "recentSales": [
    {
      "id": 1,
      "clientId": 1,
      "date": "2026-06-27T15:20:08.676Z",
      "total": 1000,
      "items": [
        { "productId": 1, "quantity": 2, "price": 500 }
      ]
    }
  ]
}
```

---

## 7. Demostracion de la aplicacion

Las siguientes capturas fueron tomadas con la aplicacion en ejecucion (`bun dev`) en `http://localhost:3000`.

### 7.1 Dashboard

Vista principal con estadisticas, ultimas ventas y alertas de stock bajo.

![Dashboard del sistema](imagenes/01-dashboard.png)

*Figura 1. Pantalla de Dashboard con totales de productos, clientes, ventas e ingresos.*

### 7.2 Gestion de productos

Listado con busqueda, badges de stock y acciones de editar/eliminar.

![Modulo de productos](imagenes/02-productos.png)

*Figura 2. Modulo de productos con tabla y boton de nuevo producto.*

### 7.3 Gestion de clientes

Registro y listado de clientes con busqueda por nombre o email.

![Modulo de clientes](imagenes/03-clientes.png)

*Figura 3. Modulo de clientes.*

### 7.4 Punto de venta

Seleccion de cliente, carrito de compras y procesamiento de venta.

![Punto de venta](imagenes/04-punto-venta.png)

*Figura 4. Punto de venta con carrito y total calculado.*

### 7.5 Historial de ventas

Listado de ventas con opcion de ver detalle por venta.

![Historial de ventas](imagenes/05-ventas.png)

*Figura 5. Historial de ventas registradas.*

### 7.6 Estado de la API

El indicador en la barra lateral confirma que la API responde correctamente.

---

## 8. Pruebas de software

Se implementaron pruebas unitarias, de integracion y de aceptacion con Jest y Supertest.

### 8.1 Resumen de resultados

![Resultado de pruebas automatizadas](imagenes/06-resultado-pruebas.png)

*Figura 6. Resultado de la suite de pruebas (23 pass, 0 fail).*

| Tipo | Archivos | Casos | Resultado |
|------|----------|-------|-----------|
| Unitarias | Product.test.ts, Client.test.ts, Sale.test.ts | 12 | Todas pasan |
| Integracion | sales.test.ts, concurrency.test.ts | 5 | Todas pasan |
| Aceptacion | acceptance.test.ts | 6 | Todas pasan |
| **Total** | 6 archivos | **23** | **23/23 aprobados** |

Comando para ejecutar:

```bash
bun test
```

### 8.2 Pruebas unitarias

Validan el encapsulamiento de las clases sin usar base de datos:

- Producto rechaza precio negativo, stock negativo y nombre vacio.
- Cliente rechaza email con formato invalido.
- Venta calcula el total sumando precio por cantidad de cada item.

### 8.3 Pruebas de integracion

Simulan peticiones HTTP reales:

- Crear cliente y producto via POST.
- Crear venta y verificar que el stock se descuenta (de 10 pasa a 8).
- Rechazar venta cuando no hay stock suficiente (HTTP 400).
- Enviar 5 ventas concurrentes sobre producto con stock 3: el inventario final nunca queda negativo.

### 8.4 Pruebas de aceptacion (UAT)

Simulan escenarios de usuario:

1. Flujo completo: crear cliente, producto, vender 2 unidades, verificar stock.
2. Email invalido al registrar cliente.
3. Venta con producto sin stock.
4. Frontend accesible en la ruta raiz.
5. Endpoint de estadisticas responde JSON valido.
6. Health check responde `{ "status": "ok" }`.

---

## 9. Errores encontrados y mitigados

| # | Error | Causa | Solucion implementada |
|---|-------|-------|----------------------|
| 1 | Producto con precio negativo | No habia validacion | Setters en clase Product |
| 2 | Email invalido en clientes | Se aceptaba cualquier texto | Regex en setter de Client.email |
| 3 | Stock desincronizado al vender | Descuento fuera de transaccion | crearConTransaccion() con BEGIN IMMEDIATE |
| 4 | Venta concurrente sobrepasa stock | Condicion de carrera | Validacion de stock dentro de la transaccion |
| 5 | Error 404 en localhost:3000 | Puerto ocupado por otro proceso | Mensaje en consola + documentacion |
| 6 | Errores HTTP inconsistentes | try/catch repetido | AppError + handler global |

---

## 10. Concurrencia

Node.js y Bun atienden multiples solicitudes en paralelo gracias al modelo no bloqueante con async/await. Para proteger los datos:

1. **SQLite en modo WAL** (`PRAGMA journal_mode = WAL`) para lecturas y escrituras simultaneas.
2. **busy_timeout** de 5 segundos para esperar si la BD esta ocupada.
3. **Transaccion BEGIN IMMEDIATE** en ventas: valida stock, descuenta e inserta en una sola operacion atomica.
4. **requestLogger**: registra cada peticion en consola como evidencia de solicitudes concurrentes.

Prueba de concurrencia (`tests/integration/concurrency.test.ts`): 5 ventas simultaneas sobre un producto con stock 3. Resultado: stock final >= 0 y no se venden mas unidades de las disponibles.

---

## 11. Visualizacion del futuro

```mermaid
flowchart LR
    subgraph Actual["Estado actual"]
        A1[Frontend HTML]
        A2[Express + TS]
        A3[(SQLite)]
        A1 --> A2 --> A3
    end

    subgraph Futuro["Evolucion propuesta"]
        F1[App React/Vue]
        F2[API REST ampliada]
        F3[(PostgreSQL)]
        F4[Autenticacion JWT]
        F5[Deploy Docker]
        F1 --> F2
        F2 --> F3
        F2 --> F4
        F5 --> F2
    end

    Actual -.-> Futuro
```

### Corto plazo
- Migrar SQLite a PostgreSQL (solo cambiar repositorios).
- Agregar login con JWT para proteger endpoints.
- Subir a un servicio cloud (Railway, Render).

### Mediano plazo
- Frontend en React o Vue consumiendo la misma API.
- Reportes PDF de ventas diarias.
- Separar modulos en microservicios si crece el negocio.

### Largo plazo
- Integracion con tiendas online (Shopify, WooCommerce).
- App movil con escaner de codigos de barras.
- Prediccion de stock segun historial de ventas.

---

## 12. Conclusion reflexiva

Desarrollar este proyecto me ayudo a entender que POO no es solo crear clases, sino organizar responsabilidades. Al separar modelos, repositorios, servicios y controladores, el codigo fue mas facil de probar y de modificar.

Lo mas dificil fue la concurrencia en las ventas. No sabia que dos peticiones al mismo tiempo podian descontar stock dos veces. Investigue transacciones SQL y el modo WAL de SQLite para resolverlo.

El encapsulamiento con campos privados me parecio util porque las validaciones quedan dentro de la clase y los datos invalidos no llegan a la base de datos.

Las pruebas automatizadas me salvaron varias veces: cuando cambie la logica de ventas, Jest me aviso que algo se habia roto antes de entregar.

**Dificultades:**
- Configurar Bun con Express y SQLite.
- El error 404 por puerto ocupado (problema del entorno, no del codigo).
- Decidir que logica va en el servicio y cual en el repositorio.

**Aprendizajes aplicables:**
- Disenar APIs REST con JSON.
- Documentar con diagramas UML y reportes de prueba.
- Pensar en errores reales: stock, emails, concurrencia.

El proyecto cumple el objetivo academico de integrar las cuatro unidades de POO en una aplicacion funcional que podria usarse en un negocio pequeno con las mejoras planteadas.

---

## 13. Anexos

### Anexo A: Estructura del repositorio

```
Proyecto-Semestral-Inventario/
├── db/                  schema.sql, seed.sql
├── docs/                informes y capturas
│   └── imagenes/        capturas de pantalla de este informe
├── public/              frontend web
├── src/
│   ├── models/          clases POO
│   ├── repositories/    acceso a datos
│   ├── services/        logica de negocio
│   ├── controllers/     handlers HTTP
│   └── routes/          servicios web
└── tests/               pruebas automatizadas
```

### Anexo B: Como ejecutar el proyecto

```bash
bun install
bun dev          # servidor en http://localhost:3000
bun test         # ejecutar pruebas
```

### Anexo C: Referencias utiles

- Documentacion Express: https://expressjs.com
- Documentacion SQLite: https://sqlite.org
- Documentacion Mermaid: https://mermaid.js.org

---

*Fin del informe.*

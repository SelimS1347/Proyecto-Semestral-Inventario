# Diagrama de Clases (UML)

Diagrama completo del sistema generado con **Mermaid.js**. Incluye modelos, interfaces, repositorios, servicios, controladores y clases de soporte.

```mermaid
classDiagram
    direction TB

    %% Interfaces de datos
    class IProduct {
        <<interface>>
        +id?: number
        +name: string
        +price: number
        +stock: number
    }

    class IClient {
        <<interface>>
        +id?: number
        +name: string
        +email: string
    }

    class ISaleItem {
        <<interface>>
        +id?: number
        +saleId?: number
        +productId: number
        +quantity: number
        +price: number
    }

    class ISale {
        <<interface>>
        +id?: number
        +clientId: number
        +date: string
        +total: number
        +items?: ISaleItem[]
    }

    %% Interfaces de repositorio
    class IProductRepository {
        <<interface>>
        +findAll() Promise~Product[]~
        +findById(id) Promise~Product~
        +create(product) Promise~Product~
        +update(product) Promise~void~
        +delete(id) Promise~void~
    }

    class IClientRepository {
        <<interface>>
        +findAll() Promise~Client[]~
        +findById(id) Promise~Client~
        +create(client) Promise~Client~
    }

    class ISaleRepository {
        <<interface>>
        +findAll() Promise~Sale[]~
        +findById(id) Promise~Sale~
        +crearConTransaccion(sale) Promise~Sale~
    }

    %% Modelos (encapsulamiento con #)
    class Product {
        -#id?: number
        -#nombre: string
        -#precio: number
        -#stock: number
        +constructor(nombre, precio, stock, id?)
        +get id() number
        +get name() string
        +set name(val) void
        +get price() number
        +set price(val) void
        +get stock() number
        +set stock(val) void
        +toJSON() IProduct
    }

    class Client {
        -#id?: number
        -#nombre: string
        -#email: string
        +constructor(nombre, email, id?)
        +get name() string
        +set name(val) void
        +get email() string
        +set email(val) void
        +toJSON() IClient
    }

    class SaleItem {
        -#id?: number
        -#saleId?: number
        -#productId: number
        -#cantidad: number
        -#precio: number
        +constructor(productId, cantidad, precio)
        +get quantity() number
        +get price() number
        +toJSON() ISaleItem
    }

    class Sale {
        -#id?: number
        -#clientId: number
        -#fecha: string
        -#total: number
        -#items: SaleItem[]
        +addItem(item) void
        +calcularTotal() void
        +toJSON() ISale
    }

    %% Repositorios
    class ProductRepository {
        +findAll() Promise~Product[]~
        +findById(id) Promise~Product~
        +findLowStock(umbral) Promise~Product[]~
        +create(product) Promise~Product~
        +update(product) Promise~void~
        +delete(id) Promise~void~
    }

    class ClientRepository {
        +findAll() Promise~Client[]~
        +findById(id) Promise~Client~
        +create(client) Promise~Client~
    }

    class SaleRepository {
        -armarVentaDesdeDb(fila) Promise~Sale~
        +findAll() Promise~Sale[]~
        +findById(id) Promise~Sale~
        +crearConTransaccion(venta) Promise~Sale~
    }

    %% Servicios
    class ProductService {
        -repo: ProductRepository
        +getAllProducts() Promise~IProduct[]~
        +getProductById(id) Promise~IProduct~
        +createProduct(data) Promise~IProduct~
        +updateProduct(id, data) Promise~IProduct~
        +deleteProduct(id) Promise~void~
    }

    class ClientService {
        -repo: ClientRepository
        +getAllClients() Promise~IClient[]~
        +getClientById(id) Promise~IClient~
        +createClient(data) Promise~IClient~
    }

    class SaleService {
        -repoVentas: SaleRepository
        -repoProductos: ProductRepository
        -repoClientes: ClientRepository
        +getAllSales() Promise~ISale[]~
        +getSaleById(id) Promise~ISale~
        +createSale(clientId, items) Promise~ISale~
    }

    class DashboardService {
        +getStats() Promise~EstadisticasDashboard~
    }

    %% Controladores
    class ProductController {
        +getAll(req, res) void
        +getById(req, res) void
        +create(req, res) void
        +update(req, res) void
        +delete(req, res) void
    }

    class ClientController {
        +getAll(req, res) void
        +getById(req, res) void
        +create(req, res) void
    }

    class SaleController {
        +getAll(req, res) void
        +getById(req, res) void
        +create(req, res) void
    }

    class StatsController {
        +getDashboard(req, res) void
    }

    %% Errores y utilidades
    class AppError {
        +statusCode: number
        +message: string
    }

    class NotFoundError {
        +statusCode: 404
    }

    class ValidationError {
        +statusCode: 400
    }

    class asyncHandler {
        <<function>>
        +envuelve controlador async
    }

    class requestLogger {
        <<middleware>>
        +registra peticiones HTTP
    }

    %% Relaciones
    IProduct <|.. Product : implementa
    IClient <|.. Client : implementa
    ISaleItem <|.. SaleItem : implementa
    ISale <|.. Sale : implementa

    IProductRepository <|.. ProductRepository : implementa
    IClientRepository <|.. ClientRepository : implementa
    ISaleRepository <|.. SaleRepository : implementa

    Sale "1" *-- "0..*" SaleItem : composicion

    ProductService --> ProductRepository : usa
    ClientService --> ClientRepository : usa
    SaleService --> SaleRepository : usa
    SaleService --> ProductRepository : usa
    SaleService --> ClientRepository : usa
    DashboardService --> ProductRepository : usa
    DashboardService --> ClientRepository : usa
    DashboardService --> SaleRepository : usa

    ProductController --> ProductService : invoca
    ClientController --> ClientService : invoca
    SaleController --> SaleService : invoca
    StatsController --> DashboardService : invoca

    AppError <|-- NotFoundError
    AppError <|-- ValidationError

    ProductController ..> asyncHandler : usa
    ClientController ..> asyncHandler : usa
    SaleController ..> asyncHandler : usa
    StatsController ..> asyncHandler : usa
```

## Cómo visualizarlo

1. Copiar el bloque de código Mermaid en [mermaid.live](https://mermaid.live)
2. O abrir este archivo en GitHub / VS Code con extensión Mermaid
3. También se puede pegar en Canva, PowerPoint o el informe final

## Capas del sistema

| Capa | Carpeta | Responsabilidad |
|------|---------|-----------------|
| Modelos | `src/models/` | Entidades con encapsulamiento |
| Interfaces | `src/interfaces/` | Contratos de datos y repositorios |
| Repositorios | `src/repositories/` | Consultas SQLite |
| Servicios | `src/services/` | Reglas de negocio |
| Controladores | `src/controllers/` | Recibir HTTP y responder JSON |
| Rutas | `src/routes/` | Definir los 12 servicios web |

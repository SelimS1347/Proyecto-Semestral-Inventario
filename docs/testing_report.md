# Reporte de Pruebas de Software

**Proyecto:** Sistema de Gestión de Inventario y Ventas  
**Herramientas:** Jest + Supertest + Bun  
**Fecha:** Junio 2026

---

## 1. Objetivo de las pruebas

Verificar que el sistema cumple con lo solicitado en la rúbrica: aplicación de POO (encapsulamiento, interfaces), servicios web REST con JSON, manejo de errores y concurrencia básica en ventas. Se ejecutaron **23 pruebas automatizadas** divididas en cuatro tipos.

Para correr todas:

```bash
bun test
```

---

## 2. Pruebas unitarias

**Archivos:** `tests/unit/Product.test.ts`, `Client.test.ts`, `Sale.test.ts`  
**Qué prueban:** Las clases del modelo sin depender de la base de datos ni del servidor.

| # | Caso | Resultado esperado | Resultado |
|---|------|-------------------|-----------|
| 1 | Crear producto válido | name, price y stock correctos | Aprobado |
| 2 | Precio negativo en Product | Lanza error en el setter | Aprobado |
| 3 | Stock negativo en Product | Lanza error en el setter | Aprobado |
| 4 | Nombre vacío en Product | Lanza error en el setter | Aprobado |
| 5 | Getters/setters de Product | Valores se actualizan bien | Aprobado |
| 6 | Crear cliente válido | name y email correctos | Aprobado |
| 7 | Email inválido en Client | Lanza "El formato del correo no es valido" | Aprobado |
| 8 | Nombre vacío en Client | Lanza error | Aprobado |
| 9 | toJSON de Client | Devuelve objeto plano correcto | Aprobado |
| 10 | calcularTotal de Sale | Suma precio x cantidad | Aprobado |
| 11 | addItem en Sale | Agrega items al arreglo | Aprobado |
| 12 | toJSON de Sale | Incluye items serializados | Aprobado |

**Conclusión unitaria:** El encapsulamiento con `#atributos` privados y validaciones en setters funciona. Un producto no puede quedar con precio o stock negativo en memoria.

---

## 3. Pruebas de integración

**Archivos:** `tests/integration/sales.test.ts`, `concurrency.test.ts`  
**Qué prueban:** Endpoints HTTP reales contra SQLite.

| # | Caso | Endpoint | Resultado |
|---|------|----------|-----------|
| 1 | Crear cliente | POST /api/clients | 201 + id generado |
| 2 | Crear producto | POST /api/products | 201 + id generado |
| 3 | Venta descuenta stock | POST /api/sales | Stock pasa de 10 a 8 |
| 4 | Venta sin stock suficiente | POST /api/sales | 400 + mensaje de error |
| 5 | Ventas concurrentes | 5 POST simultaneos, stock=3 | Stock final >= 0, no se vende de mas |

**Detalle concurrencia (caso 5):** Se enviaron 5 peticiones al mismo tiempo para comprar 1 unidad de un producto que solo tenía 3 en stock. El sistema no dejó el inventario en negativo. Esto se logra con `BEGIN IMMEDIATE` en `SaleRepository.crearConTransaccion()`.

---

## 4. Pruebas de aceptación (UAT)

**Archivo:** `tests/acceptance/acceptance.test.ts`  
Simulan lo que haría un usuario o QA al usar el sistema.

| # | Escenario | Pasos | Resultado |
|---|-----------|-------|-----------|
| 1 | Flujo feliz de venta | Crear cliente, producto (stock 10), vender 2 unidades, verificar stock 8 | Aprobado |
| 2 | Email invalido | POST cliente con "correo-falso" | HTTP 400 |
| 3 | Stock agotado | Producto con stock 0, intentar vender | HTTP 400 |
| 4 | Frontend accesible | GET / | HTML con "InventarioPro" |
| 5 | Dashboard stats | GET /api/stats/dashboard | JSON con totales y alertas |
| 6 | Health check | GET /api/health | status: ok |

---

## 5. Errores encontrados durante el desarrollo y cómo se mitigaron

### 5.1 Datos inválidos en memoria (precio/stock negativo)
- **Problema:** Si se aceptara cualquier valor, un producto podría guardarse con precio -100.
- **Mitigación:** Setters privados en `Product` y `Client` que lanzan error antes de llegar a la BD.
- **Prueba que lo valida:** Unit tests de Product y Client.

### 5.2 Stock desincronizado al vender
- **Problema:** Si la venta fallaba a mitad del proceso, el stock ya se había descontado.
- **Mitigación:** Transacción SQL con `BEGIN IMMEDIATE`, `COMMIT` y `ROLLBACK` en una sola función del repositorio.
- **Prueba que lo valida:** Integración de ventas + concurrencia.

### 5.3 Vender más unidades de las disponibles
- **Problema:** Dos usuarios podrían comprar el último producto al mismo tiempo.
- **Mitigación:** Validación de stock dentro de la transacción (no solo antes), más `PRAGMA busy_timeout` y modo WAL.
- **Prueba que lo valida:** `concurrency.test.ts`.

### 5.4 Email mal escrito en clientes
- **Problema:** Se registraban correos sin formato válido.
- **Mitigación:** Regex en el setter de `Client.email`.
- **Prueba que lo valida:** UAT "Registro inválido".

### 5.5 Puerto 3000 ocupado al iniciar
- **Problema:** Al ejecutar `bun dev`, a veces otro proceso ya usaba el puerto y aparecía 404.
- **Mitigación:** Mensaje claro en consola con instrucciones; rutas estáticas con ruta absoluta al folder `public/`.
- **Prueba manual:** Abrir localhost:3000 después de liberar el puerto.

### 5.6 Respuestas HTTP inconsistentes en errores
- **Problema:** Algunos errores devolvían 500 genérico.
- **Mitigación:** Clases `AppError`, `NotFoundError`, `ValidationError` + handler global en `app.ts`.
- **Prueba que lo valida:** Integración y UAT verifican códigos 400/404.

---

## 6. Resumen final

| Tipo | Cantidad | Estado |
|------|----------|--------|
| Unitarias | 12 | Todas pasan |
| Integracion | 5 | Todas pasan |
| Aceptacion | 6 | Todas pasan |
| **Total** | **23** | **23/23 aprobados** |

El sistema cumple con lo mínimo de la rúbrica: pruebas unitarias, de integración y de aceptación documentadas, con errores reales del desarrollo identificados y corregidos.

# Sistema de Gestión de Inventario y Ventas

Proyecto individual para la materia de **Programacion Orientada a Objetos**.

**Estudiante:** Selim Sanchez  
**Objetivo:** Sistema de gestion de inventario y ventas con servicios web REST en JSON.  
**Fecha:** Junio 2026  
**Repositorio:** https://github.com/SelimS1347/Proyecto-Semestral-Inventario

## Videos de entrega

Haz clic en **Ver video** para reproducirlo en el navegador:

| Video | Contenido | Ver |
|-------|-----------|-----|
| Presentacion.mp4 | Diapositivas del proyecto | [**Ver video**](https://github.com/SelimS1347/Proyecto-Semestral-Inventario/releases/download/entrega/Presentacion.mp4) |
| Demo InventarioPro.mp4 | App funcionando, pruebas y concurrencia | [**Ver video**](https://github.com/SelimS1347/Proyecto-Semestral-Inventario/releases/download/entrega/demo_InventarioPro.mp4) |

Tambien disponibles en la pestana [**Releases**](https://github.com/SelimS1347/Proyecto-Semestral-Inventario/releases/tag/entrega).

## Tecnologías
- Express: API REST
- TypeScript: clases, interfaces y tipado
- SQLite: base de datos local
- Jest + Supertest: pruebas
- Bun: ejecucion e instalacion de paquetes

## Cómo ejecutar

```bash
bun install
bun dev
```

Abrir `http://localhost:3000`. Si el puerto está ocupado:

```bash
lsof -ti :3000 | xargs kill -9
bun dev
```

Pruebas:

```bash
bun test
```

## Servicios web (JSON)

**Productos:** GET /api/products · GET /api/products/:id · POST · PUT · DELETE  
**Clientes:** GET /api/clients · GET /api/clients/:id · POST  
**Ventas:** GET /api/sales · GET /api/sales/:id · POST  
**Sistema:** GET /api/stats/dashboard · GET /api/health

## Documentacion
- `docs/informe_final.md`: Informe completo de entrega (con capturas)
- `docs/class_diagram.md`: Diagrama de clases (Mermaid)
- `docs/testing_report.md`: Reporte de pruebas
- `docs/future_vision.md`: Visualizacion del futuro y conclusion
- `docs/technical_description.md`: Descripcion tecnica del sistema

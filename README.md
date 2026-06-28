# Sistema de Gestión de Inventario y Ventas

Proyecto individual para la materia de **Programacion Orientada a Objetos**.

**Estudiante:** Selim Sanchez  
**Objetivo:** Sistema de gestion de inventario y ventas con servicios web REST en JSON.  
**Fecha:** Junio 2026  
**Repositorio:** https://github.com/SelimS1347/Proyecto-Semestral-Inventario

## Videos de entrega

Material para la presentacion final del proyecto:

| Video | Contenido |
|-------|-----------|
| [Presentacion.mp4](https://github.com/SelimS1347/Proyecto-Semestral-Inventario/releases/download/entrega/Presentacion.mp4) | Diapositivas del proyecto (Canva / PowerPoint) |
| [Demo InventarioPro.mp4](docs/demo_InventarioPro.mp4) | Aplicacion funcionando, pruebas y concurrencia |

### Video demostrativo

<video controls src="docs/demo_InventarioPro.mp4" width="100%"></video>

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

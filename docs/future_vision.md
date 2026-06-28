# Visualización del Futuro y Conclusión Reflexiva

**Proyecto:** Sistema de Gestión de Inventario y Ventas  
**Tecnologías actuales:** Express, TypeScript, SQLite, Bun, HTML/CSS/JS

---

## 1. Visualización del futuro

El sistema que desarrollé es un monolito web con arquitectura en capas. Aunque hoy corre en una sola máquina con SQLite, las tecnologías elegidas permiten crecer sin reescribir todo desde cero. Esta es mi visión de cómo evolucionaría:

```mermaid
flowchart LR
    subgraph Hoy["Estado actual (2026)"]
        A[Frontend HTML/JS]
        B[Express + TypeScript]
        C[(SQLite local)]
        A --> B --> C
    end

    subgraph Futuro["Visión a mediano plazo"]
        D[App React o Vue]
        E[API REST / GraphQL]
        F[(PostgreSQL)]
        G[Redis Cache]
        H[Docker + Nginx]
        D --> E
        E --> F
        E --> G
        H --> E
    end

    Hoy -.->|Evolución| Futuro
```

### Corto plazo (6–12 meses)
- **Migrar SQLite a PostgreSQL:** Como use el patron Repository, solo cambiaria los archivos en `src/repositories/` sin tocar servicios ni controladores.
- **Login con JWT:** Agregar un middleware en Express para que solo usuarios autenticados puedan modificar productos o registrar ventas.
- **Deploy en la nube:** Subir el backend a Railway, Render o un VPS con Docker. Bun ayuda porque arranca rápido y consume pocos recursos.

### Mediano plazo (1–2 años)
- **Frontend moderno:** Reemplazar el HTML estático por React o Vue conectado a la misma API JSON que ya existe.
- **Microservicios opcionales:** Separar el módulo de Ventas del de Inventario si el negocio crece mucho. Cada uno sería un servicio Express independiente comunicándose por HTTP o gRPC.
- **Reportes y gráficas:** Agregar un servicio web extra que genere PDF de ventas diarias o exporte CSV para contabilidad.

### Largo plazo (3+ años)
- **Integración con e-commerce:** Conectar el inventario con tiendas online (Shopify, WooCommerce) para que el stock se actualice solo cuando hay venta web o física.
- **App móvil:** Usar la misma API para una app de inventario con escáner de códigos de barras.
- **Inteligencia básica:** Con historial de ventas en PostgreSQL, predecir qué productos se van a agotar la próxima semana.

### Por qué elegí estas tecnologías pensando en el futuro

| Tecnología | Ventaja a futuro |
|------------|------------------|
| **TypeScript** | Tipado que evita errores cuando el proyecto crece |
| **Express** | Estándar de la industria, mucha documentación |
| **Patrón Repository** | Cambiar de BD sin romper la lógica de negocio |
| **JSON en la API** | Cualquier frontend o app móvil puede consumirla |
| **Bun** | Rápido para desarrollo; compatible con ecosistema Node |

---

## 2. Conclusión reflexiva

Este proyecto me sirvio para entender que POO no es solo "hacer clases por hacerlas", sino organizar el codigo para que cada parte tenga una responsabilidad clara. Al principio pense en poner toda la logica en los controladores, pero separar en Modelos, Repositorios, Servicios y Controladores hizo el codigo mas facil de mantener y de probar.

Lo que más me costó fue la parte de **concurrencia en las ventas**. No sabía que dos peticiones simultáneas podían descontar stock dos veces si no se usaba una transacción. Investigué sobre `BEGIN IMMEDIATE` en SQLite y el modo WAL, y eso me ayudó a entender por qué en clase mencionaban que Node atiende muchas peticiones a la vez pero la base de datos necesita protección.

El **encapsulamiento** con `#campos` privados me pareció útil porque las validaciones quedan dentro de la clase. Por ejemplo, si alguien intenta poner un precio negativo, el error sale inmediatamente en el setter y no llega a la base de datos.

En cuanto a las **pruebas**, al principio me parecían tediosas, pero cuando cambié la lógica de ventas las pruebas me avisaron que había roto algo. Eso me convenció de que Jest y Supertest valen la pena.

**Dificultades principales:**
1. Configurar Bun con Express y SQLite (poca documentación en español).
2. El error 404 por puerto ocupado, que no era bug del código sino del entorno.
3. Entender cuándo poner la lógica en el servicio vs. en el repositorio.

**Lo que aprendí y puedo aplicar en otros ámbitos:**
- Diseñar APIs REST con respuestas JSON claras.
- Documentar con diagramas UML (Mermaid) y reportes de pruebas.
- Pensar en errores reales antes de entregar (stock, emails, concurrencia).

En conclusion, el proyecto cumple el objetivo academico de integrar las 4 unidades de POO (clases, interfaces, encapsulamiento, servicios web, manejo de errores, concurrencia y pruebas) en una aplicacion funcional que podria adaptarse a un negocio pequeno real con las mejoras descritas arriba.

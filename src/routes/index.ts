import { Router } from 'express';
import { ProductController } from '../controllers/ProductController';
import { ClientController } from '../controllers/ClientController';
import { SaleController } from '../controllers/SaleController';
import { StatsController } from '../controllers/StatsController';

// Servicios web del sistema (12 endpoints en total)
const router = Router();
const productController = new ProductController();
const clientController = new ClientController();
const saleController = new SaleController();
const statsController = new StatsController();

// ── Productos (5 servicios web) ──
router.get('/products', productController.getAll);
router.get('/products/:id', productController.getById);
router.post('/products', productController.create);
router.put('/products/:id', productController.update);
router.delete('/products/:id', productController.delete);

// ── Clientes (3 servicios web) ──
router.get('/clients', clientController.getAll);
router.get('/clients/:id', clientController.getById);
router.post('/clients', clientController.create);

// ── Ventas (3 servicios web) ──
router.get('/sales', saleController.getAll);
router.get('/sales/:id', saleController.getById);
router.post('/sales', saleController.create);

// ── Dashboard / Estadísticas (2 servicios web) ──
router.get('/stats/dashboard', statsController.getDashboard);
router.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;

// Clase para consumir los servicios web del backend (JSON)
class ServicioAPI {
    static async get(path) {
        const res = await fetch(`/api${path}`);
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || `Error ${res.status}`);
        }
        return res.json();
    }

    static async post(path, body) {
        const res = await fetch(`/api${path}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || `Error ${res.status}`);
        }
        return res.json();
    }

    static async put(path, body) {
        const res = await fetch(`/api${path}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || `Error ${res.status}`);
        }
        return res.json();
    }

    static async delete(path) {
        const res = await fetch(`/api${path}`, { method: 'DELETE' });
        if (!res.ok && res.status !== 204) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || `Error ${res.status}`);
        }
    }
}

// Datos que usa la interfaz (productos, clientes, ventas, carrito)
const datosApp = {
    products: [],
    clients: [],
    sales: [],
    cart: [],
    editingProductId: null,
    productFilter: '',
    clientFilter: ''
};

const views = document.querySelectorAll('.view-section');
const navItems = document.querySelectorAll('.nav-item');
const pageTitle = document.getElementById('page-title');

document.addEventListener('DOMContentLoaded', async () => {
    setupNavigation();
    await checkApiHealth();
    await refreshAll();
});

async function checkApiHealth() {
    const el = document.getElementById('api-status');
    try {
        const res = await fetch('/api/health');
        const data = await res.json();
        el.className = 'api-status online';
        el.innerHTML = `<span class="status-dot"></span><span>API en línea · ${new Date(data.timestamp).toLocaleTimeString('es-ES')}</span>`;
    } catch {
        el.className = 'api-status offline';
        el.innerHTML = `<span class="status-dot"></span><span>API desconectada</span>`;
    }
}

async function refreshAll() {
    await Promise.all([fetchDashboard(), fetchProducts(), fetchClients(), fetchSales()]);
}

function setupNavigation() {
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = item.getAttribute('data-target');
            const targetTitle = item.querySelector('span').innerText;

            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            views.forEach(view => {
                view.classList.toggle('hidden', view.id !== `view-${targetId}`);
            });

            pageTitle.innerText = targetTitle;
        });
    });
}

// ── Dashboard (servicio GET /api/stats/dashboard) ──
async function fetchDashboard() {
    const loader = document.getElementById('dashboard-loader');
    loader.classList.remove('hidden');
    try {
        const stats = await ServicioAPI.get('/stats/dashboard');
        document.getElementById('stat-products').innerText = stats.totalProducts;
        document.getElementById('stat-clients').innerText = stats.totalClients;
        document.getElementById('stat-sales').innerText = stats.totalSales;
        document.getElementById('stat-revenue').innerText = `$${stats.totalRevenue.toFixed(2)}`;

        renderRecentSales(stats.recentSales);
        renderLowStock(stats.lowStockProducts);
    } catch {
        showToast('Error cargando dashboard', 'error');
    } finally {
        loader.classList.add('hidden');
    }
}

function renderRecentSales(recentSales) {
    const tbody = document.getElementById('recent-sales-tbody');
    tbody.innerHTML = '';

    if (!recentSales.length) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-row">No hay ventas registradas</td></tr>';
        return;
    }

    recentSales.forEach(sale => {
        const client = datosApp.clients.find(c => c.id === sale.clientId);
        tbody.innerHTML += `
            <tr>
                <td>#${sale.id}</td>
                <td>${formatDate(sale.date)}</td>
                <td>${client ? client.name : `Cliente #${sale.clientId}`}</td>
                <td class="text-success">$${sale.total.toFixed(2)}</td>
            </tr>`;
    });
}

function renderLowStock(products) {
    const list = document.getElementById('low-stock-list');
    list.innerHTML = '';

    if (!products.length) {
        list.innerHTML = '<li class="alert-item ok"><i class="fa-solid fa-circle-check"></i> Todo el inventario está en niveles normales</li>';
        return;
    }

    products.forEach(p => {
        const level = p.stock === 0 ? 'critical' : 'warning';
        list.innerHTML += `
            <li class="alert-item ${level}">
                <i class="fa-solid fa-${p.stock === 0 ? 'circle-xmark' : 'exclamation-circle'}"></i>
                <span><strong>${escapeHtml(p.name)}</strong> — ${p.stock} unidad(es)</span>
            </li>`;
    });
}

// ── Productos ──
async function fetchProducts() {
    try {
        datosApp.products = await ServicioAPI.get('/products');
        renderProductsTable();
        updatePosProductSelect();
    } catch {
        showToast('Error cargando productos', 'error');
    }
}

function filterProducts() {
    datosApp.productFilter = document.getElementById('product-search').value.toLowerCase();
    renderProductsTable();
}

function renderProductsTable() {
    const tbody = document.getElementById('products-tbody');
    const filtered = datosApp.products.filter(p =>
        p.name.toLowerCase().includes(datosApp.productFilter)
    );

    tbody.innerHTML = '';
    if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-row">No se encontraron productos</td></tr>';
        return;
    }

    filtered.forEach(p => {
        const stockClass = p.stock === 0 ? 'badge-danger' : p.stock <= 5 ? 'badge-warning' : 'badge-success';
        const stockLabel = p.stock === 0 ? 'Agotado' : p.stock <= 5 ? 'Stock Bajo' : 'En Stock';

        tbody.innerHTML += `
            <tr>
                <td>${p.id}</td>
                <td><strong>${escapeHtml(p.name)}</strong></td>
                <td>$${p.price.toFixed(2)}</td>
                <td>${p.stock} <span class="badge ${stockClass}">${stockLabel}</span></td>
                <td class="actions-cell">
                    <button class="btn-icon" title="Editar" onclick="openEditProduct(${p.id})"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn-icon btn-danger-icon" title="Eliminar" onclick="deleteProduct(${p.id})"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>`;
    });
}

async function deleteProduct(id) {
    const product = datosApp.products.find(p => p.id === id);
    if (!product) return;
    if (!confirm(`¿Eliminar "${product.name}"?`)) return;

    try {
        await ServicioAPI.delete(`/products/${id}`);
        showToast('Producto eliminado', 'success');
        await refreshAll();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// ── Clientes ──
async function fetchClients() {
    try {
        datosApp.clients = await ServicioAPI.get('/clients');
        renderClientsTable();
        updatePosClientSelect();
    } catch {
        showToast('Error cargando clientes', 'error');
    }
}

function filterClients() {
    datosApp.clientFilter = document.getElementById('client-search').value.toLowerCase();
    renderClientsTable();
}

function renderClientsTable() {
    const tbody = document.getElementById('clients-tbody');
    const filtered = datosApp.clients.filter(c =>
        c.name.toLowerCase().includes(datosApp.clientFilter) ||
        c.email.toLowerCase().includes(datosApp.clientFilter)
    );

    tbody.innerHTML = '';
    if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="3" class="empty-row">No se encontraron clientes</td></tr>';
        return;
    }

    filtered.forEach(c => {
        tbody.innerHTML += `
            <tr>
                <td>${c.id}</td>
                <td><strong>${escapeHtml(c.name)}</strong></td>
                <td>${escapeHtml(c.email)}</td>
            </tr>`;
    });
}

// ── Ventas ──
async function fetchSales() {
    try {
        datosApp.sales = await ServicioAPI.get('/sales');
        renderSalesTable();
    } catch {
        showToast('Error cargando ventas', 'error');
    }
}

function renderSalesTable() {
    const tbody = document.getElementById('sales-tbody');
    tbody.innerHTML = '';

    if (!datosApp.sales.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-row">No hay ventas registradas</td></tr>';
        return;
    }

    datosApp.sales.forEach(sale => {
        const client = datosApp.clients.find(c => c.id === sale.clientId);
        const itemCount = sale.items ? sale.items.length : 0;
        tbody.innerHTML += `
            <tr>
                <td>#${sale.id}</td>
                <td>${formatDate(sale.date)}</td>
                <td>${client ? escapeHtml(client.name) : `#${sale.clientId}`}</td>
                <td>${itemCount} producto(s)</td>
                <td class="text-success">$${sale.total.toFixed(2)}</td>
                <td><button class="btn-secondary btn-sm" onclick="viewSaleDetail(${sale.id})"><i class="fa-solid fa-eye"></i> Ver</button></td>
            </tr>`;
    });
}

async function viewSaleDetail(id) {
    try {
        const sale = await ServicioAPI.get(`/sales/${id}`);
        const client = datosApp.clients.find(c => c.id === sale.clientId);

        document.getElementById('sale-detail-title').innerText = `Venta #${sale.id}`;
        let itemsHtml = (sale.items || []).map(item => {
            const product = datosApp.products.find(p => p.id === item.productId);
            return `<tr>
                <td>${product ? escapeHtml(product.name) : `Producto #${item.productId}`}</td>
                <td>${item.quantity}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>$${(item.quantity * item.price).toFixed(2)}</td>
            </tr>`;
        }).join('');

        document.getElementById('sale-detail-content').innerHTML = `
            <p><strong>Cliente:</strong> ${client ? escapeHtml(client.name) : `#${sale.clientId}`}</p>
            <p><strong>Fecha:</strong> ${formatDate(sale.date)}</p>
            <table class="glass-table" style="margin-top:16px">
                <thead><tr><th>Producto</th><th>Cant.</th><th>Precio Unit.</th><th>Subtotal</th></tr></thead>
                <tbody>${itemsHtml}</tbody>
            </table>
            <p class="sale-total"><strong>Total: $${sale.total.toFixed(2)}</strong></p>`;

        openModal('saleDetailModal');
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// ── Punto de Venta ──
function updatePosClientSelect() {
    const select = document.getElementById('pos-client-select');
    select.innerHTML = '<option value="" disabled selected>-- Elige un cliente --</option>';
    datosApp.clients.forEach(c => {
        select.innerHTML += `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.email)})</option>`;
    });
}

function updatePosProductSelect() {
    const select = document.getElementById('pos-product-select');
    select.innerHTML = '<option value="" disabled selected>-- Elige un producto --</option>';
    datosApp.products.forEach(p => {
        const disabled = p.stock === 0 ? 'disabled' : '';
        select.innerHTML += `<option value="${p.id}" ${disabled}>${escapeHtml(p.name)} - $${p.price.toFixed(2)} (Stock: ${p.stock})</option>`;
    });
}

function addToCart() {
    const prodId = parseInt(document.getElementById('pos-product-select').value);
    const qty = parseInt(document.getElementById('pos-quantity').value);

    if (!prodId || qty <= 0) return showToast('Seleccione un producto y cantidad válida', 'error');

    const product = datosApp.products.find(p => p.id === prodId);
    if (!product) return;

    const cartItem = datosApp.cart.find(i => i.productId === prodId);
    const currentQty = cartItem ? cartItem.quantity : 0;

    if (currentQty + qty > product.stock) {
        return showToast(`Stock insuficiente. Solo quedan ${product.stock}`, 'error');
    }

    if (cartItem) cartItem.quantity += qty;
    else datosApp.cart.push({ productId: prodId, name: product.name, price: product.price, quantity: qty });

    document.getElementById('pos-product-select').value = '';
    document.getElementById('pos-quantity').value = '1';
    renderCart();
}

function renderCart() {
    const container = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-total');
    const processBtn = document.getElementById('btn-process-sale');

    if (!datosApp.cart.length) {
        container.innerHTML = '<p class="empty-cart-msg">El carrito está vacío</p>';
        totalEl.innerText = '$0.00';
        processBtn.disabled = true;
        return;
    }

    container.innerHTML = '';
    let total = 0;

    datosApp.cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        container.innerHTML += `
            <div class="cart-item">
                <div class="cart-item-info"><h4>${escapeHtml(item.name)}</h4><p>${item.quantity} x $${item.price.toFixed(2)}</p></div>
                <div class="cart-item-total">$${itemTotal.toFixed(2)}</div>
                <button class="btn-icon btn-danger-icon" onclick="removeFromCart(${index})"><i class="fa-solid fa-trash"></i></button>
            </div>`;
    });

    totalEl.innerText = `$${total.toFixed(2)}`;
    processBtn.disabled = false;
}

function removeFromCart(index) {
    datosApp.cart.splice(index, 1);
    renderCart();
}

async function processSale() {
    const clientId = parseInt(document.getElementById('pos-client-select').value);
    if (!clientId) return showToast('Debe seleccionar un cliente', 'error');
    if (!datosApp.cart.length) return showToast('El carrito está vacío', 'error');

    const btn = document.getElementById('btn-process-sale');
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Procesando...';

    try {
        await ServicioAPI.post('/sales', {
            clientId,
            items: datosApp.cart.map(i => ({ productId: i.productId, quantity: i.quantity }))
        });

        showToast('Venta procesada con éxito', 'success');
        datosApp.cart = [];
        document.getElementById('pos-client-select').value = '';
        renderCart();
        await refreshAll();
    } catch (err) {
        showToast(err.message, 'error');
    } finally {
        btn.innerHTML = '<i class="fa-solid fa-check-double"></i> Procesar Venta';
        btn.disabled = datosApp.cart.length === 0;
    }
}

// ── Modales ──
function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
    if (id === 'productModal') resetProductForm();
}

function openProductModal() {
    resetProductForm();
    openModal('productModal');
}

function resetProductForm() {
    datosApp.editingProductId = null;
    document.getElementById('product-modal-title').innerText = 'Añadir Producto';
    document.getElementById('productForm').reset();
}

function openEditProduct(id) {
    const product = datosApp.products.find(p => p.id === id);
    if (!product) return;
    datosApp.editingProductId = id;
    document.getElementById('product-modal-title').innerText = 'Editar Producto';
    document.getElementById('prod-name').value = product.name;
    document.getElementById('prod-price').value = product.price;
    document.getElementById('prod-stock').value = product.stock;
    openModal('productModal');
}

async function handleProductSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('prod-name').value;
    const price = parseFloat(document.getElementById('prod-price').value);
    const stock = parseInt(document.getElementById('prod-stock').value);
    const isEditing = datosApp.editingProductId !== null;

    try {
        if (isEditing) {
            await ServicioAPI.put(`/products/${datosApp.editingProductId}`, { name, price, stock });
            showToast('Producto actualizado', 'success');
        } else {
            await ServicioAPI.post('/products', { name, price, stock });
            showToast('Producto creado', 'success');
        }
        closeModal('productModal');
        await refreshAll();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function handleClientSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('cli-name').value;
    const email = document.getElementById('cli-email').value;

    try {
        await ServicioAPI.post('/clients', { name, email });
        showToast('Cliente creado', 'success');
        closeModal('clientModal');
        document.getElementById('clientForm').reset();
        await refreshAll();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// ── Utilidades ──
function formatDate(iso) {
    return new Date(iso).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}

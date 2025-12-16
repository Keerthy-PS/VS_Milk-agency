

// ---------- INITIAL DATA ----------
const initialProducts = [
    { id: 1, name: 'Full Cream Milk', type: 'Milk Packet', price: 60, stock: 50 },
    { id: 2, name: 'Toned Milk', type: 'Milk Packet', price: 45, stock: 100 },
    { id: 3, name: 'Desi Ghee', type: 'Ghee', price: 600, stock: 5 }
];

const initialCustomers = [
    { id: 1, name: 'John Doe', phone: '9876543210', address: '123 Main St', dues: 0 },
    { id: 2, name: 'Jane Smith', phone: '9123456789', address: '456 Market Rd', dues: 120 }
];

// ---------- LOAD FROM STORAGE ----------
let products = JSON.parse(localStorage.getItem('products')) || initialProducts;
let customers = JSON.parse(localStorage.getItem('customers')) || initialCustomers;
let orders = JSON.parse(localStorage.getItem('orders')) || [];

// ---------- SAVE ----------
function saveData() {
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('customers', JSON.stringify(customers));
    localStorage.setItem('orders', JSON.stringify(orders));
    refreshUI();
}

// ---------- NAVIGATION ----------
function showSection(sectionId, el) {
    document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
    document.getElementById(sectionId).classList.remove('hidden');

    document.querySelectorAll('.nav-links li').forEach(li => li.classList.remove('active'));
    el.classList.add('active');

    document.getElementById('page-title').innerText =
        sectionId.charAt(0).toUpperCase() + sectionId.slice(1);
}

// ---------- MODALS ----------
function openModal(id) {
    document.getElementById(id).style.display = 'flex';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

// ---------- RENDER ----------
function refreshUI() {
    renderDashboard();
    renderProducts();
    renderCustomers();
    renderOrders();
    populateSelects();
}

function renderDashboard() {
    const today = new Date().toISOString().split('T')[0];
    const ordersToday = orders.filter(o => o.date === today);
    const totalSales = orders.reduce((s, o) => s + o.total, 0);
    const lowStock = products.filter(p => p.stock < 10).length;

    document.getElementById('total-sales').innerText = '₹' + totalSales;
    document.getElementById('orders-today').innerText = ordersToday.length;
    document.getElementById('low-stock-count').innerText = lowStock;

    const tbody = document.querySelector('#recent-orders-table tbody');
    tbody.innerHTML = orders.slice(-5).reverse().map(o => `
        <tr>
            <td>#${o.id}</td>
            <td>${o.customerName}</td>
            <td>₹${o.total}</td>
            <td class="text-green">Paid</td>
        </tr>
    `).join('');
}

function renderProducts() {
    document.getElementById('product-table-body').innerHTML =
        products.map(p => `
            <tr>
                <td>${p.name}</td>
                <td>${p.type}</td>
                <td>₹${p.price}</td>
                <td>${p.stock}</td>
                <td>
                    <button class="btn btn-danger" onclick="deleteProduct(${p.id})">Delete</button>
                </td>
            </tr>
        `).join('');
}

function renderCustomers() {
    document.getElementById('customer-table-body').innerHTML =
        customers.map(c => `
            <tr>
                <td>${c.name}</td>
                <td>${c.phone}</td>
                <td>${c.address}</td>
                <td>₹${c.dues}</td>
                <td>
                    <button class="btn btn-danger" onclick="deleteCustomer(${c.id})">Delete</button>
                </td>
            </tr>
        `).join('');
}

function renderOrders() {
    document.getElementById('order-table-body').innerHTML =
        orders.map(o => `
            <tr>
                <td>${o.date}</td>
                <td>${o.customerName}</td>
                <td>${o.productName} x ${o.qty}</td>
                <td>₹${o.total}</td>
                <td class="text-green">Paid</td>
                <td>
                    <button class="btn btn-primary" onclick="printInvoice(${o.id})">
                        <i class="fas fa-download"></i>
                    </button>
                </td>
            </tr>
        `).join('');
}

function populateSelects() {
    document.getElementById('o-customer').innerHTML =
        customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    document.getElementById('o-product').innerHTML =
        products.map(p => `<option value="${p.id}">${p.name} (₹${p.price})</option>`).join('');
}

// ---------- CRUD (FIXED) ----------
function saveProduct(e) {
    e.preventDefault();

    products.push({
        id: Date.now(),
        name: document.getElementById('p-name').value,
        type: document.getElementById('p-type').value,
        price: Number(document.getElementById('p-price').value),
        stock: Number(document.getElementById('p-stock').value)
    });

    closeModal('productModal');
    saveData();
    e.target.reset();
}

function deleteProduct(id) {
    products = products.filter(p => p.id !== id);
    saveData();
}

function saveCustomer(e) {
    e.preventDefault();

    customers.push({
        id: Date.now(),
        name: document.getElementById('c-name').value,
        phone: document.getElementById('c-phone').value,
        address: document.getElementById('c-address').value,
        dues: 0
    });

    closeModal('customerModal');
    saveData();
    e.target.reset();
}

function deleteCustomer(id) {
    customers = customers.filter(c => c.id !== id);
    saveData();
}

function saveOrder(e) {
    e.preventDefault();

    const custId = document.getElementById('o-customer').value;
    const prodId = document.getElementById('o-product').value;
    const qty = Number(document.getElementById('o-qty').value);
    const date = document.getElementById('o-date').value;

    const customer = customers.find(c => c.id == custId);
    const product = products.find(p => p.id == prodId);

    if (product.stock < qty) {
        alert('Not enough stock');
        return;
    }

    product.stock -= qty;

    orders.push({
        id: Date.now(),
        customerName: customer.name,
        productName: product.name,
        qty,
        total: product.price * qty,
        date
    });

    closeModal('orderModal');
    saveData();
    e.target.reset();
}

// ---------- UTIL ----------
function printInvoice(id) {
    const o = orders.find(x => x.id === id);
    alert(
        `INVOICE\nOrder ID: ${o.id}\nCustomer: ${o.customerName}\nItem: ${o.productName} x ${o.qty}\nTotal: ₹${o.total}`
    );
}

function generateDailyReport() {
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter(o => o.date === today);
    const total = todayOrders.reduce((s, o) => s + o.total, 0);
    alert(`Daily Summary\nOrders: ${todayOrders.length}\nRevenue: ₹${total}`);
}

// ---------- INIT ----------
refreshUI();

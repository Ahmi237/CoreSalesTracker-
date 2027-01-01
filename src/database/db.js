import * as SQLite from 'expo-sqlite';

let dbInstance = null;

export async function getDb() {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync('coresalestracker.db');
    await dbInstance.execAsync('PRAGMA foreign_keys = ON;');
  }
  return dbInstance;
}

export async function initDatabase() {
  const db = await getDb();

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT DEFAULT 'General',
      purchase_cost REAL NOT NULL DEFAULT 0,
      selling_price REAL NOT NULL,
      stock_qty INTEGER NOT NULL DEFAULT 0,
      low_stock_limit INTEGER NOT NULL DEFAULT 5,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      balance REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
      total_amount REAL NOT NULL,
      estimated_profit REAL NOT NULL DEFAULT 0,
      payment_type TEXT NOT NULL DEFAULT 'cash',
      paid_amount REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id INTEGER NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id),
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      unit_cost REAL NOT NULL DEFAULT 0,
      subtotal REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customer_payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      amount REAL NOT NULL,
      note TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const countRow = await db.getFirstAsync('SELECT COUNT(*) as count FROM products');
  if (countRow && countRow.count === 0) {
    await seedInitialData(db);
  }
}

async function seedInitialData(db) {
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO products (name, category, purchase_cost, selling_price, stock_qty, low_stock_limit, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['A4 Copy Paper (Ream)', 'Stationery', 850, 1100, 24, 5, now, now]
    );
    await db.runAsync(
      `INSERT INTO products (name, category, purchase_cost, selling_price, stock_qty, low_stock_limit, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Blue Ballpoint Pen (Box)', 'Stationery', 220, 320, 4, 5, now, now]
    );
    await db.runAsync(
      `INSERT INTO products (name, category, purchase_cost, selling_price, stock_qty, low_stock_limit, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Spiral Notebook 200pg', 'Stationery', 140, 220, 18, 6, now, now]
    );
    await db.runAsync(
      `INSERT INTO products (name, category, purchase_cost, selling_price, stock_qty, low_stock_limit, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Permanent Marker Black', 'Office', 65, 110, 3, 5, now, now]
    );
    await db.runAsync(
      `INSERT INTO products (name, category, purchase_cost, selling_price, stock_qty, low_stock_limit, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['USB Flash Drive 32GB', 'Electronics', 950, 1450, 10, 3, now, now]
    );

    await db.runAsync(
      `INSERT INTO customers (name, phone, notes, balance, created_at) VALUES (?, ?, ?, ?, ?)`,
      ['Ali Raza', '0300-1234567', 'Regular stationery buyer', 1200, now]
    );
    await db.runAsync(
      `INSERT INTO customers (name, phone, notes, balance, created_at) VALUES (?, ?, ?, ?, ?)`,
      ['Bilal Traders', '0321-9876543', 'Monthly account', 0, now]
    );
  });
}

// ─── PRODUCTS ────────────────────────────────────────────────────────────────

export async function getProducts(search = '') {
  const db = await getDb();
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    return db.getAllAsync(
      'SELECT * FROM products WHERE name LIKE ? OR category LIKE ? ORDER BY name ASC',
      [term, term]
    );
  }
  return db.getAllAsync('SELECT * FROM products ORDER BY name ASC');
}

export async function addProduct({ name, category, purchaseCost, sellingPrice, stockQty, lowStockLimit }) {
  const db = await getDb();
  const now = new Date().toISOString();
  const result = await db.runAsync(
    `INSERT INTO products (name, category, purchase_cost, selling_price, stock_qty, low_stock_limit, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name.trim(),
      (category || 'General').trim(),
      Number(purchaseCost) || 0,
      Number(sellingPrice),
      Number(stockQty) || 0,
      Number(lowStockLimit) || 5,
      now,
      now,
    ]
  );
  return result.lastInsertRowId;
}

export async function updateProduct(id, { name, category, purchaseCost, sellingPrice, stockQty, lowStockLimit }) {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE products
     SET name = ?, category = ?, purchase_cost = ?, selling_price = ?, stock_qty = ?, low_stock_limit = ?, updated_at = ?
     WHERE id = ?`,
    [
      name.trim(),
      (category || 'General').trim(),
      Number(purchaseCost) || 0,
      Number(sellingPrice),
      Number(stockQty) || 0,
      Number(lowStockLimit) || 5,
      now,
      id,
    ]
  );
}

export async function deleteProduct(id) {
  const db = await getDb();
  const usedInSale = await db.getFirstAsync(
    'SELECT COUNT(*) as count FROM sale_items WHERE product_id = ?',
    [id]
  );
  if (usedInSale && usedInSale.count > 0) {
    throw new Error('Cannot delete a product that has already been sold. You can set its stock to 0 instead.');
  }
  await db.runAsync('DELETE FROM products WHERE id = ?', [id]);
}

export async function getLowStockProducts() {
  const db = await getDb();
  return db.getAllAsync(
    'SELECT * FROM products WHERE stock_qty <= low_stock_limit ORDER BY stock_qty ASC, name ASC'
  );
}

// ─── CUSTOMERS ───────────────────────────────────────────────────────────────

export async function getCustomers(search = '') {
  const db = await getDb();
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    return db.getAllAsync(
      'SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ? ORDER BY name ASC',
      [term, term]
    );
  }
  return db.getAllAsync('SELECT * FROM customers ORDER BY name ASC');
}

export async function addCustomer({ name, phone, notes, balance }) {
  const db = await getDb();
  const now = new Date().toISOString();
  const result = await db.runAsync(
    'INSERT INTO customers (name, phone, notes, balance, created_at) VALUES (?, ?, ?, ?, ?)',
    [name.trim(), (phone || '').trim(), (notes || '').trim(), Number(balance) || 0, now]
  );
  return result.lastInsertRowId;
}

export async function updateCustomer(id, { name, phone, notes }) {
  const db = await getDb();
  await db.runAsync(
    'UPDATE customers SET name = ?, phone = ?, notes = ? WHERE id = ?',
    [name.trim(), (phone || '').trim(), (notes || '').trim(), id]
  );
}

export async function deleteCustomer(id) {
  const db = await getDb();
  await db.runAsync('DELETE FROM customers WHERE id = ?', [id]);
}

export async function recordCustomerPayment(customerId, amount, note = '') {
  const db = await getDb();
  const payAmount = Number(amount);
  if (isNaN(payAmount) || payAmount <= 0) {
    throw new Error('Payment amount must be greater than zero.');
  }
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    const customer = await db.getFirstAsync('SELECT balance FROM customers WHERE id = ?', [customerId]);
    if (!customer) throw new Error('Customer not found.');
    const newBalance = Math.max(0, Number(customer.balance) - payAmount);
    await db.runAsync('UPDATE customers SET balance = ? WHERE id = ?', [newBalance, customerId]);
    await db.runAsync(
      'INSERT INTO customer_payments (customer_id, amount, note, created_at) VALUES (?, ?, ?, ?)',
      [customerId, payAmount, note.trim(), now]
    );
  });
}

export async function getCustomerHistory(customerId) {
  const db = await getDb();
  const sales = await db.getAllAsync(
    'SELECT id, total_amount, payment_type, paid_amount, created_at FROM sales WHERE customer_id = ? ORDER BY created_at DESC',
    [customerId]
  );
  const payments = await db.getAllAsync(
    'SELECT id, amount, note, created_at FROM customer_payments WHERE customer_id = ? ORDER BY created_at DESC',
    [customerId]
  );
  return { sales, payments };
}

// ─── SALES & TRANSACTIONS ────────────────────────────────────────────────────

export async function createSaleTransaction({ customerId = null, paymentType = 'cash', paidAmount = null, items = [] }) {
  if (!items || items.length === 0) {
    throw new Error('Please add at least one product to the sale.');
  }

  const db = await getDb();
  const now = new Date().toISOString();
  let createdSaleId = null;

  await db.withTransactionAsync(async () => {
    let totalAmount = 0;
    let estimatedProfit = 0;
    const verifiedItems = [];

    for (const item of items) {
      const qty = Number(item.quantity);
      if (!qty || qty <= 0) {
        throw new Error(`Invalid quantity for ${item.name || 'product'}.`);
      }

      const product = await db.getFirstAsync('SELECT * FROM products WHERE id = ?', [item.productId]);
      if (!product) {
        throw new Error(`Product not found.`);
      }
      if (product.stock_qty < qty) {
        throw new Error(`Insufficient stock for "${product.name}". Available: ${product.stock_qty}, Requested: ${qty}.`);
      }

      const subtotal = Number(product.selling_price) * qty;
      const itemProfit = (Number(product.selling_price) - Number(product.purchase_cost)) * qty;
      totalAmount += subtotal;
      estimatedProfit += itemProfit;

      verifiedItems.push({
        productId: product.id,
        productName: product.name,
        quantity: qty,
        unitPrice: Number(product.selling_price),
        unitCost: Number(product.purchase_cost),
        subtotal,
      });
    }

    const actualPaid =
      paymentType === 'cash'
        ? totalAmount
        : Math.min(totalAmount, Math.max(0, Number(paidAmount) || 0));

    if (paymentType === 'credit' && !customerId) {
      throw new Error('Please select a customer for a credit sale.');
    }

    const saleResult = await db.runAsync(
      `INSERT INTO sales (customer_id, total_amount, estimated_profit, payment_type, paid_amount, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [customerId, totalAmount, estimatedProfit, paymentType, actualPaid, now]
    );
    createdSaleId = saleResult.lastInsertRowId;

    for (const vi of verifiedItems) {
      await db.runAsync(
        `INSERT INTO sale_items (sale_id, product_id, product_name, quantity, unit_price, unit_cost, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [createdSaleId, vi.productId, vi.productName, vi.quantity, vi.unitPrice, vi.unitCost, vi.subtotal]
      );
      await db.runAsync(
        'UPDATE products SET stock_qty = stock_qty - ?, updated_at = ? WHERE id = ?',
        [vi.quantity, now, vi.productId]
      );
    }

    if (paymentType === 'credit' && customerId) {
      const creditOwed = totalAmount - actualPaid;
      if (creditOwed > 0) {
        await db.runAsync(
          'UPDATE customers SET balance = balance + ? WHERE id = ?',
          [creditOwed, customerId]
        );
      }
    }
  });

  return createdSaleId;
}

export async function getSalesHistory(search = '') {
  const db = await getDb();
  const baseQuery = `
    SELECT s.*, c.name as customer_name,
      (SELECT COUNT(*) FROM sale_items si WHERE si.sale_id = s.id) as item_count
    FROM sales s
    LEFT JOIN customers c ON s.customer_id = c.id
  `;
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    return db.getAllAsync(
      `${baseQuery} WHERE c.name LIKE ? OR CAST(s.id AS TEXT) LIKE ? ORDER BY s.created_at DESC`,
      [term, term]
    );
  }
  return db.getAllAsync(`${baseQuery} ORDER BY s.created_at DESC`);
}

export async function getSaleDetails(saleId) {
  const db = await getDb();
  const sale = await db.getFirstAsync(
    `SELECT s.*, c.name as customer_name, c.phone as customer_phone
     FROM sales s
     LEFT JOIN customers c ON s.customer_id = c.id
     WHERE s.id = ?`,
    [saleId]
  );
  if (!sale) return null;
  const items = await db.getAllAsync('SELECT * FROM sale_items WHERE sale_id = ?', [saleId]);
  return { ...sale, items };
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────

export async function getDashboardStats() {
  const db = await getDb();
  const todayPrefix = new Date().toISOString().slice(0, 10);

  const todayRow = await db.getFirstAsync(
    `SELECT COUNT(*) as sales_count,
            COALESCE(SUM(total_amount), 0) as revenue,
            COALESCE(SUM(estimated_profit), 0) as profit
     FROM sales
     WHERE substr(created_at, 1, 10) = ?`,
    [todayPrefix]
  );

  const allTimeRow = await db.getFirstAsync(
    `SELECT COUNT(*) as total_sales,
            COALESCE(SUM(total_amount), 0) as total_revenue,
            COALESCE(SUM(estimated_profit), 0) as total_profit
     FROM sales`
  );

  const productRow = await db.getFirstAsync('SELECT COUNT(*) as count FROM products');
  const lowStockRow = await db.getFirstAsync(
    'SELECT COUNT(*) as count FROM products WHERE stock_qty <= low_stock_limit'
  );
  const customerRow = await db.getFirstAsync(
    'SELECT COUNT(*) as count, COALESCE(SUM(balance), 0) as total_receivable FROM customers'
  );

  const recentSales = await db.getAllAsync(
    `SELECT s.id, s.total_amount, s.payment_type, s.created_at, c.name as customer_name,
            (SELECT COUNT(*) FROM sale_items si WHERE si.sale_id = s.id) as item_count
     FROM sales s
     LEFT JOIN customers c ON s.customer_id = c.id
     ORDER BY s.created_at DESC
     LIMIT 5`
  );

  return {
    todaySalesCount: todayRow?.sales_count || 0,
    todayRevenue: todayRow?.revenue || 0,
    todayProfit: todayRow?.profit || 0,
    totalSales: allTimeRow?.total_sales || 0,
    totalRevenue: allTimeRow?.total_revenue || 0,
    totalProfit: allTimeRow?.total_profit || 0,
    productCount: productRow?.count || 0,
    lowStockCount: lowStockRow?.count || 0,
    customerCount: customerRow?.count || 0,
    totalReceivable: customerRow?.total_receivable || 0,
    recentSales: recentSales || [],
  };
}

PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS products (
 id INTEGER PRIMARY KEY, sku TEXT UNIQUE, name TEXT NOT NULL, category_id INTEGER REFERENCES categories(id),
 brand TEXT, model TEXT, purchase_paisa INTEGER CHECK(purchase_paisa >= 0),
 selling_paisa INTEGER NOT NULL CHECK(selling_paisa >= 0), stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0),
 minimum_stock INTEGER NOT NULL DEFAULT 0 CHECK(minimum_stock >= 0), description TEXT, image TEXT,
 active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))
);
CREATE TABLE IF NOT EXISTS customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT, address TEXT);
CREATE TABLE IF NOT EXISTS suppliers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT, address TEXT);
CREATE TABLE IF NOT EXISTS purchases (id INTEGER PRIMARY KEY, supplier_id INTEGER REFERENCES suppliers(id), reference TEXT UNIQUE, total_paisa INTEGER NOT NULL CHECK(total_paisa >= 0), created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS purchase_items (id INTEGER PRIMARY KEY, purchase_id INTEGER NOT NULL REFERENCES purchases(id), product_id INTEGER NOT NULL REFERENCES products(id), quantity INTEGER NOT NULL CHECK(quantity > 0), unit_cost_paisa INTEGER NOT NULL CHECK(unit_cost_paisa >= 0));
CREATE TABLE IF NOT EXISTS sales (id INTEGER PRIMARY KEY, invoice TEXT NOT NULL UNIQUE, customer_id INTEGER REFERENCES customers(id), total_paisa INTEGER NOT NULL CHECK(total_paisa >= 0), discount_paisa INTEGER NOT NULL DEFAULT 0 CHECK(discount_paisa >= 0), status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('confirmed','cancelled')), created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sale_items (id INTEGER PRIMARY KEY, sale_id INTEGER NOT NULL REFERENCES sales(id), product_id INTEGER NOT NULL REFERENCES products(id), quantity INTEGER NOT NULL CHECK(quantity > 0), unit_price_paisa INTEGER NOT NULL CHECK(unit_price_paisa >= 0), unit_cost_paisa INTEGER NOT NULL CHECK(unit_cost_paisa >= 0));
CREATE TABLE IF NOT EXISTS inventory_transactions (id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id), quantity_delta INTEGER NOT NULL CHECK(quantity_delta <> 0), reason TEXT NOT NULL, reference_type TEXT, reference_id INTEGER, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS repair_jobs (id INTEGER PRIMARY KEY, job_number TEXT NOT NULL UNIQUE, customer_id INTEGER NOT NULL REFERENCES customers(id), device_type TEXT NOT NULL, brand TEXT, model TEXT, serial TEXT, accessories TEXT, reported_problem TEXT NOT NULL, initial_condition TEXT, technician TEXT, diagnosis TEXT, required_parts TEXT, parts_cost_paisa INTEGER NOT NULL DEFAULT 0 CHECK(parts_cost_paisa >= 0), service_charge_paisa INTEGER NOT NULL DEFAULT 0 CHECK(service_charge_paisa >= 0), status TEXT NOT NULL DEFAULT 'Received' CHECK(status IN ('Received','Under Diagnosis','Waiting for Parts','In Repair','Testing','Ready for Delivery','Delivered','Cancelled')), received_at TEXT NOT NULL, estimated_delivery TEXT, actual_delivery TEXT, warranty TEXT);
CREATE TABLE IF NOT EXISTS payments (id INTEGER PRIMARY KEY, sale_id INTEGER REFERENCES sales(id), repair_id INTEGER REFERENCES repair_jobs(id), purchase_id INTEGER REFERENCES purchases(id), amount_paisa INTEGER NOT NULL CHECK(amount_paisa > 0), method TEXT NOT NULL CHECK(method IN ('Cash','Bank','Mobile Banking')), created_at TEXT NOT NULL, CHECK((sale_id IS NOT NULL)+(repair_id IS NOT NULL)+(purchase_id IS NOT NULL)=1));
CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY, category TEXT NOT NULL, amount_paisa INTEGER NOT NULL CHECK(amount_paisa > 0), account TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS sales_date ON sales(created_at);
CREATE INDEX IF NOT EXISTS payments_sale ON payments(sale_id);
CREATE INDEX IF NOT EXISTS payments_repair ON payments(repair_id);
CREATE INDEX IF NOT EXISTS inventory_product ON inventory_transactions(product_id, created_at);
CREATE TABLE IF NOT EXISTS staff (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT, designation TEXT);
CREATE TABLE IF NOT EXISTS business_settings (id INTEGER PRIMARY KEY CHECK(id=1), name TEXT NOT NULL, phone TEXT, address TEXT);
CREATE TABLE IF NOT EXISTS business_events (id INTEGER PRIMARY KEY, action TEXT NOT NULL, entity TEXT NOT NULL, record_id INTEGER, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS operation_results (request_id TEXT PRIMARY KEY, result TEXT NOT NULL);

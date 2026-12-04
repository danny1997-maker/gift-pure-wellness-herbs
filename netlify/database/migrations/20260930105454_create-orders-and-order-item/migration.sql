CREATE TABLE orders(
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    reference TEXT UNIQUE,
    customer_name TEXT,
    email TEXT,
    phone TEXT, 
    delivery_address TEXT,
    total_amount INTEGER,
    payment_status TEXT,
    order_status TEXT
);

CREATE TABLE order_items(
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    order_id UUID, 
    product_id VARCHAR,
    product_name TEXT,
    product_price INTEGER,
    quantity INTEGER,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
)
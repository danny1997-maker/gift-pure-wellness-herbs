CREATE TABLE products (
    id VARCHAR (10) PRIMARY KEY,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    category TEXT NOT NULL,
    image TEXT NOT NULL,
    alt TEXT NOT NULL
);


INSERT INTO products(id, name, price, category, image, alt)
VALUES('02', 'Dynewell Weight Gain', 6000, 'general', 'Dynewell pLUS.png', 'Dynewell Weight Gain');


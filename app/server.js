// ShopPro Online - small product catalogue API (Node.js + Express)
const express = require('express');

const app = express();
app.disable('x-powered-by'); // don't reveal the framework

// Basic security headers on every response
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'",
    'Permissions-Policy': 'geolocation=(), camera=(), microphone=()',
    'Cache-Control': 'no-store'
  });
  next();
});

const products = [
  { id: 1, name: 'Wireless Headphones', price: 79.99 },
  { id: 2, name: 'Smart Watch', price: 149.0 },
  { id: 3, name: 'USB-C Charger', price: 24.5 }
];

app.get('/', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>ShopPro Online</title></head>
<body><h1>ShopPro Online</h1><p>Secure microservice deployed on Kubernetes (k3s) via a DevSecOps pipeline.</p>
<ul>${products.map((p) => `<li>${p.name} - $${p.price}</li>`).join('')}</ul></body></html>`);
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.get('/api/products', (req, res) => res.json(products));

app.get('/api/products/:id', (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'invalid id' });
  const product = products.find((p) => p.id === id);
  if (!product) return res.status(404).json({ error: 'not found' });
  return res.json(product);
});

// Unknown routes: plain JSON 404 without stack traces
app.use((req, res) => res.status(404).json({ error: 'not found' }));

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`ShopPro Online listening on port ${port}`));
}

module.exports = app;

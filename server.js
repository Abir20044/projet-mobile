const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();

// =====================
// 1) CONFIGURATION DE BASE
// =====================
app.use(cors());
app.use(express.json());

const HOST_IP = '192.168.11.107';
const PORT = 8082;

const uploadsPath = path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadsPath));

// =====================
// 2) CONNEXION MYSQL
// =====================
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'beautystore_db',
});

db.connect((err) => {
  if (err) console.error('❌ Erreur MySQL :', err.message);
  else console.log('✅ MySQL connecté');
});

// =====================
// 3) UTILISATEURS (SYNC FIREBASE AVEC RÔLE)
// =====================
app.post('/api/users/sync', (req, res) => {
  const { firebase_uid, email } = req.body;
  if (!firebase_uid || !email) return res.status(400).json({ message: 'Données manquantes' });

  // 1. On ajoute "role" dans le SELECT pour le récupérer de MySQL
  const checkSql = 'SELECT id, email, firebase_uid, role FROM users WHERE firebase_uid = ?';
  
  db.query(checkSql, [firebase_uid], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    
    // 2. Si l'utilisateur existe, on renvoie l'objet contenant le rôle (admin ou client)
    if (rows.length > 0) return res.json(rows[0]);

    // 3. Si c'est un nouvel utilisateur (inscription), on lui donne le rôle "client" par défaut
    const insertSql = 'INSERT INTO users (email, firebase_uid, role, created_at) VALUES (?, ?, "client", NOW())';
    db.query(insertSql, [email, firebase_uid], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, email, firebase_uid, role: "client" });
    });
  });
});

// =====================
// 4) PRODUITS (MODIFIÉ POUR LE FILTRAGE)
// =====================
app.get('/api/products', (req, res) => {
  const categoryId = req.query.category_id; // On récupère le paramètre de l'URL
  
  let sql = 'SELECT * FROM products';
  let params = [];

  // Si une catégorie est demandée, on ajoute la clause WHERE
  if (categoryId) {
    sql += ' WHERE category_id = ?';
    params.push(categoryId);
  }

  db.query(sql, params, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const productsWithFullUrl = result.map((product) => ({
      ...product,
      image: product.image ? `http://${HOST_IP}:${PORT}/uploads/${product.image}` : null,
    }));
    res.json(productsWithFullUrl);
  });
});

// =====================
// 5) CONFIRMATION COMMANDE (CORRIGÉ)
// =====================
app.post('/api/orders/confirm', (req, res) => {
  const { firebase_uid, total_price, items } = req.body;

  if (!firebase_uid || !items || items.length === 0) {
    return res.status(400).json({ message: 'Commande invalide' });
  }

  db.query('SELECT id FROM users WHERE firebase_uid = ?', [firebase_uid], (err, users) => {
    if (err || users.length === 0) return res.status(404).json({ error: "Utilisateur non trouvé" });
    
    const userId = users[0].id;

    db.beginTransaction((err) => {
      if (err) return res.status(500).json({ error: 'Erreur transaction' });

      const sqlOrder = 'INSERT INTO orders (user_id, total_price, status, created_at) VALUES (?, ?, "en attente", NOW())';
      db.query(sqlOrder, [userId, total_price], (err, result) => {
        if (err) return db.rollback(() => res.status(500).json({ error: 'Erreur commande' }));

        const orderId = result.insertId;
        const detailValues = items.map((item) => [orderId, item.product_id, item.quantity, item.price]);
        const sqlDetails = 'INSERT INTO order_details (order_id, product_id, quantity, price) VALUES ?';

        db.query(sqlDetails, [detailValues], (err) => {
          if (err) return db.rollback(() => res.status(500).json({ error: 'Erreur détails' }));
          db.commit((err) => {
            if (err) return db.rollback(() => res.status(500).json({ error: 'Erreur commit' }));
            res.json({ success: true, orderId });
          });
        });
      });
    });
  });
});

// =====================
// 6) HISTORIQUE COMMANDES (CORRIGÉ)
// =====================
app.get('/api/orders/user/firebase/:firebaseUid', (req, res) => {
  const { firebaseUid } = req.params;

  const sql = `
    SELECT o.id, o.status, o.total_price, o.created_at
    FROM orders o
    INNER JOIN users u ON o.user_id = u.id
    WHERE u.firebase_uid = ?
    ORDER BY o.created_at DESC
  `;

  db.query(sql, [firebaseUid], (err, orders) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(orders);
  });
});
// =====================
// 6.5) DÉTAILS D'UNE COMMANDE (AJOUTEZ CECI ICI)
// =====================
app.get('/api/orders/:orderId/items', (req, res) => {
  const { orderId } = req.params;

  const sql = `
    SELECT od.id, od.quantity, od.price, p.name, p.image
    FROM order_details od
    INNER JOIN products p ON od.product_id = p.id
    WHERE od.order_id = ?
  `;

  db.query(sql, [orderId], (err, items) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const itemsWithImages = items.map((item) => ({
      ...item,
      image: item.image ? `http://${HOST_IP}:${PORT}/uploads/${item.image}` : null,
    }));
    
    res.json(itemsWithImages);
  });
});
// ROUTE POUR FIXER L'ERREUR SUR LE TÉLÉPHONE
app.get('/api/admin/orders', (req, res) => {
  const sql = `
    SELECT o.id, o.total_price, o.status, o.created_at, u.email 
    FROM orders o 
    JOIN users u ON o.user_id = u.id 
    ORDER BY o.created_at DESC
  `;
  
  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(result); // Envoie enfin du JSON au téléphone !
  });
});
// =====================
// 7) SANTÉ & LANCEMENT
// =====================
app.get('/api/health', (req, res) => {
  res.json({ status: 'online', mysql: db.state === 'authenticated' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Serveur : http://${HOST_IP}:${PORT}/api`);
});
require('dotenv').config();
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

// ── Cambia esta URI por la tuya de MongoDB Atlas ──────────────────────────────
const MONGO_URI = process.env.MONGO_URI;
const DB_NAME   = 'hospital';
// ─────────────────────────────────────────────────────────────────────────────

let db;
MongoClient.connect(MONGO_URI).then(client => {
  db = client.db(DB_NAME);
  console.log('Conectado a MongoDB Atlas ✔');
  app.listen(3000, () => console.log('Servidor en http://localhost:3000'));
}).catch(err => { console.error('Error MongoDB:', err); process.exit(1); });

// Helper: genera rutas CRUD para cualquier colección
function crud(col) {
  app.get   (`/api/${col}`,      async (_, res) => res.json(await db.collection(col).find().toArray()));
  app.post  (`/api/${col}`,      async (req, res) => { const r = await db.collection(col).insertOne(req.body); res.json(r); });
  app.put   (`/api/${col}/:id`,  async (req, res) => { const { _id, ...body } = req.body; await db.collection(col).updateOne({ _id: new ObjectId(req.params.id) }, { $set: body }); res.json({ ok: true }); });
  app.delete(`/api/${col}/:id`,  async (req, res) => { await db.collection(col).deleteOne({ _id: new ObjectId(req.params.id) }); res.json({ ok: true }); });
}

['pacientes','doctores','medicamentos','diagnosticos','citas'].forEach(crud);

app.get('/{*path}', (_, res) => res.sendFile(path.join(__dirname, 'index.html')));

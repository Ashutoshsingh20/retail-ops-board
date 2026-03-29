const express = require('express');
const cors = require('cors');
const { nanoid } = require('nanoid');
const fs = require('fs');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const DB_PATH = './data/db.json';
function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

app.get('/assets', (req, res) => {
  const db = readDB();
  res.json(db.assets || []);
});
app.post('/assets', (req, res) => {
  const db = readDB();
  const newAsset = { id: nanoid(), ...req.body };
  db.assets = db.assets || [];
  db.assets.push(newAsset);
  writeDB(db);
  res.status(201).json(newAsset);
});

app.get('/tickets', (req, res) => {
  const db = readDB();
  res.json(db.tickets || []);
});
app.post('/tickets', (req, res) => {
  const db = readDB();
  const newTicket = { id: nanoid(), status: 'open', ...req.body };
  db.tickets = db.tickets || [];
  db.tickets.push(newTicket);
  writeDB(db);
  res.status(201).json(newTicket);
});
app.post('/tickets/:id/close', (req, res) => {
  const db = readDB();
  const ticket = db.tickets.find(t => t.id === req.params.id);
  if (ticket) {
    ticket.status = 'closed';
    writeDB(db);
    res.status(200).json(ticket);
  } else {
    res.status(404).send('Ticket not found');
  }
});

app.get('/energy-logs', (req, res) => {
  const db = readDB();
  res.json(db.energyLogs || []);
});
app.post('/energy-logs', (req, res) => {
  const db = readDB();
  const newLog = { id: nanoid(), ...req.body };
  db.energyLogs = db.energyLogs || [];
  db.energyLogs.push(newLog);
  writeDB(db);
  res.status(201).json(newLog);
});

app.get('/dashboard-summary', (req, res) => {
  const db = readDB();
  res.json({
    assets: db.assets?.length || 0,
    tickets: db.tickets?.length || 0,
    energyLogs: db.energyLogs?.length || 0,
  });
});

app.listen(PORT, () => console.log(`RetailOpsBoard API running on port ${PORT}`));
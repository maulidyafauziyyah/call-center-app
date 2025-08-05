import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

let db;

async function initDb() {
  db = await open({
    filename: './callcenter.db',
    driver: sqlite3.Database
  });
  await db.exec(`CREATE TABLE IF NOT EXISTS calls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    call_date TEXT,
    call_time TEXT,
    caller_name TEXT,
    phone_number TEXT,
    company_name TEXT,
    industry TEXT,
    service_requested TEXT,
    number_of_pax INTEGER,
    origin TEXT,
    destination TEXT,
    source TEXT,
    received_by TEXT,
    customer_response TEXT,
    alasan_no_response TEXT,
    remarks TEXT
  )`);
}

app.post('/api/calls', async (req, res) => {
  const data = req.body;
  const stmt = await db.prepare(`INSERT INTO calls (
    call_date, call_time, caller_name, phone_number, company_name, industry, service_requested, number_of_pax, origin, destination, source, received_by, customer_response, alasan_no_response, remarks
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  await stmt.run(
    data.call_date,
    data.call_time,
    data.caller_name,
    data.phone_number,
    data.company_name,
    data.industry,
    data.service_requested,
    data.number_of_pax,
    data.origin,
    data.destination,
    data.source,
    data.received_by,
    data.customer_response,
    data.alasan_no_response,
    data.remarks
  );
  await stmt.finalize();
  res.status(201).json({ message: 'Call record added' });
});

app.get('/api/calls', async (req, res) => {
  const { date, search } = req.query;
  let query = 'SELECT * FROM calls';
  let params = [];
  if (date) {
    query += ' WHERE call_date = ?';
    params.push(date);
  }
  if (search) {
    query += date ? ' AND' : ' WHERE';
    query += ` (caller_name LIKE ? OR phone_number LIKE ? OR company_name LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  query += ' ORDER BY call_time ASC';
  const calls = await db.all(query, ...params);
  res.json(calls);
});

// Add a root route for friendly message
app.get('/', (req, res) => {
  res.send('Call Center API is running. Use /api/calls to access call data.');
});

initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});

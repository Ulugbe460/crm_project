import initSqlJs from 'sql.js'
import express from 'express'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()
const port = Number(process.env.API_PORT || 3001)
const serverDirectory = path.dirname(fileURLToPath(import.meta.url))
const databaseDirectory = path.resolve(serverDirectory, '../data')
const databasePath = process.env.CRM_DB_PATH || path.join(databaseDirectory, 'crm.sqlite')
const allowedStatuses = new Set(['Faol', 'Muzokarada', 'Kutilmoqda'])

let database
let server

function queryAll(query, values = []) {
  const statement = database.prepare(query)
  if (values.length > 0) statement.bind(values)
  const rows = []
  while (statement.step()) rows.push(statement.getAsObject())
  statement.free()
  return rows
}

function persistDatabase() {
  const temporaryPath = `${databasePath}.tmp`
  writeFileSync(temporaryPath, Buffer.from(database.export()))
  renameSync(temporaryPath, databasePath)
}

function formatCustomer(row) {
  const createdDate = new Date(row.created_at)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Tashkent' })
  const customerDay = createdDate.toLocaleDateString('en-CA', { timeZone: 'Asia/Tashkent' })
  const date = today === customerDay
    ? 'Bugun'
    : new Intl.DateTimeFormat('uz-UZ', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Tashkent',
      }).format(createdDate)

  return {
    id: row.id,
    name: row.name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    status: row.status,
    value: row.value,
    date,
  }
}

app.use(express.json({ limit: '16kb' }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.get('/api/customers', (_request, response) => {
  const rows = queryAll('SELECT * FROM customers ORDER BY created_at DESC, id DESC')
  response.json({ customers: rows.map(formatCustomer) })
})

app.post('/api/customers', (request, response, next) => {
  const { name, company, email, phone, status = 'Faol' } = request.body ?? {}
  const customer = {
    name: typeof name === 'string' ? name.trim() : '',
    company: typeof company === 'string' ? company.trim() : '',
    email: typeof email === 'string' ? email.trim().toLowerCase() : '',
    phone: typeof phone === 'string' ? phone.trim() : '',
    status,
  }

  if (!customer.name || !customer.company || !customer.email || !customer.phone) {
    return response.status(400).json({ error: 'Ism, kompaniya, elektron pochta va telefon raqami majburiy.' })
  }
  if (customer.name.length > 120 || customer.company.length > 160 || customer.email.length > 254 || customer.phone.length > 40) {
    return response.status(400).json({ error: 'Kiritilgan ma’lumotlardan biri ruxsat etilgan uzunlikdan oshdi.' })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    return response.status(400).json({ error: 'Elektron pochta manzili noto‘g‘ri.' })
  }
  if (!allowedStatuses.has(customer.status)) {
    return response.status(400).json({ error: 'Mijoz holati noto‘g‘ri tanlangan.' })
  }

  try {
    database.run(`
      INSERT INTO customers (name, company, email, phone, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      customer.name,
      customer.company,
      customer.email,
      customer.phone,
      customer.status,
      new Date().toISOString(),
    ])
    const row = queryAll('SELECT * FROM customers WHERE id = last_insert_rowid()')[0]
    persistDatabase()
    return response.status(201).json({ customer: formatCustomer(row) })
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return response.status(409).json({ error: 'Bu elektron pochta bilan mijoz avval qo‘shilgan.' })
    }
    return next(error)
  }
})

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ error: 'So‘rov ma’lumotlari noto‘g‘ri formatda.' })
  }
  console.error('API xatosi:', error)
  return response.status(500).json({ error: 'Serverda xatolik yuz berdi. Keyinroq qayta urinib ko‘ring.' })
})

async function startServer() {
  mkdirSync(path.dirname(databasePath), { recursive: true })
  const SQL = await initSqlJs()
  const savedDatabase = existsSync(databasePath) ? readFileSync(databasePath) : null
  database = savedDatabase ? new SQL.Database(savedDatabase) : new SQL.Database()
  database.run(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      company TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      phone TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Faol', 'Muzokarada', 'Kutilmoqda')),
      value TEXT NOT NULL DEFAULT '—',
      created_at TEXT NOT NULL
    )
  `)

  if (queryAll('SELECT COUNT(*) AS count FROM customers')[0].count === 0) {
    const seedCustomers = [
      ['Aziza Karimova', 'NovaTech Solutions', 'aziza@novatech.uz', '+998 90 123 45 67', 'Faol', '24 500 000 so‘m', '2024-05-12T10:00:00.000Z'],
      ['Javohir Ismoilov', 'Urban Market', 'javohir@urban.uz', '+998 93 456 78 90', 'Muzokarada', '18 200 000 so‘m', '2024-05-10T10:00:00.000Z'],
      ['Madina Rasulova', 'Bright Media', 'madina@bright.uz', '+998 97 234 56 78', 'Faol', '12 800 000 so‘m', '2024-05-08T10:00:00.000Z'],
      ['Sardor Tursunov', 'Green Life', 'sardor@green.uz', '+998 99 876 54 32', 'Kutilmoqda', '9 600 000 so‘m', '2024-05-06T10:00:00.000Z'],
      ['Dilnoza Sobirova', 'Pixel Studio', 'dilnoza@pixel.uz', '+998 95 321 09 87', 'Faol', '7 450 000 so‘m', '2024-05-04T10:00:00.000Z'],
    ]
    database.run('BEGIN TRANSACTION')
    try {
      for (const customer of seedCustomers) {
        database.run(`
          INSERT INTO customers (name, company, email, phone, status, value, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, customer)
      }
      database.run('COMMIT')
    } catch (error) {
      database.run('ROLLBACK')
      throw error
    }
    persistDatabase()
  } else if (!savedDatabase) {
    persistDatabase()
  }

  server = app.listen(port, '127.0.0.1', () => {
    console.log(`CRM API http://127.0.0.1:${port} manzilida ishga tushdi`)
  })
}

function shutdown() {
  if (!server) {
    process.exit(0)
    return
  }
  server.close(() => {
    database.close()
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

startServer().catch((error) => {
  console.error('CRM API ishga tushmadi:', error)
  process.exitCode = 1
})

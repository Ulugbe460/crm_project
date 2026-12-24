# Nexus CRM

## Ishga tushirish

Node.js 20.19 yoki undan yangi versiyasi kerak. Paketlarni bir marta o‘rnating:

```sh
npm install
```

Frontend va API serverini birga ishga tushiring:

```sh
npm run dev:all
```

Vite dasturi `http://localhost:5173`, backend esa `http://127.0.0.1:3001` manzilida ishlaydi. Mijozlar ma’lumotlari birinchi ishga tushishda namuna yozuvlar bilan to‘ldiriladi va SQLite orqali `data/crm.sqlite` faylida saqlanadi.

## API

- `GET /api/health` — server holati
- `GET /api/customers` — mijozlar ro‘yxati
- `POST /api/customers` — yangi mijoz qo‘shish

Yangi mijoz yuborish namunasi:

```json
{
  "name": "Ali Valiyev",
  "company": "Namuna kompaniya",
  "email": "ali@example.uz",
  "phone": "+998 90 123 45 67",
  "status": "Faol"
}
```

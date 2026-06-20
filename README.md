# Smart Inventory Management System (SIMS)

A full-stack MERN (MongoDB, Express, React, Node.js) application for managing inventory in real time with analytics and stock alerts.

## Features
- 📊 **Dashboard** — Live stats: total assets, portfolio value, critical alerts  
- 📦 **Inventory** — Add, edit, delete assets with search and filtering  
- 📈 **Analytics** — Bar, Line and Doughnut charts for stock insights  
- 🔔 **Toast Notifications** — Real-time success/error feedback  
- ⚠️ **Low Stock Alerts** — Automatic warnings when stock drops below threshold  

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React, Vite, Framer Motion, Chart.js |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Icons | Lucide React |

## Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/sims-mern.git
cd sims-mern
```

### 2. Setup Backend
```bash
cd sims-backend
npm install
```
Create a `.env` file:
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key
```
Start the server:
```bash
npm start
```

### 3. Setup Frontend
```bash
cd sims-frontend
npm install
npm run dev
```
Open `http://localhost:5173`

## Project Structure
```
mern stack/
├── sims-backend/
│   ├── models/Product.js
│   ├── routes/products.js
│   ├── server.js
│   └── .env  (not committed)
└── sims-frontend/
    └── src/
        ├── App.jsx
        └── index.css
```

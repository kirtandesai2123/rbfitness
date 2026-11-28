# RB Fitness — Modern Web Application

A full-stack gym platform built for **RB Fitness** in **Gandevi, Navsari, Gujarat**. Rebuilt from the ground up to replace the legacy PHP codebase with a modern **React (Vite) + Node.js (Express) + PostgreSQL** stack.

---

## 🎨 Theme & Design Philosophy
- **Glacier Blue (`#A8D8EA`)**: Clean, energizing base and cards.
- **Deep Navy (`#1B2A4A`, `#0F1B33`)**: High contrast, authoritative brand framing.
- **Punch of Lemon (`#F7E733`)**: High-impact CTAs, badges, and focal points.
- **Typography**: Handcrafted pairing of **Syne** (bold geometric gym headings) and **DM Sans** (clean, readable body text).
- **Zero Generic AI Aesthetics**: Built specifically around the real RB Fitness facility at **Atmiya Complex, Gandevi**, incorporating authentic legacy data, images, schedule, and direct WhatsApp integrations.

---

## 🚀 Key Features

### 1. Public Facing Gym Website (No Login Required)
- **Hero Section**: High-impact banner with gym stats (500+ Members, 5+ Trainers, 50+ Equipment, 6 Days Open).
- **About RB Fitness**: Overview of the facility at Atmiya Complex with 4 key focus pillars (Expert Coaching, Modern Equipment, All Fitness Levels, Proven Results).
- **Interactive Facilities**: Showcase of Strength Training, Cardio Arena, Biomechanics Cables, Free Weights, and Functional Area.
- **Certified Coaches & Trainers**: Trainer cards with credentials and photo gallery.
- **Transparent Membership Plans**: Monthly (₹1,000), Quarterly (₹2,400), Half-Yearly (₹4,500), and Annual (₹9,000) with 1-click **Enquire on WhatsApp** action.
- **Contact & Location**: Live contact form that routes directly to WhatsApp (`+91 91730 82488`), verified gym hours (Morning: 5:30–10:30 AM, Evening: 4:00–9:00 PM), and embedded Google Maps coordinates.

### 2. Optional Login & Portals
- **Login Button**: Available in the top navbar and footer without any intrusive popups or gating.
- **Admin Portal (`/admin/dashboard` & `/admin/members`)**:
  - Full Member Management Database storing: **Name, Age, Gender, Address, Phone, Email, Gym Plan, and Renewal Due Date**.
  - Search by member name, phone, or email.
  - Filter by Active, Expired, or Blocked members.
  - Add / Edit / Delete member records.
  - Export full member database to CSV.
- **Customer Portal (`/customer/profile`)**:
  - View current plan details, enrollment date, renewal due date, and days remaining.
  - Direct 1-click WhatsApp renewal action.

---

## 📁 Project Structure

```
Project_RB/
├── client/                     # Frontend (React 18 + Vite + Tailwind CSS)
│   ├── public/
│   │   ├── assets/             # Scraped gym images (logo, machines, trainers)
│   │   ├── robots.txt          # SEO crawlers directive
│   │   └── sitemap.xml         # XML Sitemap
│   ├── src/
│   │   ├── api/                # Axios endpoints (auth, public, admin)
│   │   ├── components/         # Reusable UI cards, modal, table, navbar, footer
│   │   ├── context/            # AuthContext (JWT state & user persistence)
│   │   ├── hooks/              # useReveal (IntersectionObserver), useScrollPosition
│   │   ├── pages/
│   │   │   ├── HomePage.jsx    # Public gym landing page
│   │   │   ├── LoginPage.jsx   # Admin & Customer sign in
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── admin/          # Admin Dashboard & Member Database CRUD
│   │   │   └── customer/       # Customer profile & renewal view
│   │   ├── App.jsx             # React Router with Protected Routes
│   │   └── main.jsx
│   ├── tailwind.config.js      # Glacier + Navy + Lemon palette
│   └── vite.config.js          # API proxy to backend
│
├── server/                     # Backend (Node.js + Express + PostgreSQL)
│   ├── src/
│   │   ├── config/db.js        # PostgreSQL pool configuration
│   │   ├── controllers/        # Auth, Public, Admin, Customer controllers
│   │   ├── db/
│   │   │   ├── migrate.js      # Creates tables: users, members, plans, etc.
│   │   │   └── seed.js         # Seeds admin user & initial plans/facilities
│   │   ├── middleware/         # JWT verification, Admin role gate, Error handler
│   │   ├── routes/             # Express API routes
│   │   ├── utils/constants.js  # Real gym address, hours, maps, socials
│   │   └── index.js            # Express server entry point
│   ├── .env.example
│   └── package.json
└── public_html/                # Archived legacy PHP site
```

---

## 🛠️ How to Run Locally

### 1. Start the Backend API (Port 5001)
```bash
cd server
npm install
npm start
```
*Note: The server has built-in graceful fallbacks for all public gym data, so the website will work immediately even if your local PostgreSQL server is not running yet.*

### 2. Set Up PostgreSQL (When Ready)
1. Create a database named `rb_fitness` in your PostgreSQL instance:
   ```sql
   CREATE DATABASE rb_fitness;
   ```
2. Configure credentials in `server/.env`:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=rb_fitness
   DB_USER=your_postgres_username
   DB_PASSWORD=your_postgres_password
   JWT_SECRET=your_secret_key
   ```
3. Run the database migrations & seeds:
   ```bash
   cd server
   npm run setup
   ```
   *This automatically creates the `users`, `members`, `plans`, `facilities`, and `trainers` tables and seeds the admin account (`admin@rbfitness.com` / `admin123`).*

### 3. Start the Frontend (Port 5173)
```bash
cd client
npm install
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## 🔐 Default Credentials
- **Admin Account**: `admin@rbfitness.com` / `admin123`
- **Customer Demo**: `member@rbfitness.com` / `member123`

---

## 🌐 Production Hosting Compliance Checklist
- [x] **SEO Meta & OpenGraph**: Configured in `index.html` with title, description, keywords, Open Graph, and Twitter summary card.
- [x] **Schema.org JSON-LD**: Structured data for `HealthClub` including geo-coordinates, street address, telephone, and weekly hours.
- [x] **Robots & Sitemap**: `public/robots.txt` and `public/sitemap.xml` included.
- [x] **Responsive & Accessible**: Semantic HTML5 tags (`<header>`, `<main>`, `<section>`, `<footer>`, `<nav>`), `aria-labels`, and image `alt` tags.
- [x] **Production Bundle**: Minified and chunk-split using Vite (`npm run build`), ready to deploy to Vercel, Netlify, Render, or any VPS/CPanel hosting.

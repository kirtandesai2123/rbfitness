# 🚀 Production Deployment Guide: RB Fitness (www.rbfitness.in)

This guide provides step-by-step instructions to replace the legacy PHP/Laravel site on **www.rbfitness.in** (hosted on **Hostinger**) with the new **React + Node.js** platform.

---

## 📌 Current Status & Environment
- **Domain**: `rbfitness.in` / `www.rbfitness.in`
- **Host**: **Hostinger** (IP: `145.79.58.224`, Mail: `mx1.hostinger.com`)
- **Old Code**: Located in Hostinger's `public_html/` folder (archived in this workspace under `public_html/`).
- **New Code**:
  - `client/dist/` (Compiled production React frontend with routing `.htaccess`)
  - `server/` (Node.js API + dynamic photo gallery + QR biometric ID generator)

---

## 🛠️ Step 1: Back Up & Clear Old Files on Hostinger

1. Log into your **Hostinger hPanel** at [https://hpanel.hostinger.com](https://hpanel.hostinger.com).
2. Go to **Websites** → Click **Manage** next to `rbfitness.in`.
3. Open **File Manager** (Files → File Manager).
4. Navigate into the **`public_html/`** directory.
5. *(Optional Safety Step)* Select all files, right-click, and click **Compress / Download** to create a backup archive (e.g. `backup_old_site.zip`).
6. **Delete all files and folders inside `public_html/`** (except `.well-known` if present for SSL).

---

## 🌐 Deployment Options on Hostinger

Choose the method that matches your Hostinger plan:

---

### Option A: Hostinger Web Hosting with Node.js (Recommended)
*Available on Hostinger Cloud, Business Web Hosting, and plans with Node.js support in hPanel.*

1. **In Hostinger hPanel**:
   - In the left sidebar, search for or click **Node.js** (under **Advanced** or **Applications**).
   - If not enabled, click **Create Application**.
   - Set **Node.js version**: `v18.x` or `v20.x`.
   - Set **Application Root**: `/home/.../public_html` (or your uploaded project root).
   - Set **Application Startup File**: `server/src/index.js`.
2. **Upload Files**:
   - Upload the following to your Hostinger application folder:
     - `server/` (with its `package.json` and `src/`)
     - `client/dist/` (the compiled frontend)
     - `uploads/`
     - `.env` (configured for production)
3. **Install Dependencies**:
   - In the Node.js manager, click **Run npm install** (or open the **Terminal** in hPanel and run `cd server && npm install --production`).
4. **Start Application**:
   - Click **Start / Restart**.
   - Your site at `https://www.rbfitness.in` will now be live! The Node.js server automatically serves the React UI and powers the API.

---

### Option B: Hostinger Static Frontend + Free Cloud Backend
*Use this if your Hostinger plan is Standard Shared Hosting without Node.js daemon support.*

Since standard shared hosting only runs PHP and static files, you can host the frontend on Hostinger for free and host the Node.js API on a free cloud container (Render, Railway, or Fly.io).

#### 1. Upload Frontend to Hostinger `public_html`:
- On your local computer, open the **`client/dist/`** directory.
- Upload **all files inside `client/dist/`** directly into Hostinger's **`public_html/`**:
  ```
  public_html/
  ├── assets/
  ├── index.html
  ├── .htaccess        <-- (Included: handles React routing)
  ├── robots.txt
  └── sitemap.xml
  ```
- The frontend will load immediately at `https://www.rbfitness.in`.

#### 2. Deploy Backend to Render / Railway / Hostinger VPS:
- Create a free account on [Render.com](https://render.com) or [Railway.app](https://railway.app).
- Click **New Web Service** → Connect your GitHub repository.
- Root directory: `server`.
- Build Command: `npm install`.
- Start Command: `node src/index.js`.
- Copy your live backend URL (e.g. `https://rbfitness-api.onrender.com`).
- Update `client/src/api/axios.js` baseURL to point to your live backend URL, run `npm run build` locally, and upload the updated `client/dist/` to Hostinger.

---

### Option C: Hostinger VPS (Ubuntu / Debian with Nginx & PM2)
*If you are running a Hostinger KVM VPS:*

1. **SSH into your VPS**:
   ```bash
   ssh root@145.79.58.224
   ```
2. **Install Node.js 20 & PM2**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs nginx
   sudo npm install -g pm2
   ```
3. **Clone or Copy Project**:
   ```bash
   cd /var/www/
   git clone https://github.com/Riddheshpatel2903/rbfitness.git rbfitness
   cd rbfitness
   cd client && npm install && npm run build
   cd ../server && npm install
   ```
4. **Start Node Server with PM2**:
   ```bash
   PORT=5001 pm2 start src/index.js --name "rbfitness"
   pm2 save
   pm2 startup
   ```
5. **Configure Nginx Reverse Proxy** (`/etc/nginx/sites-available/rbfitness`):
   ```nginx
   server {
       server_name rbfitness.in www.rbfitness.in;

       location / {
           proxy_pass http://127.0.0.1:5001;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   Enable with `sudo ln -s /etc/nginx/sites-available/rbfitness /etc/nginx/sites-enabled/ && sudo systemctl restart nginx`.
6. **Enable Free SSL**:
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d rbfitness.in -d www.rbfitness.in
   ```

---

## 🔐 Environment Variables (`server/.env`)
Ensure your production `.env` contains:
```env
PORT=5001
NODE_ENV=production
JWT_SECRET=rb_fitness_production_super_secret_key_2026_gandevi

# (Optional: If using PostgreSQL. If omitted, built-in fileDb is active)
# DB_HOST=localhost
# DB_PORT=5432
# DB_USER=your_db_user
# DB_PASSWORD=your_db_password
# DB_NAME=rb_fitness
```

---

## ✅ Post-Deployment Verification Checklist
- [ ] Visit `https://www.rbfitness.in` — Hero, Gym Floor photos, and Leadership load instantly.
- [ ] Test Admin Login at `https://www.rbfitness.in/login` (`admin@rbfitness.com` / `admin123`).
- [ ] Test QR Self-Registration at `https://www.rbfitness.in/scan-join?token=rb-desk-gandevi-2026`.
- [ ] Verify dynamic 4-photo gym floor upload in Admin tab (`/admin/gallery`).
- [ ] Verify SSL padlock in the address bar.

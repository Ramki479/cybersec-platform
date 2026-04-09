# Deployment & Database Connection Guide
**CyberSec Coaching Platform**

This guide will walk you step-by-step through setting up your live MongoDB database and deploying your Node.js application to the internet so that anyone can access it.

---

## 🟢 Part 1: Setting up the Live Database (MongoDB Atlas)

Since we replaced the mock array with a real database, you need a live database cluster to permanently store user accounts and signups.

### 1. Create a Free Cluster
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas/database) and sign up for a free account.
2. Select **Build a Database**.
3. Choose the **M0 Free** tier (this is free forever).
4. Select any provider (e.g., AWS) and region closest to you, then click **Create**.

### 2. Configure Security & Database User
1. Under **Security Quickstart**, set up your connection:
   - **Username and Password**: Create a username (e.g., `admin`) and a password. **Keep this password safe**. Click **Create User**.
   - **Network Access**: Select **"Allow Access from Anywhere"** (this sets the IP to `0.0.0.0/0`). This is crucial so your deployment server can access the database.

### 3. Get Your Connection String
1. On your Database Deployments page, click the **Connect** button next to your cluster.
2. Choose **"Connect your application"** under drivers.
3. You will see a connection string that looks like this:
   `mongodb+srv://admin:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority`
4. Copy this exact string. 
5. Replace `<password>` in the string with the password you created in step 2.

---

## 🟢 Part 2: Local Testing (Optional but Recommended)

Before putting it on the internet, you can verify the database works locally.

1. Inside your `cybersec_template` folder, create a new file named exactly `.env`.
2. Inside `.env`, paste the following:
   ```text
   MONGODB_URI=mongodb+srv://admin:YOUR_ACTUAL_PASSWORD@cluster0.abcde.mongodb.net/cybersec_db?retryWrites=true&w=majority
   ```
   *(Note: Adding `cybersec_db` before the `?` tells MongoDB to name your database collection `cybersec_db`)*.
3. Open your terminal in the directory and run:
   ```bash
   npm install
   npm start
   ```
4. If you see `MongoDB successfully connected` in your terminal, it works! 

*(Because we set up `.gitignore` earlier, your `.env` file will naturally be ignored and your passwords won't accidentally be pushed to GitHub.)*

---

## 🟢 Part 3: Deploying your Application to the Internet

The easiest and most modern way to host a Node.js API and frontend is using **Render.com**. 

### 1. Push Your Code to GitHub
1. Go to [GitHub](https://github.com) and create a New Repository (e.g., `cybersec-platform`).
2. Push your `cybersec_template` folder up to the repository. 
   *(Make sure your `.gitignore` is intact so the massive `node_modules` folder isn't uploaded!)*

### 2. Connect to Render
1. Go to [Render.com](https://render.com) and sign up using your GitHub account.
2. In the Render Dashboard, click **New +** and select **Web Service**.
3. Render will show a list of your GitHub repositories. Click **Connect** on your `cybersec-platform` repository.

### 3. Configure the Deployment
Render will try to auto-detect your settings, but ensure the following are correct:
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Instance Type**: Free tier is sufficient.

### 4. Add the Database Secret (CRUCIAL STEP)
Since Render doesn't have access to your local `.env` file, you must give it the database string directly.
1. Scroll down the Render setup page to **Environment Variables**.
2. Click **Add Environment Variable**.
3. **Key**: Enter exactly `MONGODB_URI`
4. **Value**: Paste your full database connection string (with your password included).
5. Click **Create Web Service**.

### 5. Go Live
Render will now install your packages and start the server. This usually takes 2–3 minutes. 
Once you see the green `Live` status, Render will provide you with a `.onrender.com` URL. 

Your application is now fully deployed, and any user signups or logins will be permanently saved to your MongoDB Atlas dashboard!

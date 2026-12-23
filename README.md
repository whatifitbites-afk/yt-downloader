# Free Video Downloader — MP4 & MP3

A free website to download videos as MP4 and audio as MP3.
Built with Muse. Deploy it free on Vercel + Render.

> Only download videos you own, or videos that are Creative Commons / public domain,
> or where the creator allows downloading.

## What's in here
- `index.html` — the website (frontend)
- `server/index.js` — the downloader server (backend, Node.js)
- `server/package.json` — backend dependencies
- `server/render.yaml` — Render deploy config

## Deploy — step by step (free)

### 1. Put these files on GitHub
1. Make a free account at github.com
2. Create a new repository called `yt-downloader`
3. Upload all the files in this folder, keeping the same structure

### 2. Deploy the backend on Render (free)
1. Go to render.com → sign up with GitHub
2. New + → Web Service → pick your `yt-downloader` repo
3. Root Directory: `server`
4. Build Command: `npm install`
5. Start Command: `node index.js`
6. Plan: Free → Create Web Service
7. Wait 3–5 minutes. Copy your URL, e.g.
   `https://yt-downloader-server-xxxx.onrender.com`

### 3. Point the website at your server
1. Open `index.html`
2. Find the line: `const SERVER = 'https://YOUR-RENDER-URL.onrender.com';`
3. Replace it with your real Render URL from step 2
4. Save and push to GitHub

### 4. Deploy the website on Vercel (free)
1. Go to vercel.com → sign up with GitHub
2. Add New → Project → pick your `yt-downloader` repo
3. Deploy
4. You get a public link like `https://yt-downloader-xxxx.vercel.app`
5. Share that link — anyone with it can use the site

### 5. Keep the server awake 24/7 (free)
Render free sleeps after 15 minutes idle.
1. Go to uptimerobot.com → free account
2. Add New Monitor → Type: HTTP(s)
3. URL: your Render URL from step 2
4. Interval: 5 minutes → Create Monitor
UptimeRobot will ping it every 5 minutes, so it stays awake 24/7.

## Free limits (honest)
- Render free: 750 hours/month, sleeps without pings, weak server — slow with many users at once
- Vercel free: 100 GB bandwidth/month
- YouTube may block the server IP if many people download from it
- Not unlimited for the public — for personal use + a few friends it works fine

## Test it
1. Open your Vercel link
2. Paste one of your own YouTube videos
3. Pick MP4, click Download
4. Try MP3 the same way

const express = require('express');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');

// yt-dlp and ffmpeg are installed by build.sh into ./bin (Render's /usr/local/bin
// is read-only), so run the local yt-dlp binary and put ./bin on PATH so yt-dlp
// can find ffmpeg for merging/converting.
const BIN_DIR = path.join(__dirname, 'bin');
const YTDLP = path.join(BIN_DIR, 'yt-dlp');

const app = express();
app.use(cors());

// Health check — UptimeRobot pings this every 5 minutes to keep the free server awake
app.get('/', (req, res) => res.send('OK — downloader server is running'));

function isYouTubeUrl(url) {
  try {
    const u = new URL(url);
    return u.hostname === 'www.youtube.com' || u.hostname === 'youtube.com' ||
      u.hostname === 'youtu.be' || u.hostname === 'm.youtube.com' ||
      u.hostname === 'music.youtube.com';
  } catch { return false; }
}
app.get('/download', (req, res) => {
  const url = req.query.url;
  const format = req.query.format || 'mp4'; // mp4 or mp3
  if (!url || !isYouTubeUrl(url)) {
    return res.status(400).send('Invalid YouTube URL');
  }

  // yt-dlp is far more reliable than ytdl-core against YouTube's current blocks.
  // -f: best mp4 video+audio for mp4; best audio, converted to mp3, for mp3.
  // player_client=android: YouTube's web player demands a signed-in bot check from
  // datacenter IPs, while the Android client still serves the same videos.
  const args = format === 'mp3'
    ? ['-f', 'bestaudio/best', '--extract-audio', '--audio-format', 'mp3',
      '--audio-quality', '0', '--no-playlist', '--no-warnings',
      '--extractor-args', 'youtube:player_client=android',
      '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      '-o', '-', url]
    : ['-f', 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
      '--merge-output-format', 'mp4', '--no-playlist', '--no-warnings',
      '--extractor-args', 'youtube:player_client=android',
      '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      '-o', '-', url];

  // Stream the media straight to the client — no file is kept on the server.
  const ytdlp = spawn(YTDLP, args, { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, PATH: BIN_DIR + ':' + process.env.PATH } });
  let stderr = '';
  let headersSent = false;
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ytdlp.kill('SIGKILL');
    if (!headersSent) res.status(504).send('Download timed out — please try again.');
  }, 240000); // 4 minutes, under Render's timeout
  ytdlp.stdout.on('data', (chunk) => {
    if (timedOut) return;
    if (!headersSent) {
      headersSent = true;
      const ext = format === 'mp3' ? 'mp3' : 'mp4';
      const mime = format === 'mp3' ? 'audio/mpeg' : 'video/mp4';
      res.setHeader('Content-Type', mime);
      res.setHeader('Content-Disposition', `attachment; filename="download.${ext}"`);
    }
    res.write(chunk);
  });
  ytdlp.stderr.on('data', (d) => { stderr += d.toString(); });
  ytdlp.on('close', (code) => {
    clearTimeout(timer);
    if (timedOut) return;
    if (!headersSent) {
      console.error('yt-dlp failed:', stderr.slice(-500));
      const blocked = /sign in|bot|403|429|unavailable|private|age/i.test(stderr);
      res.status(500).send(blocked
        ? 'Download failed — YouTube blocked this video from this server. Try a different video, or try again later.'
        : 'Download failed — the video may be private, age-restricted, or blocked.');
    } else {
      res.end();
    }
  });
  ytdlp.on('error', (err) => {
    clearTimeout(timer);
    console.error('yt-dlp spawn error:', err);
    if (!headersSent) res.status(500).send('Download failed — server error, please try again.');
  });
  req.on('close', () => { if (!res.writableEnded) ytdlp.kill('SIGKILL'); });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));

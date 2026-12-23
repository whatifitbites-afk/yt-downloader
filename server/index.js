const express = require('express');
const cors = require('cors');
const ytdl = require('ytdl-core');
const ffmpeg = require('fluent-ffmpeg');

const app = express();
app.use(cors());

// Health check — UptimeRobot pings this every 5 minutes to keep the free server awake
app.get('/', (req, res) => res.send('OK — downloader server is running'));

app.get('/download', async (req, res) => {
  const url = req.query.url;
  const format = req.query.format || 'mp4'; // mp4 or mp3
  if (!url || !ytdl.validateURL(url)) {
    return res.status(400).send('Invalid YouTube URL');
  }
  try {
    const info = await ytdl.getInfo(url);
    const title = (info.videoDetails.title || 'video').replace(/[^a-zA-Z0-9 ]/g, '').trim() || 'video';
    if (format === 'mp3') {
      res.header('Content-Disposition', `attachment; filename="${title}.mp3"`);
      ffmpeg(ytdl(url, { quality: 'highestaudio' }))
        .toFormat('mp3')
        .on('error', () => { if (!res.headersSent) res.status(500).send('Conversion failed'); })
        .pipe(res);
    } else {
      res.header('Content-Disposition', `attachment; filename="${title}.mp4"`);
      ytdl(url, { quality: 'highestvideo' }).pipe(res);
    }
  } catch (e) {
    res.status(500).send('Download failed — the video may be private, age-restricted, or blocked.');
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));

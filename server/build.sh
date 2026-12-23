#!/bin/bash
set -e
npm install
# yt-dlp (YouTube downloader) + ffmpeg (needed to merge/convert to MP3)
curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
chmod +x /usr/local/bin/yt-dlp
apt-get update && apt-get install -y ffmpeg
yt-dlp --version
ffmpeg -version | head -n 1

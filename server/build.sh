#!/bin/bash
set -e
npm install
# yt-dlp (YouTube downloader) + ffmpeg (needed to merge/convert to MP3)
# NOTE: /usr/local/bin is read-only on Render, so install both tools into
# ./bin inside the app directory (writable) and let index.js use them.
mkdir -p bin
curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o bin/yt-dlp
chmod +x bin/yt-dlp
curl -L https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz -o /tmp/ffmpeg.tar.xz
tar -xf /tmp/ffmpeg.tar.xz -C /tmp
cp /tmp/ffmpeg-*-amd64-static/ffmpeg bin/ffmpeg
chmod +x bin/ffmpeg
./bin/yt-dlp --version
./bin/ffmpeg -version | head -n 1

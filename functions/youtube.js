const fs = require('fs')
const { exec } = require('child_process')
const path = require('path')
const ytdlp = require('yt-dlp-exec')

const TEMP_PATH = process.env.TEMP_PATH || '/data/temp'
const METADATA_PATH = process.env.METADATA_PATH || '/data/metadata'

function sanitizeString(str) {
  return str.replace(/[^a-zA-Z0-9\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]/g, '-')
}

async function downloadAudio(videoId) {
  const youtubeUrl = "https://www.youtube.com/watch?v=" + videoId

  if (!fs.existsSync(TEMP_PATH)) {
    fs.mkdirSync(TEMP_PATH, { recursive: true })
  }
  if (!fs.existsSync(METADATA_PATH)) {
    fs.mkdirSync(METADATA_PATH, { recursive: true })
  }

  const metadata = await ytdlp(youtubeUrl, {
    dumpSingleJson: true,
  })

  console.log(metadata.title)

  const mp3FilePath = path.join(TEMP_PATH, `${sanitizeString(metadata.title)}.mp3`)
  const metadataFilePath = path.join(METADATA_PATH, `${sanitizeString(metadata.title)}.txt`)

  fs.writeFileSync(metadataFilePath, JSON.stringify(metadata, null, 2))

  return new Promise((resolve, reject) => {
    exec(`yt-dlp -x --audio-format mp3 -o "${mp3FilePath}" "${youtubeUrl}"`, (error) => {
      if (error) {
        reject(error)
      } else {
        resolve(mp3FilePath)
      }
    })
  })
}

module.exports = { downloadAudio }

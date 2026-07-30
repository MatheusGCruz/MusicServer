const express = require('express')
const fs = require('fs')
const cors = require('cors')
const path = require('path')
const { downloadAudio } = require('./functions/youtube')

const app = express()

const PORT = process.env.PORT || 3016
const MUSIC_PATH = process.env.MUSIC_PATH || 'E:/Music'

app.get('/files', cors(), (req, res) => {
  const files = fs.readdirSync(MUSIC_PATH + "/")
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With')
  return res.send(files)
})

app.get('/:filename', cors(), (req, res) => {
  const filename = req.params.filename
  const filePath = MUSIC_PATH + "/" + [filename]
  if (!filename || !filePath || filename == 'null') {
    return res.status(404).send('Not Found')
  }

  const stat = fs.statSync(filePath)
  const fileSize = stat.size
  const range = req.headers.range

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-')
    const start = parseInt(parts[0], 10)
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1

    const chunkSize = end - start + 1
    const file = fs.createReadStream(filePath, { start, end })
    const head = {
      'Content-Range': 'bytes ' + start + '-' + end + '/' + fileSize,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': 'audio/mpeg3'
    }
    res.writeHead(206, head)
    file.pipe(res)
  } else {
    const head = {
      'Content-Length': fileSize,
      'Content-Type': 'audio/mpeg3'
    }
    res.writeHead(200, head)
    fs.createReadStream(filePath).pipe(res)
  }
})

app.get('/randomMusic', cors(), (req, res) => {
  fs.readdir(MUSIC_PATH + "/", (err, files) => {
    if (err) {
      return res.status(500).send('Failed to read music folder')
    }

    const mp3Files = files.filter(file => path.extname(file).toLowerCase() === '.mp3')
    if (mp3Files.length === 0) {
      return res.status(404).send('No MP3 files found')
    }

    const filename = mp3Files[Math.floor(Math.random() * mp3Files.length)]
    const filePath = MUSIC_PATH + "/" + [filename]

    if (!filename || !filePath || filename == 'null') {
      return res.status(404).send('Not Found')
    }

    const stat = fs.statSync(filePath)
    const fileSize = stat.size
    const range = req.headers.range

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-')
      const start = parseInt(parts[0], 10)
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1

      const chunkSize = end - start + 1
      const file = fs.createReadStream(filePath, { start, end })
      const head = {
        'Content-Range': 'bytes ' + start + '-' + end + '/' + fileSize,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': 'audio/mpeg3'
      }
      res.writeHead(206, head)
      file.pipe(res)
    } else {
      const head = {
        'Content-Length': fileSize,
        'Content-Type': 'audio/mpeg3'
      }
      res.writeHead(200, head)
      fs.createReadStream(filePath).pipe(res)
    }
  })
})

app.get('/youtube/:videoId', cors(), async (req, res) => {
  const videoId = req.params.videoId
  const filePath = await downloadAudio(videoId)
  if (!videoId || !filePath || videoId == 'null') {
    return res.status(404).send('Not Found')
  }

  const stat = fs.statSync(filePath)
  const fileSize = stat.size
  const range = req.headers.range

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-')
    const start = parseInt(parts[0], 10)
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1

    const chunkSize = end - start + 1
    const file = fs.createReadStream(filePath, { start, end })
    const head = {
      'Content-Range': 'bytes ' + start + '-' + end + '/' + fileSize,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': 'audio/mpeg3'
    }
    res.writeHead(206, head)
    file.pipe(res)
  } else {
    const head = {
      'Content-Length': fileSize,
      'Content-Type': 'audio/mpeg3'
    }
    res.writeHead(200, head)
    fs.createReadStream(filePath).pipe(res)
  }

  fs.unlinkSync(filePath)
})

app.listen(PORT, () => {
  console.log(`music server started on port ${PORT}`)
})

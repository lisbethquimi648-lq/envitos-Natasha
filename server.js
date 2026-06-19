const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const UPLOAD_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-_]/g, '_');
    cb(null, `${timestamp}_${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Solo immagini sono permesse.'));
    }
    cb(null, true);
  }
});

app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static(UPLOAD_DIR));

app.get('/uploads/list', (req, res) => {
  fs.readdir(UPLOAD_DIR, (err, files) => {
    if (err) {
      console.error('Errore lettura uploads:', err);
      return res.status(500).json({ error: 'Impossibile leggere le foto caricate.' });
    }
    const images = files.filter(file => /\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(file));
    res.json(images);
  });
});

app.post('/upload', upload.array('photos', 12), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'Nessun file caricato.' });
  }
  res.json({ message: `Caricate ${req.files.length} immagini con successo.` });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Errore interno del server.' });
});

app.listen(PORT, () => {
  console.log(`Server avviato su http://localhost:${PORT}`);
  console.log(`Upload directory: ${UPLOAD_DIR}`);
});
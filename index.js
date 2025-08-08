const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// 📍 Stockage avec multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname); // éviter les doublons
  }
});

const upload = multer({ storage });

// 📂 Rendre le dossier public pour affichage
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static('public'));
app.use(express.json());

// 🧾 Formulaire d’envoi
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ✅ Route pour envoyer un fichier
app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).send('Aucun fichier envoyé.');
  res.send(`Fichier envoyé avec succès : <a href="/uploads/${req.file.filename}" target="_blank">${req.file.filename}</a>`);
});

// ✅ Liste des fichiers
app.get('/files', (req, res) => {
  fs.readdir('./uploads', (err, files) => {
    if (err) return res.status(500).send('Erreur serveur');
    res.json(files);
  });
});

// ✅ Récupération d’un fichier spécifique
app.get('/files/:filename', (req, res) => {
  const filePath = path.join(__dirname, 'uploads', req.params.filename);
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('Fichier introuvable');
  }
});

app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});

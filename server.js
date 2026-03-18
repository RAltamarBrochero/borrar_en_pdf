const express = require("express");
const fileUpload = require("express-fileupload");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(fileUpload());
app.use(express.static(path.join(__dirname)));

app.post("/upload", (req, res) => {
  if (!req.files || !req.files.document) {
    return res.status(400).send("No se subió ningún archivo.");
  }
  const document = req.files.document;
  res.send(`Archivo recibido: ${document.name}`);
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

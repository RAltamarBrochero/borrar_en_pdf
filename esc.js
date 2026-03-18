

let pdfDoc = null;
let currentPage = 1;
let canvas = null;
let ctx = null;
let isSelecting = false;
let startX, startY, endX, endY;

async function processFile() {
  const fileInput = document.getElementById("fileInput");
  const file = fileInput.files[0];
  if (!file) return alert("Selecciona un archivo PDF");

  const reader = new FileReader();
  reader.onload = async function(e) {
    const typedarray = new Uint8Array(e.target.result);
    pdfDoc = await pdfjsLib.getDocument(typedarray).promise;
    renderPage(currentPage);
  };
  reader.readAsArrayBuffer(file);
}

async function renderPage(num) {
  const page = await pdfDoc.getPage(num);
  const viewport = page.getViewport({ scale: 1.5 });

  canvas = document.createElement("canvas");
  ctx = canvas.getContext("2d");
  canvas.height = viewport.height;
  canvas.width = viewport.width;

  const renderContext = {
    canvasContext: ctx,
    viewport: viewport
  };
  await page.render(renderContext).promise;

  const viewer = document.getElementById("viewer");
  viewer.innerHTML = "";
  viewer.appendChild(canvas);

  // Eventos para selección con el mouse
  canvas.addEventListener("mousedown", startSelection);
  canvas.addEventListener("mousemove", updateSelection);
  canvas.addEventListener("mouseup", endSelection);
}

// Iniciar selección
function startSelection(e) {
  isSelecting = true;
  const rect = canvas.getBoundingClientRect();
  startX = e.clientX - rect.left;
  startY = e.clientY - rect.top;
}

// Dibujar rectángulo de selección
function updateSelection(e) {
  if (!isSelecting) return;
  const rect = canvas.getBoundingClientRect();
  endX = e.clientX - rect.left;
  endY = e.clientY - rect.top;

  // Redibujar página
  renderPage(currentPage);

  // Dibujar rectángulo transparente
  ctx.strokeStyle = "blue";
  ctx.lineWidth = 2;
  ctx.strokeRect(startX, startY, endX - startX, endY - startY);
}

// Finalizar selección y borrar
function endSelection() {
  if (!isSelecting) return;
  isSelecting = false;

  const width = endX - startX;
  const height = endY - startY;

  ctx.fillStyle = "white";
  ctx.fillRect(startX, startY, width, height);

  // Preguntar si quiere escribir algo nuevo
  const nuevoTexto = prompt("Escribe el texto nuevo para esta zona:");
  if (nuevoTexto) {
    ctx.font = "20px Arial";
    ctx.fillStyle = "black";
    ctx.fillText(nuevoTexto, startX + 5, startY + 20);
  }
}

// Selectors
const canvas = document.getElementById('whiteboard');
const ctx = canvas.getContext('2d');
const penTool = document.getElementById('pen-tool');
const eraserTool = document.getElementById('eraser-tool');
const saveTool = document.getElementById('save-tool');
const shareTool = document.getElementById('share-tool');
const moreTool = document.getElementById('more-tool');
const moreModal = document.getElementById('more-modal');
const closeModal = document.getElementById('close-modal');
const colorPicker = document.getElementById('color-picker');
const startAnimation = document.getElementById('animation');
const stopAnimation = document.getElementById('stop-animation');
const magicWandTool = document.getElementById('magic-wand-tool');
const undoButton = document.getElementById('undo-tool');
const redoButton = document.getElementById('redo-tool');
const importTool = document.getElementById('import-tool');
const imageUpload = document.getElementById('image-upload');

// Undo/Redo Variables
let undoStack = [];
let redoStack = [];

// Variables
let isDrawing = false;
let tool = 'pen'; // Default tool
let currentColor = '#000000'; // Default color
let lineWidth = 5;
let animationInterval;

// Resize Canvas
function resizeCanvas() {
  // Save the current canvas content
  const canvasData = canvas.toDataURL();

  // Adjust canvas size
  const toolbarHeight = document.querySelector('.toolbar').offsetHeight;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight - toolbarHeight;

  // Restore the saved canvas content
  const img = new Image();
  img.src = canvasData;
  img.onload = () => {
    ctx.drawImage(img, 0, 0);
  };
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Utility to Get X/Y Coordinates
function getX(e) {
  return e.clientX || e.touches[0].clientX;
}

function getY(e) {
  return e.clientY || e.touches[0].clientY;
}

// Start/Stop Drawing
function startDrawing(e) {
  isDrawing = true;
  ctx.beginPath();
  ctx.moveTo(getX(e), getY(e));
  saveCanvasState();
}

function stopDrawing() {
  isDrawing = false;
}

function draw(e) {
  if (!isDrawing) return;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.strokeStyle = tool === 'pen' ? currentColor : '#FFFFFF'; // White for eraser
  ctx.lineTo(getX(e), getY(e));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(getX(e), getY(e));
}

// Event Listeners for Drawing
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('touchstart', startDrawing, { passive: true });
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);
canvas.addEventListener('touchend', stopDrawing, { passive: true });
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('touchmove', draw, { passive: true });

// Tool Selection
penTool.addEventListener('click', () => {
  tool = 'pen';
  saveCanvasState();
});
eraserTool.addEventListener('click', () => {
  tool = 'eraser';
  saveCanvasState();
});

// Color Picker
colorPicker.addEventListener('change', (e) => {
  currentColor = e.target.value;
  saveCanvasState();
});

// Save Drawing
saveTool.addEventListener('click', () => {
  html2canvas(canvas).then((canvas) => {
    const link = document.createElement('a');
    link.download = 'drawing.png';
    link.href = canvas.toDataURL();
    link.click();
  });
});

// Share Drawing
shareTool.addEventListener('click', async () => {
  if (navigator.share) {
    html2canvas(canvas).then((canvas) => {
      canvas.toBlob((blob) => {
        const file = new File([blob], 'drawing.png', { type: 'image/png' });
        navigator.share({
          files: [file],
          title: 'My Drawing',
        });
      });
    });
  } else {
    alert('Sharing not supported on this device.');
  }
});

// Modal Logic
moreTool.addEventListener('click', () => moreModal.classList.remove('hidden'));
closeModal.addEventListener('click', () => moreModal.classList.add('hidden'));

// Animation
startAnimation.addEventListener('click', () => {
  animationInterval = setInterval(() => {
    ctx.globalAlpha = Math.random();
    ctx.fillStyle = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
    ctx.fillRect(
      Math.random() * canvas.width,
      Math.random() * canvas.height,
      50,
      50
    );
  }, 100);
});

stopAnimation.addEventListener('click', () => {
  clearInterval(animationInterval);
  ctx.globalAlpha = 1.0;
});

// Magic Wand Tool
magicWandTool.addEventListener('click', () => {
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, `#${Math.floor(Math.random() * 16777215).toString(16)}`);
  gradient.addColorStop(1, `#${Math.floor(Math.random() * 16777215).toString(16)}`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = `#${Math.floor(Math.random() * 16777215).toString(16)}`;
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const size = Math.random() * 50 + 10;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, 2 * Math.PI);
    ctx.fill();
  }
});

// Undo/Redo Functionality
function saveCanvasState() {
  redoStack = [];
  undoStack.push(canvas.toDataURL());
  if (undoStack.length > 50) undoStack.shift();
}

function undo() {
  if (undoStack.length > 0) {
    redoStack.push(canvas.toDataURL());
    loadCanvasState(undoStack.pop());
  }
}

function redo() {
  if (redoStack.length > 0) {
    undoStack.push(canvas.toDataURL());
    loadCanvasState(redoStack.pop());
  }
}

function loadCanvasState(state) {
  const img = new Image();
  img.src = state;
  img.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
  };
}

undoButton.addEventListener('click', undo);
redoButton.addEventListener('click', redo);

// Import Image
importTool.addEventListener('click', () => imageUpload.click());
imageUpload.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (file) {
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = URL.createObjectURL(file);
  }
});

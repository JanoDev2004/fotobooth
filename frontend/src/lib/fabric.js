import * as fabric from 'fabric';

/**
 * Initializes a Fabric.js Canvas for photo editing, stickers, frames, and text layers.
 */
export function initFabricCanvas(canvasElement, width = 800, height = 1200) {
  const canvas = new fabric.Canvas(canvasElement, {
    width,
    height,
    preserveObjectStacking: true,
    selection: true,
    backgroundColor: '#ffffff'
  });
  return canvas;
}

/**
 * Adds a text element to the fabric canvas.
 */
export function addTextToCanvas(canvas, text = 'Fotobooth', options = {}) {
  const textObject = new fabric.IText(text, {
    left: canvas.width / 2,
    top: canvas.height - 80,
    originX: 'center',
    originY: 'center',
    fontFamily: 'sans-serif',
    fontSize: 28,
    fill: '#1e293b',
    ...options
  });
  canvas.add(textObject);
  canvas.setActiveObject(textObject);
  canvas.renderAll();
  return textObject;
}

/**
 * Adds an image/sticker from URL to the canvas.
 */
export async function addImageToCanvas(canvas, imageUrl, options = {}) {
  const img = await fabric.FabricImage.fromURL(imageUrl, { crossOrigin: 'anonymous' });
  img.set({
    left: canvas.width / 2,
    top: canvas.height / 2,
    originX: 'center',
    originY: 'center',
    scaleX: 0.5,
    scaleY: 0.5,
    ...options
  });
  canvas.add(img);
  canvas.setActiveObject(img);
  canvas.renderAll();
  return img;
}

/**
 * Exports the canvas composition to high-resolution PNG data URL.
 */
export function exportCanvasHighRes(canvas, multiplier = 2) {
  return canvas.toDataURL({
    format: 'png',
    quality: 1.0,
    multiplier
  });
}

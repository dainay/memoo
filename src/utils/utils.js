export function createCanvas(root) {
  const canvas = document.createElement("canvas");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
canvas.style.position = "absolute";
canvas.style.top = 0;
canvas.style.left = 0;
canvas.style.right = 0;
canvas.style.bottom = 0;
canvas.style.width = "100%";
canvas.style.height = "100%"; 
root.appendChild(canvas);

  const ctx = canvas.getContext("2d", { alpha: true });

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const dpr = Math.max(1, window.devicePixelRatio || 1);

  fitCanvasToParent(canvas, dpr);

  return { canvas, ctx, dpr };
}


export function fitCanvasToParent(canvas, dpr = 1) {
  const rect = canvas.getBoundingClientRect();
  const width  = Math.max(1, Math.floor(rect.width  * dpr));
  const height = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    return true; 
  }
  return false; 
}

export function textToPoints({ text, font, step, threshold, w, h }) {
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  octx.clearRect(0, 0, w, h);

  
  octx.fillStyle = '#000000ff';
  octx.font = font;
  octx.textAlign = 'center';
  octx.textBaseline = 'middle';
  octx.fillText(text, w / 2, h / 2);

  const img = octx.getImageData(0, 0, w, h).data;

  const points = [];
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4;
      const a = img[i + 3]; // альфа
      if (a > threshold) points.push({ x, y });
    }
  }
  return points;
}

export function _loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function pointsFromImage(appCtx, src, step = 4, alphaMin = 0.2) {
  const img = await _loadImage(src);

  const { canvas } = appCtx;            
  
  const off = document.createElement('canvas');
  off.width = canvas.width; 
  off.height = canvas.height;
  //off context
  const octx = off.getContext('2d');

  //create photo 600 by 500
  const W = 600, H = 600;

//   const dx = Math.round((ow - W) / 2);
//   const dy = Math.round((oh - H) / 2);

  octx.clearRect(0, 0, W, H);
 
  octx.drawImage(img, 0, 0, W, H);

  const data = octx.getImageData(0, 0, W, H).data;
  const pts = [];

  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      const i = (y * W + x) * 4;
      const r = data[i], g = data[i+1], b = data[i+2];

      // luminance formula
      const luma = 0.2126*r + 0.7152*g + 0.0722*b;
      const alpha = 1 - (luma / 255);

      if (alpha > alphaMin) {
        pts.push({ x:x, y: y, a: alpha });
      }
    }
  }
  return pts;
}

 
 
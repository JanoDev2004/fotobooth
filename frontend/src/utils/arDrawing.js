/**
 * Draws face-based AR decorations and overlays based on MediaPipe FaceLandmarks
 */
export function drawArOverlay(ctx, landmarks, arMode, canvasWidth, canvasHeight) {
  if (!landmarks || landmarks.length === 0 || arMode === 'none') return;

  const points = landmarks[0]; // first detected face
  if (!points || points.length < 468) return;

  // Key landmark indices from MediaPipe Face Mesh:
  // Left eye center: ~468 (or 33), Right eye center: ~473 (or 263)
  // Nose tip: 1
  // Top of forehead / hairline: 10
  // Chin: 152
  // Mouth center / under nose: 164 / 2
  // Left cheek: 234, Right cheek: 454

  const leftEye = points[33];
  const rightEye = points[263];
  const nose = points[1];
  const forehead = points[10];
  const chin = points[152];
  const upperLip = points[164] || points[2];

  const lx = leftEye.x * canvasWidth;
  const ly = leftEye.y * canvasHeight;
  const rx = rightEye.x * canvasWidth;
  const ry = rightEye.y * canvasHeight;
  const nx = nose.x * canvasWidth;
  const ny = nose.y * canvasHeight;
  const fx = forehead.x * canvasWidth;
  const fy = forehead.y * canvasHeight;

  const eyeDistance = Math.hypot(rx - lx, ry - ly);
  const angle = Math.atan2(ry - ly, rx - lx);

  ctx.save();

  if (arMode === 'glasses') {
    // Draw stylish retro/party sunglasses
    ctx.translate((lx + rx) / 2, (ly + ry) / 2);
    ctx.rotate(angle);

    const glassWidth = eyeDistance * 1.8;
    const glassHeight = eyeDistance * 0.8;

    // Sunglasses frames
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 4;

    // Left lens
    ctx.beginPath();
    ctx.roundRect(-glassWidth * 0.48, -glassHeight / 2, glassWidth * 0.44, glassHeight, [12, 12, 24, 24]);
    ctx.fill();
    ctx.stroke();

    // Right lens
    ctx.beginPath();
    ctx.roundRect(glassWidth * 0.04, -glassHeight / 2, glassWidth * 0.44, glassHeight, [12, 12, 24, 24]);
    ctx.fill();
    ctx.stroke();

    // Bridge between lenses
    ctx.beginPath();
    ctx.moveTo(-glassWidth * 0.05, -glassHeight * 0.1);
    ctx.lineTo(glassWidth * 0.05, -glassHeight * 0.1);
    ctx.stroke();

    // Highlight sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.moveTo(-glassWidth * 0.4, -glassHeight * 0.35);
    ctx.lineTo(-glassWidth * 0.15, -glassHeight * 0.35);
    ctx.lineTo(-glassWidth * 0.25, glassHeight * 0.2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(glassWidth * 0.12, -glassHeight * 0.35);
    ctx.lineTo(glassWidth * 0.37, -glassHeight * 0.35);
    ctx.lineTo(glassWidth * 0.27, glassHeight * 0.2);
    ctx.closePath();
    ctx.fill();
  } else if (arMode === 'ears') {
    // Cute Cat / Bunny Ears above forehead
    ctx.translate(fx, fy);
    ctx.rotate(angle);

    const earWidth = eyeDistance * 0.65;
    const earHeight = eyeDistance * 1.1;

    // Left ear
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.moveTo(-eyeDistance * 0.7, -eyeDistance * 0.1);
    ctx.lineTo(-eyeDistance * 0.9, -earHeight);
    ctx.lineTo(-eyeDistance * 0.2, -eyeDistance * 0.4);
    ctx.closePath();
    ctx.fill();

    // Left ear inner pink
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.moveTo(-eyeDistance * 0.65, -eyeDistance * 0.2);
    ctx.lineTo(-eyeDistance * 0.8, -earHeight * 0.85);
    ctx.lineTo(-eyeDistance * 0.3, -eyeDistance * 0.4);
    ctx.closePath();
    ctx.fill();

    // Right ear
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.moveTo(eyeDistance * 0.7, -eyeDistance * 0.1);
    ctx.lineTo(eyeDistance * 0.9, -earHeight);
    ctx.lineTo(eyeDistance * 0.2, -eyeDistance * 0.4);
    ctx.closePath();
    ctx.fill();

    // Right ear inner pink
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.moveTo(eyeDistance * 0.65, -eyeDistance * 0.2);
    ctx.lineTo(eyeDistance * 0.8, -earHeight * 0.85);
    ctx.lineTo(eyeDistance * 0.3, -eyeDistance * 0.4);
    ctx.closePath();
    ctx.fill();
  } else if (arMode === 'mustache') {
    // Fun retro handlebar mustache
    const mx = upperLip.x * canvasWidth;
    const my = upperLip.y * canvasHeight;
    ctx.translate(mx, my);
    ctx.rotate(angle);

    const mWidth = eyeDistance * 1.1;
    const mHeight = eyeDistance * 0.35;

    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath();
    ctx.moveTo(0, -mHeight * 0.2);
    // Left curl
    ctx.bezierCurveTo(-mWidth * 0.2, -mHeight * 0.8, -mWidth * 0.6, -mHeight * 0.2, -mWidth * 0.5, mHeight * 0.4);
    ctx.bezierCurveTo(-mWidth * 0.4, mHeight * 0.7, -mWidth * 0.15, mHeight * 0.1, 0, mHeight * 0.4);
    // Right curl
    ctx.bezierCurveTo(mWidth * 0.15, mHeight * 0.1, mWidth * 0.4, mHeight * 0.7, mWidth * 0.5, mHeight * 0.4);
    ctx.bezierCurveTo(mWidth * 0.6, -mHeight * 0.2, mWidth * 0.2, -mHeight * 0.8, 0, -mHeight * 0.2);
    ctx.fill();
  } else if (arMode === 'party-hat') {
    // Festive Birthday / Party Cone Hat
    ctx.translate(fx, fy - 10);
    ctx.rotate(angle);

    const hatWidth = eyeDistance * 0.9;
    const hatHeight = eyeDistance * 1.8;

    // Cone
    const grad = ctx.createLinearGradient(-hatWidth / 2, 0, hatWidth / 2, -hatHeight);
    grad.addColorStop(0, '#ec4899');
    grad.addColorStop(0.5, '#eab308');
    grad.addColorStop(1, '#8b5cf6');
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(-hatWidth / 2, 0);
    ctx.lineTo(0, -hatHeight);
    ctx.lineTo(hatWidth / 2, 0);
    ctx.closePath();
    ctx.fill();

    // Pom pom on top
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, -hatHeight, 14, 0, Math.PI * 2);
    ctx.fill();
  } else if (arMode === 'mesh') {
    // Subtle cyber face landmark dots
    ctx.fillStyle = 'rgba(236, 72, 153, 0.7)';
    for (let i = 0; i < points.length; i += 8) {
      const pt = points[i];
      ctx.beginPath();
      ctx.arc(pt.x * canvasWidth, pt.y * canvasHeight, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

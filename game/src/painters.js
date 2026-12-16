// Object painters: every scene element is drawn with canvas paths.
// Each painter draws centred on (0,0) at unit size s, facing `flip` (1 or -1).

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function rect(ctx, x, y, w, h, fill, r = 0) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

export const PAINTERS = {
  sun(ctx, s, c) {
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62,
        Math.cos(a) * s * 0.95, Math.sin(a) * s * 0.95, shade(c, 0.92), s * 0.13);
    }
    circle(ctx, 0, 0, s * 0.58, c);
    circle(ctx, -s * 0.18, -s * 0.1, s * 0.07, '#7a4a12');
    circle(ctx, s * 0.18, -s * 0.1, s * 0.07, '#7a4a12');
    ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.26, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = s * 0.07; ctx.stroke();
    ctx.restore();
  },
  cloud(ctx, s, c) {
    ellipse(ctx, 0, s * 0.12, s * 0.85, s * 0.34, shade(c, 0.9));
    circle(ctx, -s * 0.42, 0, s * 0.36, c);
    circle(ctx, 0, -s * 0.22, s * 0.46, c);
    circle(ctx, s * 0.45, -s * 0.02, s * 0.34, c);
    ellipse(ctx, 0, s * 0.14, s * 0.8, s * 0.3, c);
  },
  tree(ctx, s, c) {
    rect(ctx, -s * 0.09, s * 0.25, s * 0.18, s * 0.7, '#7a4a2b', s * 0.05);
    circle(ctx, 0, -s * 0.42, s * 0.55, shade(c, 0.85));
    circle(ctx, -s * 0.42, -s * 0.05, s * 0.4, c);
    circle(ctx, s * 0.42, -s * 0.05, s * 0.4, shade(c, 1.08));
    circle(ctx, 0, -s * 0.18, s * 0.48, c);
    for (const [x, y] of [[-0.3, -0.35], [0.25, -0.5], [0.05, -0.05], [-0.45, 0.05], [0.48, -0.2]])
      circle(ctx, x * s, y * s, s * 0.09, '#e2483d');
  },
  pine(ctx, s, c) {
    rect(ctx, -s * 0.08, s * 0.55, s * 0.16, s * 0.42, '#6b3f22', s * 0.04);
    tri(ctx, -s * 0.62, s * 0.62, s * 0.62, s * 0.62, 0, -s * 0.05, shade(c, 0.85));
    tri(ctx, -s * 0.5, s * 0.25, s * 0.5, s * 0.25, 0, -s * 0.45, c);
    tri(ctx, -s * 0.36, -s * 0.12, s * 0.36, -s * 0.12, 0, -s * 0.85, shade(c, 1.1));
    circle(ctx, 0, -s * 0.88, s * 0.09, '#ffd94d');
  },
  house(ctx, s, c) {
    rect(ctx, -s * 0.62, -s * 0.05, s * 1.24, s * 0.95, '#f6ead2', s * 0.04);
    rect(ctx, s * 0.3, -s * 0.78, s * 0.22, s * 0.5, '#b0563a');
    tri(ctx, -s * 0.78, -s * 0.02, s * 0.78, -s * 0.02, 0, -s * 0.72, c);
    rect(ctx, -s * 0.16, s * 0.3, s * 0.34, s * 0.6, shade(c, 0.75), s * 0.12);
    circle(ctx, s * 0.1, s * 0.62, s * 0.045, '#ffd94d');
    for (const x of [-0.42, 0.42]) {
      rect(ctx, x * s - s * 0.14, s * 0.14, s * 0.28, s * 0.28, '#a8d8ea', s * 0.03);
      line(ctx, x * s, s * 0.14, x * s, s * 0.42, '#f6ead2', s * 0.04);
      line(ctx, x * s - s * 0.14, s * 0.28, x * s + s * 0.14, s * 0.28, '#f6ead2', s * 0.04);
    }
  },
  flower(ctx, s, c) {
    line(ctx, 0, s * 0.15, 0, s * 0.95, '#3d8b4f', s * 0.09);
    ellipse(ctx, -s * 0.22, s * 0.55, s * 0.24, s * 0.1, '#4da862');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * s * 0.34, Math.sin(a) * s * 0.34 - s * 0.15, s * 0.26, s * 0.17, c);
    }
    circle(ctx, 0, -s * 0.15, s * 0.2, '#ffd94d');
    circle(ctx, 0, -s * 0.15, s * 0.1, '#f0a832');
  },
  mushroom(ctx, s, c) {
    rect(ctx, -s * 0.2, 0, s * 0.4, s * 0.75, '#f3e5cf', s * 0.14);
    ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.72, Math.PI, 0);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    for (const [x, y, r] of [[-0.35, -0.3, 0.13], [0.1, -0.48, 0.16], [0.42, -0.18, 0.11], [-0.05, -0.15, 0.09]])
      circle(ctx, x * s, y * s, r * s, '#fff6e8');
  },
  balloon(ctx, s, c) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.55);
    ctx.bezierCurveTo(-s * 0.75, s * 0.1, -s * 0.6, -s * 0.95, 0, -s * 0.95);
    ctx.bezierCurveTo(s * 0.6, -s * 0.95, s * 0.75, s * 0.1, 0, s * 0.55);
    ctx.fillStyle = c; ctx.fill();
    ellipse(ctx, -s * 0.25, -s * 0.45, s * 0.16, s * 0.3, 'rgba(255,255,255,0.45)');
    tri(ctx, -s * 0.1, s * 0.52, s * 0.1, s * 0.52, 0, s * 0.72, shade(c, 0.8));
    ctx.beginPath(); ctx.moveTo(0, s * 0.72);
    ctx.quadraticCurveTo(s * 0.18, s * 0.95, 0, s * 1.25);
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = s * 0.045; ctx.stroke();
  },
  bird(ctx, s, c, flip) {
    ctx.save(); ctx.scale(flip, 1);
    ellipse(ctx, 0, 0, s * 0.55, s * 0.38, c);
    circle(ctx, s * 0.45, -s * 0.3, s * 0.3, shade(c, 1.08));
    tri(ctx, s * 0.68, -s * 0.38, s * 1.0, -s * 0.24, s * 0.66, -s * 0.14, '#f0a832');
    circle(ctx, s * 0.52, -s * 0.38, s * 0.07, '#1c2433');
    ellipse(ctx, -s * 0.08, -s * 0.02, s * 0.34, s * 0.2, shade(c, 0.8));
    tri(ctx, -s * 0.5, -s * 0.05, -s * 0.95, -s * 0.35, -s * 0.85, s * 0.18, shade(c, 0.85));
    ellipse(ctx, s * 0.12, s * 0.18, s * 0.3, s * 0.18, 'rgba(255,255,255,0.75)');
    ctx.restore();
  },
  boat(ctx, s, c, flip) {
    ctx.save(); ctx.scale(flip, 1);
    line(ctx, 0, -s * 0.95, 0, s * 0.35, '#6b4a2f', s * 0.08);
    tri(ctx, s * 0.06, -s * 0.92, s * 0.06, s * 0.28, s * 0.72, s * 0.28, '#ffffff');
    tri(ctx, -s * 0.06, -s * 0.7, -s * 0.06, s * 0.28, -s * 0.52, s * 0.28, shade(c, 1.25));
    tri(ctx, 0, -s * 0.98, s * 0.42, -s * 0.86, 0, -s * 0.74, c);
    ctx.beginPath();
    ctx.moveTo(-s * 0.85, s * 0.35); ctx.lineTo(s * 0.85, s * 0.35);
    ctx.lineTo(s * 0.58, s * 0.85); ctx.lineTo(-s * 0.58, s * 0.85);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    rect(ctx, -s * 0.85, s * 0.35, s * 1.7, s * 0.14, shade(c, 0.75));
    ctx.restore();
  },
  lamp(ctx, s, c) {
    rect(ctx, -s * 0.06, -s * 0.3, s * 0.12, s * 1.25, '#37404f');
    rect(ctx, -s * 0.28, s * 0.88, s * 0.56, s * 0.12, '#37404f', s * 0.05);
    circle(ctx, 0, -s * 0.55, s * 0.42, 'rgba(255,217,77,0.28)');
    circle(ctx, 0, -s * 0.55, s * 0.27, c);
    tri(ctx, -s * 0.34, -s * 0.72, s * 0.34, -s * 0.72, 0, -s * 1.02, '#37404f');
  },
  star(ctx, s, c) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? s * 0.45 : s * 0.95;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    circle(ctx, -s * 0.14, -s * 0.08, s * 0.07, '#7a4a12');
    circle(ctx, s * 0.14, -s * 0.08, s * 0.07, '#7a4a12');
  },
  rocket(ctx, s, c, flip) {
    ctx.save(); ctx.scale(flip, 1); ctx.rotate(0.5);
    tri(ctx, -s * 0.18, s * 0.45, s * 0.18, s * 0.45, 0, s * 1.05, '#f0a832');
    tri(ctx, -s * 0.1, s * 0.45, s * 0.1, s * 0.45, 0, s * 0.8, '#ffd94d');
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.0);
    ctx.bezierCurveTo(s * 0.42, -s * 0.5, s * 0.4, s * 0.2, s * 0.34, s * 0.5);
    ctx.lineTo(-s * 0.34, s * 0.5);
    ctx.bezierCurveTo(-s * 0.4, s * 0.2, -s * 0.42, -s * 0.5, 0, -s * 1.0);
    ctx.fillStyle = '#eef2f7'; ctx.fill();
    tri(ctx, -s * 0.34, s * 0.15, -s * 0.68, s * 0.62, -s * 0.3, s * 0.55, c);
    tri(ctx, s * 0.34, s * 0.15, s * 0.68, s * 0.62, s * 0.3, s * 0.55, c);
    circle(ctx, 0, -s * 0.3, s * 0.2, '#a8d8ea');
    circle(ctx, 0, -s * 0.3, s * 0.2, 'transparent');
    ctx.beginPath(); ctx.arc(0, -s * 0.3, s * 0.2, 0, Math.PI * 2);
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.07; ctx.stroke();
    rect(ctx, -s * 0.34, s * 0.34, s * 0.68, s * 0.16, c);
    ctx.restore();
  },
  planet(ctx, s, c) {
    circle(ctx, 0, 0, s * 0.62, c);
    ellipse(ctx, -s * 0.2, -s * 0.15, s * 0.2, s * 0.12, shade(c, 0.85));
    ellipse(ctx, s * 0.25, s * 0.22, s * 0.16, s * 0.1, shade(c, 1.12));
    ctx.save(); ctx.rotate(-0.32);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 1.05, s * 0.3, 0, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = shade(c, 1.3); ctx.lineWidth = s * 0.14; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, s * 1.05, s * 0.3, 0, Math.PI + 0.15, Math.PI * 2 - 0.15);
    ctx.strokeStyle = shade(c, 0.9); ctx.stroke();
    ctx.restore();
  },
  cat(ctx, s, c, flip) {
    ctx.save(); ctx.scale(flip, 1);
    ctx.beginPath(); ctx.moveTo(-s * 0.55, s * 0.35);
    ctx.quadraticCurveTo(-s * 1.05, s * 0.1, -s * 0.85, -s * 0.55);
    ctx.strokeStyle = shade(c, 0.9); ctx.lineWidth = s * 0.2; ctx.lineCap = 'round'; ctx.stroke();
    ellipse(ctx, 0, s * 0.3, s * 0.58, s * 0.48, c);
    circle(ctx, s * 0.38, -s * 0.28, s * 0.4, c);
    tri(ctx, s * 0.08, -s * 0.55, s * 0.2, -s * 0.95, s * 0.42, -s * 0.6, c);
    tri(ctx, s * 0.5, -s * 0.62, s * 0.72, -s * 0.92, s * 0.78, -s * 0.45, c);
    circle(ctx, s * 0.26, -s * 0.32, s * 0.06, '#1c2433');
    circle(ctx, s * 0.54, -s * 0.32, s * 0.06, '#1c2433');
    tri(ctx, s * 0.36, -s * 0.18, s * 0.46, -s * 0.18, s * 0.41, -s * 0.1, '#e87a90');
    ellipse(ctx, s * 0.1, s * 0.55, s * 0.34, s * 0.24, 'rgba(255,255,255,0.55)');
    ctx.restore();
  },
  kite(ctx, s, c, flip) {
    ctx.save(); ctx.scale(flip, 1);
    tri(ctx, 0, -s * 0.95, s * 0.55, -s * 0.1, 0, -s * 0.1, c);
    tri(ctx, 0, -s * 0.95, -s * 0.55, -s * 0.1, 0, -s * 0.1, shade(c, 1.2));
    tri(ctx, 0, s * 0.75, s * 0.55, -s * 0.1, 0, -s * 0.1, shade(c, 0.85));
    tri(ctx, 0, s * 0.75, -s * 0.55, -s * 0.1, 0, -s * 0.1, shade(c, 1.05));
    ctx.beginPath(); ctx.moveTo(0, s * 0.75);
    ctx.quadraticCurveTo(s * 0.3, s * 1.05, -s * 0.05, s * 1.35);
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = s * 0.04; ctx.stroke();
    for (const [x, y] of [[0.16, 0.95], [0.05, 1.18]])
      tri(ctx, x * s - s * 0.12, y * s, x * s + s * 0.12, y * s, x * s, y * s + s * 0.14, '#ffd94d');
    ctx.restore();
  },
  umbrella(ctx, s, c) {
    line(ctx, 0, -s * 0.1, 0, s * 0.85, '#5a4632', s * 0.08);
    ctx.beginPath(); ctx.arc(0, s * 0.85, s * 0.18, 0, Math.PI);
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = s * 0.08; ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.85);
      ctx.arc(0, -s * 0.05, s * 0.95, Math.PI + (i * Math.PI) / 4, Math.PI + ((i + 1) * Math.PI) / 4);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? '#ffffff' : c; ctx.fill();
    }
    circle(ctx, 0, -s * 0.88, s * 0.08, shade(c, 0.8));
  },
  snowman(ctx, s, c) {
    circle(ctx, 0, s * 0.5, s * 0.55, '#ffffff');
    circle(ctx, 0, -s * 0.28, s * 0.4, '#ffffff');
    rect(ctx, -s * 0.42, -s * 0.72, s * 0.84, s * 0.1, '#37404f', s * 0.04);
    rect(ctx, -s * 0.27, -s * 1.12, s * 0.54, s * 0.44, '#37404f', s * 0.04);
    rect(ctx, -s * 0.27, -s * 0.8, s * 0.54, s * 0.12, c);
    circle(ctx, -s * 0.14, -s * 0.36, s * 0.05, '#1c2433');
    circle(ctx, s * 0.14, -s * 0.36, s * 0.05, '#1c2433');
    tri(ctx, 0, -s * 0.28, s * 0.42, -s * 0.2, 0, -s * 0.16, '#f07f2e');
    for (const y of [0.32, 0.55, 0.78]) circle(ctx, 0, y * s, s * 0.06, '#37404f');
    line(ctx, -s * 0.45, s * 0.3, -s * 0.95, -s * 0.15, '#6b4a2f', s * 0.07);
    line(ctx, s * 0.45, s * 0.3, s * 0.95, -s * 0.15, '#6b4a2f', s * 0.07);
    rect(ctx, -s * 0.3, -s * 0.02, s * 0.6, s * 0.16, c, s * 0.07);
  },
  fish(ctx, s, c, flip) {
    ctx.save(); ctx.scale(flip, 1);
    tri(ctx, -s * 0.45, 0, -s * 0.95, -s * 0.42, -s * 0.95, s * 0.42, shade(c, 0.85));
    ellipse(ctx, 0, 0, s * 0.62, s * 0.4, c);
    tri(ctx, -s * 0.1, -s * 0.32, s * 0.25, -s * 0.32, s * 0.05, -s * 0.62, shade(c, 0.9));
    circle(ctx, s * 0.36, -s * 0.1, s * 0.09, '#ffffff');
    circle(ctx, s * 0.38, -s * 0.1, s * 0.05, '#1c2433');
    ctx.beginPath(); ctx.arc(s * 0.18, 0, s * 0.3, -1.1, 1.1);
    ctx.strokeStyle = shade(c, 0.75); ctx.lineWidth = s * 0.06; ctx.stroke();
    ellipse(ctx, -s * 0.05, s * 0.12, s * 0.2, s * 0.12, shade(c, 1.15));
    ctx.restore();
  },
  butterfly(ctx, s, c, flip) {
    ctx.save(); ctx.scale(flip, 1);
    ellipse(ctx, -s * 0.42, -s * 0.3, s * 0.42, s * 0.3, c);
    ellipse(ctx, s * 0.42, -s * 0.3, s * 0.42, s * 0.3, shade(c, 1.1));
    ellipse(ctx, -s * 0.36, s * 0.28, s * 0.34, s * 0.24, shade(c, 0.85));
    ellipse(ctx, s * 0.36, s * 0.28, s * 0.34, s * 0.24, c);
    for (const x of [-0.45, 0.45]) circle(ctx, x * s, -s * 0.32, s * 0.11, '#ffffff');
    ellipse(ctx, 0, 0, s * 0.11, s * 0.55, '#37404f');
    circle(ctx, 0, -s * 0.58, s * 0.14, '#37404f');
    line(ctx, 0, -s * 0.68, -s * 0.3, -s * 0.98, '#37404f', s * 0.045);
    line(ctx, 0, -s * 0.68, s * 0.3, -s * 0.98, '#37404f', s * 0.045);
    ctx.restore();
  },
};

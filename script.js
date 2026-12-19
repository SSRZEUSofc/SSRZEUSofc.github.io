const canvas = document.getElementById("bouquet");
const ctx = canvas.getContext("2d");

let width, height, scale;
let stars = [];
let flowers = [];
let startTime = performance.now();

const symbols = ".,:;!*#%&@";

const palette = [
    "#ff3459", // Red
    "#ff65bd", // Pink
    "#ffe45e", // Yellow
    "#fff1d6", // Cream
    "#b66bff", // Purple
    "#ffab73"  // Peach
];

// Flower positions and sizes
const layout = [
    [-0.19, -0.25, 0.13, 3],
    [ 0.00, -0.34, 0.12, 5],
    [ 0.20, -0.26, 0.13, 2],
    [-0.28, -0.05, 0.14, 2],
    [ 0.25, -0.04, 0.14, 4],
    [-0.03, -0.15, 0.19, 0],
    [-0.17,  0.10, 0.17, 1],
    [ 0.15,  0.12, 0.18, 3],
    [-0.22,  0.25, 0.12, 2],
    [ 0.02,  0.26, 0.17, 5]
];

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    scale = Math.min(width * 0.95, height * 0.95);

    stars = Array.from({ length: 180 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.5 + 0.3,
        phase: Math.random() * Math.PI * 2
    }));

    flowers = layout.map((f, i) => ({
        x: width / 2 + f[0] * scale,
        y: height * 0.43 + f[1] * scale,
        radius: f[2] * scale,
        color: palette[f[3]],
        rotation: i * 0.7,
        delay: i * 0.12
    }));
}

function drawStars(time) {
    for (const star of stars) {
        const glow = 0.35 +
            0.25 * Math.sin(time * 1.5 + star.phase);

        ctx.fillStyle = `rgba(255,255,255,${glow})`;
        ctx.fillRect(
            star.x, star.y,
            star.size, star.size
        );
    }
}

function drawStem(flower, time) {
    const baseX = width / 2;
    const baseY = height * 0.83;
    const step = Math.max(4, scale / 110);

    ctx.font = `${step * 1.3}px monospace`;
    ctx.textAlign = "center";

    for (let t = 0; t <= 1; t += 0.012) {
        const x = baseX +
            (flower.x - baseX) * t * t;

        const y = baseY +
            (flower.y - baseY) * t;

        const sway = Math.sin(time + t * 2) * 2;

        ctx.fillStyle = t > 0.5
            ? "#65d66b"
            : "#258c48";

        ctx.fillText("|", x + sway, y);
        ctx.fillText(":", x + sway + step * 0.5, y);
    }
}

function drawLeaf(x, y, angle, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const step = Math.max(3, scale / 130);
    ctx.font = `${step * 1.4}px monospace`;
    ctx.fillStyle = "#56c86a";

    for (let py = 0; py < size; py += step) {
        const t = py / size;
        const spread = Math.sin(t * Math.PI) * size * 0.2;

        for (let px = -spread; px < spread; px += step) {
            ctx.fillText("#", px, -py);
        }
    }

    ctx.restore();
}

function drawLily(flower, time) {
    const progress = Math.min(
        1,
        Math.max(0, (time - flower.delay) / 2)
    );

    const bloom = 1 - Math.pow(1 - progress, 3);

    if (bloom <= 0) return;

    const radius = flower.radius * bloom;
    const step = Math.max(2.5, scale / 145);

    ctx.save();
    ctx.translate(flower.x, flower.y);

    ctx.font = `${step * 1.35}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let y = -radius; y <= radius; y += step) {
        for (let x = -radius; x <= radius; x += step * 0.65) {

            const angle = Math.atan2(y, x);
            const distance = Math.sqrt(x * x + y * y);

            // Six pointed lily petals
            const petal = Math.pow(
                Math.abs(Math.cos(
                    3 * angle + flower.rotation
                )), 0.8
            );

            const edge = radius * (0.25 + 0.75 * petal);

            if (distance > edge) continue;

            const depth = distance / edge;

            const index = Math.min(
                symbols.length - 1,
                Math.floor(depth * symbols.length)
            );

            ctx.fillStyle = flower.color;
            ctx.globalAlpha = 0.55 + 0.45 * depth;

            ctx.fillText(symbols[index], x, y);
        }
    }

    // Golden centre of the flower
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffcf63";

    for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        const r = radius * 0.14;

        ctx.fillText(
            "*",
            Math.cos(angle) * r,
            Math.sin(angle) * r
        );
    }

    ctx.fillStyle = "#fff3b0";
    ctx.fillText("@", 0, 0);

    ctx.restore();
}

function animate(now) {
    const time = (now - startTime) / 1000;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);

    drawStars(time);

    for (const flower of flowers) {
        drawStem(flower, time);
    }

    for (let i = 0; i < 8; i++) {
        const direction = i % 2 === 0 ? -1 : 1;

        drawLeaf(
            width / 2 + direction * i * scale * 0.012,
            height * 0.81 - i * scale * 0.012,
            direction * (0.4 + i * 0.08),
            scale * 0.13
        );
    }

    for (const flower of flowers) {
        drawLily(flower, time);
    }

    requestAnimationFrame(animate);
}

window.addEventListener("resize", resize);

resize();
requestAnimationFrame(animate);

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");

const phrase = "обичам те";

let width = 0;
let height = 0;
let dpr = 1;

let branches = [];
let blossoms = [];
let stars = [];

let startTime = performance.now();

const rand = (min, max) =>
    min + Math.random() * (max - min);

function ease(t) {
    t = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - t, 3);
}

// Настройка на Canvas

function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildTree();
}

// Генериране на дървото

function buildTree() {
    branches = [];
    blossoms = [];
    stars = [];

    const scale = Math.min(
        width / 900,
        height / 720,
        1.15
    );

    const baseX = width * 0.5;
    const baseY = height * 0.83;

    const trunkHeight =
        Math.min(height * 0.43, 310) * scale;

    function branch(
        x, y, angle, length,
        depth, thickness, delay
    ) {
        const bend = rand(-0.13, 0.13);

        const endX =
            x + Math.sin(angle + bend) * length;

        const endY =
            y - Math.cos(angle + bend) * length;

        branches.push({
            x, y, endX, endY,
            length, depth, thickness, delay
        });

        if (depth <= 0) {
            blossoms.push({
                x: endX,
                y: endY,
                size: rand(8, 17) * scale,
                delay: delay + 0.55
            });

            return;
        }

        const spread = depth === 4 ? 0.58 : 0.48;

        branch(
            endX, endY,
            angle - spread + rand(-0.12, 0.12),
            length * rand(0.68, 0.78),
            depth - 1,
            thickness * 0.72,
            delay + 0.48
        );

        branch(
            endX, endY,
            angle + spread + rand(-0.12, 0.12),
            length * rand(0.68, 0.78),
            depth - 1,
            thickness * 0.72,
            delay + 0.48
        );

        if (depth >= 3 && Math.random() > 0.38) {
            branch(
                endX, endY,
                angle + rand(-0.2, 0.2),
                length * 0.56,
                depth - 1,
                thickness * 0.62,
                delay + 0.58
            );
        }
    }

    branch(
        baseX,
        baseY,
        0,
        trunkHeight,
        4,
        8 * scale,
        0
    );

    // Допълнителни цветове в короната

    for (let i = 0; i < 38; i++) {
        blossoms.push({
            x: baseX + rand(-width * 0.22, width * 0.22),
            y: baseY - rand(
                trunkHeight * 0.45,
                trunkHeight * 1.35
            ),
            size: rand(5, 11) * scale,
            delay: rand(2.2, 5.2)
        });
    }

    // Светещи частици

    for (let i = 0; i < 100; i++) {
        stars.push({
            x: rand(0, width),
            y: rand(0, height),
            r: rand(0.4, 1.5),
            phase: rand(0, Math.PI * 2),
            speed: rand(0.4, 1.4)
        });
    }
}

// Изписване на думите по клоните

function drawWordOnLine(
    x1, y1, x2, y2,
    progress, thickness, alpha, color
) {
    const dx = x2 - x1;
    const dy = y2 - y1;

    const len = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);

    const fontSize = Math.max(
        5.5,
        Math.min(11, thickness * 1.35)
    );

    ctx.save();

    ctx.translate(x1, y1);
    ctx.rotate(angle);

    ctx.font = `${fontSize}px Georgia, serif`;
    ctx.textBaseline = "middle";

    const wordWidth =
        ctx.measureText(phrase + "  ").width;

    const visible = len * progress;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;

    for (let p = 0; p < visible; p += wordWidth) {
        ctx.fillText(
            phrase,
            p,
            Math.sin(p * 0.035) * 0.6
        );
    }

    ctx.restore();
}

// Генериране на розовите цветове

function drawBlossom(b, progress, time) {
    const appear = ease(
        (progress - b.delay) / 0.75
    );

    if (appear <= 0) return;

    ctx.save();

    ctx.translate(b.x, b.y);
    ctx.globalAlpha = appear;

    const pulse =
        1 + Math.sin(time * 0.0018 + b.x) * 0.06;

    const size = b.size * pulse;

    for (let i = 0; i < 5; i++) {
        ctx.save();

        ctx.rotate(i * Math.PI * 2 / 5);
        ctx.translate(0, -size * 0.38);
        ctx.rotate(-0.35);

        ctx.font =
            `${Math.max(5, size * 0.38)}px Georgia, serif`;

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.shadowColor = "#ff8fc8";
        ctx.shadowBlur = 9;

        ctx.fillStyle =
            i % 2 ? "#ffc3df" : "#ff91c7";

        ctx.fillText(phrase, 0, 0);

        ctx.restore();
    }

    ctx.beginPath();

    ctx.arc(
        0, 0,
        Math.max(1.5, size * 0.09),
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#fff0f8";
    ctx.shadowColor = "#ff9dce";
    ctx.shadowBlur = 12;

    ctx.fill();

    ctx.restore();
}

// Основна анимация

function draw(now) {
    ctx.clearRect(0, 0, width, height);

    const elapsed = (now - startTime) / 1000;
    const progress = ease(elapsed / 9);

    // Мигащи частици

    for (const s of stars) {
        const twinkle =
            0.25 +
            (Math.sin(
                now * 0.001 * s.speed + s.phase
            ) + 1) * 0.28;

        ctx.globalAlpha = twinkle;
        ctx.fillStyle = "#ffd7eb";

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    // Първоначален надпис

    if (elapsed < 2.4) {
        const alpha = 1 - ease(elapsed / 2.4);

        ctx.save();

        ctx.globalAlpha = alpha;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.font =
            `italic ${Math.min(54, width * 0.12)}px Georgia`;

        ctx.shadowColor = "#ff8fc8";
        ctx.shadowBlur = 25;
        ctx.fillStyle = "#ffe4f2";

        ctx.fillText(
            phrase,
            width / 2,
            height * 0.52
        );

        ctx.restore();
    }

    // Растеж на клоните

    for (const br of branches) {
        const local = ease(
            (progress * 9 - br.delay) / 1.45
        );

        if (local <= 0) continue;

        const alpha = 0.5 + local * 0.5;

        // Светещ контур

        ctx.save();

        ctx.globalAlpha = alpha * 0.22;
        ctx.strokeStyle = "#f58aba";

        ctx.lineWidth = Math.max(
            1,
            br.thickness * 1.9
        );

        ctx.lineCap = "round";
        ctx.shadowColor = "#f58aba";
        ctx.shadowBlur = 12;

        ctx.beginPath();

        ctx.moveTo(br.x, br.y);

        ctx.lineTo(
            br.x + (br.endX - br.x) * local,
            br.y + (br.endY - br.y) * local
        );

        ctx.stroke();

        ctx.restore();

        // Думите изграждат клона

        drawWordOnLine(
            br.x,
            br.y,
            br.endX,
            br.endY,
            local,
            br.thickness,
            alpha,
            br.depth > 2
                ? "#ffd0e7"
                : "#f6a4ce"
        );
    }

    // Поява на цветовете

    for (const b of blossoms) {
        drawBlossom(b, progress * 9, now);
    }

    // Движещи се надписи около дървото

    if (progress > 0.55) {
        for (let i = 0; i < 24; i++) {
            const t = now * 0.00025 + i * 2.4;

            const x =
                width * 0.5 +
                Math.sin(t + i) * width * 0.24;

            const y =
                height * 0.55 +
                Math.cos(t * 1.3 + i) * height * 0.2;

            ctx.globalAlpha = 0.22 + progress * 0.35;
            ctx.fillStyle = "#ffadd2";
            ctx.font = "9px Georgia, serif";

            ctx.fillText(phrase, x, y);
        }
    }

    ctx.globalAlpha = 1;

    requestAnimationFrame(draw);
}

// Бутон за рестартиране

document.getElementById("replay").addEventListener(
    "click",
    () => {
        startTime = performance.now();
    }
);

// Преоразмеряване на прозореца

window.addEventListener("resize", resize);

// Стартиране

resize();
requestAnimationFrame(draw);

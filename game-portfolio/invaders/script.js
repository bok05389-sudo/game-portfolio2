const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const startBtn = document.getElementById("start-btn");
const modal = document.getElementById("game-over-modal");
const modalTitle = document.getElementById("modal-title");
const finalScoreEl = document.getElementById("final-score");
const restartBtn = document.getElementById("restart-btn");

// Mobile controls
const btnLeft = document.getElementById("btn-left");
const btnRight = document.getElementById("btn-right");
const btnFire = document.getElementById("btn-fire");

// Game Settings
let score = 0;
let isPlaying = false;
let animationId;
let frames = 0;

// Player
const player = {
    w: 40,
    h: 30,
    x: canvas.width / 2 - 20,
    y: canvas.height - 50,
    speed: 5,
    dx: 0,
    cooldown: 0
};

// Arrays
let bullets = [];
let alienBullets = [];
let aliens = [];
let particles = [];

// Input
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    Space: false
};

// Listeners
document.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft') keys.ArrowLeft = true;
    if (e.code === 'ArrowRight') keys.ArrowRight = true;
    if (e.code === 'Space') keys.Space = true;
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') keys.ArrowLeft = false;
    if (e.code === 'ArrowRight') keys.ArrowRight = false;
    if (e.code === 'Space') keys.Space = false;
});

// Mobile listeners
btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); keys.ArrowLeft = true; });
btnLeft.addEventListener('touchend', (e) => { e.preventDefault(); keys.ArrowLeft = false; });
btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); keys.ArrowRight = true; });
btnRight.addEventListener('touchend', (e) => { e.preventDefault(); keys.ArrowRight = false; });
btnFire.addEventListener('touchstart', (e) => { e.preventDefault(); keys.Space = true; });
btnFire.addEventListener('touchend', (e) => { e.preventDefault(); keys.Space = false; });

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

// Init Aliens
function initAliens() {
    aliens = [];
    const rows = 4;
    const cols = 8;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            aliens.push({
                x: c * 55 + 50,
                y: r * 45 + 30,
                w: 30,
                h: 25,
                type: r % 2,
                speedX: 0.5,
                alive: true
            });
        }
    }
}

// Drawing Functions
function drawPlayer() {
    ctx.fillStyle = "#ccff00";
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ccff00";
    
    // Draw a sci-fi ship shape
    ctx.beginPath();
    ctx.moveTo(player.x + player.w/2, player.y); // top tip
    ctx.lineTo(player.x + player.w, player.y + player.h); // bottom right
    ctx.lineTo(player.x + player.w/2, player.y + player.h - 10); // inner bottom
    ctx.lineTo(player.x, player.y + player.h); // bottom left
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
}

function drawAliens() {
    aliens.forEach(a => {
        if (!a.alive) return;
        
        if (a.type === 0) {
            ctx.fillStyle = "#ff0055";
            ctx.shadowColor = "#ff0055";
        } else {
            ctx.fillStyle = "#00ffff";
            ctx.shadowColor = "#00ffff";
        }
        
        ctx.shadowBlur = 10;
        
        // Draw alien ship
        ctx.beginPath();
        ctx.rect(a.x, a.y + a.h/2, a.w, a.h/2);
        ctx.arc(a.x + a.w/2, a.y + a.h/2, a.w/2, Math.PI, 0);
        ctx.fill();
        ctx.shadowBlur = 0;
    });
}

function drawBullets() {
    // Player bullets
    ctx.fillStyle = "#ccff00";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#ccff00";
    bullets.forEach(b => {
        ctx.fillRect(b.x, b.y, b.w, b.h);
    });
    
    // Alien bullets
    ctx.fillStyle = "#ff0055";
    ctx.shadowColor = "#ff0055";
    alienBullets.forEach(b => {
        ctx.fillRect(b.x, b.y, b.w, b.h);
    });
    ctx.shadowBlur = 0;
}

function createExplosion(x, y, color) {
    for (let i = 0; i < 15; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            life: 1,
            color: color
        });
    }
}

function drawParticles() {
    particles.forEach((p, index) => {
        ctx.fillStyle = `rgba(${p.color}, ${p.life})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI*2);
        ctx.fill();
        
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
        
        if (p.life <= 0) particles.splice(index, 1);
    });
}

// Logic updates
function update() {
    // Move player
    if (keys.ArrowLeft && player.x > 0) player.x -= player.speed;
    if (keys.ArrowRight && player.x + player.w < canvas.width) player.x += player.speed;
    
    // Player fire
    if (player.cooldown > 0) player.cooldown--;
    if (keys.Space && player.cooldown === 0) {
        bullets.push({x: player.x + player.w/2 - 2, y: player.y, w: 4, h: 15, speed: 7});
        player.cooldown = 15;
    }
    
    // Move bullets
    bullets.forEach((b, i) => {
        b.y -= b.speed;
        if (b.y < 0) bullets.splice(i, 1);
    });
    
    alienBullets.forEach((b, i) => {
        b.y += b.speed;
        if (b.y > canvas.height) alienBullets.splice(i, 1);
        
        // Check collision with player
        if (b.x < player.x + player.w && b.x + b.w > player.x &&
            b.y < player.y + player.h && b.y + b.h > player.y) {
            gameOver(false);
        }
    });
    
    // Move aliens
    let hitEdge = false;
    let anyAlive = false;
    
    aliens.forEach(a => {
        if (!a.alive) return;
        anyAlive = true;
        
        // Increase speed over time (game duration)
        a.speedX += Math.sign(a.speedX) * 0.0005;
        
        a.x += a.speedX;
        if (a.x <= 0 || a.x + a.w >= canvas.width) {
            hitEdge = true;
        }
        
        // Random fire
        if (Math.random() < 0.001) {
            alienBullets.push({x: a.x + a.w/2, y: a.y + a.h, w: 4, h: 10, speed: 4});
        }
    });
    
    if (hitEdge) {
        aliens.forEach(a => {
            a.speedX *= -1;
            a.y += 20;
            if (a.y + a.h >= player.y) gameOver(false);
        });
    }
    
    if (!anyAlive) {
        gameOver(true); // Win
    }
    
    // Collision: bullets -> aliens
    bullets.forEach((b, bIdx) => {
        aliens.forEach((a, aIdx) => {
            if (a.alive && b.x < a.x + a.w && b.x + b.w > a.x &&
                b.y < a.y + a.h && b.y + b.h > a.y) {
                
                a.alive = false;
                bullets.splice(bIdx, 1);
                score += 100;
                scoreEl.innerText = score;
                createExplosion(a.x + a.w/2, a.y + a.h/2, "204, 255, 0");
            }
        });
    });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (!isPlaying) return;
    
    drawPlayer();
    drawAliens();
    drawBullets();
    drawParticles();
    
    update();
    
    if (isPlaying) {
        animationId = requestAnimationFrame(draw);
    }
}

function startGame() {
    initAliens();
    bullets = [];
    alienBullets = [];
    particles = [];
    score = 0;
    scoreEl.innerText = score;
    player.x = canvas.width / 2 - 20;
    
    startBtn.style.display = 'none';
    modal.classList.add('hidden');
    isPlaying = true;
    draw();
}

function gameOver(win) {
    isPlaying = false;
    cancelAnimationFrame(animationId);
    
    modal.classList.remove('hidden');
    finalScoreEl.innerText = score;
    
    if (win) {
        modalTitle.innerText = "SECTOR SECURED";
        modalTitle.style.color = "#ccff00";
        modalTitle.style.textShadow = "0 0 15px #ccff00";
    } else {
        modalTitle.innerText = "FLEET DESTROYED";
        modalTitle.style.color = "#ff3333";
        modalTitle.style.textShadow = "0 0 15px #ff3333";
        createExplosion(player.x + player.w/2, player.y + player.h/2, "255, 51, 51");
        drawParticles();
    }
}

// Initial Draw
drawPlayer();

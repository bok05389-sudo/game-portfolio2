document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('star-canvas');
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let stars = [];
    
    // Configurable star counts and speeds
    const numStars = 200;
    
    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    }
    
    function createStars() {
        stars = [];
        for (let i = 0; i < numStars; i++) {
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                radius: Math.random() * 1.5 + 0.5,
                // Moving upwards so the pieces feel like they are falling faster
                speed: Math.random() * 1.5 + 0.5, 
                alpha: Math.random() * 0.8 + 0.2,
                twinkleSpeed: Math.random() * 0.05 + 0.01,
                twinkleDir: Math.random() > 0.5 ? 1 : -1
            });
        }
    }
    
    function updateAndDraw() {
        ctx.clearRect(0, 0, width, height);
        
        for (let i = 0; i < numStars; i++) {
            let star = stars[i];
            
            // Move star up
            star.y -= star.speed;
            if (star.y < 0) {
                star.y = height;
                star.x = Math.random() * width;
            }
            
            // Twinkle effect
            star.alpha += star.twinkleSpeed * star.twinkleDir;
            if (star.alpha > 1) {
                star.alpha = 1;
                star.twinkleDir = -1;
            } else if (star.alpha < 0.2) {
                star.alpha = 0.2;
                star.twinkleDir = 1;
            }
            
            // Draw star
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
            ctx.fill();
            
            // Add a slight glow to larger stars
            if (star.radius > 1.2) {
                ctx.shadowBlur = 5;
                ctx.shadowColor = 'white';
            } else {
                ctx.shadowBlur = 0;
            }
        }
        
        requestAnimationFrame(updateAndDraw);
    }
    
    window.addEventListener('resize', resize);
    resize();
    createStars();
    updateAndDraw();
});

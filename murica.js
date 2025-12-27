// Get the canvas and its 2D rendering context
const canvas = document.getElementById('fireworksCanvas');
const ctx = canvas.getContext('2d');

// Set canvas dimensions
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Array to hold terrain information
const terrain = [];

// Array to hold active fireworks
const fireworks = [];

// Firework class
class Firework {
    constructor(x, y, targetY, color, velocityX, velocityY) {
        this.x = x;
        this.y = y;
        this.targetY = targetY;
        this.color = color;
        this.velocity = { x: velocityX, y: velocityY }; // Initial upward velocity
        this.exploded = false;
        this.particles = [];
    }

    update() {
        if (!this.exploded) {
            // Move firework upwards
            this.y += this.velocity.y;
            if(this.y <= this.targetY) {
              this.velocity.y += 0.1; // Apply gravity  
            }
            //this.velocity.y += 0.1; // Apply gravity

            // Check if reached target height or starting to fall
            //if (this.velocity.y >= 0 || this.y <= this.targetY) {
            if (this.velocity.y >= 1) {
                console.log("Y:" + this.targetY);
                this.explode();
            }
        } else {
            // Update particles
            this.particles.forEach(particle => {
                particle.update();
            });
            // Remove faded particles
            this.particles = this.particles.filter(particle => particle.alpha > 0.1);
        }
    }

    draw() {
        if (!this.exploded) {
            // Draw firework rocket
            ctx.beginPath();
            ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        } else {
            // Draw particles
            this.particles.forEach(particle => {
                particle.draw();
            });
        }
    }

    explode() {
        this.exploded = true;
        // Create particles for explosion
        for (let i = 0; i < 50; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 1;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            this.particles.push(new Particle(this.x, this.y, this.color, vx, vy));
        }
    }
}

// Particle class
class Particle {
    constructor(x, y, color, vx, vy) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.vx = vx;
        this.vy = vy;
        this.alpha = 1;
        this.friction = 0.95;
        this.gravity = 0.1;
    }

    update() {
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.vy += this.gravity;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= 0.02; // Fade out
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    ctx.clearRect(0, 0, canvas.width, canvas.height); // Clear canvas

    drawTerrain();
    fireworks.forEach((firework, index) => {
        firework.update();
        firework.draw();
        // Remove firework if all particles have faded
        if (firework.exploded && firework.particles.length === 0) {
            fireworks.splice(index, 1);
        }
    });
}

function generateTerrainHeight() {
    var height = canvas.height - 50; // Base height

    // 50% chance to be taller
    if(Math.random() <= .50) {
        height -= Math.random() * 50;
    }

    // 25% chance to be even taller
    if(Math.random() <= .25) {
        height -= Math.random() * 50;
    }

    // 10% chance to be even more taller
    if(Math.random() <= .10) {
        height -= Math.random() * 50;
    }

    return height;
}

function generateTerrain(segmentsCount) {
    var segmentY = canvas.height;
    for(var i=0; i<segmentsCount; i++)
    {
        var segmentY = generateTerrainHeight();
        terrain.push(segmentY);
    }
}

function getRandomInteger(min, max) {
  var min = Math.ceil(min);
  var max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomFloat(min, max) {
  return Math.random() * (max - min) + min;
}

var terrainSegments = getRandomInteger(1, 25);
generateTerrain(terrainSegments);

// Draw the terrain
function drawTerrain() {
    ctx.beginPath();

    // Draw terrain segments
    ctx.moveTo(0, canvas.height);
    //ctx.lineTo(0, canvas.height-50);

    var segmentX = 0;
    var segmentWidth = canvas.width / terrain.length;
    for(var i=0; i<terrain.length-1; i++)
    {
        //console.log(terrain[i]);
        ctx.lineTo(segmentX, terrain[i]);

        segmentX += segmentWidth;
    }

    ctx.lineTo(canvas.width, terrain[terrain.length-1]);
    ctx.lineTo(canvas.width, canvas.height);

    //ctx.lineTo(canvas.width, canvas.height);

    /*ctx.lineTo(0, canvas.height-50);
    ctx.lineTo(100, canvas.height-100);
    ctx.lineTo(150, canvas.height-75);
    ctx.lineTo(250, canvas.height-100);
    ctx.lineTo(350, canvas.height-100);
    ctx.lineTo(500, canvas.height);*/
    ctx.closePath(); // Close the path (optional, but recommended for filled shapes)
    ctx.fillStyle = 'green'; // Set the fill color
    ctx.fill(); // Fill the triangle
}

drawTerrain();
function onLaunch() {
    animate();

    // Launch a new firework periodically
    setInterval(() => {
        const targetY = getRandomInteger(canvas.height - 150, canvas.height - 300);

        //const targetY = (canvas.height / 2) + Math.random() * (canvas.height / 2) + 50;
        console.log(targetY);

        const x = Math.random() * canvas.width;
        const color = `hsl(${Math.random() * 360}, 100%, 50%)`; // Random color
        const velocityX = Math.random() * 50 + 105;
        const velocityY = -getRandomFloat(6, 12);
        console.log("V:" + velocityY);
        fireworks.push(new Firework(x, canvas.height, targetY, color, velocityX, velocityY));
    }, 1000); // Launch every 1 second
}
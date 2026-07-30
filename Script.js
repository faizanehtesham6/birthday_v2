const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

const enemy = {
  x: 200,
  y: 0,
  w: 45,
  h: 45,
  dir: 1,
  speed: 2
};

const hero = {
  x: 100,
  y: 100,
  w: 50,
  h: 50,
  vx: 0,
  vy: 0,
  speed: 5,
  jumping: false
};
let cameraX = 0;
const gravity = 0.8;
let clouds = [
  {x:100,y:80,size:40},
  {x:350,y:120,size:50},
  {x:650,y:70,size:45}
];
let left = false;
let right = false;

const ground = () => canvas.height - 80;

document.getElementById("left").ontouchstart = () => left = true;
document.getElementById("left").ontouchend = () => left = false;

document.getElementById("right").ontouchstart = () => right = true;
document.getElementById("right").ontouchend = () => right = false;

document.getElementById("jump").ontouchstart = () => {
  if (!hero.jumping) {
    hero.vy = -16;
    hero.jumping = true;
  }
};

function update() {

  if (left) hero.x -= hero.speed;
  if (right) hero.x += hero.speed;

  hero.vy += gravity;
  hero.y += hero.vy;
  
// Enemy
enemy.y = ground() - enemy.h;

enemy.x += enemy.dir * enemy.speed;

if (enemy.x > 800) enemy.dir = -1;
if (enemy.x < 500) enemy.dir = 1;

  if (hero.y + hero.h >= ground()) {
    hero.y = ground() - hero.h;
    hero.vy = 0;
    hero.jumping = false;
  }
// Move Clouds
clouds.forEach(cloud => {
    cloud.x += 0.3;

    if (cloud.x > canvas.width + 80) {
        cloud.x = -80;
    }
});
  draw();
  requestAnimationFrame(update);
}

function draw() {

  // Sky
  ctx.fillStyle = "#6ec6ff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
// Clouds
ctx.fillStyle = "white";

  // Sun
  ctx.beginPath();
  ctx.fillStyle = "#FFD54F";
  ctx.arc(canvas.width - 80, 80, 35, 0, Math.PI * 2);
  ctx.fill();
// Mountains
ctx.fillStyle = "#7b8a8b";

ctx.beginPath();
ctx.moveTo(0, ground());
ctx.lineTo(180, 220);
ctx.lineTo(360, ground());
ctx.fill();

ctx.beginPath();
ctx.moveTo(250, ground());
ctx.lineTo(500, 180);
ctx.lineTo(750, ground());
ctx.fill();
// Trees
function tree(x, y) {
  // Trunk
  ctx.fillStyle = "#6B3E26";
  ctx.fillRect(x - 8, y - 50, 16, 50);

  // Leaves
  ctx.beginPath();
  ctx.fillStyle = "#228B22";
  ctx.arc(x, y - 70, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x - 18, y - 50, 22, 0, Math.PI * 2);
  ctx.arc(x + 18, y - 50, 22, 0, Math.PI * 2);
  ctx.fill();
}

tree(150, ground());
tree(400, ground());
tree(700, ground());
  // Ground
  ctx.fillStyle = "#3CB043";
  ctx.fillRect(0, ground(), canvas.width, 80);
// Grass
ctx.strokeStyle = "#2E8B57";

for(let i=0; i<canvas.width; i+=10){
    ctx.beginPath();
    ctx.moveTo(i, ground());
    ctx.lineTo(i+3, ground()-8);
    ctx.stroke();
}// Enemy
ctx.fillStyle = "purple";
ctx.fillRect(enemy.x - cameraX, enemy.y, enemy.w, enemy.h);
  // Hero
  ctx.fillStyle = "red";
  
}

update();
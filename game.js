// Parchai - AI Puzzle Platformer Game
// Core game engine with shadow mechanics and AI enemies

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        // Game state
        this.gameState = 'playing';
        this.currentLevel = 1;
        this.shadowsCollected = 0;
        this.shadowsRequired = 3;
        
        // Game objects
        this.player = new Player(100, 400);
        this.platforms = [];
        this.shadows = [];
        this.lightSources = [];
        this.aiEnemies = [];
        this.shadowPortals = [];
        this.powerUps = [];
        this.particles = [];
        
        // Input handling
        this.keys = {};
        this.setupEventListeners();
        
        // Initialize level
        this.initLevel();
        
        // Start game loop
        this.gameLoop();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'KeyR') {
                this.resetLevel();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    initLevel() {
        // Clear previous level objects
        this.platforms = [];
        this.shadows = [];
        this.lightSources = [];
        this.aiEnemies = [];
        this.shadowPortals = [];
        this.powerUps = [];
        this.particles = [];
        this.shadowsCollected = 0;
        
        // Create platforms
        this.createPlatforms();
        
        // Create light sources
        this.createLightSources();
        
        // Create shadows
        this.createShadows();
        
        // Create AI enemies
        this.createAIEnemies();
        
        // Create shadow portals
        this.createShadowPortals();
        
        // Create power-ups
        this.createPowerUps();
        
        this.updateUI();
    }
    
    createPlatforms() {
        // Ground platforms
        this.platforms.push(new Platform(0, 550, 200, 50));
        this.platforms.push(new Platform(250, 500, 150, 50));
        this.platforms.push(new Platform(450, 450, 150, 50));
        this.platforms.push(new Platform(650, 400, 150, 50));
        
        // Floating platforms
        this.platforms.push(new Platform(300, 350, 100, 20));
        this.platforms.push(new Platform(500, 300, 100, 20));
        this.platforms.push(new Platform(200, 250, 100, 20));
    }
    
    createLightSources() {
        this.lightSources.push(new LightSource(150, 200, 80));
        this.lightSources.push(new LightSource(400, 150, 60));
        this.lightSources.push(new LightSource(700, 100, 70));
    }
    
    createShadows() {
        this.shadows.push(new Shadow(350, 300, 'collectible'));
        this.shadows.push(new Shadow(550, 250, 'collectible'));
        this.shadows.push(new Shadow(250, 200, 'collectible'));
    }
    
    createAIEnemies() {
        this.aiEnemies.push(new AIEnemy(300, 500, 'shadowHunter'));
        this.aiEnemies.push(new AIEnemy(600, 350, 'lightGuardian'));
    }
    
    createShadowPortals() {
        this.shadowPortals.push(new ShadowPortal(750, 300));
    }
    
    createPowerUps() {
        this.powerUps.push(new PowerUp(400, 300, 'health'));
        this.powerUps.push(new PowerUp(600, 200, 'speed'));
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        // Update player
        this.player.update(this.keys, this.platforms);
        
        // Update AI enemies
        this.aiEnemies.forEach(enemy => {
            enemy.update(this.player, this.lightSources, this.shadows);
        });
        
        // Update shadows
        this.shadows.forEach(shadow => {
            shadow.update(this.lightSources);
        });
        
        // Update power-ups
        this.powerUps.forEach(powerUp => {
            powerUp.update();
        });
        
        // Update particles
        this.particles.forEach((particle, index) => {
            particle.update();
            if (particle.life <= 0) {
                this.particles.splice(index, 1);
            }
        });
        
        // Check collisions
        this.checkCollisions();
        
        // Update player shadow status
        this.updatePlayerShadowStatus();
        
        // Update UI
        this.updateUI();
    }
    
    checkCollisions() {
        // Player with shadows
        this.shadows.forEach((shadow, index) => {
            if (this.player.collidesWith(shadow) && shadow.type === 'collectible') {
                this.shadowsCollected++;
                this.shadows.splice(index, 1);
            }
        });
        
        // Player with AI enemies
        this.aiEnemies.forEach(enemy => {
            if (this.player.collidesWith(enemy)) {
                this.player.health -= 20;
                if (this.player.health <= 0) {
                    this.gameState = 'gameOver';
                } else {
                    // Knockback effect
                    const knockbackDirection = this.player.x < enemy.x ? -1 : 1;
                    this.player.velocityX = knockbackDirection * 10;
                    this.player.velocityY = -8;
                }
            }
        });
        
        // Player with power-ups
        this.powerUps.forEach((powerUp, index) => {
            if (this.player.collidesWith(powerUp)) {
                this.collectPowerUp(powerUp);
                this.powerUps.splice(index, 1);
            }
        });
        
        // Player with shadow portals
        this.shadowPortals.forEach(portal => {
            if (this.player.collidesWith(portal) && this.shadowsCollected >= this.shadowsRequired) {
                this.nextLevel();
            }
        });
    }
    
    collectPowerUp(powerUp) {
        switch (powerUp.type) {
            case 'health':
                this.player.health = Math.min(this.player.maxHealth, this.player.health + 30);
                this.createParticles(powerUp.x, powerUp.y, '#00ff00', 10);
                break;
            case 'speed':
                this.player.speed = Math.min(8, this.player.speed + 1);
                this.createParticles(powerUp.x, powerUp.y, '#ffff00', 10);
                break;
        }
    }
    
    createParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push(new Particle(x, y, color));
        }
    }
    
    render() {
        // Clear canvas
        this.ctx.fillStyle = '#000011';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Render platforms
        this.platforms.forEach(platform => platform.render(this.ctx));
        
        // Render light sources and their illumination
        this.lightSources.forEach(light => light.render(this.ctx));
        
        // Render shadows
        this.shadows.forEach(shadow => shadow.render(this.ctx));
        
        // Render AI enemies
        this.aiEnemies.forEach(enemy => enemy.render(this.ctx));
        
        // Render shadow portals
        this.shadowPortals.forEach(portal => portal.render(this.ctx));
        
        // Render power-ups
        this.powerUps.forEach(powerUp => powerUp.render(this.ctx));
        
        // Render particles
        this.particles.forEach(particle => particle.render(this.ctx));
        
        // Render player
        this.player.render(this.ctx);
        
        // Render game over screen
        if (this.gameState === 'gameOver') {
            this.renderGameOver();
        }
    }
    
    renderGameOver() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.fillStyle = '#ff0000';
        this.ctx.font = '48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('GAME OVER', this.width / 2, this.height / 2);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '24px Arial';
        this.ctx.fillText('Press R to restart', this.width / 2, this.height / 2 + 50);
    }
    
    updatePlayerShadowStatus() {
        // Check if player is in shadow (not near light sources)
        this.player.inShadow = true;
        this.lightSources.forEach(light => {
            const distance = Math.sqrt(
                Math.pow(this.player.x - light.x, 2) + Math.pow(this.player.y - light.y, 2)
            );
            if (distance < light.radius) {
                this.player.inShadow = false;
            }
        });
    }
    
    updateUI() {
        document.getElementById('levelInfo').textContent = 
            `Level: ${this.currentLevel} | Shadows: ${this.shadowsCollected}/${this.shadowsRequired} | Health: ${this.player.health}`;
        
        const aiStatus = this.aiEnemies.length > 0 ? 
            `AI Status: ${this.aiEnemies[0].getStatus()}` : 'AI Status: All defeated';
        document.getElementById('aiStatus').textContent = aiStatus;
    }
    
    resetLevel() {
        this.gameState = 'playing';
        this.player.x = this.player.respawnX;
        this.player.y = this.player.respawnY;
        this.player.velocityX = 0;
        this.player.velocityY = 0;
        this.player.health = this.player.maxHealth;
        this.initLevel();
    }
    
    nextLevel() {
        this.currentLevel++;
        this.shadowsRequired = Math.min(this.shadowsRequired + 1, 5);
        this.initLevel();
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Player class
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 30;
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 5;
        this.jumpPower = 20;
        this.onGround = false;
        this.inShadow = false;
        this.facingRight = true;
        this.animationFrame = 0;
        this.isMoving = false;
        this.isJumping = false;
        this.health = 100;
        this.maxHealth = 100;
        this.respawnX = x;
        this.respawnY = y;
    }
    
    update(keys, platforms) {
        // Handle input
        this.isMoving = false;
        
        if (keys['KeyA'] || keys['ArrowLeft']) {
            this.velocityX = -this.speed;
            this.facingRight = false;
            this.isMoving = true;
        } else if (keys['KeyD'] || keys['ArrowRight']) {
            this.velocityX = this.speed;
            this.facingRight = true;
            this.isMoving = true;
        } else {
            this.velocityX *= 0.8; // Friction
        }
        
        if ((keys['KeyW'] || keys['ArrowUp'] || keys['Space']) && this.onGround) {
            this.velocityY = -this.jumpPower;
            this.onGround = false;
            this.isJumping = true;
        }
        
        // Apply gravity
        this.velocityY += 0.8;
        
        // Update animation frame
        if (this.isMoving) {
            this.animationFrame += 0.2;
        }
        
        // Update position
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        // Check platform collisions
        this.onGround = false;
        platforms.forEach(platform => {
            if (this.collidesWith(platform)) {
                // Landing on top
                if (this.velocityY > 0 && this.y < platform.y) {
                    this.y = platform.y - this.height;
                    this.velocityY = 0;
                    this.onGround = true;
                    this.isJumping = false;
                }
                // Hit from below
                else if (this.velocityY < 0 && this.y > platform.y) {
                    this.y = platform.y + platform.height;
                    this.velocityY = 0;
                }
                // Hit from sides
                else if (this.velocityX > 0 && this.x < platform.x) {
                    this.x = platform.x - this.width;
                    this.velocityX = 0;
                }
                else if (this.velocityX < 0 && this.x > platform.x) {
                    this.x = platform.x + platform.width;
                    this.velocityX = 0;
                }
            }
        });
        
        // Check if player fell off screen - respawn instead of losing controls
        if (this.y > 600) {
            this.respawn();
        }
        
        // Keep player in horizontal bounds
        this.x = Math.max(0, Math.min(this.x, 800 - this.width));
    }
    
    respawn() {
        this.x = this.respawnX;
        this.y = this.respawnY;
        this.velocityX = 0;
        this.velocityY = 0;
        this.health = Math.max(0, this.health - 10); // Lose some health when respawning
    }
    
    collidesWith(obj) {
        return this.x < obj.x + obj.width &&
               this.x + this.width > obj.x &&
               this.y < obj.y + obj.height &&
               this.y + this.height > obj.y;
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        
        // Flip character based on facing direction
        if (!this.facingRight) {
            ctx.scale(-1, 1);
        }
        
        // Character body
        const bodyColor = this.inShadow ? '#4444ff' : '#00ffff';
        const headColor = this.inShadow ? '#6666ff' : '#22ffff';
        
        // Head
        ctx.fillStyle = headColor;
        ctx.beginPath();
        ctx.arc(0, -8, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Body
        ctx.fillStyle = bodyColor;
        ctx.fillRect(-6, -2, 12, 16);
        
        // Arms (animated when moving)
        ctx.fillStyle = bodyColor;
        const armOffset = this.isMoving ? Math.sin(this.animationFrame) * 3 : 0;
        ctx.fillRect(-10, 0, 4, 12);
        ctx.fillRect(6, armOffset, 4, 12);
        
        // Legs (animated when moving)
        ctx.fillStyle = bodyColor;
        const legOffset = this.isMoving ? Math.sin(this.animationFrame + Math.PI) * 2 : 0;
        ctx.fillRect(-4, 12, 3, 8);
        ctx.fillRect(1, 12 + legOffset, 3, 8);
        
        // Eyes
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-3, -10, 2, 0, Math.PI * 2);
        ctx.arc(3, -10, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Eye pupils
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(-3, -10, 1, 0, Math.PI * 2);
        ctx.arc(3, -10, 1, 0, Math.PI * 2);
        ctx.fill();
        
        // Jumping animation
        if (this.isJumping) {
            ctx.fillStyle = '#ffff00';
            ctx.beginPath();
            ctx.arc(0, -15, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
        
        // Render shadow effect
        if (this.inShadow) {
            ctx.fillStyle = 'rgba(0, 0, 255, 0.3)';
            ctx.fillRect(this.x - 5, this.y + this.height, this.width + 10, 10);
        }
        
        // Render health bar
        this.renderHealthBar(ctx);
    }
    
    renderHealthBar(ctx) {
        const barWidth = 30;
        const barHeight = 4;
        const barX = this.x;
        const barY = this.y - 10;
        
        // Background
        ctx.fillStyle = '#333333';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // Health
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = healthPercent > 0.5 ? '#00ff00' : healthPercent > 0.25 ? '#ffff00' : '#ff0000';
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
        
        // Border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }
}

// Platform class
class Platform {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }
    
    render(ctx) {
        ctx.fillStyle = '#333333';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Add some visual detail
        ctx.fillStyle = '#555555';
        ctx.fillRect(this.x, this.y, this.width, 5);
    }
}

// Light Source class
class LightSource {
    constructor(x, y, radius) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.intensity = 1.0;
    }
    
    render(ctx) {
        // Create radial gradient for light
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, this.radius
        );
        gradient.addColorStop(0, 'rgba(255, 255, 200, 0.8)');
        gradient.addColorStop(0.5, 'rgba(255, 255, 100, 0.4)');
        gradient.addColorStop(1, 'rgba(255, 255, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(
            this.x - this.radius,
            this.y - this.radius,
            this.radius * 2,
            this.radius * 2
        );
        
        // Light source center
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 5, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Shadow class
class Shadow {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.type = type;
        this.pulsePhase = 0;
        this.inLight = false;
    }
    
    update(lightSources) {
        this.pulsePhase += 0.1;
        
        // Check if shadow is in light
        this.inLight = false;
        lightSources.forEach(light => {
            const distance = Math.sqrt(
                Math.pow(this.x - light.x, 2) + Math.pow(this.y - light.y, 2)
            );
            if (distance < light.radius) {
                this.inLight = true;
            }
        });
    }
    
    render(ctx) {
        const pulse = Math.sin(this.pulsePhase) * 0.3 + 0.7;
        
        if (this.type === 'collectible') {
            ctx.fillStyle = this.inLight ? 
                `rgba(0, 255, 255, ${pulse})` : 
                `rgba(100, 0, 255, ${pulse})`;
            
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2);
            ctx.fill();
            
            // Glowing effect
            ctx.fillStyle = `rgba(0, 255, 255, ${pulse * 0.3})`;
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// AI Enemy class - The core AI implementation
class AIEnemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.width = 25;
        this.height = 25;
        this.type = type;
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 2;
        this.state = 'patrol';
        this.stateTimer = 0;
        this.lastPlayerPosition = { x: 0, y: 0 };
        this.pathfindingNodes = [];
        this.currentTarget = null;
        this.alertRadius = 100;
        this.attackRadius = 30;
        this.patrolPoints = [];
        this.currentPatrolIndex = 0;
        this.onGround = false;
        
        this.initializeAI();
    }
    
    initializeAI() {
        // Set up patrol points based on enemy type
        if (this.type === 'shadowHunter') {
            this.patrolPoints = [
                { x: 300, y: 500 },
                { x: 400, y: 500 },
                { x: 500, y: 500 }
            ];
        } else if (this.type === 'lightGuardian') {
            this.patrolPoints = [
                { x: 600, y: 350 },
                { x: 650, y: 350 },
                { x: 700, y: 350 }
            ];
        }
        
        this.currentTarget = this.patrolPoints[0];
    }
    
    update(player, lightSources, shadows) {
        this.stateTimer++;
        
        // AI Decision Making Process
        this.makeDecision(player, lightSources, shadows);
        
        // Execute current state
        switch (this.state) {
            case 'patrol':
                this.patrolBehavior();
                break;
            case 'chase':
                this.chaseBehavior(player);
                break;
            case 'investigate':
                this.investigateBehavior();
                break;
            case 'attack':
                this.attackBehavior(player);
                break;
        }
        
        // Apply physics
        this.applyPhysics();
        
        // Update position
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        // Keep in bounds
        this.x = Math.max(0, Math.min(this.x, 800 - this.width));
        this.y = Math.max(0, Math.min(this.y, 600 - this.height));
    }
    
    makeDecision(player, lightSources, shadows) {
        const distanceToPlayer = this.getDistanceTo(player);
        const canSeePlayer = this.canSeePlayer(player, lightSources);
        
        // State machine logic
        switch (this.state) {
            case 'patrol':
                if (canSeePlayer && distanceToPlayer < this.alertRadius) {
                    this.state = 'chase';
                    this.stateTimer = 0;
                } else if (this.stateTimer > 180) { // 3 seconds at 60fps
                    this.moveToNextPatrolPoint();
                }
                break;
                
            case 'chase':
                if (!canSeePlayer && this.stateTimer > 120) { // 2 seconds
                    this.state = 'investigate';
                    this.stateTimer = 0;
                    this.lastPlayerPosition = { x: player.x, y: player.y };
                } else if (distanceToPlayer < this.attackRadius) {
                    this.state = 'attack';
                    this.stateTimer = 0;
                }
                break;
                
            case 'investigate':
                if (canSeePlayer) {
                    this.state = 'chase';
                    this.stateTimer = 0;
                } else if (this.stateTimer > 180) {
                    this.state = 'patrol';
                    this.stateTimer = 0;
                }
                break;
                
            case 'attack':
                if (distanceToPlayer > this.attackRadius) {
                    this.state = 'chase';
                    this.stateTimer = 0;
                } else if (this.stateTimer > 60) { // 1 second attack
                    this.state = 'chase';
                    this.stateTimer = 0;
                }
                break;
        }
    }
    
    patrolBehavior() {
        if (this.currentTarget) {
            this.moveTowards(this.currentTarget);
        }
    }
    
    chaseBehavior(player) {
        this.moveTowards(player);
    }
    
    investigateBehavior() {
        this.moveTowards(this.lastPlayerPosition);
    }
    
    attackBehavior(player) {
        // Stop moving and face player
        this.velocityX *= 0.5;
        this.velocityY *= 0.5;
    }
    
    moveTowards(target) {
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 5) {
            this.velocityX = (dx / distance) * this.speed;
            this.velocityY = (dy / distance) * this.speed;
        } else {
            this.velocityX *= 0.8;
            this.velocityY *= 0.8;
        }
    }
    
    moveToNextPatrolPoint() {
        this.currentPatrolIndex = (this.currentPatrolIndex + 1) % this.patrolPoints.length;
        this.currentTarget = this.patrolPoints[this.currentPatrolIndex];
        this.stateTimer = 0;
    }
    
    canSeePlayer(player, lightSources) {
        // Simple line-of-sight check
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Check if player is in light (easier to see)
        let playerInLight = false;
        lightSources.forEach(light => {
            const lightDistance = Math.sqrt(
                Math.pow(player.x - light.x, 2) + Math.pow(player.y - light.y, 2)
            );
            if (lightDistance < light.radius) {
                playerInLight = true;
            }
        });
        
        // AI can see further if player is in light
        const maxSightDistance = playerInLight ? this.alertRadius * 1.5 : this.alertRadius;
        
        return distance < maxSightDistance;
    }
    
    getDistanceTo(target) {
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    applyPhysics() {
        // Simple gravity
        this.velocityY += 0.5;
        
        // Apply friction
        this.velocityX *= 0.9;
    }
    
    getStatus() {
        const statuses = {
            'patrol': 'Patrolling',
            'chase': 'Chasing Player',
            'investigate': 'Investigating',
            'attack': 'Attacking'
        };
        return statuses[this.state] || 'Unknown';
    }
    
    render(ctx) {
        // Render based on state
        let color = '#ff0000';
        if (this.state === 'patrol') color = '#ff6600';
        else if (this.state === 'chase') color = '#ff0000';
        else if (this.state === 'investigate') color = '#ffff00';
        else if (this.state === 'attack') color = '#ff00ff';
        
        ctx.fillStyle = color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Render AI state indicator
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = '12px Arial';
        ctx.fillText(this.getStatus(), this.x, this.y - 5);
        
        // Render detection radius when chasing
        if (this.state === 'chase') {
            ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y + this.height/2, this.alertRadius, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
}

// Shadow Portal class
class ShadowPortal {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 60;
        this.rotation = 0;
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        ctx.rotate(this.rotation);
        
        // Portal effect
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width/2);
        gradient.addColorStop(0, 'rgba(100, 0, 255, 0.8)');
        gradient.addColorStop(0.7, 'rgba(50, 0, 150, 0.4)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        
        ctx.restore();
        
        this.rotation += 0.05;
    }
}

// PowerUp class
class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.type = type;
        this.pulsePhase = 0;
        this.bobOffset = 0;
    }
    
    update() {
        this.pulsePhase += 0.1;
        this.bobOffset = Math.sin(this.pulsePhase) * 3;
    }
    
    render(ctx) {
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2 + this.bobOffset);
        
        const pulse = Math.sin(this.pulsePhase) * 0.3 + 0.7;
        
        if (this.type === 'health') {
            // Health power-up (green cross)
            ctx.fillStyle = `rgba(0, 255, 0, ${pulse})`;
            ctx.fillRect(-8, -2, 16, 4);
            ctx.fillRect(-2, -8, 4, 16);
            
            // Glow effect
            ctx.fillStyle = `rgba(0, 255, 0, ${pulse * 0.3})`;
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'speed') {
            // Speed power-up (yellow lightning)
            ctx.fillStyle = `rgba(255, 255, 0, ${pulse})`;
            ctx.beginPath();
            ctx.moveTo(-6, -8);
            ctx.lineTo(2, -2);
            ctx.lineTo(-2, 2);
            ctx.lineTo(6, 8);
            ctx.lineTo(2, 4);
            ctx.lineTo(6, 0);
            ctx.lineTo(-6, -8);
            ctx.fill();
            
            // Glow effect
            ctx.fillStyle = `rgba(255, 255, 0, ${pulse * 0.3})`;
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
}

// Particle class
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.velocityX = (Math.random() - 0.5) * 4;
        this.velocityY = (Math.random() - 0.5) * 4;
        this.life = 60; // frames
        this.maxLife = 60;
        this.color = color;
        this.size = Math.random() * 3 + 1;
    }
    
    update() {
        this.x += this.velocityX;
        this.y += this.velocityY;
        this.velocityY += 0.1; // gravity
        this.life--;
    }
    
    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.fillStyle = this.color.replace('rgb', 'rgba').replace(')', `, ${alpha})`);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    new Game();
});

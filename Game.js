import Player from "./Player.js";
import Enemy from "./Enemy.js";

export default class Game {
    constructor(width, height) { // function that runs once when a Game object is created
        this.G_WIDTH = width;
        this.G_HEIGHT = height;

        this.player1 = new Player(this);
        this.gameState = "play"; // play, game_over, pause, start_game

        this.enemy_list = [];
        this.bullet_list = [];
        this.spawnWave();
    }
    // logical updates - movement, interactions, etc
    update() {
        switch (this.gameState) {
            case "play":
                this.statePlay();
                break;
            case "game_over":
                break;
            case "pause":
                break;
            case "start_game":
                break;
        }
    }
    statePlay() {
        let temp_enemy_list = [];
        for (let e of this.enemy_list) {
            if (!e.dead) {
                temp_enemy_list.push(e);
            }
        }
        this.enemy_list = temp_enemy_list;

        let temp_bullet_list = [];
        for (let b of this.bullet_list) {
            if (!b.dead) {
                temp_bullet_list.push(b);
            }
        }
        this.bullet_list = temp_bullet_list;

        this.player1.update();
        // update all enemies here
        for (let i = 0; i < this.enemy_list.length; i++) {
            this.enemy_list[i].update();
        }
        for (let i = 0; i < this.bullet_list.length; i++) {
            this.bullet_list[i].update();
        }

        // Collision between Enemy and Bullet
        for (let e of this.enemy_list) {
            for (let b of this.bullet_list) {
                if (this.circleRect(b.x, b.y, b.radius, e.x, e.y, e.width, e.height)) {
                    b.dead = true;
                    e.health -= 1;
                    this.player1.score += 1;
                }
            }
            if (this.rectRect(this.player1.x, this.player1.y, this.player1.width, this.player1.height, e.x, e.y, e.width, e.height)) {
                if (!this.player1.invincible) {
                    this.player1.hit_timer = Date.now();
                    this.player1.health -= 10;
                    this.player1.invincible = true;
                    if (this.player1.health <= 0) {
                        this.gameState = "game_over";
                    }
                }
            }
        }

    }
    // anything related to graphics/drawing
    draw(ctx) {
        switch (this.gameState) {
            case "play":
                this.drawPlay(ctx);
                break;
            case "game_over":
                this.drawGameOver(ctx);
                break;
        }
    }
    drawGameOver(ctx) {
        ctx.fillStyle = "grey";
        ctx.fillRect(0, 0, this.G_WIDTH, this.G_HEIGHT);
        ctx.fillStyle = "black";
        ctx.fillText("GAME OVER", this.G_WIDTH/2, this.G_HEIGHT/2);
    }
    drawPlay(ctx) {
        ctx.fillStyle = "purple";
        ctx.fillRect(0, 0, this.G_WIDTH, this.G_HEIGHT);

        this.player1.draw(ctx);
        // draw all enemies here
        for (let i = 0; i < this.enemy_list.length; i++) {
            this.enemy_list[i].draw(ctx);
        }
        for (let i = 0; i < this.bullet_list.length; i++) {
            this.bullet_list[i].draw(ctx);
        }
    }
    rectRect(x1, y1, w1, h1, x2, y2, w2, h2) {
        return (y1 + h1 > y2 && y1 < y2 + h2 && x1 + w1 > x2 && x1 < x2 + w2);
    }
    // Return true if collision. False if none.
    circleRect(cx, cy, radius, rx, ry, rw, rh) {
        let testX = cx;
        let testY = cy;

        if (cx < rx) testX = rx;
        else if (cx > rx + rw) testX = rx + rw;
        if (cy < ry) testY = ry;
        else if (cy > ry + rh) testY = ry + rh;

        let distX = cx - testX;
        let distY = cy - testY;

        let distance = Math.sqrt((distX * distX) + (distY * distY))

        return distance <= radius;
    }
    spawnWave() {
        for (let i = 0; i < 10; i++) {
            let xr = Math.random() * 500;
            let yr = Math.random() * 500;
            let e1 = new Enemy(this, xr, yr);
            this.enemy_list.push(e1);
        }
    }
}
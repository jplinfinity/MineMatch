import { miningEngine } from './mining.js';
import { craftingEngine } from './crafting.js';
import { SaveSystem } from './storage.js';

class GameController {
    constructor() {
        this.state = SaveSystem.load();
        this.updateHUD();
    }

    init() {
        // Event Listeners
        document.getElementById('btn-start').addEventListener('click', () => this.startGame());
        document.getElementById('btn-back-menu').addEventListener('click', () => this.showMenu());
        document.getElementById('btn-craft').addEventListener('click', () => this.openCrafting());
        document.getElementById('btn-stats').addEventListener('click', () => this.showInventory());
        document.getElementById('btn-back-inv').addEventListener('click', () => this.showMenu());

        // Init Sub-modules
        miningEngine.init(this);
        craftingEngine.init(this);

        this.showMenu();
    }

    startGame() {
        this.switchScreen('game-view');
        document.getElementById('hud').classList.remove('hidden');
        miningEngine.startLevel();
    }

    showMenu() {
        this.switchScreen('main-menu');
        document.getElementById('hud').classList.add('hidden');
        document.getElementById('streak-val').textContent = this.state.streak;
    }

    openCrafting() {
        // Only allow if we have resources, for now just open it
        craftingEngine.open();
    }

    switchScreen(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const target = document.getElementById(id);
        if (target) target.classList.add('active');
    }

    addXP(amount) {
        this.state.xp += amount;
        this.updateHUD();
        SaveSystem.save(this.state);
        // Maybe play sound
    }

    addToInventory(item) {
        this.state.inventory.push(item);
        this.updateHUD();
        SaveSystem.save(this.state);
    }

    addHeart() {
        if (this.state.hearts < 3) {
            this.state.hearts++;
            this.updateHUD();
            SaveSystem.save(this.state);
        }
    }

    loseHeart() {
        this.state.hearts--;
        this.updateHUD();

        const heartsDisplay = document.getElementById('hearts-display');
        heartsDisplay.classList.add('shake');
        setTimeout(() => heartsDisplay.classList.remove('shake'), 400);

        if (this.state.hearts <= 0) {
            alert("Game Over! Try again level " + this.state.level);
            // Reset hearts and restart level
            this.state.hearts = 3;
            miningEngine.startLevel();
        }
        SaveSystem.save(this.state);
    }

    completeLevel() {
        alert("Level " + this.state.level + " Complete! XP +100");
        this.addXP(100);

        if (this.state.level >= 10) {
            alert("CONGRATULATIONS! You are a Master Miner!");
            this.state.level = 1; // Optional reset or stay at 10
        } else {
            this.state.level++;
        }

        // Restore one heart on level complete
        this.addHeart();

        SaveSystem.save(this.state);
        miningEngine.startLevel();
    }

    updateHUD() {
        document.getElementById('xp-display').textContent = `${this.state.xp} XP`;
        document.getElementById('inventory-count').textContent = `Inv: ${this.state.inventory.length}`;

        // Render Hearts
        let heartStr = '';
        for (let i = 0; i < 3; i++) {
            if (i < this.state.hearts) {
                heartStr += '❤️';
            } else {
                heartStr += '🖤';
            }
        }
        document.getElementById('hearts-display').textContent = heartStr;

        // Update Level Display in Game View
        const levelHeader = document.querySelector('#game-view h2');
        if (levelHeader) levelHeader.textContent = `Level: ${this.state.level}`;
    }

    showInventory() {
        this.switchScreen('inventory-view');
        const container = document.getElementById('inventory-grid');
        container.innerHTML = '';

        if (this.state.inventory.length === 0) {
            container.innerHTML = '<p>No items mined yet!</p>';
            return;
        }

        this.state.inventory.forEach(item => {
            const div = document.createElement('div');
            div.className = 'inv-item';
            // Simple visual representation
            div.innerHTML = `<span class="inv-icon">💎</span><span>${item.term}</span>`;
            div.title = item.definition;
            container.appendChild(div);
        });
    }
}

export const game = new GameController();
game.init();

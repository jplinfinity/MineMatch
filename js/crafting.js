export const craftingEngine = {
    game: null,
    currentWord: null,

    init(gameInstance) {
        this.game = gameInstance;

        document.getElementById('btn-close-craft').addEventListener('click', () => {
            document.getElementById('crafting-view').classList.remove('active');
        });

        document.getElementById('btn-close-book').addEventListener('click', () => {
            document.getElementById('writing-view').classList.remove('active');
        });

        document.getElementById('btn-forge').addEventListener('click', () => this.checkSentenceInfo());
        document.getElementById('btn-sign').addEventListener('click', () => this.checkBookInfo());
    },

    open() {
        // Look for items in inventory
        const inventory = this.game.state.inventory;
        if (inventory.length === 0) {
            alert("You need to mine some words first!");
            return;
        }

        // Pick the last mined word for now
        // In a real app, we'd show a list of 'materials' (words) to choose from
        const wordObj = inventory[inventory.length - 1];
        this.currentWord = wordObj;

        // Try to determine which mode to open
        // Let's alternate or just provide buttons? 
        // For MVP, if it has a sentence scramble, do crafting.

        if (Math.random() > 0.5) {
            console.log("Opening Sentence Crafting Mode");
            this.startSentenceCrafting(wordObj);
        } else {
            console.log("Opening Book Writing Mode");
            this.startBookWriting(wordObj);
        }
    },

    startSentenceCrafting(wordObj) {
        document.getElementById('crafting-view').classList.add('active');
        const sourceZone = document.getElementById('sentence-source-zone');
        const dropZone = document.getElementById('sentence-drop-zone');

        sourceZone.innerHTML = '';
        dropZone.innerHTML = '';

        const parts = [...wordObj.scramble];
        // Shuffle parts for display
        parts.sort(() => 0.5 - Math.random());

        parts.forEach(txt => {
            const tile = document.createElement('div');
            tile.classList.add('word-tile');
            tile.textContent = txt;
            tile.draggable = true;

            tile.addEventListener('dragstart', (e) => {
                tile.classList.add('dragging');
            });
            tile.addEventListener('dragend', (e) => {
                tile.classList.remove('dragging');
            });

            sourceZone.appendChild(tile);
        });

        // Drop Zone Logic
        dropZone.addEventListener('dragover', e => {
            e.preventDefault();
            const afterElement = this.getDragAfterElement(dropZone, e.clientX);
            const draggable = document.querySelector('.dragging');
            if (afterElement == null) {
                dropZone.appendChild(draggable);
            } else {
                dropZone.insertBefore(draggable, afterElement);
            }
        });
    },

    getDragAfterElement(container, x) {
        const draggableElements = [...container.querySelectorAll('.word-tile:not(.dragging)')];

        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            // We are looking for horizontal offset
            const offset = x - box.left - box.width / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    },

    checkSentenceInfo() {
        const dropZone = document.getElementById('sentence-drop-zone');
        const currentArr = [...dropZone.querySelectorAll('.word-tile')].map(el => el.textContent);

        // Remove spaces for comparison or keep strict?
        // Let's rely on data.js 'sentence' string removed of punctuation? 
        // Actually, the scramble array is just words. Let's join them.

        const formedParams = currentArr.join(' ');
        const target = this.currentWord.sentence; // "The cat sat."

        // Simple normalization: lower case, remove punctuation
        const normalize = (s) => s.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").trim();

        // Check if all words are used
        if (currentArr.length !== this.currentWord.scramble.length) {
            alert("Use all the blocks!");
            return;
        }

        if (normalize(formedParams) === normalize(target)) {
            alert("Crafting Successful! You made a Diamond Pickaxe (Concept)!");
            this.game.addXP(50);
            document.getElementById('crafting-view').classList.remove('active');
        } else {
            alert("Incorrect structure. Try again!");
        }
    },

    startBookWriting(wordObj) {
        document.getElementById('writing-view').classList.add('active');
        document.getElementById('writing-prompt').innerHTML = `Write a sentence using the word: <br><br> <strong>${wordObj.term}</strong>`;
        document.getElementById('writing-input').value = '';
    },

    checkBookInfo() {
        const input = document.getElementById('writing-input').value;
        const targetWord = this.currentWord.term.toLowerCase();

        if (input.toLowerCase().includes(targetWord) && input.split(' ').length > 4) {
            alert("Excellent writing! +30 XP");
            this.game.addXP(30);
            document.getElementById('writing-view').classList.remove('active');
        } else {
            alert(`Make sure to use "${this.currentWord.term}" and write at least 5 words.`);
        }
    }

};

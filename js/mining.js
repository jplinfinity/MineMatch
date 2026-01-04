import { WORD_LIST } from './data.js';

export const miningEngine = {
    game: null,
    gridElement: null,
    cards: [],
    flippedCards: [],
    isLocked: false,

    init(gameInstance) {
        this.game = gameInstance;
        this.gridElement = document.getElementById('mining-grid');
    },

    startLevel() {
        this.generateGrid();
    },

    generateGrid() {
        this.gridElement.innerHTML = '';
        this.flippedCards = [];
        this.cards = [];

        // Fisher-Yates Shuffle Helper
        const shuffle = (array) => {
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        };

        // Pick 8 random words for a 4x4 grid (16 blocks)
        // Shuffle the full list first, then slice
        const selectedWords = shuffle([...WORD_LIST]).slice(0, 8);

        const deck = [];
        selectedWords.forEach(word => {
            // Card 1: The Term
            deck.push({
                id: word.id,
                content: word.term,
                type: 'term',
                data: word
            });
            // Card 2: The Definition
            deck.push({
                id: word.id,
                content: word.definition,
                type: 'def',
                data: word
            });
        });

        // Shuffle deck
        shuffle(deck);

        // Render
        deck.forEach((cardData, index) => {
            const block = document.createElement('div');
            block.classList.add('block');
            block.dataset.index = index;
            // Initially hidden
            // block.textContent = '?'; 

            block.addEventListener('click', () => this.handleCardClick(block, cardData));

            this.gridElement.appendChild(block);
            this.cards.push({ element: block, data: cardData });
        });
    },

    handleCardClick(element, cardData) {
        if (this.isLocked) return;
        if (element.classList.contains('revealed')) return;
        if (this.flippedCards.includes(element)) return;

        // Visual Reveal
        element.classList.add('revealed');
        element.textContent = cardData.content;

        this.flippedCards.push({ element, data: cardData });

        if (this.flippedCards.length === 2) {
            this.checkMatch();
        }
    },

    checkMatch() {
        this.isLocked = true;
        const [card1, card2] = this.flippedCards;

        if (card1.data.id === card2.data.id) {
            // Match!
            setTimeout(() => {
                card1.element.classList.add('matched');
                card2.element.classList.add('matched');

                // Reward
                this.game.addXP(10);
                this.game.addToInventory(card1.data.data); // Add the word object to inventory

                this.flippedCards = [];
                this.isLocked = false;

                // Check win condition
                const allMatched = this.cards.every(c => c.element.classList.contains('matched'));
                if (allMatched) {
                    setTimeout(() => this.game.completeLevel(), 500);
                }
            }, 500);
        } else {
            // No Match
            setTimeout(() => {
                card1.element.classList.add('error');
                card2.element.classList.add('error');
                this.game.loseHeart(); // Deduct Heart
            }, 200);

            setTimeout(() => {
                card1.element.classList.remove('revealed', 'error');
                card1.element.textContent = '';

                card2.element.classList.remove('revealed', 'error');
                card2.element.textContent = '';

                this.flippedCards = [];
                this.isLocked = false;
            }, 1000);
        }
    }
};

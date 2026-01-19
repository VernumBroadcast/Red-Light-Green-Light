let gameState = 'waiting'; // 'waiting', 'red', 'green', 'finale'
let cycleCount = 0;
let currentTimeout = null;
let gameStartTime = null;
let fastestModeStartTime = null;

const statusDisplay = document.getElementById('statusDisplay');
const instruction = document.getElementById('instruction');
const scoreDisplay = document.getElementById('scoreDisplay');
const bestTimeDisplay = document.getElementById('bestTime');

// Auto-start game on page load
window.addEventListener('load', () => {
    initializeGame();
});

function initializeGame() {
    statusDisplay.textContent = 'GET READY';
    statusDisplay.className = 'status-display waiting';
    instruction.textContent = 'Watch for the clap!';
    cycleCount = 0;
    scoreDisplay.textContent = '';
    bestTimeDisplay.textContent = '';
    
    // Start the game after a short delay
    setTimeout(() => {
        gameStartTime = performance.now();
        startCycle();
    }, 2000);
}

function startCycle() {
    cycleCount++;
    
    // Calculate elapsed time since game started
    const elapsedTime = (performance.now() - gameStartTime) / 1000; // in seconds
    
    let baseDelay;
    
    // After 15 seconds, switch to fast steady beat pattern
    if (elapsedTime >= 15) {
        // Steady beat: very fast consistent rhythm - starts at 400ms
        if (elapsedTime >= 20) {
            // Track when fastest mode starts
            if (fastestModeStartTime === null) {
                fastestModeStartTime = performance.now();
            }
            
            // Check if we've been in fastest mode for 10 seconds (30 seconds total)
            const fastestModeDuration = (performance.now() - fastestModeStartTime) / 1000;
            if (fastestModeDuration >= 10) {
                // Trigger finale
                showFinale();
                return;
            }
            
            // After 20 seconds: accelerate continuously to build to applause crescendo
            // Starts at 200ms and decreases rapidly, bottoming out at 80ms for rapid applause
            const secondsPast20 = elapsedTime - 20;
            // Accelerate exponentially: 200ms -> 80ms over ~8 seconds for dramatic crescendo
            baseDelay = Math.max(80, 200 - (secondsPast20 * 15));
        } else {
            // Between 15-20 seconds: fast beat at 400ms
            baseDelay = 400;
        }
    } else {
        // Before 15 seconds: progressive acceleration
        if (cycleCount <= 5) {
            // First 5 cycles: gradual decrease from 2s to ~1.5s
            baseDelay = Math.max(1500, 2000 - (cycleCount * 25));
        } else {
            // After cycle 5 but before 15 seconds: rapid acceleration
            const cyclesPast5 = cycleCount - 5;
            // Accelerate more aggressively to reach beat mode faster
            baseDelay = Math.max(400, 1500 - (cyclesPast5 * cyclesPast5 * 25));
        }
        // Add randomness only before beat mode
        baseDelay = baseDelay + Math.random() * Math.min(400, baseDelay * 0.3);
    }
    
    const delay = baseDelay;
    
    // Show red light emojis first
    gameState = 'red';
    statusDisplay.textContent = '❌  🚨  ❌';
    statusDisplay.className = 'status-display red';
    instruction.textContent = 'Wait...';
    
    const isBeatMode = elapsedTime >= 15;
    
    currentTimeout = setTimeout(() => {
        // Switch to clapping emoji - set text and class together
        gameState = 'green';
        // Clear any existing text first
        statusDisplay.textContent = '';
        // Set emoji and class synchronously
        statusDisplay.textContent = '👏';
        statusDisplay.className = 'status-display green';
        instruction.textContent = '';
        
        // Green shows for half a second (500ms), shorter in fast beat mode
        // In ultra-fast mode (after 20s), make clap progressively shorter for crescendo
        let greenDuration;
        if (elapsedTime >= 20) {
            const secondsPast20 = elapsedTime - 20;
            // Clap duration decreases as we build to crescendo: 200ms -> 80ms for rapid applause
            greenDuration = Math.max(80, 200 - (secondsPast20 * 15));
        } else {
            greenDuration = isBeatMode ? 300 : 500;
        }
        
        setTimeout(() => {
            // Move to next cycle automatically
            // In beat mode, go directly to next cycle for continuous rhythm
            if (isBeatMode) {
                startCycle();
            } else {
                statusDisplay.textContent = '❌  🚨  ❌';
                statusDisplay.className = 'status-display red';
                instruction.textContent = 'Wait...';
                
                setTimeout(() => {
                    startCycle();
                }, 500);
            }
        }, greenDuration);
    }, delay);
}

function showFinale() {
    // Stop the game cycle
    if (currentTimeout) {
        clearTimeout(currentTimeout);
        currentTimeout = null;
    }
    
    gameState = 'finale';
    
    // Hide game container
    const gameContainer = document.querySelector('.game-container');
    gameContainer.style.opacity = '0';
    gameContainer.style.transition = 'opacity 0.5s ease';
    
    // Create applause emojis covering the screen
    const applauseContainer = document.createElement('div');
    applauseContainer.className = 'applause-container';
    document.body.appendChild(applauseContainer);
    
    // Generate applause emojis across the screen
    const emojiCount = 50; // Number of emojis
    for (let i = 0; i < emojiCount; i++) {
        const emoji = document.createElement('div');
        emoji.className = 'applause-emoji';
        emoji.textContent = '👏';
        emoji.style.left = Math.random() * 100 + '%';
        emoji.style.top = Math.random() * 100 + '%';
        emoji.style.animationDelay = Math.random() * 0.5 + 's';
        emoji.style.fontSize = (Math.random() * 8 + 4) + 'vmin';
        applauseContainer.appendChild(emoji);
    }
    
    // Move logo to center, bigger and a little higher
    const logo = document.querySelector('.logo');
    logo.style.bottom = 'auto';
    logo.style.top = '45%';
    logo.style.left = '50%';
    logo.style.transform = 'translate(-50%, -50%)';
    logo.style.maxWidth = '60vmin';
    logo.style.maxHeight = '24vmin';
    logo.style.transition = 'all 1s ease-out';
    logo.style.zIndex = '20';
}

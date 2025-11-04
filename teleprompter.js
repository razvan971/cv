// Teleprompter App Logic
class Teleprompter {
    constructor() {
        // DOM Elements
        this.editMode = document.getElementById('editMode');
        this.teleprompterMode = document.getElementById('teleprompterMode');
        this.scriptInput = document.getElementById('scriptInput');
        this.scriptContent = document.getElementById('scriptContent');

        // Controls
        this.startBtn = document.getElementById('startBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.exitBtn = document.getElementById('exitBtn');
        this.speedUpBtn = document.getElementById('speedUp');
        this.speedDownBtn = document.getElementById('speedDown');

        // Settings
        this.fontSizeInput = document.getElementById('fontSize');
        this.fontSizeValue = document.getElementById('fontSizeValue');
        this.speedInput = document.getElementById('speed');
        this.speedValue = document.getElementById('speedValue');
        this.currentSpeed = document.getElementById('currentSpeed');
        this.currentFontSize = document.getElementById('currentFontSize');

        // Icons
        this.playIcon = document.getElementById('playIcon');
        this.pauseIcon = document.getElementById('pauseIcon');

        // State
        this.isPlaying = false;
        this.scrollPosition = 0;
        this.animationId = null;
        this.speed = 3;
        this.fontSize = 48;

        // Initialize
        this.init();
        this.loadFromLocalStorage();
    }

    init() {
        // Event Listeners
        this.startBtn.addEventListener('click', () => this.startTeleprompter());
        this.clearBtn.addEventListener('click', () => this.clearScript());
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.stopBtn.addEventListener('click', () => this.stop());
        this.restartBtn.addEventListener('click', () => this.restart());
        this.exitBtn.addEventListener('click', () => this.exit());
        this.speedUpBtn.addEventListener('click', () => this.adjustSpeed(1));
        this.speedDownBtn.addEventListener('click', () => this.adjustSpeed(-1));

        // Settings
        this.fontSizeInput.addEventListener('input', (e) => {
            this.fontSize = parseInt(e.target.value);
            this.fontSizeValue.textContent = this.fontSize + 'px';
        });

        this.speedInput.addEventListener('input', (e) => {
            this.speed = parseInt(e.target.value);
            this.speedValue.textContent = this.speed;
        });

        // Save to localStorage on input
        this.scriptInput.addEventListener('input', () => {
            this.saveToLocalStorage();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    startTeleprompter() {
        const script = this.scriptInput.value.trim();

        if (!script) {
            alert('Please enter your script first!');
            return;
        }

        // Set up teleprompter
        this.scriptContent.textContent = script;
        this.scriptContent.style.fontSize = this.fontSize + 'px';
        this.currentSpeed.textContent = this.speed;
        this.currentFontSize.textContent = this.fontSize + 'px';

        // Switch modes
        this.editMode.classList.remove('active');
        this.teleprompterMode.classList.add('active');

        // Reset position and start
        this.scrollPosition = 0;
        this.scriptContent.style.transform = `translateY(40vh)`;
        this.play();
    }

    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    play() {
        this.isPlaying = true;
        this.playIcon.style.display = 'none';
        this.pauseIcon.style.display = 'inline';
        this.scroll();
    }

    pause() {
        this.isPlaying = false;
        this.playIcon.style.display = 'inline';
        this.pauseIcon.style.display = 'none';
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    stop() {
        this.pause();
        this.scrollPosition = 0;
        this.scriptContent.style.transform = `translateY(40vh)`;
    }

    restart() {
        this.stop();
        this.play();
    }

    scroll() {
        if (!this.isPlaying) return;

        // Scroll speed calculation (pixels per frame)
        const pixelsPerFrame = this.speed * 0.5;
        this.scrollPosition += pixelsPerFrame;

        // Update position
        const translateY = 40 - (this.scrollPosition / window.innerHeight * 100);
        this.scriptContent.style.transform = `translateY(${translateY}vh)`;

        // Check if we've reached the end
        const contentHeight = this.scriptContent.offsetHeight;
        const viewportHeight = window.innerHeight;

        if (this.scrollPosition < contentHeight + viewportHeight) {
            this.animationId = requestAnimationFrame(() => this.scroll());
        } else {
            // Reached the end
            this.pause();
        }
    }

    adjustSpeed(delta) {
        this.speed = Math.max(1, Math.min(10, this.speed + delta));
        this.currentSpeed.textContent = this.speed;
        this.speedInput.value = this.speed;
        this.speedValue.textContent = this.speed;
    }

    exit() {
        this.pause();
        this.teleprompterMode.classList.remove('active');
        this.editMode.classList.add('active');
    }

    clearScript() {
        if (confirm('Are you sure you want to clear the script?')) {
            this.scriptInput.value = '';
            this.saveToLocalStorage();
        }
    }

    handleKeyboard(e) {
        // Only handle shortcuts in teleprompter mode
        if (!this.teleprompterMode.classList.contains('active')) {
            return;
        }

        switch(e.key) {
            case ' ':
            case 'k':
                e.preventDefault();
                this.togglePlayPause();
                break;
            case 'r':
                e.preventDefault();
                this.restart();
                break;
            case 's':
                e.preventDefault();
                this.stop();
                break;
            case 'Escape':
                e.preventDefault();
                this.exit();
                break;
            case 'ArrowUp':
            case '+':
                e.preventDefault();
                this.adjustSpeed(1);
                break;
            case 'ArrowDown':
            case '-':
                e.preventDefault();
                this.adjustSpeed(-1);
                break;
        }
    }

    saveToLocalStorage() {
        localStorage.setItem('teleprompterScript', this.scriptInput.value);
        localStorage.setItem('teleprompterFontSize', this.fontSize);
        localStorage.setItem('teleprompterSpeed', this.speed);
    }

    loadFromLocalStorage() {
        const savedScript = localStorage.getItem('teleprompterScript');
        const savedFontSize = localStorage.getItem('teleprompterFontSize');
        const savedSpeed = localStorage.getItem('teleprompterSpeed');

        if (savedScript) {
            this.scriptInput.value = savedScript;
        }

        if (savedFontSize) {
            this.fontSize = parseInt(savedFontSize);
            this.fontSizeInput.value = this.fontSize;
            this.fontSizeValue.textContent = this.fontSize + 'px';
        }

        if (savedSpeed) {
            this.speed = parseInt(savedSpeed);
            this.speedInput.value = this.speed;
            this.speedValue.textContent = this.speed;
        }
    }
}

// Initialize the teleprompter when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Teleprompter();
});

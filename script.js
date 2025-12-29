document.addEventListener('DOMContentLoaded', () => {
    const browseBtn = document.getElementById('browseBtn');
    const fileInput = document.getElementById('fileInput');
    const playerContainer = document.getElementById('playerContainer');
    const videoPlayer = document.getElementById('videoPlayer');
    const videoSourceLabel = document.getElementById('videoSourceLabel');
    const errorContainer = document.getElementById('errorContainer');
    const errorMessage = document.getElementById('errorMessage');
    const volumeOverlay = document.getElementById('volumeOverlay');

    // Handle "Browse Files" button click
    browseBtn.addEventListener('click', () => {
        fileInput.click();
    });

    // Handle File Selection
    fileInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            playFile(file);
        }
    });

    function playFile(file) {
        hideError();
        const objectUrl = URL.createObjectURL(file);

        // Update Label
        videoSourceLabel.textContent = `Playing local file: ${file.name}`;

        // Show Player
        playerContainer.classList.remove('hidden');
        // Small delay to allow CSS removing 'hidden' to apply before adding specific visible class for animation
        setTimeout(() => {
            playerContainer.classList.add('visible');
        }, 10);

        videoPlayer.src = objectUrl;

        // Attempt to play
        videoPlayer.play().catch(e => {
            console.warn("Autoplay failed or codec not supported:", e);
            if (e.name === 'NotSupportedError') {
                showError(`Error: The video format (${file.type || 'unknown'}) might not be supported by your browser.`);
            }
        });
    }

    // Scroll Volume Control Logic (VLC style)
    let volumeTimeout;

    videoPlayer.addEventListener('wheel', (event) => {
        event.preventDefault(); // Prevent page scrolling

        // Sensitivity: Decrease step size for finer control
        const step = 0.05;
        let currentVolume = videoPlayer.volume;

        // DeltaY < 0 means scrolling UP (increase volume)
        // DeltaY > 0 means scrolling DOWN (decrease volume)
        if (event.deltaY < 0) {
            currentVolume = Math.min(1.0, currentVolume + step);
        } else {
            currentVolume = Math.max(0.0, currentVolume - step);
        }

        videoPlayer.volume = currentVolume;
        showVolumeOverlay(Math.round(currentVolume * 100));
    });

    function showVolumeOverlay(percentage) {
        volumeOverlay.textContent = `Volume: ${percentage}%`;
        volumeOverlay.classList.remove('hidden');

        // Clear existing timeout to keep it visible while scrolling
        if (volumeTimeout) {
            clearTimeout(volumeTimeout);
        }

        // Hide after 1 second of inactivity
        volumeTimeout = setTimeout(() => {
            volumeOverlay.classList.add('hidden');
        }, 800);
    }

    function showError(msg) {
        errorMessage.innerText = msg;
        errorContainer.classList.remove('hidden');
        playerContainer.classList.remove('visible');
    }

    function hideError() {
        errorContainer.classList.add('hidden');
        errorMessage.innerText = '';
    }
});

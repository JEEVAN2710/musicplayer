// Music Player Application
class MusicPlayer {
    constructor() {
        this.audio = new Audio();
        this.currentTrackIndex = 0;
        this.isPlaying = false;
        this.tracks = [
            {
                id: 1,
                title: "Perfect",
                artist: "Ed Sheeran",
                description: "A beautiful romantic ballad by Ed Sheeran",
                image: "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg",
                audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav" // Demo audio
            },
            {
                id: 2,
                title: "Closer",
                artist: "The Chainsmokers ft. Halsey",
                description: "Electronic dance music hit",
                image: "https://images.pexels.com/photos/1190298/pexels-photo-1190298.jpeg",
                audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav" // Demo audio
            },
            {
                id: 3,
                title: "Zaalim",
                artist: "Bollywood Hit",
                description: "Popular Bollywood track",
                image: "https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg",
                audioUrl: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav" // Demo audio
            }
        ];
        this.init();
    }

    init() {
        this.renderPlaylist();
        this.setupEventListeners();
        this.setupAudioEvents();
        this.hideLoader();
    }

    showLoader() {
        document.getElementById('pre-loader').classList.remove('d-none');
    }

    hideLoader() {
        setTimeout(() => {
            document.getElementById('pre-loader').classList.add('d-none');
        }, 500);
    }

    renderPlaylist() {
        const musicList = document.getElementById('music-list');
        musicList.innerHTML = '';

        this.tracks.forEach((track, index) => {
            const listItem = document.createElement('li');
            listItem.className = 'list-group-item list-group-item-action music-item';
            listItem.style.animationDelay = `${index * 0.1}s`;
            listItem.innerHTML = `
                <div class="d-flex w-100 align-items-center">
                    <div class="col-auto pe-2">
                        <img src="${track.image}" alt="${track.title}" class="img-thumbnail bg-gradient bg-dark mini-display-img">
                    </div>
                    <div class="col-auto flex-grow-1 flex-shrink-1">
                        <p class="m-0 text-truncate fw-bold" title="${track.title}">${track.title}</p>
                        <small class="text-muted">${track.artist}</small>
                    </div>
                    <div class="col-auto px-2">
                        <button class="btn btn-outline-secondary btn-sm rounded-circle play-btn" data-track-id="${track.id}">
                            <i class="fa fa-play"></i>
                        </button>
                    </div>
                </div>
            `;
            musicList.appendChild(listItem);
        });
    }

    setupEventListeners() {
        // Play buttons
        document.addEventListener('click', (e) => {
            if (e.target.closest('.play-btn')) {
                const trackId = parseInt(e.target.closest('.play-btn').dataset.trackId);
                this.playTrack(trackId);
            }
        });

        // Main player controls
        document.getElementById('play-btn').addEventListener('click', () => {
            this.togglePlayPause();
        });

        document.getElementById('stop-btn').addEventListener('click', () => {
            this.stopTrack();
        });

        document.getElementById('prev-btn').addEventListener('click', () => {
            this.previousTrack();
        });

        document.getElementById('next-btn').addEventListener('click', () => {
            this.nextTrack();
        });

        // Progress slider
        const progressSlider = document.getElementById('playBackSlider');
        progressSlider.addEventListener('input', () => {
            if (this.audio.duration) {
                this.audio.currentTime = (this.audio.duration * progressSlider.value) / 100;
            }
        });

        // Volume control
        const volumeSlider = document.getElementById('volume');
        volumeSlider.addEventListener('input', () => {
            this.audio.volume = volumeSlider.value / 100;
            this.updateVolumeIcon(volumeSlider.value);
        });

        // Add music form
        document.getElementById('save-music').addEventListener('click', () => {
            this.addNewTrack();
        });

        // File input preview
        document.getElementById('img').addEventListener('change', (e) => {
            this.previewImage(e.target);
        });
    }

    setupAudioEvents() {
        this.audio.addEventListener('loadedmetadata', () => {
            this.updateDuration();
        });

        this.audio.addEventListener('timeupdate', () => {
            this.updateProgress();
        });

        this.audio.addEventListener('ended', () => {
            this.nextTrack();
        });

        this.audio.addEventListener('loadstart', () => {
            this.showLoader();
        });

        this.audio.addEventListener('canplay', () => {
            this.hideLoader();
        });
    }

    playTrack(trackId) {
        const track = this.tracks.find(t => t.id === trackId);
        if (!track) return;

        this.currentTrackIndex = this.tracks.indexOf(track);
        
        // Update UI
        this.updateNowPlaying(track);
        this.updatePlayButtons();
        
        // Load and play audio
        this.audio.src = track.audioUrl;
        this.audio.load();
        this.audio.play().then(() => {
            this.isPlaying = true;
            this.updatePlayButton();
        }).catch(error => {
            console.error('Error playing audio:', error);
            alert('Unable to play this track. This is a demo with limited audio support.');
        });
    }

    togglePlayPause() {
        if (!this.audio.src) {
            if (this.tracks.length > 0) {
                this.playTrack(this.tracks[0].id);
            }
            return;
        }

        if (this.isPlaying) {
            this.audio.pause();
            this.isPlaying = false;
        } else {
            this.audio.play().then(() => {
                this.isPlaying = true;
            }).catch(error => {
                console.error('Error playing audio:', error);
            });
        }
        this.updatePlayButton();
    }

    stopTrack() {
        this.audio.pause();
        this.audio.currentTime = 0;
        this.isPlaying = false;
        this.updatePlayButton();
        this.updateProgress();
    }

    nextTrack() {
        if (this.tracks.length === 0) return;
        
        this.currentTrackIndex = (this.currentTrackIndex + 1) % this.tracks.length;
        this.playTrack(this.tracks[this.currentTrackIndex].id);
    }

    previousTrack() {
        if (this.tracks.length === 0) return;
        
        if (this.audio.currentTime > 3) {
            this.audio.currentTime = 0;
        } else {
            this.currentTrackIndex = this.currentTrackIndex === 0 ? 
                this.tracks.length - 1 : this.currentTrackIndex - 1;
            this.playTrack(this.tracks[this.currentTrackIndex].id);
        }
    }

    updateNowPlaying(track) {
        document.getElementById('display-img').src = track.image;
        document.getElementById('inplay-title').textContent = track.title;
        document.getElementById('inplay-description').textContent = track.description;
    }

    updatePlayButton() {
        const playBtn = document.getElementById('play-btn');
        const icon = playBtn.querySelector('i');
        
        if (this.isPlaying) {
            icon.className = 'fa fa-pause';
            playBtn.dataset.value = 'pause';
        } else {
            icon.className = 'fa fa-play';
            playBtn.dataset.value = 'play';
        }
    }

    updatePlayButtons() {
        // Reset all play buttons
        document.querySelectorAll('.play-btn').forEach(btn => {
            btn.innerHTML = '<i class="fa fa-play"></i>';
            btn.classList.remove('btn-success');
            btn.classList.add('btn-outline-secondary');
        });

        // Update current track button
        const currentTrack = this.tracks[this.currentTrackIndex];
        if (currentTrack) {
            const currentBtn = document.querySelector(`[data-track-id="${currentTrack.id}"]`);
            if (currentBtn) {
                currentBtn.innerHTML = '<i class="fa fa-pause"></i>';
                currentBtn.classList.remove('btn-outline-secondary');
                currentBtn.classList.add('btn-success');
            }
        }

        // Update list item active state
        document.querySelectorAll('.list-group-item').forEach((item, index) => {
            if (index === this.currentTrackIndex) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    updateProgress() {
        if (this.audio.duration) {
            const progress = (this.audio.currentTime / this.audio.duration) * 100;
            document.getElementById('playBackSlider').value = progress;
            
            const currentTime = this.formatTime(this.audio.currentTime);
            document.getElementById('currentTime').textContent = currentTime;
        }
    }

    updateDuration() {
        const duration = this.formatTime(this.audio.duration);
        document.getElementById('inplay-duration').textContent = duration;
    }

    updateVolumeIcon(volume) {
        const icon = document.getElementById('vol-icon').querySelector('i');
        
        if (volume == 0) {
            icon.className = 'fa fa-volume-off';
        } else if (volume < 50) {
            icon.className = 'fa fa-volume-down';
        } else {
            icon.className = 'fa fa-volume-up';
        }
    }

    formatTime(seconds) {
        if (isNaN(seconds)) return '--:--';
        
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    addNewTrack() {
        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        const audioFile = document.getElementById('audio').files[0];
        const imageFile = document.getElementById('img').files[0];

        if (!title || !description) {
            alert('Please fill in all required fields');
            return;
        }

        // Create new track object
        const newTrack = {
            id: this.tracks.length + 1,
            title: title,
            artist: 'User Upload',
            description: description,
            image: imageFile ? URL.createObjectURL(imageFile) : 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg',
            audioUrl: audioFile ? URL.createObjectURL(audioFile) : 'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav'
        };

        // Add to tracks array
        this.tracks.push(newTrack);
        
        // Re-render playlist
        this.renderPlaylist();
        
        // Clear form
        document.getElementById('music-form').reset();
        document.getElementById('dImage').src = 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg';
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('music_modal'));
        modal.hide();
        
        alert('Track added successfully!');
    }

    previewImage(input) {
        if (input.files && input.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('dImage').src = e.target.result;
            };
            reader.readAsDataURL(input.files[0]);
        }
    }
}

// Initialize the music player when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new MusicPlayer();
});
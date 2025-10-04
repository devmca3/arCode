// Advanced AR Video Features Extension

class AdvancedARFeatures {
    constructor(arApp) {
        this.arApp = arApp;
        this.videoScreens = [];
        this.gestureRecognizer = null;
    }
    
    // Multiple video screens
    createMultipleScreens() {
        const videos = [
            { src: 'video1.mp4', position: [0, 1, -2] },
            { src: 'video2.mp4', position: [2, 1, -2] },
            { src: 'video3.mp4', position: [-2, 1, -2] }
        ];
        
        videos.forEach((videoData, index) => {
            const screen = this.createVideoScreen(videoData.src, index);
            screen.position.set(...videoData.position);
            this.videoScreens.push(screen);
        });
    }
    
    createVideoScreen(src, id) {
        const video = document.createElement('video');
        video.src = src;
        video.crossOrigin = 'anonymous';
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        
        const texture = new THREE.VideoTexture(video);
        const geometry = new THREE.PlaneGeometry(1.6, 0.9);
        const material = new THREE.MeshBasicMaterial({ map: texture });
        
        const mesh = new THREE.Mesh(geometry, material);
        mesh.userData = { video, id, type: 'videoScreen' };
        
        this.arApp.scene.add(mesh);
        return mesh;
    }
    
    // Gesture controls
    setupGestureControls() {
        // Pinch to scale
        let initialDistance = 0;
        let isScaling = false;
        
        document.addEventListener('touchstart', (e) => {
            if (e.touches.length === 2) {
                initialDistance = this.getDistance(e.touches[0], e.touches[1]);
                isScaling = true;
            }
        });
        
        document.addEventListener('touchmove', (e) => {
            if (isScaling && e.touches.length === 2) {
                const currentDistance = this.getDistance(e.touches[0], e.touches[1]);
                const scale = currentDistance / initialDistance;
                
                this.videoScreens.forEach(screen => {
                    screen.scale.setScalar(Math.max(0.5, Math.min(2, scale)));
                });
            }
        });
        
        document.addEventListener('touchend', () => {
            isScaling = false;
        });
    }
    
    getDistance(touch1, touch2) {
        const dx = touch1.clientX - touch2.clientX;
        const dy = touch1.clientY - touch2.clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    // Video effects
    addVideoEffects(videoMesh) {
        // Shader material for effects
        const vertexShader = `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `;
        
        const fragmentShader = `
            uniform sampler2D videoTexture;
            uniform float time;
            uniform float effect;
            varying vec2 vUv;
            
            void main() {
                vec2 uv = vUv;
                
                if (effect > 0.5) {
                    // Wave effect
                    uv.x += sin(uv.y * 10.0 + time) * 0.02;
                }
                
                vec4 color = texture2D(videoTexture, uv);
                gl_FragColor = color;
            }
        `;
        
        const material = new THREE.ShaderMaterial({
            uniforms: {
                videoTexture: { value: videoMesh.material.map },
                time: { value: 0 },
                effect: { value: 0 }
            },
            vertexShader,
            fragmentShader
        });
        
        videoMesh.material = material;
        
        // Animate effects
        const animate = () => {
            material.uniforms.time.value += 0.01;
            requestAnimationFrame(animate);
        };
        animate();
    }
    
    // Spatial audio
    setupSpatialAudio(videoMesh) {
        const listener = new THREE.AudioListener();
        this.arApp.camera.add(listener);
        
        const sound = new THREE.PositionalAudio(listener);
        const audioLoader = new THREE.AudioLoader();
        
        audioLoader.load('audio.mp3', (buffer) => {
            sound.setBuffer(buffer);
            sound.setRefDistance(1);
            sound.setLoop(true);
            sound.setVolume(0.5);
            videoMesh.add(sound);
            sound.play();
        });
    }
    
    // Screen recording
    startRecording() {
        const canvas = this.arApp.renderer.domElement;
        const stream = canvas.captureStream(30);
        
        this.mediaRecorder = new MediaRecorder(stream);
        this.recordedChunks = [];
        
        this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                this.recordedChunks.push(event.data);
            }
        };
        
        this.mediaRecorder.onstop = () => {
            const blob = new Blob(this.recordedChunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = 'ar-video-recording.webm';
            a.click();
        };
        
        this.mediaRecorder.start();
    }
    
    stopRecording() {
        if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
            this.mediaRecorder.stop();
        }
    }
}

// Usage example
// const advancedFeatures = new AdvancedARFeatures(arApp);
// advancedFeatures.createMultipleScreens();
// advancedFeatures.setupGestureControls();
class ARVideoApp {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.videoMesh = null;
        this.reticle = null;
        this.hitTestSource = null;
        this.hitTestSourceRequested = false;
        
        this.init();
    }
    
    init() {
        this.setupScene();
        this.setupRenderer();
        this.setupCamera();
        this.setupLights();
        this.setupReticle();
        this.setupEventListeners();
        this.animate();
    }
    
    setupScene() {
        this.scene = new THREE.Scene();
    }
    
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.xr.enabled = true;
        document.body.appendChild(this.renderer.domElement);
    }
    
    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.01, 20);
        this.camera.position.set(0, 1.6, 3);
    }
    
    setupLights() {
        const light = new THREE.HemisphereLight(0xffffff, 0xbbbbff, 1);
        this.scene.add(light);
    }
    
    setupReticle() {
        const geometry = new THREE.RingGeometry(0.15, 0.2, 32).rotateX(-Math.PI / 2);
        const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this.reticle = new THREE.Mesh(geometry, material);
        this.reticle.matrixAutoUpdate = false;
        this.reticle.visible = false;
        this.scene.add(this.reticle);
    }
    
    createVideoMesh() {
        const video = document.createElement('video');
        video.src = 'sample-video.mp4';
        video.crossOrigin = 'anonymous';
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        
        const videoTexture = new THREE.VideoTexture(video);
        const geometry = new THREE.PlaneGeometry(2, 1.125);
        const material = new THREE.MeshBasicMaterial({ 
            map: videoTexture,
            side: THREE.DoubleSide
        });
        
        this.videoMesh = new THREE.Mesh(geometry, material);
        this.videoMesh.position.setFromMatrixPosition(this.reticle.matrix);
        this.videoMesh.userData = { video: video, time: 0 };
        
        this.scene.add(this.videoMesh);
        video.play().catch(console.error);
        
        this.createControls();
        return this.videoMesh;
    }
    
    createControls() {
        // Play button
        const playGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.05, 16);
        const playButton = new THREE.Mesh(playGeometry, 
            new THREE.MeshLambertMaterial({ color: 0x007bff }));
        playButton.position.copy(this.videoMesh.position);
        playButton.position.y -= 0.8;
        playButton.position.x -= 0.3;
        playButton.userData = { type: 'play' };
        this.scene.add(playButton);
        
        // Volume button
        const volumeButton = playButton.clone();
        volumeButton.position.x += 0.6;
        volumeButton.material = new THREE.MeshLambertMaterial({ color: 0x28a745 });
        volumeButton.userData = { type: 'volume' };
        this.scene.add(volumeButton);
    }
    
    setupEventListeners() {
        const startButton = document.getElementById('startButton');
        
        startButton.addEventListener('click', async () => {
            if (navigator.xr && await navigator.xr.isSessionSupported('immersive-ar')) {
                this.startARSession();
            } else {
                this.startDesktopMode();
            }
            startButton.style.display = 'none';
        });
        
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    async startARSession() {
        try {
            const session = await navigator.xr.requestSession('immersive-ar', {
                requiredFeatures: ['hit-test']
            });
            
            this.renderer.xr.setSession(session);
            
            const controller = this.renderer.xr.getController(0);
            controller.addEventListener('select', this.onSelect.bind(this));
            this.scene.add(controller);
            
        } catch (error) {
            console.error('AR session failed:', error);
            this.startDesktopMode();
        }
    }
    
    startDesktopMode() {
        this.createVideoMesh();
        this.videoMesh.position.set(0, 0, -2);
        
        window.addEventListener('click', (event) => {
            const mouse = new THREE.Vector2();
            mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
            
            const raycaster = new THREE.Raycaster();
            raycaster.setFromCamera(mouse, this.camera);
            const intersects = raycaster.intersectObjects(this.scene.children);
            
            for (let intersect of intersects) {
                this.handleInteraction(intersect.object);
            }
        });
    }
    
    onSelect() {
        if (this.reticle.visible && !this.videoMesh) {
            this.createVideoMesh();
        }
    }
    
    handleInteraction(object) {
        const type = object.userData.type;
        if (!type || !this.videoMesh) return;
        
        const video = this.videoMesh.userData.video;
        if (type === 'play') {
            video.paused ? video.play() : video.pause();
        } else if (type === 'volume') {
            video.muted = !video.muted;
        }
    }
    
    animate() {
        this.renderer.setAnimationLoop(this.render.bind(this));
    }
    
    render(timestamp, frame) {
        if (frame) {
            const referenceSpace = this.renderer.xr.getReferenceSpace();
            const session = this.renderer.xr.getSession();
            
            if (!this.hitTestSourceRequested) {
                session.requestReferenceSpace('viewer').then((referenceSpace) => {
                    session.requestHitTestSource({ space: referenceSpace }).then((source) => {
                        this.hitTestSource = source;
                    });
                });
                this.hitTestSourceRequested = true;
            }
            
            if (this.hitTestSource) {
                const hitTestResults = frame.getHitTestResults(this.hitTestSource);
                if (hitTestResults.length) {
                    const hit = hitTestResults[0];
                    this.reticle.visible = true;
                    this.reticle.matrix.fromArray(hit.getPose(referenceSpace).transform.matrix);
                } else {
                    this.reticle.visible = false;
                }
            }
        }
        
        if (this.videoMesh) {
            this.videoMesh.userData.time += 0.01;
            this.videoMesh.rotation.y += 0.005;
        }
        
        this.renderer.render(this.scene, this.camera);
    }
}

window.addEventListener('load', () => new ARVideoApp());
class ARVideoApp {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.cube = null;
        
        this.init();
    }
    
    init() {
        this.setupScene();
        this.setupRenderer();
        this.setupCamera();
        this.setupLights();
        this.createTestCube();
        this.setupEventListeners();
        this.animate();
    }
    
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x222222);
    }
    
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(this.renderer.domElement);
    }
    
    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.z = 5;
    }
    
    setupLights() {
        const light = new THREE.DirectionalLight(0xffffff, 1);
        light.position.set(1, 1, 1);
        this.scene.add(light);
    }
    
    createTestCube() {
        const geometry = new THREE.BoxGeometry(2, 2, 2);
        const material = new THREE.MeshLambertMaterial({ color: 0x00ff00 });
        this.cube = new THREE.Mesh(geometry, material);
        this.scene.add(this.cube);
    }
    
    createVideoPlane() {
        // Use a public video URL for testing
        const video = document.createElement('video');
        video.src = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
        video.crossOrigin = 'anonymous';
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        
        const videoTexture = new THREE.VideoTexture(video);
        const geometry = new THREE.PlaneGeometry(4, 2.25);
        const material = new THREE.MeshBasicMaterial({ map: videoTexture });
        
        const videoPlane = new THREE.Mesh(geometry, material);
        videoPlane.position.set(0, 0, -1);
        
        this.scene.remove(this.cube);
        this.scene.add(videoPlane);
        
        video.play().catch(console.error);
        
        return videoPlane;
    }
    
    setupEventListeners() {
        const startButton = document.getElementById('startButton');
        
        startButton.addEventListener('click', () => {
            this.createVideoPlane();
            startButton.style.display = 'none';
        });
        
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    animate() {
        requestAnimationFrame(this.animate.bind(this));
        
        if (this.cube) {
            this.cube.rotation.x += 0.01;
            this.cube.rotation.y += 0.01;
        }
        
        this.renderer.render(this.scene, this.camera);
    }
}

window.addEventListener('load', () => new ARVideoApp());
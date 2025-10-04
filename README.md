# WebXR AR Video 3D Application

A web-based Augmented Reality application that displays 3D video content using WebXR and Three.js.

## Features

- **WebXR AR Support**: Uses device camera for AR experience
- **3D Video Rendering**: Displays video content as 3D objects
- **Interactive Controls**: Play/pause and volume controls in AR
- **Hit Testing**: Place video screens on real-world surfaces
- **Floating Animation**: Smooth 3D animations for video objects
- **Cross-Platform**: Works on AR-capable mobile devices

## Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Add Your Video**:
   - Place your video file as `sample-video.mp4` in the project root
   - Or update the video source in `app.js`

3. **Start Development Server**:
   ```bash
   npm start
   ```

4. **Access via HTTPS**:
   - WebXR requires HTTPS
   - Use ngrok or deploy to a secure server
   - Example: `ngrok http 8080`

## Usage

1. Open the app on an AR-capable device (Android Chrome, iOS Safari)
2. Grant camera permissions
3. Click "Start AR Experience"
4. Point camera at a flat surface
5. Tap to place 3D video screen
6. Use floating buttons to control playback

## Device Requirements

- **Android**: Chrome 79+ with ARCore support
- **iOS**: Safari 13+ with ARKit support
- **Desktop**: Chrome with WebXR Device API enabled

## File Structure

```
├── index.html          # Main HTML file
├── app.js             # WebXR AR application logic
├── package.json       # Dependencies and scripts
├── manifest.json      # PWA configuration
├── sample-video.mp4   # Your video file
└── README.md         # This file
```

## Customization

### Video Properties
```javascript
// In createVideoMesh() method
const geometry = new THREE.PlaneGeometry(2, 1.125); // Adjust size
video.src = 'your-video.mp4'; // Change video source
```

### 3D Effects
```javascript
// In render() method
this.videoMesh.rotation.y += 0.005; // Rotation speed
Math.sin(this.videoMesh.userData.time) * 0.1; // Float amplitude
```

### Controls
```javascript
// In createControlButtons() method
const buttonMaterial = new THREE.MeshLambertMaterial({ color: 0x007bff }); // Button color
```

## Troubleshooting

- **AR Not Working**: Ensure HTTPS and device compatibility
- **Video Not Loading**: Check video format (MP4 recommended)
- **Performance Issues**: Reduce video resolution or geometry complexity
- **Controls Not Responsive**: Ensure proper hit testing setup

## Browser Support

| Browser | AR Support | Notes |
|---------|------------|-------|
| Chrome Android | ✅ | ARCore required |
| Safari iOS | ✅ | ARKit required |
| Firefox | ❌ | WebXR in development |
| Edge | ❌ | WebXR in development |
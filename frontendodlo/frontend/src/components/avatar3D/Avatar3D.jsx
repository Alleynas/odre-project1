import React, { useRef, useEffect, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, useGLTF, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { FaceMesh } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';
import { Camera as ThreeCamera } from 'three';

// Avatar component with face tracking
function Avatar({ gender, onLoad, faceData }) {
  const avatarRef = useRef();
  const headRef = useRef();
  const { scene } = useGLTF(
    gender === 'male' 
      ? 'https://models.readyplayer.me/64a1a5b4e835c6c90e95b8c0.glb'
      : 'https://models.readyplayer.me/64a1a5b4e835c6c90e95b8c1.glb'
  );

  useEffect(() => {
    if (scene) {
      scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      
      // Find head bone for face tracking
      const headBone = scene.getObjectByName('Head') || scene.getObjectByName('head');
      if (headBone) {
        headRef.current = headBone;
      }
      
      if (avatarRef.current) {
        avatarRef.current.add(scene);
        if (onLoad) onLoad();
      }
    }
  }, [scene, onLoad]);

  // Apply face tracking to head
  useFrame(() => {
    if (headRef.current && faceData) {
      // Map MediaPipe landmarks to head rotation
      const pitch = (faceData.pitch || 0) * 0.5;
      const yaw = (faceData.yaw || 0) * 0.5;
      const roll = (faceData.roll || 0) * 0.3;
      
      headRef.current.rotation.x = pitch;
      headRef.current.rotation.y = yaw;
      headRef.current.rotation.z = roll;
    }
  });

  return (
    <group ref={avatarRef} position={[0, -1.6, 0]}>
      <primitive object={scene} scale={1} />
    </group>
  );
}

// Product attachment component
function ProductAttachment({ product, position, rotation, scale = [1, 1, 1] }) {
  // Always call useGLTF unconditionally at the top
  // Products are filtered before rendering, so modelUrl should always exist
  const modelUrl = product.modelUrl || product.glbUrl;
  
  // Use a fallback URL to ensure hook is always called with valid input
  // This satisfies React's rules while handling edge cases
  const fallbackUrl = 'https://models.readyplayer.me/64a1a5b4e835c6c90e95b8c0.glb';
  const { scene } = useGLTF(modelUrl || fallbackUrl);
  
  // Early return after hook call (this is allowed)
  if (!modelUrl) {
    return null;
  }
  
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={scene} />
    </group>
  );
}

// Main Avatar3D component
const Avatar3D = ({ gender = 'male', products = [] }) => {
  const [faceData, setFaceData] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [avatarLoaded, setAvatarLoaded] = useState(false);
  const videoRef = useRef(null);
  const faceMeshRef = useRef(null);

  // Initialize MediaPipe Face Mesh
  useEffect(() => {
    if (!cameraActive) return;

    const faceMesh = new FaceMesh({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
      }
    });

    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    faceMesh.onResults((results) => {
      if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
        const landmarks = results.multiFaceLandmarks[0];
        
        // Calculate head pose from landmarks
        const noseTip = landmarks[1];
        const chin = landmarks[175];
        const leftEye = landmarks[33];
        const rightEye = landmarks[263];
        
        // Calculate pitch, yaw, roll
        const pitch = Math.atan2(chin.y - noseTip.y, Math.abs(chin.z - noseTip.z));
        const yaw = Math.atan2(leftEye.x - rightEye.x, Math.abs(leftEye.z - rightEye.z));
        const roll = Math.atan2(leftEye.y - rightEye.y, leftEye.x - rightEye.x);
        
        setFaceData({ pitch, yaw, roll, landmarks });
      }
    });

    faceMeshRef.current = faceMesh;

    // Initialize camera
    const camera = new Camera(videoRef.current, {
      onFrame: async () => {
        await faceMesh.send({ image: videoRef.current });
      },
      width: 640,
      height: 480
    });
    camera.start();

    return () => {
      camera.stop();
      faceMesh.close();
    };
  }, [cameraActive]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Could not access camera. Please allow camera permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setCameraActive(false);
      setFaceData(null);
    }
  };

  // Product positions based on type
  const getProductPosition = (product) => {
    const positions = {
      glasses: [0, 0.15, 0.1],
      watch: [-0.15, -0.3, 0.1],
      bag: [0.2, -0.2, -0.15],
      shoes: [0, -1.6, 0]
    };
    return positions[product.type] || [0, 0, 0];
  };

  const getProductRotation = (product) => {
    const rotations = {
      glasses: [0, 0, 0],
      watch: [0, Math.PI / 2, 0],
      bag: [0, Math.PI / 4, 0],
      shoes: [0, 0, 0]
    };
    return rotations[product.type] || [0, 0, 0];
  };

  return (
    <div className="w-full h-screen bg-gradient-to-br from-purple-50 to-pink-50 relative">
      {/* Hidden video for face tracking */}
      <video
        ref={videoRef}
        className="hidden"
        autoPlay
        playsInline
        muted
      />

      {/* Control Panel */}
      <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg">
        <h2 className="text-xl font-bold mb-4 text-gray-800">3D Avatar Try-On</h2>
        
        <div className="space-y-3">
          <button
            onClick={cameraActive ? stopCamera : startCamera}
            className={`w-full px-4 py-2 rounded-lg font-medium transition-all ${
              cameraActive
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            {cameraActive ? '🛑 Stop Camera' : '📷 Start Face Tracking'}
          </button>

          <div className="text-sm text-gray-600">
            <p>Gender: <span className="font-semibold">{gender === 'male' ? 'Male' : 'Female'}</span></p>
            <p>Avatar: {avatarLoaded ? '✅ Loaded' : '⏳ Loading...'}</p>
            <p>Face Tracking: {faceData ? '✅ Active' : '❌ Inactive'}</p>
          </div>
        </div>
      </div>

      {/* 3D Canvas */}
      <Canvas
        shadows
        gl={{ antialias: true, alpha: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <PerspectiveCamera makeDefault position={[0, 0, 3]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
        <pointLight position={[-5, -5, -5]} intensity={0.5} />
        
        <Suspense fallback={null}>
          <Avatar 
            gender={gender} 
            onLoad={() => setAvatarLoaded(true)}
            faceData={faceData}
          />
          
          {/* Attach products - only render if product has valid model URL */}
          {products
            .filter(product => product.modelUrl || product.glbUrl)
            .map((product, index) => (
              <Suspense key={index} fallback={null}>
                <ProductAttachment
                  product={product}
                  position={getProductPosition(product)}
                  rotation={getProductRotation(product)}
                />
              </Suspense>
            ))}
        </Suspense>

        <OrbitControls 
          enablePan={false}
          minDistance={2}
          maxDistance={5}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2}
        />
        
        <Environment preset="sunset" />
      </Canvas>

      {/* Instructions */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg max-w-md">
        <p className="text-sm text-gray-700 text-center">
          👆 Drag to rotate • Scroll to zoom • Click "Start Face Tracking" to enable live face movement
        </p>
      </div>
    </div>
  );
};

export default Avatar3D;

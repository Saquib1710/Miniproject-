import { useState, useCallback, useRef, useEffect } from "react";

/**
 * useFaceAPI — Custom hook for face-api.js face detection and recognition.
 * Handles model loading, real-time detection, face registration, and verification.
 */
export function useFaceAPI() {
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isLoadingModel, setIsLoadingModel] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [storedDescriptor, setStoredDescriptor] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [matchScore, setMatchScore] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | detecting | registered | verified | no-match | error
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState(null);
  const [cameraError, setCameraError] = useState(null);

  const detectionIntervalRef = useRef(null);
  const faceapiRef = useRef(null);
  const streamRef = useRef(null);

  const MODEL_URL = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.14/model/";
  const SIMILARITY_THRESHOLD = 0.6; // Lower = more similar. 0.6 ≈ 70% confidence

  /** Load face-api.js models from CDN */
  const loadModels = useCallback(async () => {
    if (isModelLoaded) return true;
    setIsLoadingModel(true);
    setStatus("loading");
    setStatusMessage("Loading face recognition models...");
    setError(null);

    try {
      // Dynamic import for face-api.js
      const faceapi = await import("face-api.js");
      faceapiRef.current = faceapi;

      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);

      setIsModelLoaded(true);
      setIsLoadingModel(false);
      setStatus("idle");
      setStatusMessage("Models loaded. Ready for face detection.");
      return true;
    } catch (err) {
      setIsLoadingModel(false);
      setStatus("error");
      setError("Failed to load face recognition models. Check your internet connection.");
      setStatusMessage("Model loading failed.");
      console.error("Face API model loading error:", err);
      return false;
    }
  }, [isModelLoaded]);

  /** Start the webcam and return the stream */
  const startCamera = useCallback(async (videoRef) => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
      return true;
    } catch (err) {
      if (err.name === "NotAllowedError") {
        setCameraError("Camera access was denied. Please allow camera permissions.");
      } else if (err.name === "NotFoundError") {
        setCameraError("No camera found. Please connect a webcam.");
      } else {
        setCameraError("Could not access camera: " + err.message);
      }
      return false;
    }
  }, []);

  /** Start real-time face detection on the video feed */
  const startDetection = useCallback(async (videoRef, canvasRef) => {
    const faceapi = faceapiRef.current;
    if (!faceapi || !videoRef.current || !canvasRef.current) return;

    setIsDetecting(true);
    setStatus("detecting");
    setStatusMessage("Scanning for face...");

    const video = videoRef.current;
    const canvas = canvasRef.current;

    // Wait for video to be ready
    await new Promise((resolve) => {
      if (video.readyState >= 2) resolve();
      else video.addEventListener("loadeddata", resolve, { once: true });
    });

    const displaySize = { width: video.videoWidth, height: video.videoHeight };
    faceapi.matchDimensions(canvas, displaySize);

    detectionIntervalRef.current = setInterval(async () => {
      try {
        const detections = await faceapi
          .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
          .withFaceLandmarks()
          .withFaceDescriptors();

        const resized = faceapi.resizeResults(detections, displaySize);

        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw detection boxes with custom styling
        resized.forEach((detection) => {
          const box = detection.detection.box;
          ctx.strokeStyle = "#00d4ff";
          ctx.lineWidth = 2;
          ctx.strokeRect(box.x, box.y, box.width, box.height);

          // Draw corner accents
          const cornerLen = 15;
          ctx.strokeStyle = "#00d4ff";
          ctx.lineWidth = 3;

          // Top-left
          ctx.beginPath();
          ctx.moveTo(box.x, box.y + cornerLen);
          ctx.lineTo(box.x, box.y);
          ctx.lineTo(box.x + cornerLen, box.y);
          ctx.stroke();

          // Top-right
          ctx.beginPath();
          ctx.moveTo(box.x + box.width - cornerLen, box.y);
          ctx.lineTo(box.x + box.width, box.y);
          ctx.lineTo(box.x + box.width, box.y + cornerLen);
          ctx.stroke();

          // Bottom-left
          ctx.beginPath();
          ctx.moveTo(box.x, box.y + box.height - cornerLen);
          ctx.lineTo(box.x, box.y + box.height);
          ctx.lineTo(box.x + cornerLen, box.y + box.height);
          ctx.stroke();

          // Bottom-right
          ctx.beginPath();
          ctx.moveTo(box.x + box.width - cornerLen, box.y + box.height);
          ctx.lineTo(box.x + box.width, box.y + box.height);
          ctx.lineTo(box.x + box.width, box.y + box.height - cornerLen);
          ctx.stroke();

          // Draw landmarks
          const landmarks = detection.landmarks;
          const drawPoints = (points) => {
            points.forEach((pt) => {
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2);
              ctx.fillStyle = "rgba(0, 212, 255, 0.6)";
              ctx.fill();
            });
          };
          drawPoints(landmarks.positions);
        });

        setFaceDetected(resized.length > 0);
        if (resized.length > 0) {
          setStatusMessage("Face detected — Ready for capture");
        } else {
          setStatusMessage("No face detected — Position your face in the frame");
        }
      } catch (err) {
        // Silently handle detection errors in the loop
        console.warn("Detection frame error:", err);
      }
    }, 200);
  }, []);

  /** Stop the detection loop */
  const stopDetection = useCallback(() => {
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
    setIsDetecting(false);
  }, []);

  /** Register (capture) the current face descriptor */
  const registerFace = useCallback(async (videoRef) => {
    const faceapi = faceapiRef.current;
    if (!faceapi || !videoRef.current) {
      setError("Face API not ready.");
      return false;
    }

    setStatusMessage("Capturing face data...");
    try {
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        setStoredDescriptor(detection.descriptor);
        setIsRegistered(true);
        setStatus("registered");
        setStatusMessage("Face registered successfully! You can now verify.");
        return true;
      } else {
        setError("No face detected. Please ensure your face is clearly visible.");
        setStatusMessage("Registration failed — no face found.");
        return false;
      }
    } catch (err) {
      setError("Face registration failed: " + err.message);
      setStatusMessage("Registration failed.");
      return false;
    }
  }, []);

  /** Verify the current face against the stored descriptor */
  const verifyFace = useCallback(async (videoRef) => {
    const faceapi = faceapiRef.current;
    if (!faceapi || !videoRef.current) {
      setError("Face API not ready.");
      return false;
    }

    if (!storedDescriptor) {
      setError("No registered face found. Please register first.");
      return false;
    }

    setStatusMessage("Verifying face...");
    setStatus("detecting");

    try {
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 }))
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        const distance = faceapi.euclideanDistance(storedDescriptor, detection.descriptor);
        const confidence = Math.round((1 - distance) * 100);
        setMatchScore(confidence);

        if (distance < SIMILARITY_THRESHOLD) {
          setIsVerified(true);
          setStatus("verified");
          setStatusMessage(`Face verified! Confidence: ${confidence}%`);
          return true;
        } else {
          setStatus("no-match");
          setStatusMessage(`Face does not match. Confidence: ${confidence}% (required: 70%)`);
          return false;
        }
      } else {
        setError("No face detected during verification.");
        setStatusMessage("Verification failed — no face found.");
        return false;
      }
    } catch (err) {
      setStatus("error");
      setError("Face verification failed: " + err.message);
      return false;
    }
  }, [storedDescriptor]);

  /** Stop camera and clean up */
  const cleanup = useCallback(() => {
    stopDetection();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, [stopDetection]);

  // Cleanup on unmount
  useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

  return {
    isModelLoaded,
    isLoadingModel,
    isDetecting,
    faceDetected,
    isRegistered,
    isVerified,
    matchScore,
    status,
    statusMessage,
    error,
    cameraError,
    loadModels,
    startCamera,
    startDetection,
    stopDetection,
    registerFace,
    verifyFace,
    cleanup,
    setError,
  };
}

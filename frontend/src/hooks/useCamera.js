import { useState, useEffect, useRef, useCallback } from 'react';

export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const activeDeviceIdRef = useRef('');

  const [stream, setStream] = useState(null);
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState(null);
  const [facingMode, setFacingMode] = useState('user');

  const stopActiveStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const updateDevices = useCallback(async () => {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = allDevices.filter((d) => d.kind === 'videoinput');
      setDevices(videoInputs);
      return videoInputs;
    } catch (err) {
      console.warn('Could not list video devices:', err);
      return [];
    }
  }, []);

  // Try primary constraints then relax / try alternate video devices if primary fails or is locked
  const acquireStream = useCallback(async (deviceId, mode) => {
    const candidates = deviceId
      ? [
          { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } },
          { deviceId: { exact: deviceId } },
          true
        ]
      : [
          { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
          { facingMode: mode },
          true
        ];

    let lastErr = null;
    for (const videoConstraint of candidates) {
      try {
        return await navigator.mediaDevices.getUserMedia({ video: videoConstraint, audio: false });
      } catch (err) {
        lastErr = err;
        // If permission explicitly denied, don't retry further
        if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
          throw err;
        }
      }
    }

    // Try any other available video input device (e.g. virtual or secondary webcam)
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = allDevices.filter((d) => d.kind === 'videoinput');
      for (const dev of videoInputs) {
        if (!dev.deviceId || dev.deviceId === deviceId) continue;
        try {
          return await navigator.mediaDevices.getUserMedia({
            video: { deviceId: { exact: dev.deviceId } },
            audio: false
          });
        } catch (err) {
          lastErr = err;
        }
      }
    } catch {
      // Ignore enumerate failure
    }

    throw lastErr || new Error('Unable to access camera.');
  }, []);

  const startCamera = useCallback(async (overrideDeviceId) => {
    const targetDeviceId = typeof overrideDeviceId === 'string' ? overrideDeviceId : selectedDeviceId;
    setError(null);
    setIsReady(false);
    stopActiveStream();

    try {
      const newStream = await acquireStream(targetDeviceId, facingMode);
      const trackSettings = newStream.getVideoTracks()[0]?.getSettings?.();
      activeDeviceIdRef.current = trackSettings?.deviceId || targetDeviceId || '';
      streamRef.current = newStream;
      setStream(newStream);

      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch((e) => console.warn('Play interrupted:', e));
          setIsReady(true);
        };
      }

      const videoInputs = await updateDevices();
      if (!targetDeviceId && videoInputs.length > 0) {
        // Set UI device indicator without triggering a redundant stream restart
        setSelectedDeviceId(trackSettings?.deviceId || videoInputs[0].deviceId);
      }
    } catch (err) {
      console.error('Camera access error:', err);
      const isBusy = err?.name === 'NotReadableError' || /could not start video source/i.test(err?.message || '');
      setError(
        isBusy
          ? 'Camera is busy in another browser/app. Close the other camera or open both tabs in the same browser.'
          : err?.message || 'Unable to access camera.'
      );
      setIsReady(false);
    }
  }, [acquireStream, facingMode, selectedDeviceId, stopActiveStream, updateDevices]);

  const toggleFacingMode = () => {
    activeDeviceIdRef.current = '';
    setSelectedDeviceId('');
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  useEffect(() => {
    // Skip re-acquiring if updateDevices only populated the already-running deviceId
    if (
      streamRef.current &&
      selectedDeviceId &&
      selectedDeviceId === activeDeviceIdRef.current
    ) {
      return undefined;
    }

    startCamera(selectedDeviceId);

    return () => {
      stopActiveStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDeviceId, facingMode]);

  return {
    videoRef,
    stream,
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    isReady,
    error,
    facingMode,
    toggleFacingMode,
    restartCamera: () => startCamera(selectedDeviceId)
  };
}

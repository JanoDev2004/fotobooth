import { useCallback, useEffect, useRef, useState } from 'react';
import { connectSocket } from '../lib/socket';

const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' }
];

/**
 * Manages two-user "Duo" room creation/joining via Socket.io and bidirectional WebRTC video streaming.
 */
export function useDuoConnection({ videoRef, isCameraReady, onPartnerCountdown }) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'waiting' | 'connecting' | 'connected' | 'error'
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const pcRef = useRef(null);
  const roomCodeRef = useRef('');
  const isHostRef = useRef(false);
  const socketBoundRef = useRef(false);
  const pendingIceRef = useRef([]);
  const onPartnerCountdownRef = useRef(onPartnerCountdown);
  onPartnerCountdownRef.current = onPartnerCountdown;

  const cleanupPeer = useCallback(() => {
    pendingIceRef.current = [];
    if (pcRef.current) {
      try {
        pcRef.current.ontrack = null;
        pcRef.current.onicecandidate = null;
        pcRef.current.onconnectionstatechange = null;
        pcRef.current.close();
      } catch {
        // Ignore close errors
      }
      pcRef.current = null;
    }
    setRemoteStream(null);
  }, []);

  const attachLocalTrackOrRecvOnly = useCallback(async (pc) => {
    const localStream = videoRef?.current?.srcObject;
    const videoTrack = localStream?.getVideoTracks?.()?.[0];
    const existingTransceiver = pc
      .getTransceivers()
      .find((t) => t.receiver?.track?.kind === 'video' || t.sender?.track?.kind === 'video');

    if (videoTrack) {
      if (existingTransceiver) {
        existingTransceiver.direction = 'sendrecv';
        await existingTransceiver.sender.replaceTrack(videoTrack);
      } else {
        pc.addTrack(videoTrack, localStream);
      }
      return true;
    }

    if (!existingTransceiver) {
      try {
        pc.addTransceiver('video', { direction: 'recvonly' });
      } catch {
        // Ignore if unsupported
      }
    }
    return false;
  }, [videoRef]);

  const flushPendingIce = useCallback(async (pc) => {
    if (!pc.remoteDescription) return;
    while (pendingIceRef.current.length > 0) {
      const cand = pendingIceRef.current.shift();
      try {
        await pc.addIceCandidate(new RTCIceCandidate(cand));
      } catch {
        // Ignore stale candidate
      }
    }
  }, []);

  const createPeerConnection = useCallback((code) => {
    cleanupPeer();
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    pcRef.current = pc;

    attachLocalTrackOrRecvOnly(pc);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        const socket = connectSocket();
        socket.emit('duo_signal', {
          code,
          payload: { type: 'ice', candidate: event.candidate }
        });
      }
    };

    pc.ontrack = (event) => {
      const stream = event.streams?.[0] || (event.track ? new MediaStream([event.track]) : null);
      if (stream) {
        setRemoteStream(stream);
        setStatus('connected');
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        setStatus('connected');
      } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
        setStatus((prev) => (prev === 'idle' ? 'idle' : 'waiting'));
        setRemoteStream(null);
      }
    };

    return pc;
  }, [attachLocalTrackOrRecvOnly, cleanupPeer]);

  const sendOffer = useCallback(async (pc, code) => {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    connectSocket().emit('duo_signal', {
      code,
      payload: { type: 'offer', sdp: pc.localDescription }
    });
  }, []);

  const bindSocketHandlers = useCallback(() => {
    const socket = connectSocket();
    if (socketBoundRef.current) return socket;
    socketBoundRef.current = true;

    socket.on('duo_peer_joined', async () => {
      const code = roomCodeRef.current;
      if (!code) return;
      isHostRef.current = true;
      setStatus('connecting');
      setError(null);
      const pc = createPeerConnection(code);
      try {
        await attachLocalTrackOrRecvOnly(pc);
        await sendOffer(pc, code);
      } catch (err) {
        setError(err?.message || 'Failed to connect with partner');
        setStatus('error');
      }
    });

    socket.on('duo_signal', async ({ payload } = {}) => {
      const code = roomCodeRef.current;
      if (!code || !payload) return;

      try {
        if (payload.type === 'offer') {
          setStatus('connecting');
          // Reuse existing RTCPeerConnection on renegotiation instead of destroying it!
          const pc = pcRef.current || createPeerConnection(code);

          // Glare handling: joiner (non-host) yields politely if needed
          if (pc.signalingState !== 'stable') {
            if (isHostRef.current) return;
            await pc.setLocalDescription({ type: 'rollback' });
          }

          await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
          await flushPendingIce(pc);
          await attachLocalTrackOrRecvOnly(pc);

          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('duo_signal', {
            code,
            payload: { type: 'answer', sdp: pc.localDescription }
          });
        } else if (payload.type === 'answer' && pcRef.current) {
          const pc = pcRef.current;
          if (pc.signalingState === 'have-local-offer') {
            await pc.setRemoteDescription(new RTCSessionDescription(payload.sdp));
            await flushPendingIce(pc);
          }
        } else if (payload.type === 'ice' && payload.candidate) {
          const pc = pcRef.current;
          if (pc && pc.remoteDescription) {
            await pc.addIceCandidate(new RTCIceCandidate(payload.candidate));
          } else {
            pendingIceRef.current.push(payload.candidate);
          }
        }
      } catch (err) {
        console.warn('Duo WebRTC signaling warning:', err);
      }
    });

    socket.on('duo_peer_left', () => {
      cleanupPeer();
      if (roomCodeRef.current) {
        setStatus('waiting');
      }
    });

    socket.on('duo_start_countdown', () => {
      onPartnerCountdownRef.current?.();
    });

    return socket;
  }, [attachLocalTrackOrRecvOnly, cleanupPeer, createPeerConnection, flushPendingIce, sendOffer]);

  // If local camera finishes initializing after peer connection opened, upgrade transceiver & renegotiate
  useEffect(() => {
    const pc = pcRef.current;
    const localStream = videoRef?.current?.srcObject;
    const code = roomCodeRef.current;
    if (!pc || !isCameraReady || !localStream || !code) return;

    const videoTrack = localStream.getVideoTracks?.()?.[0];
    if (!videoTrack) return;

    const alreadySendingTrack = pc.getSenders().some((s) => s.track === videoTrack);
    if (alreadySendingTrack) return;

    (async () => {
      try {
        await attachLocalTrackOrRecvOnly(pc);
        if (pc.signalingState === 'stable') {
          await sendOffer(pc, code);
        }
      } catch (err) {
        console.warn('Duo track upgrade warning:', err);
      }
    })();
  }, [attachLocalTrackOrRecvOnly, isCameraReady, sendOffer, videoRef]);

  const createRoom = useCallback(() => {
    setError(null);
    isHostRef.current = true;
    const socket = bindSocketHandlers();
    socket.emit('duo_create', (res) => {
      if (res?.ok) {
        roomCodeRef.current = res.code;
        setRoomCode(res.code);
        setStatus('waiting');
      } else {
        setError(res?.error || 'Could not create Duo room');
        setStatus('error');
      }
    });
  }, [bindSocketHandlers]);

  const joinRoom = useCallback((codeInput) => {
    const cleaned = String(codeInput || '').trim().toUpperCase();
    if (!cleaned) {
      setError('Enter a 6-character room code');
      return;
    }
    setError(null);
    isHostRef.current = false;
    setStatus('connecting');
    const socket = bindSocketHandlers();
    socket.emit('duo_join', { code: cleaned }, (res) => {
      if (res?.ok) {
        roomCodeRef.current = res.code;
        setRoomCode(res.code);
        setStatus('connecting');
      } else {
        setError(res?.error || 'Unable to join room');
        setStatus('error');
      }
    });
  }, [bindSocketHandlers]);

  const leaveRoom = useCallback(() => {
    const socket = connectSocket();
    socket.emit('duo_leave');
    roomCodeRef.current = '';
    isHostRef.current = false;
    setRoomCode('');
    setError(null);
    setStatus('idle');
    cleanupPeer();
  }, [cleanupPeer]);

  const emitCountdown = useCallback(() => {
    if (!roomCodeRef.current || status !== 'connected') return;
    const socket = connectSocket();
    socket.emit('duo_start_countdown', { code: roomCodeRef.current });
  }, [status]);

  // Clean up only on unmount
  useEffect(() => {
    return () => {
      if (roomCodeRef.current) {
        try {
          connectSocket().emit('duo_leave');
        } catch {
          // Ignore
        }
      }
      cleanupPeer();
    };
  }, [cleanupPeer]);

  return {
    status,
    roomCode,
    error,
    remoteStream,
    createRoom,
    joinRoom,
    leaveRoom,
    emitCountdown
  };
}

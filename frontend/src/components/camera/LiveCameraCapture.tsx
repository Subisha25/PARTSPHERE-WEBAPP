import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  RefreshCw,
  RotateCcw,
  VideoOff,
} from 'lucide-react';
import { Alert, Button, Modal, Select } from '../ui';

export interface CameraCaptureResult {
  file: File;
  cameraLabel: string;
  facingMode: 'user' | 'environment' | 'unknown';
}

export interface LiveCameraCaptureProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (result: CameraCaptureResult) => void;
  title?: string;
  preferredFacingMode?: 'user' | 'environment';
  filePrefix?: string;
}

interface CameraDeviceOption {
  deviceId: string;
  label: string;
}

function getFriendlyCameraError(err: unknown): string {
  if (typeof DOMException !== 'undefined' && err instanceof DOMException) {
    switch (err.name) {
      case 'NotAllowedError':
      case 'PermissionDeniedError':
        return 'Camera permission was denied. Allow camera access in your browser site settings and try again.';
      case 'NotFoundError':
      case 'DevicesNotFoundError':
        return 'No camera device was detected on this system. Connect a webcam or use the file upload option.';
      case 'NotReadableError':
      case 'TrackStartError':
        return 'Your camera is currently in use by another application. Close other camera apps and retry.';
      case 'OverconstrainedError':
        return 'The requested camera mode is unavailable on this device. Switching to the default available camera.';
      default:
        return `Unable to start camera (${err.name}): ${err.message}`;
    }
  }
  return err instanceof Error ? err.message : 'Unable to access the camera.';
}

export function LiveCameraCapture({
  open,
  onClose,
  onConfirm,
  title = 'Capture Live Photo',
  preferredFacingMode = 'environment',
  filePrefix = 'capture',
}: LiveCameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [devices, setDevices] = useState<CameraDeviceOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [activeLabel, setActiveLabel] = useState<string>('');
  const [activeFacing, setActiveFacing] = useState<'user' | 'environment' | 'unknown'>('unknown');

  const stopTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const clearPreview = useCallback(() => {
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setCapturedBlob(null);
  }, []);

  const refreshDeviceList = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = allDevices
        .filter((device) => device.kind === 'videoinput')
        .map((device, index) => ({
          deviceId: device.deviceId,
          label: device.label || `Camera ${index + 1}`,
        }));
      setDevices(videoInputs);
    } catch {
      // Ignore enumeration errors; primary stream still works
    }
  }, []);

  const startCamera = useCallback(
    async (explicitDeviceId?: string) => {
      setError(null);
      clearPreview();
      stopTracks();

      if (typeof window === 'undefined' || !window.isSecureContext) {
        setError(
          'Live camera access requires a secure context (HTTPS or http://localhost). Open this app over HTTPS or localhost, or use file upload.',
        );
        return;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        setError('This browser does not support live camera capture (getUserMedia API unavailable).');
        return;
      }

      setIsStarting(true);
      try {
        let stream: MediaStream;

        if (explicitDeviceId) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { deviceId: { exact: explicitDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false,
          });
        } else {
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: {
                facingMode: { ideal: preferredFacingMode },
                width: { ideal: 1280 },
                height: { ideal: 720 },
              },
              audio: false,
            });
          } catch {
            // Graceful fallback for laptops / USB webcams without environment-facing camera
            stream = await navigator.mediaDevices.getUserMedia({
              video: true,
              audio: false,
            });
          }
        }

        streamRef.current = stream;

        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
          const settings = videoTrack.getSettings?.();
          setActiveLabel(videoTrack.label || 'Default Camera');
          if (settings?.facingMode === 'user' || settings?.facingMode === 'environment') {
            setActiveFacing(settings.facingMode);
          } else {
            setActiveFacing('unknown');
          }
          if (settings?.deviceId && !explicitDeviceId) {
            setSelectedDeviceId(settings.deviceId);
          }
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }

        await refreshDeviceList();
      } catch (err) {
        setError(getFriendlyCameraError(err));
      } finally {
        setIsStarting(false);
      }
    },
    [clearPreview, preferredFacingMode, refreshDeviceList, stopTracks],
  );

  useEffect(() => {
    if (!open) {
      stopTracks();
      clearPreview();
      setError(null);
      return;
    }
    void startCamera();
    return () => {
      stopTracks();
    };
  }, [open, startCamera, stopTracks, clearPreview]);

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.videoWidth === 0 || video.videoHeight === 0) {
      setError('Camera preview is not ready yet. Please wait a moment and try again.');
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setError('Unable to capture frame from camera canvas.');
      return;
    }

    if (preferredFacingMode === 'user' && activeFacing === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setError('Failed to encode captured image.');
          return;
        }
        setCapturedBlob(blob);
        setPreviewUrl(URL.createObjectURL(blob));
        stopTracks();
      },
      'image/jpeg',
      0.9,
    );
  };

  const handleRetake = () => {
    void startCamera(selectedDeviceId || undefined);
  };

  const handleConfirm = () => {
    if (!capturedBlob) return;
    const filename = `${filePrefix}-${Date.now()}.jpg`;
    const file = new File([capturedBlob], filename, { type: 'image/jpeg' });
    stopTracks();
    onConfirm({
      file,
      cameraLabel: activeLabel || 'Camera',
      facingMode: activeFacing,
    });
    onClose();
  };

  const handleClose = () => {
    stopTracks();
    clearPreview();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      description="Capture a clear, well-lit photo. Photos are uploaded only after you review and confirm."
      size="lg"
      footer={
        previewUrl ? (
          <>
            <Button variant="outline" onClick={handleRetake} leftIcon={<RotateCcw className="h-4 w-4" />}>
              Retake
            </Button>
            <Button variant="secondary" onClick={handleConfirm} leftIcon={<Check className="h-4 w-4" />}>
              Confirm &amp; Use Photo
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              onClick={handleCapture}
              disabled={isStarting || Boolean(error)}
              leftIcon={<Camera className="h-4 w-4" />}
            >
              Capture Photo
            </Button>
          </>
        )
      }
    >
      <div className="space-y-4">
        {devices.length > 1 && !previewUrl && (
          <Select
            label="Select Camera Device"
            value={selectedDeviceId}
            options={devices.map((d) => ({ value: d.deviceId, label: d.label }))}
            onChange={(e) => {
              const nextId = e.target.value;
              setSelectedDeviceId(nextId);
              void startCamera(nextId);
            }}
          />
        )}

        {error && (
          <Alert variant="danger" title="Camera Unavailable">
            <p>{error}</p>
            <div className="mt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void startCamera(selectedDeviceId || undefined)}
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              >
                Retry Camera
              </Button>
            </div>
          </Alert>
        )}

        <div className="relative rounded-xl overflow-hidden bg-[#102A35] border border-[#E2EAE6] aspect-video flex items-center justify-center">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Captured preview"
              className="w-full h-full object-contain bg-[#0B1E26]"
            />
          ) : error ? (
            <div className="flex flex-col items-center gap-2 text-[#CBD8D2] p-6 text-center">
              <VideoOff className="h-8 w-8 text-[#D9B77E]" />
              <p className="text-xs">Camera stream inactive</p>
            </div>
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${
                preferredFacingMode === 'user' && activeFacing === 'user' ? 'scale-x-[-1]' : ''
              }`}
            />
          )}

          {isStarting && !error && !previewUrl && (
            <div className="absolute inset-0 bg-[#102A35]/80 flex items-center justify-center text-white text-xs font-medium">
              Requesting camera access...
            </div>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />

        <p className="text-[11px] text-[#5A6B7C] leading-relaxed">
          {activeLabel ? `Active device: ${activeLabel}. ` : ''}
          Camera-captured images still undergo manual Super Admin verification before approval.
        </p>
      </div>
    </Modal>
  );
}

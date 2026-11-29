import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

/** True when this browser can scan a QR from the camera (Chrome/Edge, https). */
export function scannerSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'BarcodeDetector' in window &&
    !!navigator.mediaDevices?.getUserMedia
  );
}

// BarcodeDetector isn't in the TS DOM lib yet; access it loosely.
type Detector = { detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

export function QrScanner({
  onResult,
  onCancel,
}: {
  onResult: (text: string) => void;
  onCancel: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    const Ctor = (window as unknown as { BarcodeDetector: new (o: object) => Detector })
      .BarcodeDetector;
    const detector = new Ctor({ formats: ['qr_code'] });

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (stopped) return;
        const v = videoRef.current;
        if (!v) return;
        v.srcObject = stream;
        await v.play();
        const tick = async () => {
          if (stopped || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            const value = codes[0]?.rawValue;
            if (value) {
              onResult(value);
              return; // stop scanning once we have a code
            }
          } catch {
            // transient decode errors — keep trying
          }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      } catch {
        setErr('Could not open the camera. Enter the code instead.');
      }
    })();

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [onResult]);

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border bg-black">
        <video ref={videoRef} playsInline muted className="h-56 w-full object-cover" />
        <div className="pointer-events-none absolute inset-6 rounded-lg border-2 border-white/70" />
      </div>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <Button variant="outline" className="w-full" onClick={onCancel}>
        Cancel
      </Button>
    </div>
  );
}

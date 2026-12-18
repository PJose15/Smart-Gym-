'use client';
import { useEffect, useRef, useState } from 'react';
import { parseQrCode } from '@nexera/utils';

type Reader = new (options: { formats: string[] }) => {
  detect: (video: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
};
export function StationScanner({
  station,
  allowed,
  es,
}: {
  station: (slug: string) => void;
  allowed: string[];
  es: boolean;
}) {
  const [active, scan] = useState(false),
    [status, report] = useState('');
  const ref = useRef<HTMLVideoElement>(null);
  const latest = useRef({ station, allowed });
  latest.current = { station, allowed };
  useEffect(() => {
    if (!active) return;
    let stream: MediaStream | undefined,
      disposed = false,
      tick: ReturnType<typeof setTimeout> | undefined;
    const stop = () => stream?.getTracks().forEach((t) => t.stop());
    const hide = () => {
      if (document.hidden) scan(false);
    };
    document.addEventListener('visibilitychange', hide);
    const video = ref.current;
    void (async () => {
      try {
        const Detector = (window as unknown as { BarcodeDetector?: Reader }).BarcodeDetector;
        if (!Detector || !video || !navigator.mediaDevices?.getUserMedia) throw Error();
        const reader = new Detector({ formats: ['qr_code'] });
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (disposed) {
          stop();
          return;
        }
        video.srcObject = stream;
        await video.play();
        const read = async () => {
          if (!video || disposed) return;
          try {
            const [code] = await reader.detect(video);
            if (disposed) return;
            if (code) {
              const slug = parseQrCode(code.rawValue);
              if (slug && latest.current.allowed.includes(slug)) {
                stop();
                scan(false);
                report('');
                latest.current.station(slug);
                return;
              }
              report(es ? 'Busca un código de tu gimnasio.' : 'Scan a station in your gym.');
            }
            tick = setTimeout(read, 300);
          } catch {
            if (!disposed) {
              report(es ? 'Busca la máquina por código.' : 'Enter the station code below.');
              scan(false);
            }
          }
        };
        await read();
      } catch {
        if (!disposed) {
          report(
            es
              ? 'Usa la cámara de tu teléfono o busca por código.'
              : 'Use your phone camera or enter the machine code below.',
          );
          scan(false);
        }
      }
    })();
    return () => {
      disposed = true;
      clearTimeout(tick);
      stop();
      if (video) video.srcObject = null;
      document.removeEventListener('visibilitychange', hide);
    };
  }, [active, es]);
  return (
    <div>
      {active && (
        <video
          ref={ref}
          style={{ width: '100%', maxHeight: 320, borderRadius: 16 }}
          muted
          playsInline
          aria-label={es ? 'Cámara' : 'Scanner preview'}
        />
      )}
      <button
        className="signature-control"
        onClick={() => {
          report('');
          scan(!active);
        }}
      >
        {active ? (es ? 'Cerrar cámara' : 'Stop camera') : es ? 'Escanear QR' : 'Scan QR code'}
      </button>
      {status && <p role="status">{status}</p>}
    </div>
  );
}

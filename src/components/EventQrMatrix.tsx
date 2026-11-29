import { useMemo } from 'react';
import QRCode from 'qrcode';

interface EventQrMatrixProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
}

export function buildGuestCheckInCode(eventCode: string, guestId: string): string {
  const evPart =
    eventCode
      .replace(/^GT-/i, '')
      .replace(/[^A-Z0-9]/gi, '')
      .toUpperCase() || 'EVENT';
  const gPart =
    guestId
      .replace(/[^A-Z0-9]/gi, '')
      .toUpperCase()
      .slice(-6) || 'GUEST';
  return `CHK-${evPart}-${gPart}`;
}

export async function generateScannableQrDataUrl(
  value: string,
  darkColor = '#4a0c16',
  lightColor = '#ffffff'
): Promise<string> {
  return QRCode.toDataURL(value, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 420,
    color: {
      dark: darkColor,
      light: lightColor,
    },
  });
}

export interface ExportCheckInPassOptions {
  qrValue: string;
  eyebrow: string;
  heading: string;
  subheading: string;
  checkInCode: string;
  metaLine: string;
  footerLine: string;
  filename: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function exportCheckInPassPng(opts: ExportCheckInPassOptions): Promise<void> {
  const qrDataUrl = await generateScannableQrDataUrl(opts.qrValue, '#4a0c16', '#ffffff');
  const qrImage = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load QR image'));
    img.src = qrDataUrl;
  });

  const width = 760;
  const height = 960;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  // Ivory outer background
  ctx.fillStyle = '#faf6f4';
  ctx.fillRect(0, 0, width, height);

  // Main Maroon Card
  drawRoundedRect(ctx, 36, 36, width - 72, height - 72, 32);
  ctx.fillStyle = '#4a0c16';
  ctx.fill();

  // Gold hairline inner frame
  drawRoundedRect(ctx, 52, 52, width - 104, height - 104, 24);
  ctx.strokeStyle = '#dcba6d';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Eyebrow label
  ctx.fillStyle = '#dcba6d';
  ctx.font = '600 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(opts.eyebrow, width / 2, 115, width - 160);

  // Primary Heading (Event or Guest Name)
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 36px Georgia, serif';
  ctx.fillText(opts.heading, width / 2, 172, width - 150);

  // Subheading
  ctx.fillStyle = '#ecd9e0';
  ctx.font = '500 20px sans-serif';
  ctx.fillText(opts.subheading, width / 2, 212, width - 150);

  // White QR container
  const qrBoxSize = 400;
  const qrBoxX = (width - qrBoxSize) / 2;
  const qrBoxY = 260;
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#dcba6d';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.drawImage(qrImage, qrBoxX + 24, qrBoxY + 24, qrBoxSize - 48, qrBoxSize - 48);

  // Unique Check-In Code pill area
  drawRoundedRect(ctx, 130, 696, width - 260, 64, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fill();
  ctx.strokeStyle = '#dcba6d';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#dcba6d';
  ctx.font = '700 28px monospace';
  ctx.fillText(opts.checkInCode, width / 2, 738, width - 290);

  // Meta Line (Seats / Table / Status)
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 21px sans-serif';
  ctx.fillText(opts.metaLine, width / 2, 812, width - 150);

  // Footer
  ctx.fillStyle = '#ecd9e0';
  ctx.font = '400 17px sans-serif';
  ctx.fillText(opts.footerLine, width / 2, 858, width - 150);

  const outUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = outUrl;
  a.download = opts.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// Real scannable SVG QR code generated synchronously via `qrcode`
export function EventQrMatrix({
  value,
  size = 128,
  darkColor = '#4a0c16',
  lightColor = '#ffffff',
}: EventQrMatrixProps) {
  const { modulesCount, filledCells } = useMemo(() => {
    try {
      const qr = QRCode.create(value || 'https://gettogether.appsnation.net/e/GT-849210', {
        errorCorrectionLevel: 'M',
      });
      const count = qr.modules.size;
      const coords: Array<{ r: number; c: number }> = [];
      for (let r = 0; r < count; r += 1) {
        for (let c = 0; c < count; c += 1) {
          if (qr.modules.get(r, c)) {
            coords.push({ r, c });
          }
        }
      }
      return { modulesCount: count, filledCells: coords };
    } catch {
      return { modulesCount: 21, filledCells: [] as Array<{ r: number; c: number }> };
    }
  }, [value]);

  const quiet = 2;
  const viewBoxSize = modulesCount + quiet * 2;

  return (
    <div
      className="inline-flex flex-col items-center p-2.5 rounded-xl border border-[#dcba6d]/60 bg-white shadow-xs"
      style={{ backgroundColor: lightColor }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        role="img"
        aria-label={`Scannable QR Pass for ${value}`}
      >
        <rect x="0" y="0" width={viewBoxSize} height={viewBoxSize} fill={lightColor} />
        {filledCells.map((cell) => (
          <rect
            key={`${cell.r}-${cell.c}`}
            x={cell.c + quiet}
            y={cell.r + quiet}
            width={1.04}
            height={1.04}
            fill={darkColor}
          />
        ))}
      </svg>
    </div>
  );
}

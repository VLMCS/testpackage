import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Copy, Check } from 'lucide-react';

export function LinkDeviceDialog({
  open,
  onOpenChange,
  workspaceId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspaceId: string;
}) {
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    QRCode.toDataURL(workspaceId, { width: 240, margin: 1 })
      .then(setQr)
      .catch(() => setQr(null));
  }, [open, workspaceId]);

  function copy() {
    navigator.clipboard?.writeText(workspaceId).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      },
      () => {},
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Link a device</DialogTitle>
          <DialogDescription>
            On the other device, choose "Link using another device" and scan this, or type the code.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-3">
          {qr ? (
            <img
              src={qr}
              alt="Pairing QR code"
              className="h-56 w-56 rounded-lg border bg-white p-2"
            />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center rounded-lg border text-sm text-muted-foreground">
              Generating…
            </div>
          )}

          <button
            type="button"
            onClick={copy}
            className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 font-mono text-xs break-all"
          >
            <span className="min-w-0">{workspaceId}</span>
            {copied ? (
              <Check className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
          </button>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-400">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Anyone who scans this gets full access to your budget. Only show it to your own devices,
            then close it.
          </p>
        </div>

        <Button className="w-full" onClick={() => onOpenChange(false)}>
          Done
        </Button>
      </DialogContent>
    </Dialog>
  );
}

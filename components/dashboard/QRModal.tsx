"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, QrCode, Copy, Check } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface QRModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  title?: string;
}

export function QRModal({ isOpen, onClose, url, title }: QRModalProps) {
  const { toast } = useToast();
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (url && isOpen) {
      QRCode.toDataURL(url, {
        width: 300,
        margin: 2,
        color: {
          dark: "#4f46e5",
          light: "#ffffff",
        },
      })
        .then((dataUri) => setQrDataUrl(dataUri))
        .catch((err) => console.error("QR Code error:", err));
    }
  }, [url, isOpen]);

  const downloadQR = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `linkpulse-qr-${title || "shortlink"}.png`;
    a.click();
    toast("QR Code downloaded", "success");
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast("Link copied to clipboard", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Short Link QR Code" description={title || url}>
      <div className="flex flex-col items-center justify-center p-4">
        {qrDataUrl ? (
          <div className="p-4 bg-white rounded-2xl shadow-xl border border-slate-200">
            <img src={qrDataUrl} alt="QR Code" className="w-56 h-56" />
          </div>
        ) : (
          <div className="w-56 h-56 bg-slate-800 animate-pulse rounded-2xl flex items-center justify-center">
            <QrCode className="w-10 h-10 text-slate-600" />
          </div>
        )}

        <p className="mt-4 text-xs font-mono text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-lg border border-indigo-500/20 truncate max-w-full">
          {url}
        </p>

        <div className="mt-6 flex gap-3 w-full">
          <Button variant="outline" className="flex-1" onClick={copyUrl}>
            {copied ? <Check className="w-4 h-4 text-emerald-400 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
            <span>Copy Link</span>
          </Button>

          <Button className="flex-1" onClick={downloadQR}>
            <Download className="w-4 h-4 mr-2" />
            <span>Download PNG</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}

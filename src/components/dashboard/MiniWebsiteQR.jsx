import { useEffect, useMemo, useRef, useState } from "react";
import { QrCode, Download, Share2, Copy, ExternalLink, Eye, Smartphone, Monitor, Tablet, Globe, Link as LinkIcon } from "lucide-react";
import QRCode from "qrcode";

export default function MiniWebsiteQR({ doctorData }) {
  const [copied, setCopied] = useState(false);
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [downloading, setDownloading] = useState(false);
  const canvasRef = useRef(null);

  const doctorId = useMemo(() => doctorData?.uid || doctorData?.id || "doc123", [doctorData?.uid, doctorData?.id]);
  const miniWebsiteUrl = useMemo(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://example.com";
    return `${origin}/mini/${doctorId}`;
  }, [doctorId]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    QRCode.toCanvas(c, miniWebsiteUrl, { margin: 1, scale: 6, errorCorrectionLevel: "M", color: { dark: "#0A0A0A", light: "#00000000" } }).catch(() => {
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#0a0a0a";
      ctx.fillRect(0, 0, c.width, c.height);
    });
  }, [miniWebsiteUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(miniWebsiteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const handleDownloadQR = () => {
    const c = canvasRef.current;
    if (!c) return;
    setDownloading(true);
    try {
      const dataUrl = c.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `exigent-qr-${doctorId}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      setDownloading(false);
    }
  };

  const handleShareWhatsApp = () => {
    const msg = `Book an appointment with ${doctorData?.name || "Doctor"}: ${miniWebsiteUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleShareEmail = () => {
    const subject = `Book appointment with ${doctorData?.name || "Doctor"}`;
    const body = `Hello,\n\nYou can book an appointment here:\n${miniWebsiteUrl}\n\nThanks`;
    window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  const devicePresets = [
    { id: "desktop", label: "Desktop", icon: Monitor },
    { id: "tablet", label: "Tablet", icon: Tablet },
    { id: "mobile", label: "Mobile", icon: Smartphone },
  ];

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600/20 via-cyan-600/20 to-blue-600/20 backdrop-blur-xl rounded-2xl p-8 border border-white/10">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-blue-500/10" />
        <div className="relative flex items-center mb-2">
          <div className="w-16 h-16 bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-2xl flex items-center justify-center mr-4">
            <Globe className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Your Digital Presence</h1>
            <p className="text-cyan-200 text-lg">Professional mini-website with QR for seamless booking</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center">
                <Eye className="w-6 h-6 mr-3" /> Live Preview
              </h3>
              <div className="flex bg-white/10 rounded-xl p-1">
                {devicePresets.map((d) => (
                  <button key={d.id} onClick={() => setPreviewDevice(d.id)} className={`flex items-center px-3 py-2 rounded-lg text-sm transition-all ${previewDevice === d.id ? "bg-white/20 text-white" : "text-white/60 hover:text-white hover:bg-white/10"}`}>
                    <d.icon className="w-4 h-4 mr-2" /> {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-4">
              <div className={`mx-auto bg-white rounded-lg overflow-hidden shadow-2xl transition-all duration-300 ${previewDevice === "mobile" ? "max-w-sm" : previewDevice === "tablet" ? "max-w-md" : "max-w-2xl"}`}>
                <div className="bg-gray-100 px-4 py-2 flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <div className="w-3 h-3 bg-red-400 rounded-full" />
                    <div className="w-3 h-3 bg-yellow-400 rounded-full" />
                    <div className="w-3 h-3 bg-green-400 rounded-full" />
                  </div>
                  <div className="flex-1 bg-white rounded px-3 py-1 text-xs text-gray-600">{miniWebsiteUrl}</div>
                </div>
                <iframe title="Mini website preview" src={miniWebsiteUrl} className="w-full h-[520px] border-0" />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-white font-medium mb-3">Your Booking Link:</label>
              <div className="flex items-center bg-white/10 rounded-xl p-3">
                <div className="text-white/90 flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                </div>
                <input type="text" value={miniWebsiteUrl} readOnly className="bg-transparent text-white flex-1 outline-none px-2" />
                <button onClick={handleCopyLink} className={`ml-3 p-2 rounded-lg transition-all ${copied ? "bg-emerald-500/20 text-emerald-300" : "bg-white/10 text-white/70 hover:text-white hover:bg-white/20"}`} title="Copy link">
                  <Copy className="w-4 h-4" />
                </button>
                <a href={miniWebsiteUrl} target="_blank" rel="noreferrer" className="ml-2 p-2 rounded-lg bg-white/10 text-white/70 hover:text-white hover:bg-white/20">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
              {copied && <p className="text-emerald-300 text-sm mt-2">✓ Link copied to clipboard!</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <a href={miniWebsiteUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center px-4 py-3 bg-white/10 text-white rounded-xl hover:bg-white/20 transition-colors">
                <ExternalLink className="w-4 h-4 mr-2" /> View Live
              </a>
              <button onClick={handleCopyLink} className="flex items-center justify-center px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-colors">
                <Copy className="w-4 h-4 mr-2" /> Copy Link
              </button>
              <button onClick={handleShareWhatsApp} className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors">
                <Share2 className="w-4 h-4 mr-2" /> WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* QR + Analytics */}
        <div className="space-y-6">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center">
              <QrCode className="w-6 h-6 mr-3" /> QR Code
            </h3>
            <div className="flex justify-center">
              <canvas ref={canvasRef} width={240} height={240} className="rounded-xl border border-white/20 bg-white p-2" />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <button onClick={handleDownloadQR} disabled={downloading} className="px-3 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg text-sm hover:from-purple-600 hover:to-pink-600 transition-colors disabled:opacity-60">
                <Download className="w-4 h-4 inline mr-2" /> {downloading ? "Preparing…" : "Download"}
              </button>
              <button onClick={handleShareEmail} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors">
                Email
              </button>
            </div>
            <ul className="mt-6 space-y-2 list-disc list-inside text-white/70">
              <li>Print and place the QR at reception.</li>
              <li>Share the link on WhatsApp & social profiles.</li>
              <li>Keep profile & timings updated for trust.</li>
            </ul>
          </div>

          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
            <h4 className="text-lg font-bold text-white mb-4">Analytics</h4>
            <div className="space-y-4">
              <Row label="Total Visits" value="—" />
              <Row label="QR Scans" value="—" />
              <Row label="Bookings" value="—" valueClass="text-emerald-300" />
              <Row label="Conversion" value="—" valueClass="text-emerald-300" />
            </div>
            <p className="text-xs text-white/60 mt-3">Hook these to your Firestore/BigQuery later.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, valueClass = "" }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-white/70">{label}</span>
      <span className={`text-white font-bold text-xl ${valueClass}`}>{value}</span>
    </div>
  );
}

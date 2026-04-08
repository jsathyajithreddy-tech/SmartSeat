import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, CameraOff, CheckCircle2, QrCode, TriangleAlert, XCircle } from "lucide-react";
import api from "../api/client.js";
import SectionHeader from "../components/SectionHeader.jsx";
import AdminTabs from "../components/AdminTabs.jsx";

const supportsBarcodeDetector =
  typeof window !== "undefined" && "BarcodeDetector" in window;

const playTone = (type) => {
  if (typeof window === "undefined") return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  const frequencies = {
    success: 680,
    warning: 420,
    error: 240,
  };

  const context = new AudioContextClass();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequencies[type] || 420;
  oscillator.connect(gain);
  gain.connect(context.destination);
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.35);
};

export default function AdminScanPage() {
  const [mode, setMode] = useState("checkin");
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [manualQr, setManualQr] = useState("");
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const detectorRef = useRef(null);
  const scanFrameRef = useRef(null);

  useEffect(() => {
    if (!supportsBarcodeDetector) {
      return undefined;
    }

    detectorRef.current = new window.BarcodeDetector({ formats: ["qr_code"] });
    return undefined;
  }, []);

  useEffect(() => {
    if (!cameraEnabled || !supportsBarcodeDetector) {
      return undefined;
    }

    let mounted = true;

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (!mounted) return;
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const scanLoop = async () => {
          if (!mounted || !videoRef.current || !detectorRef.current || processing) {
            scanFrameRef.current = requestAnimationFrame(scanLoop);
            return;
          }

          try {
            const barcodes = await detectorRef.current.detect(videoRef.current);
            if (barcodes[0]?.rawValue) {
              setManualQr(barcodes[0].rawValue);
              setCameraEnabled(false);
            }
          } catch (_error) {
            // ignore frame errors
          }

          scanFrameRef.current = requestAnimationFrame(scanLoop);
        };

        scanFrameRef.current = requestAnimationFrame(scanLoop);
      } catch (requestError) {
        setError(requestError.message || "Unable to access camera.");
        setCameraEnabled(false);
      }
    };

    startCamera();

    return () => {
      mounted = false;
      if (scanFrameRef.current) cancelAnimationFrame(scanFrameRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [cameraEnabled, processing]);

  const resultTone = useMemo(() => {
    if (!scanResult) return null;
    if (scanResult.qrValid) return "success";
    if (scanResult.invalidReason === "Already used") return "warning";
    return "error";
  }, [scanResult]);

  useEffect(() => {
    if (resultTone) {
      playTone(resultTone);
    }
  }, [resultTone]);

  const handleSubmit = async () => {
    if (!manualQr.trim()) {
      setError("Scan or paste a QR payload first.");
      return;
    }

    setProcessing(true);
    setError("");

    try {
      const response = await api.post("/admin/scan", {
        qrText: manualQr,
        action: mode,
      });
      setScanResult(response.data.scan);
    } catch (requestError) {
      const fallback = requestError.response?.data?.scan;
      if (fallback) {
        setScanResult(fallback);
      } else {
        setError(requestError.response?.data?.message || "Unable to validate QR.");
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Admin"
        title="QR scanner"
        description="Use the gate scanner to validate check-ins and exits. Assigned admins can only scan their own library bookings."
      />
      <AdminTabs />

      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="segmented-control">
              {["checkin", "exit"].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMode(value)}
                  className={`segmented-option ${mode === value ? "segmented-option-active" : ""}`}
                >
                  {value}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCameraEnabled((current) => !current)}
              className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
            >
              {cameraEnabled ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
              {cameraEnabled ? "Stop Camera" : "Use Camera"}
            </button>
          </div>

          <div className="mt-6 overflow-hidden rounded-[28px] border border-slate-200 bg-slate-950">
            <video ref={videoRef} className="h-[320px] w-full object-cover" muted playsInline />
          </div>

          <div className="mt-5 space-y-3">
            <textarea
              value={manualQr}
              onChange={(event) => setManualQr(event.target.value)}
              placeholder="Camera-decoded QR payload appears here. You can also paste a QR payload manually for testing."
              className="input min-h-[120px] rounded-[24px]"
            />
            <button
              type="button"
              onClick={handleSubmit}
              disabled={processing}
              className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
            >
              <QrCode className="h-4 w-4" />
              {processing ? "Validating..." : mode === "checkin" ? "Validate Check-in" : "Validate Exit"}
            </button>
            {!supportsBarcodeDetector ? (
              <p className="text-sm text-slate-500">
                Camera QR scanning is not supported in this browser. Manual QR payload input is available.
              </p>
            ) : null}
            {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          </div>
        </section>

        <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_16px_36px_rgba(15,23,42,0.06)]">
          <h2 className="font-display text-2xl font-semibold text-slate-950">Scan result</h2>
          {scanResult ? (
            <div className="mt-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Booking</p>
                  <p className="mt-2 font-semibold text-slate-900">{scanResult.bookingId}</p>
                  <p className="text-sm text-slate-500">{scanResult.libraryName}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    scanResult.qrValid
                      ? "bg-emerald-50 text-emerald-700"
                      : scanResult.invalidReason === "Already used"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {scanResult.qrValid ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : scanResult.invalidReason === "Already used" ? (
                    <TriangleAlert className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  {scanResult.qrValid ? "QR Valid" : scanResult.invalidReason}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Student</p>
                  <p className="mt-2 font-semibold text-slate-900">{scanResult.studentName}</p>
                  <p className="text-sm text-slate-500">{scanResult.studentEmail}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Seat</p>
                  <p className="mt-2 font-semibold text-slate-900">{scanResult.seatNumber}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Date & Slot</p>
                  <p className="mt-2 font-semibold text-slate-900">{scanResult.date}</p>
                  <p className="text-sm text-slate-500">{scanResult.slotTime}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Remaining Active Time</p>
                  <p className="mt-2 font-semibold text-slate-900">{scanResult.remainingActiveTimeMinutes} min</p>
                  <p className="text-sm text-slate-500">{scanResult.status}</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="mt-5 text-sm text-slate-500">Scan a QR to see student details, booking status, and library-gate validation results here.</p>
          )}
        </section>
      </div>
    </div>
  );
}

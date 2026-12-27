import { useEffect, useRef, useState } from 'react';
import { Camera, Check, Upload, X } from 'lucide-react';
import type { CatalogProduct, TryOnInputMode } from '../types/vibecheck';
import { ASSETS } from '../data/seedData';
import { formatCurrencyINR } from '../utils/metrics';

interface LiveTryOnModalProps {
  isOpen: boolean;
  products: CatalogProduct[];
  initialProduct?: CatalogProduct | null;
  defaultMode: TryOnInputMode;
  onClose: () => void;
  onSaveSession: (product: CatalogProduct, mode: TryOnInputMode, shadeHex: string) => void;
}

export function LiveTryOnModal({
  isOpen,
  products,
  initialProduct,
  defaultMode,
  onClose,
  onSaveSession,
}: LiveTryOnModalProps) {
  const liveProducts = products.filter((p) => p.status === 'live');
  const [selectedId, setSelectedId] = useState<string>(
    initialProduct?.id ?? liveProducts[0]?.id ?? ''
  );
  const [mode, setMode] = useState<TryOnInputMode>(defaultMode);
  const [intensity, setIntensity] = useState<number>(72);
  const [compareBefore, setCompareBefore] = useState<boolean>(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [savedToast, setSavedToast] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedId(initialProduct?.id ?? liveProducts[0]?.id ?? '');
      setSavedToast(false);
      setCameraError(null);
    } else {
      stopCameraStream();
    }
    return () => {
      stopCameraStream();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialProduct?.id]);

  const stopCameraStream = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const handleStartCamera = async () => {
    setMode('camera');
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Live camera unavailable in this browser. Showing studio model preview.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
      }
    } catch {
      setCameraError('Camera permission denied or no webcam found. Using studio preview portrait.');
      setCameraActive(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    stopCameraStream();
    setMode('upload');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  const selectedProduct =
    liveProducts.find((p) => p.id === selectedId) ?? liveProducts[0];
  const shadeHex = selectedProduct?.shadeHex ?? '#631D32';
  const previewImage = mode === 'upload' && uploadedUrl ? uploadedUrl : ASSETS.modelPortrait;

  const handleLogSession = () => {
    if (!selectedProduct) return;
    onSaveSession(selectedProduct, mode, shadeHex);
    setSavedToast(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a291a]/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tryon-modal-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-[980px] flex-col overflow-hidden rounded-[28px] border border-[#e5ebe7] bg-white shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#e5ebe7] px-6 py-4">
          <div>
            <h2
              id="tryon-modal-title"
              className="text-[19px] font-bold tracking-[-0.02em] text-[#111a15]"
            >
              Virtual Try-On Studio
            </h2>
            <p className="text-[12.5px] text-[#5c6862]">
              Preview shades on the studio model, your camera, or an uploaded photo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              onClose();
            }}
            aria-label="Close try-on studio"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d6ded9] text-[#111a15] transition-colors hover:bg-[#f2f6f4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 md:grid-cols-12">
          {/* Preview Viewport */}
          <div className="md:col-span-7 flex flex-col">
            <div className="flex w-full justify-center rounded-[22px] border border-[#e5ebe7] bg-[#e9ecea] p-2">
              <div className="relative aspect-[3/4] h-[480px] max-w-full overflow-hidden rounded-[16px] bg-[#f4f6f5]">
                {cameraActive ? (
                  <video
                    ref={videoRef}
                    muted
                    playsInline
                    className="h-full w-full -scale-x-100 object-cover"
                  />
                ) : (
                  <img
                    src={previewImage}
                    alt="Virtual try-on portrait preview"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                )}

                {/* Realistic Lip Shade Tint Overlay locked to 3:4 portrait coordinates */}
                {!compareBefore && !cameraActive && !(mode === 'upload' && uploadedUrl) && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 300 400"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    style={{ mixBlendMode: 'multiply' }}
                  >
                    <defs>
                      <filter id="lip-soft" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="2" />
                      </filter>
                    </defs>
                    <g filter="url(#lip-soft)" opacity={intensity / 100}>
                      <path
                        d="M123 221 C134 214.5, 144 216, 150 218.5 C156 216, 166 214.5, 177 221 C167 223, 156 222.5, 150 222.5 C144 222.5, 133 223, 123 221 Z"
                        fill={shadeHex}
                      />
                      <path
                        d="M124 221.5 C136 221.5, 164 221.5, 176 221.5 C169 231, 159 233.5, 150 233.5 C141 233.5, 131 231, 124 221.5 Z"
                        fill={shadeHex}
                      />
                    </g>
                  </svg>
                )}

                {/* Top-left subtle mode controls */}
                <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-white/92 p-1 shadow-sm backdrop-blur-sm">
                  <button
                    type="button"
                    onClick={handleStartCamera}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                      mode === 'camera'
                        ? 'bg-[#0d3b26] text-white'
                        : 'text-[#111a15] hover:bg-[#eef2ef]'
                    }`}
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Camera
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                      mode === 'upload'
                        ? 'bg-[#0d3b26] text-white'
                        : 'text-[#111a15] hover:bg-[#eef2ef]'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    aria-label="Upload photo for try-on"
                  />
                </div>

                {/* Before / After toggle */}
                <button
                  type="button"
                  onClick={() => setCompareBefore((v) => !v)}
                  className="absolute right-3 top-3 rounded-full bg-white/92 px-3.5 py-1.5 text-[12px] font-semibold text-[#111a15] shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
                >
                  {compareBefore ? 'Show shade' : 'Before'}
                </button>

                {/* Selected shade summary caption */}
                {selectedProduct && (
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-2xl bg-[#0a291a]/82 px-3.5 py-2.5 text-white backdrop-blur-md">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-5 w-5 shrink-0 rounded-full border border-white/40"
                        style={{ backgroundColor: shadeHex }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-semibold">
                          {selectedProduct.name.replace('Velvet Kiss Lipstick – ', '')}
                        </p>
                        <p className="text-[11px] text-white/75 tabular-nums">
                          {selectedProduct.finish ?? 'Velvet Matte'} · {intensity}%
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[12.5px] font-semibold tabular-nums">
                      {formatCurrencyINR(selectedProduct.priceInr)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {cameraError && (
              <p className="mt-2.5 text-[12px] font-medium text-[#8f5b10]">{cameraError}</p>
            )}
          </div>

          {/* Right controls column */}
          <div className="md:col-span-5 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-[14px] font-semibold text-[#111a15]">Select shade</h3>
                <div className="mt-3 space-y-2.5">
                  {liveProducts.map((product) => {
                    const isSelected = product.id === selectedProduct?.id;
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(product.id);
                          setCompareBefore(false);
                          setSavedToast(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition-colors ${
                          isSelected
                            ? 'border-[#0d3b26] bg-[#eef5f1]'
                            : 'border-[#e5ebe7] bg-white hover:bg-[#f7faf8]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="h-7 w-7 shrink-0 rounded-full border border-black/10"
                            style={{ backgroundColor: product.shadeHex ?? '#631D32' }}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-[#111a15]">
                              {product.name.replace('Velvet Kiss Lipstick – ', '')}
                            </p>
                            <p className="text-[11.5px] text-[#5c6862]">{product.finish}</p>
                          </div>
                        </div>
                        <span className="shrink-0 text-[12.5px] font-semibold text-[#111a15] tabular-nums">
                          {formatCurrencyINR(product.priceInr)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[13px]">
                  <label htmlFor="pigment-slider" className="font-semibold text-[#111a15]">
                    Shade intensity
                  </label>
                  <span className="font-semibold text-[#0d3b26] tabular-nums">{intensity}%</span>
                </div>
                <input
                  id="pigment-slider"
                  type="range"
                  min={25}
                  max={100}
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-full bg-[#e3eae5] accent-[#0d3b26]"
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-[#e5ebe7] pt-5">
              <button
                type="button"
                onClick={handleLogSession}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0d3b26] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#145537]"
              >
                {savedToast ? (
                  <>
                    <Check className="h-4 w-4" />
                    Session saved to Analytics
                  </>
                ) : (
                  'Save try-on session'
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  onClose();
                }}
                className="w-full rounded-full border border-[#d6ded9] bg-white px-5 py-2.5 text-[13.5px] font-semibold text-[#111a15] transition-colors hover:bg-[#f2f6f4]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

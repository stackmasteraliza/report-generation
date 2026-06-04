import { useCallback, useEffect, useState } from "react";
import Cropper from "react-easy-crop";

type CropArea = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type CropShapeVariant = "circle" | "square";

type ImageCropModalProps = {
  isOpen: boolean;
  imageSrc: string;
  onCancel: () => void;
  onConfirm: (file: File, previewUrl: string) => void;
  title?: string;
  cropShape?: CropShapeVariant;
};

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Failed to load image for cropping."));
    image.src = src;
  });

const getCroppedFile = async (
  imageSrc: string,
  cropArea: CropArea,
  cropShape: CropShapeVariant,
): Promise<File> => {
  const image = await loadImage(imageSrc);
  const sourceCanvas = document.createElement("canvas");

  sourceCanvas.width = Math.max(1, Math.round(cropArea.width));
  sourceCanvas.height = Math.max(1, Math.round(cropArea.height));

  const sourceContext = sourceCanvas.getContext("2d");
  if (!sourceContext) {
    throw new Error("Canvas is not available.");
  }

  sourceContext.drawImage(
    image,
    cropArea.x,
    cropArea.y,
    cropArea.width,
    cropArea.height,
    0,
    0,
    sourceCanvas.width,
    sourceCanvas.height,
  );

  const outputCanvas = document.createElement("canvas");

  if (cropShape === "circle") {
    const size = Math.max(1, Math.min(sourceCanvas.width, sourceCanvas.height));
    outputCanvas.width = size;
    outputCanvas.height = size;

    const outputContext = outputCanvas.getContext("2d");
    if (!outputContext) {
      throw new Error("Canvas is not available.");
    }

    outputContext.save();
    outputContext.beginPath();
    outputContext.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    outputContext.closePath();
    outputContext.clip();
    outputContext.drawImage(sourceCanvas, 0, 0, size, size, 0, 0, size, size);
    outputContext.restore();
  } else {
    outputCanvas.width = sourceCanvas.width;
    outputCanvas.height = sourceCanvas.height;

    const outputContext = outputCanvas.getContext("2d");
    if (!outputContext) {
      throw new Error("Canvas is not available.");
    }

    outputContext.drawImage(sourceCanvas, 0, 0);
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    outputCanvas.toBlob((result) => {
      if (!result) {
        reject(new Error("Failed to crop image."));
        return;
      }
      resolve(result);
    }, "image/jpeg", 0.70);
  });

  return new File([blob], `profile-crop-${Date.now()}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
};

const ImageCropModal = ({
  isOpen,
  imageSrc,
  onCancel,
  onConfirm,
  title = "Adjust Profile Photo",
  cropShape = "square",
}: ImageCropModalProps) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<CropArea | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  }, [isOpen, imageSrc]);

  const handleCropComplete = useCallback((_: CropArea, croppedPixels: CropArea) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const handleConfirm = async () => {
    if (!croppedAreaPixels) return;

    try {
      setProcessing(true);
      const croppedFile = await getCroppedFile(imageSrc, croppedAreaPixels, cropShape);
      const previewUrl = URL.createObjectURL(croppedFile);
      onConfirm(croppedFile, previewUrl);
    } finally {
      setProcessing(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="border-b border-slate-200 px-4 py-3 sm:px-5 sm:py-4">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-500">
            {cropShape === "circle"
              ? "Drag and zoom to frame your circular profile image."
              : "Drag and zoom to frame your profile image."}
          </p>
        </div>

        <div className="relative h-[45vh] min-h-65 w-full bg-slate-900 sm:h-105" style={{ touchAction: "none" }}>
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape={cropShape === "circle" ? "round" : "rect"}
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={handleCropComplete}
          />
        </div>

        <div className="overflow-y-auto border-t border-slate-200 px-4 py-3 sm:px-5 sm:py-4">
          <label className="mb-2 block text-sm font-medium text-slate-700">Zoom</label>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
            className="w-full"
          />

          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={processing}
              className="w-full rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={processing || !croppedAreaPixels}
              className="w-full rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-60 sm:w-auto"
            >
              {processing ? "Applying..." : "Apply Crop"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageCropModal;

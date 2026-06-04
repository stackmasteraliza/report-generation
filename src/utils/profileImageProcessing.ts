const DEFAULT_BACKGROUND_COLOR = "#ffffff";
const LIGHT_BG_THRESHOLD = 242;
const LIGHT_BG_CHANNEL_VARIANCE = 24;

type ProcessedProfileImageResult = {
  hasTransparency: boolean;
  previewDataUrl: string;
  uploadFile: File;
};

type RenderWithBackgroundOptions = {
  removeNearWhiteBorderBg?: boolean;
};

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Failed to load image."));
    image.src = src;
  });

const detectTransparency = (imageData: ImageData): boolean => {
  const pixels = imageData.data;
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] !== 255) {
      return true;
    }
  }
  return false;
};

const blobToDataUrl = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to convert processed image."));
    reader.readAsDataURL(blob);
  });

const toPngFileName = (fileName: string, suffix: string): string => {
  const baseName = fileName.replace(/\.[^.]+$/, "");
  return `${baseName}-${suffix}.png`;
};

const isNearWhite = (r: number, g: number, b: number): boolean => {
  const minChannel = Math.min(r, g, b);
  const maxChannel = Math.max(r, g, b);
  return (
    r >= LIGHT_BG_THRESHOLD
    && g >= LIGHT_BG_THRESHOLD
    && b >= LIGHT_BG_THRESHOLD
    && maxChannel - minChannel <= LIGHT_BG_CHANNEL_VARIANCE
  );
};

const removeNearWhiteBorderBackground = (
  imageData: ImageData,
  width: number,
  height: number,
): ImageData => {
  const data = imageData.data;
  const visited = new Uint8Array(width * height);
  const queue: number[] = [];

  const enqueueIfBorderBg = (x: number, y: number) => {
    const idx = y * width + x;
    if (visited[idx]) return;

    const p = idx * 4;
    if (!isNearWhite(data[p], data[p + 1], data[p + 2])) {
      return;
    }

    visited[idx] = 1;
    queue.push(idx);
  };

  for (let x = 0; x < width; x += 1) {
    enqueueIfBorderBg(x, 0);
    enqueueIfBorderBg(x, height - 1);
  }

  for (let y = 0; y < height; y += 1) {
    enqueueIfBorderBg(0, y);
    enqueueIfBorderBg(width - 1, y);
  }

  while (queue.length > 0) {
    const current = queue.shift();
    if (current === undefined) continue;

    const cx = current % width;
    const cy = Math.floor(current / width);
    const neighbors = [
      [cx - 1, cy],
      [cx + 1, cy],
      [cx, cy - 1],
      [cx, cy + 1],
    ];

    for (const [nx, ny] of neighbors) {
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;

      const nIdx = ny * width + nx;
      if (visited[nIdx]) continue;

      const p = nIdx * 4;
      if (!isNearWhite(data[p], data[p + 1], data[p + 2])) continue;

      visited[nIdx] = 1;
      queue.push(nIdx);
    }
  }

  for (let i = 0; i < visited.length; i += 1) {
    if (visited[i] !== 1) continue;
    data[i * 4 + 3] = 0;
  }

  return imageData;
};

const renderWithBackground = async (
  image: HTMLImageElement,
  backgroundColor: string,
  originalFileName: string,
  options: RenderWithBackgroundOptions = {},
): Promise<{ previewDataUrl: string; uploadFile: File }> => {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth || image.width;
  canvas.height = image.naturalHeight || image.height;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    throw new Error("Canvas rendering is not supported in this browser.");
  }

  context.clearRect(0, 0, canvas.width, canvas.height);

  if (options.removeNearWhiteBorderBg) {
    const subjectCanvas = document.createElement("canvas");
    subjectCanvas.width = canvas.width;
    subjectCanvas.height = canvas.height;
    const subjectContext = subjectCanvas.getContext("2d", { willReadFrequently: true });

    if (!subjectContext) {
      throw new Error("Canvas rendering is not supported in this browser.");
    }

    subjectContext.clearRect(0, 0, subjectCanvas.width, subjectCanvas.height);
    subjectContext.drawImage(image, 0, 0, subjectCanvas.width, subjectCanvas.height);

    const rawData = subjectContext.getImageData(0, 0, subjectCanvas.width, subjectCanvas.height);
    const keyedData = removeNearWhiteBorderBackground(rawData, subjectCanvas.width, subjectCanvas.height);
    subjectContext.putImageData(keyedData, 0, 0);

    context.fillStyle = backgroundColor;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(subjectCanvas, 0, 0, canvas.width, canvas.height);
  } else {
    context.fillStyle = backgroundColor;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((generatedBlob) => {
      if (!generatedBlob) {
        reject(new Error("Failed to generate processed image."));
        return;
      }
      resolve(generatedBlob);
    }, "image/png");
  });

  const previewDataUrl = await blobToDataUrl(blob);
  const suffix = backgroundColor.toLowerCase() === "#000000" ? "bg-black" : "bg-white";

  return {
    previewDataUrl,
    uploadFile: new File([blob], toPngFileName(originalFileName, suffix), {
      type: "image/png",
      lastModified: Date.now(),
    }),
  };
};

export const detectProfileImageTransparency = async (file: File): Promise<boolean> => {
  const sourceDataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(sourceDataUrl);

  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth || image.width;
  canvas.height = image.naturalHeight || image.height;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    return false;
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  return detectTransparency(imageData);
};

export const processProfileImageFile = async (
  file: File,
  backgroundColor: string = DEFAULT_BACKGROUND_COLOR,
  forceBackground: boolean = false,
): Promise<ProcessedProfileImageResult> => {
  const sourceDataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(sourceDataUrl);

  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth || image.width;
  canvas.height = image.naturalHeight || image.height;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    return {
      hasTransparency: false,
      previewDataUrl: sourceDataUrl,
      uploadFile: file,
    };
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const hasTransparency = detectTransparency(imageData);

  if (!hasTransparency && !forceBackground) {
    return {
      hasTransparency: false,
      previewDataUrl: sourceDataUrl,
      uploadFile: file,
    };
  }

  const flattened = await renderWithBackground(
    image,
    backgroundColor,
    file.name,
    { removeNearWhiteBorderBg: forceBackground && !hasTransparency },
  );

  return {
    hasTransparency: true,
    previewDataUrl: flattened.previewDataUrl,
    uploadFile: flattened.uploadFile,
  };
};

export const applyProfileImageBackground = async (
  sourceFile: File,
  backgroundColor: string,
  forceLightBgRemoval: boolean = false,
): Promise<{ previewDataUrl: string; uploadFile: File }> => {
  const sourceDataUrl = await readFileAsDataUrl(sourceFile);
  const image = await loadImage(sourceDataUrl);
  return renderWithBackground(
    image,
    backgroundColor,
    sourceFile.name,
    { removeNearWhiteBorderBg: forceLightBgRemoval },
  );
};

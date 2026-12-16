import { FilesetResolver, FaceLandmarker, ImageSegmenter } from '@mediapipe/tasks-vision';

let visionFileset = null;
let faceLandmarkerInstance = null;
let imageSegmenterInstance = null;

const WASM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm';

/**
 * Initializes and returns the shared FilesetResolver for MediaPipe tasks.
 */
export async function getVisionFileset() {
  if (!visionFileset) {
    visionFileset = await FilesetResolver.forVisionTasks(WASM_CDN);
  }
  return visionFileset;
}

/**
 * Initializes FaceLandmarker for face tracking and AR overlays.
 */
export async function initFaceLandmarker(options = {}) {
  if (faceLandmarkerInstance) return faceLandmarkerInstance;
  const fileset = await getVisionFileset();
  faceLandmarkerInstance = await FaceLandmarker.createFromOptions(fileset, {
    baseOptions: {
      modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
      delegate: 'GPU'
    },
    runningMode: 'VIDEO',
    numFaces: 2,
    outputFaceBlendshapes: true,
    outputFacialTransformationMatrixes: true,
    ...options
  });
  return faceLandmarkerInstance;
}

/**
 * Initializes ImageSegmenter for real-time background removal, blur, and replacement.
 * Defaults to GPU delegate with automatic CPU fallback for wide device compatibility.
 */
export async function initImageSegmenter(options = {}) {
  if (imageSegmenterInstance) return imageSegmenterInstance;
  const fileset = await getVisionFileset();
  const modelPath =
    'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite';

  try {
    imageSegmenterInstance = await ImageSegmenter.createFromOptions(fileset, {
      baseOptions: {
        modelAssetPath: modelPath,
        delegate: 'GPU'
      },
      runningMode: 'VIDEO',
      outputCategoryMask: false,
      outputConfidenceMasks: true,
      ...options
    });
  } catch (gpuErr) {
    console.warn('ImageSegmenter GPU initialization failed, falling back to CPU:', gpuErr);
    imageSegmenterInstance = await ImageSegmenter.createFromOptions(fileset, {
      baseOptions: {
        modelAssetPath: modelPath,
        delegate: 'CPU'
      },
      runningMode: 'VIDEO',
      outputCategoryMask: false,
      outputConfidenceMasks: true,
      ...options
    });
  }

  return imageSegmenterInstance;
}

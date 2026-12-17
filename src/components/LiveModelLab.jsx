import { useEffect, useRef, useState } from 'react';
import wasmModule from 'onnxruntime-web/ort-wasm-simd-threaded.mjs?url';
import wasmBinary from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import gpuModule from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url';
import gpuBinary from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url';

/** @import {ImageClassificationOutput, ImageClassificationPipeline, ProgressCallback, ProgressInfo} from '@huggingface/transformers' */

/** @type {Promise<ImageClassificationPipeline> | undefined} */
let classifierPromise;

/** @param {ProgressCallback} onProgress */
async function getClassifier(onProgress) {
  if (!classifierPromise) {
    classifierPromise = import('@huggingface/transformers').then(async ({ env, pipeline }) => {
      env.allowLocalModels = false;
      env.useBrowserCache = true;
      const adapter = await navigator.gpu?.requestAdapter();
      if (!env.backends.onnx.wasm) throw new Error('The WebAssembly runtime is unavailable.');
      env.backends.onnx.wasm.wasmPaths = adapter
        ? { mjs: gpuModule, wasm: gpuBinary }
        : { mjs: wasmModule, wasm: wasmBinary };

      return pipeline(
        'image-classification',
        'onnx-community/mobilenetv4_conv_small.e2400_r224_in1k',
        {
          device: adapter ? 'webgpu' : 'wasm',
          progress_callback: onProgress,
        },
      );
    }).catch((error) => {
      classifierPromise = undefined;
      throw error;
    });
  }

  return classifierPromise;
}

/** @param {ProgressInfo} event */
function formatProgress(event) {
  if (!event?.status) return 'Preparing model…';
  if (event.status === 'progress' && typeof event.progress === 'number') {
    return `Loading model ${Math.round(event.progress)}%…`;
  }
  if (event.status === 'ready') return 'Model ready.';
  return event.status.replaceAll('_', ' ');
}

export default function LiveModelLab() {
  const [imageUrl, setImageUrl] = useState('');
  const [status, setStatus] = useState('Choose an image to begin.');
  const [predictions, setPredictions] = useState(/** @type {ImageClassificationOutput} */ ([]));
  const [elapsedMs, setElapsedMs] = useState(/** @type {number | null} */ (null));
  const [isRunning, setIsRunning] = useState(false);
  const imageUrlRef = useRef('');

  useEffect(() => () => {
    if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    imageUrlRef.current = '';
  }, []);

  /** @param {React.ChangeEvent<HTMLInputElement>} event */
  const onImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file || isRunning) return;

    if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    const nextImageUrl = URL.createObjectURL(file);
    imageUrlRef.current = nextImageUrl;
    setImageUrl(nextImageUrl);
    setPredictions([]);
    setElapsedMs(null);
    setStatus(`${file.name} ready for local inference.`);
  };

  const runInference = async () => {
    if (!imageUrl || isRunning) return;

    setIsRunning(true);
    setPredictions([]);
    setElapsedMs(null);
    setStatus('Initializing local inference runtime…');

    try {
      const classifier = await getClassifier((event) => {
        if (imageUrlRef.current === imageUrl) setStatus(formatProgress(event));
      });
      if (imageUrlRef.current !== imageUrl) return;
      setStatus('Running inference locally…');
      const startedAt = performance.now();
      const output = await classifier(imageUrl, { top_k: 3 });
      if (imageUrlRef.current !== imageUrl) return;
      setElapsedMs(Math.round(performance.now() - startedAt));
      setPredictions(output);
      setStatus('Inference complete. Your image never left this browser.');
    } catch (error) {
      if (imageUrlRef.current === imageUrl) {
        setStatus(`Unable to run the model: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    } finally {
      if (imageUrlRef.current === imageUrl) setIsRunning(false);
    }
  };

  return (
    <section className="py-12 border-t border-blue-500/20" aria-labelledby="edge-vision-lab-title">
      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_.9fr] gap-8 items-stretch">
        <div className="rounded-2xl border border-blue-500/25 bg-slate-900/40 p-7 md:p-8">
          <p className="text-xs font-mono tracking-[0.18em] text-cyan-300 uppercase mb-3">Live model demo</p>
          <h2 id="edge-vision-lab-title" className="text-2xl md:text-3xl font-semibold text-white mb-4">Edge Vision Lab</h2>
          <p className="text-slate-300 leading-relaxed max-w-xl">
            Upload an image and run a MobileNetV4 image-classification model directly in your browser. The first run downloads the public model; later runs use the browser cache.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <label className="cursor-pointer rounded-lg border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-cyan-300 hover:text-cyan-100 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-cyan-300 has-disabled:cursor-not-allowed has-disabled:opacity-50">
              Choose image
              <input className="sr-only" type="file" accept="image/*" disabled={isRunning} onChange={onImageChange} />
            </label>
            <button
              type="button"
              onClick={runInference}
              disabled={!imageUrl || isRunning}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isRunning ? 'Running model…' : 'Run local inference'}
            </button>
          </div>

          <p className="mt-5 text-sm text-slate-400" role="status" aria-live="polite">{status}</p>
          <p className="mt-2 text-xs text-slate-500">Privacy note: this demo processes the selected image locally; it does not upload the image to this site.</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 md:p-5 min-h-[320px] flex flex-col">
          <div className="relative flex-1 min-h-[220px] overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70 flex items-center justify-center">
            {imageUrl ? (
              <img src={imageUrl} alt="Selected for local model inference" className="max-h-[320px] w-full object-contain" />
            ) : (
              <div className="text-center px-6">
                <div className="mx-auto mb-4 h-10 w-10 rounded-full border border-cyan-300/30 bg-cyan-300/10 flex items-center justify-center text-cyan-200">◎</div>
                <p className="text-sm text-slate-400">Your image preview appears here.</p>
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-[1fr_auto] gap-4 items-start">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.15em] text-slate-500 mb-2">Top predictions</p>
              {predictions.length ? (
                <div className="space-y-2">
                  {predictions.map((prediction) => (
                    <div key={prediction.label} className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-200 capitalize">{prediction.label}</span>
                      <span className="font-mono text-cyan-200">{(prediction.score * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-slate-500">No inference result yet.</p>}
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-right">
              <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-slate-500">Inference</p>
              <p className="mt-1 text-lg font-semibold text-white">{elapsedMs === null ? '—' : `${elapsedMs} ms`}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

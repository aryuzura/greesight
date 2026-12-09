"""Pack Keras model, convert inference graph to ONNX, and export static evaluation assets."""

from __future__ import annotations

import json
import os
import shutil
import sys
import zipfile
from pathlib import Path

os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")

import keras
import numpy as np
import onnx
import onnxruntime as ort
import tensorflow as tf

REPO_ROOT = Path(__file__).resolve().parent.parent
BACKEND_DIR = REPO_ROOT / "backend"
EVAL_DIR = BACKEND_DIR / "evaluation"
DOWNLOADS_KERAS_DIR = Path(r"C:\Users\javie\Downloads\greesight_model.keras")

KERAS_ARCHIVE_PATH = BACKEND_DIR / "greesight_model.keras"
BACKEND_LABELS_PATH = BACKEND_DIR / "labels.json"

FRONTEND_PUBLIC = REPO_ROOT / "frontend" / "public"
MODELS_OUT_DIR = FRONTEND_PUBLIC / "models"
API_STATIC_DIR = FRONTEND_PUBLIC / "api-static"
EVAL_IMG_OUT_DIR = API_STATIC_DIR / "evaluation"

ONNX_OUT_PATH = MODELS_OUT_DIR / "greesight_model.onnx"
LABELS_OUT_PATH = MODELS_OUT_DIR / "labels.json"
PERF_OUT_PATH = API_STATIC_DIR / "model-performance.json"


def ensure_keras_archive() -> None:
    """Ensure backend/greesight_model.keras is a valid .keras zip archive and labels.json exists."""
    if not KERAS_ARCHIVE_PATH.exists():
        if not DOWNLOADS_KERAS_DIR.is_dir():
            raise FileNotFoundError(
                f"Neither {KERAS_ARCHIVE_PATH} nor {DOWNLOADS_KERAS_DIR} was found."
            )
        required = ["config.json", "metadata.json", "model.weights.h5"]
        for fname in required:
            if not (DOWNLOADS_KERAS_DIR / fname).is_file():
                raise FileNotFoundError(f"Missing {fname} inside {DOWNLOADS_KERAS_DIR}")

        with zipfile.ZipFile(KERAS_ARCHIVE_PATH, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for fname in required:
                zf.write(DOWNLOADS_KERAS_DIR / fname, arcname=fname)
        print(f"Packed {KERAS_ARCHIVE_PATH} ({KERAS_ARCHIVE_PATH.stat().st_size / (1024 * 1024):.2f} MB)")

    eval_labels = EVAL_DIR / "labels.json"
    if not eval_labels.is_file():
        raise FileNotFoundError(f"Missing labels file: {eval_labels}")
    shutil.copy2(eval_labels, BACKEND_LABELS_PATH)
    MODELS_OUT_DIR.mkdir(parents=True, exist_ok=True)
    shutil.copy2(eval_labels, LABELS_OUT_PATH)
    labels = json.loads(LABELS_OUT_PATH.read_text(encoding="utf-8"))
    print(f"Copied labels.json ({len(labels)} classes) -> {LABELS_OUT_PATH.relative_to(REPO_ROOT)}")


def build_inference_model(loaded_model: keras.Model) -> keras.Model:
    """Rebuild an inference-only functional model excluding training augmentation/dropout."""
    inp = keras.Input(shape=(224, 224, 3), dtype="float32", name="image")
    # Matches Keras MobileNetV2 preprocess_input ops: true_divide(x, 127.5) - 1.0
    x = keras.layers.Rescaling(1.0 / 127.5, offset=-1.0, name="mobilenetv2_preprocess")(inp)
    x = loaded_model.get_layer("mobilenetv2_1.00_224")(x, training=False)
    x = loaded_model.get_layer("global_average_pooling2d")(x)
    x = loaded_model.get_layer("dense")(x)
    x = loaded_model.get_layer("class_probabilities")(x)
    return keras.Model(inputs=inp, outputs=x, name="GreeSight_MobileNetV2_Infer")


def export_onnx(infer_model: keras.Model) -> None:
    """Export inference model to ONNX and verify numerical equivalence against Keras."""
    rng = np.random.default_rng(42)
    test_img = rng.uniform(0.0, 255.0, size=(1, 224, 224, 3)).astype(np.float32)

    loaded_model = keras.models.load_model(KERAS_ARCHIVE_PATH, compile=False)
    orig_probs = loaded_model(test_img, training=False).numpy()
    infer_probs = infer_model(test_img, training=False).numpy()
    keras_diff = float(np.max(np.abs(orig_probs - infer_probs)))
    print(f"Keras original vs inference-only max abs diff: {keras_diff:.3e}")
    assert keras_diff < 1e-5, f"Inference model diverged from original Keras model: {keras_diff}"

    MODELS_OUT_DIR.mkdir(parents=True, exist_ok=True)
    if ONNX_OUT_PATH.exists():
        ONNX_OUT_PATH.unlink()

    exported = False
    try:
        infer_model.export(str(ONNX_OUT_PATH), format="onnx")
        exported = ONNX_OUT_PATH.is_file()
        print("Exported ONNX via keras Model.export(..., format='onnx')")
    except Exception as exc:
        print(f"keras Model.export(format='onnx') unavailable ({exc}); falling back to tf2onnx...")

    if not exported:
        import tf2onnx

        spec = (tf.TensorSpec((1, 224, 224, 3), tf.float32, name="image"),)

        @tf.function(input_signature=spec)
        def serve(image):
            return {"class_probabilities": infer_model(image, training=False)}

        model_proto, _ = tf2onnx.convert.from_function(
            serve,
            input_signature=spec,
            opset=17,
            output_path=str(ONNX_OUT_PATH),
        )
        assert model_proto is not None

    onnx_model = onnx.load(str(ONNX_OUT_PATH))
    onnx.checker.check_model(onnx_model)

    sess = ort.InferenceSession(str(ONNX_OUT_PATH), providers=["CPUExecutionProvider"])
    in_meta = sess.get_inputs()[0]
    out_meta = sess.get_outputs()[0]
    onnx_probs = sess.run([out_meta.name], {in_meta.name: test_img})[0]

    assert onnx_probs.shape == (1, 30), f"Unexpected ONNX output shape: {onnx_probs.shape}"
    prob_sum = float(onnx_probs.sum())
    assert abs(prob_sum - 1.0) < 1e-3, f"Probabilities do not sum to 1: {prob_sum}"

    onnx_diff = float(np.max(np.abs(orig_probs - onnx_probs)))
    orig_top3 = list(np.argsort(orig_probs[0])[::-1][:3])
    onnx_top3 = list(np.argsort(onnx_probs[0])[::-1][:3])

    print(f"ONNX input : {in_meta.name} {in_meta.shape} ({in_meta.type})")
    print(f"ONNX output: {out_meta.name} {out_meta.shape} ({out_meta.type})")
    print(f"ONNX size  : {ONNX_OUT_PATH.stat().st_size / (1024 * 1024):.2f} MB")
    print(f"Keras vs ONNX max abs diff: {onnx_diff:.3e} | sum={prob_sum:.6f}")
    print(f"Top-3 indices Keras={orig_top3} ONNX={onnx_top3}")

    assert onnx_diff < 1e-4, f"ONNX diff too large: {onnx_diff}"
    assert orig_top3 == onnx_top3, f"Top-3 mismatch: Keras={orig_top3} vs ONNX={onnx_top3}"


def export_static_evaluation() -> None:
    """Export /model-performance JSON and evaluation PNGs for static hosting."""
    if str(BACKEND_DIR) not in sys.path:
        sys.path.insert(0, str(BACKEND_DIR))
    import main as backend_main

    perf = backend_main.model_performance()
    API_STATIC_DIR.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(perf, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    PERF_OUT_PATH.write_text(serialized, encoding="utf-8")
    print(f"Wrote {PERF_OUT_PATH.relative_to(REPO_ROOT)} ({PERF_OUT_PATH.stat().st_size / 1024:.2f} KB)")

    EVAL_IMG_OUT_DIR.mkdir(parents=True, exist_ok=True)
    for img_name in sorted(backend_main.ALLOWED_EVAL_IMAGES):
        src = EVAL_DIR / img_name
        if src.is_file():
            dst = EVAL_IMG_OUT_DIR / img_name
            shutil.copy2(src, dst)
            print(f"Copied {dst.relative_to(REPO_ROOT)} ({dst.stat().st_size / 1024:.2f} KB)")


def main() -> None:
    ensure_keras_archive()
    loaded = keras.models.load_model(KERAS_ARCHIVE_PATH, compile=False)
    infer_model = build_inference_model(loaded)
    export_onnx(infer_model)
    export_static_evaluation()


if __name__ == "__main__":
    main()

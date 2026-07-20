# model-service/counts.py
from __future__ import annotations
import os
from typing import TYPE_CHECKING
try:
    from transformers import pipeline
except ImportError as e:
    print(f"Error: transformers library not found. Install it with: pip install transformers")
    raise e
from PIL import Image  # For resizing images before inference

class ColonyAnalyzer:
    """
    Loads a zero‑shot object detection model (Grounding DINO) and uses it
    to detect colonies of a specific microorganism (A, B, or F) on agar plates.
    """
    def __init__(self):
        print("🔄 Loading Grounding DINO pipeline (zero-shot detection)...")
        self.pipe = pipeline(
            "zero-shot-object-detection",
            model="IDEA-Research/grounding-dino-tiny",
            device="cpu"          # Use "cuda" if you have a GPU
        )
        print("✅ Grounding DINO loaded successfully")

    def analyze_image(self, image_path, alphabet):
        """
        Process a single image:
        1. Open and resize it to 600×600 pixels (faster inference).
        2. Use the model to detect colonies of the given alphabet.
        3. Return a list of detections (each detection = 1 colony).
        """
        # 1. Resize image to 600x600 (speed vs accuracy trade‑off)
        #    Colonies visible to the human eye are still clearly detectable.
        img = Image.open(image_path).convert("RGB")
        img = img.resize((600, 600))

        # 2. Build the text prompt for the requested microorganism
        prompt_map = {
            'A': 'actinomycetes colonies on agar plate',
            'B': 'bacterial colonies on agar plate',
            'F': 'fungal colonies on agar plate'
        }
        text_prompt = prompt_map.get(alphabet, 'colonies on agar plate')

        # 3. Run the zero‑shot detector on the resized image
        results = self.pipe(
            img,                       # PIL image (resized)
            candidate_labels=[text_prompt],
            threshold=0.3              # Lower = more detections, higher = stricter
        )

        # 4. Format detections: each one counts as 1 colony
        detections = []
        for res in results:
            detections.append({
                "class": alphabet,
                "count": 1,            # Each detection = one colony
                "score": float(res['score'])
            })
        return detections

# Singleton instance (loaded only once)
_analyzer = None

def get_analyzer():
    global _analyzer
    if _analyzer is None:
        _analyzer = ColonyAnalyzer()
    return _analyzer

def count_colonies(job_number, alphabet, image_paths):
    """
    Main function called by the Flask API.
    Processes all images for a given job number and alphabet, summing
    colony counts across dilutions (d1–d4) in a sequential loop.
    """
    analyzer = get_analyzer()

    # Build absolute file paths (images are stored in backend/uploads/)
    full_paths = []
    for img_path in image_paths:
        clean_path = img_path.lstrip('/')
        full_path = os.path.join("..", "backend", clean_path)
        full_paths.append(full_path)

    total_counts = {"d1": 0, "d2": 0, "d3": 0, "d4": 0}
    total_images = len(full_paths)

    print(f"\n📊 Processing {total_images} images for job {job_number} (alphabet {alphabet})...")

    # Sequential processing – no threading (CPU‑bound task, GIL makes threads useless)
    for idx, path in enumerate(full_paths, 1):
        print(f"  ⏳ [{idx}/{total_images}] Analyzing: {os.path.basename(path)} ...")
        try:
            detections = analyzer.analyze_image(path, alphabet)
            colony_count = len(detections)

            # For this demo, we distribute colonies equally across 4 dilutions.
            # In a real system, you would detect the dilution from the image label.
            per_dilution = colony_count // 4
            remainder = colony_count % 4
            total_counts['d1'] += per_dilution + (1 if remainder > 0 else 0)
            total_counts['d2'] += per_dilution + (1 if remainder > 1 else 0)
            total_counts['d3'] += per_dilution + (1 if remainder > 2 else 0)
            total_counts['d4'] += per_dilution

            print(f"    ✅ Found {colony_count} colonies")
        except Exception as e:
            print(f"    ❌ Error: {e}")

    print("✅ All images processed.\n")

    return {
        "jobNumber": job_number,
        "alphabet": alphabet,
        "counts": total_counts
    }
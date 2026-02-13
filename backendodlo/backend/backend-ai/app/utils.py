import cv2
from PIL import Image
import numpy as np
import os


def extract_face_and_mask(image_path):
    """
    Extract face region and bounding box from image using OpenCV Haar Cascade.
    Returns: (face_image, bbox) where bbox is (x, y, w, h)
    """
    img = cv2.imread(image_path)
    if img is None:
        raise Exception(f"Could not read image from {image_path}")
    
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    )
    faces = face_cascade.detectMultiScale(gray, 1.1, 4)
    
    if len(faces) == 0:
        raise Exception("No face found in image. Please upload a photo with a clear face.")
    
    # Use the first detected face
    x, y, w, h = faces[0]
    
    # Convert to PIL Image
    pil_img = Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    face = pil_img.crop((x, y, x + w, y + h))
    
    return face, (x, y, w, h)


def overlay_images(base_pil, overlay_pil, bbox):
    """
    Overlay an image onto a base image at the specified bounding box position.
    """
    base = base_pil.copy()
    x, y, w, h = bbox
    
    # Resize overlay to match bbox size if needed
    if overlay_pil.size != (w, h):
        overlay_pil = overlay_pil.resize((w, h), Image.Resampling.LANCZOS)
    
    # Convert to RGBA if needed
    if overlay_pil.mode != "RGBA":
        overlay_pil = overlay_pil.convert("RGBA")
    if base.mode != "RGBA":
        base = base.convert("RGBA")
    
    # Paste with alpha blending
    base.paste(overlay_pil, (x, y), overlay_pil)
    return base


def create_face_mask(image_path, face_bbox):
    """
    Create a binary mask for the face region.
    Returns: PIL Image mask (white for face, black for background)
    """
    img = cv2.imread(image_path)
    if img is None:
        raise Exception(f"Could not read image from {image_path}")
    
    mask = np.zeros((img.shape[0], img.shape[1]), dtype=np.uint8)
    x, y, w, h = face_bbox
    mask[y:y+h, x:x+w] = 255
    
    return Image.fromarray(mask)


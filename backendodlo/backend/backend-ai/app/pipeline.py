import os
from PIL import Image
from app.utils import extract_face_and_mask, overlay_images
from app.models.ip_adapter import preserve_face_with_ipadapter
from app.models.cartoon_gan import cartoonize_image
from app.models.tryon_diffusion import try_on_garment


def run_tryon_pipeline(user_image_path: str, garment_path: str, result_dir: str) -> str:
    """
    Main pipeline orchestrator:
    1. Extract face & mask
    2. Preserve real face while generating bitmoji body (IP-Adapter)
    3. Cartoonize body while keeping face region unchanged
    4. Virtual try-on of selected garment
    """
    os.makedirs(result_dir, exist_ok=True)
    
    # Step 1: Extract face & mask
    print("🔍 Step 1: Extracting face...")
    face, face_bbox = extract_face_and_mask(user_image_path)
    print(f"✅ Face detected at {face_bbox}")
    
    # Step 2: Preserve real face while asking model to produce bitmoji body (IP-Adapter)
    print("🎨 Step 2: Preserving face with IP-Adapter...")
    preserved = preserve_face_with_ipadapter(user_image_path, face)
    preserved_path = os.path.join(result_dir, "step1_face_preserved.png")
    preserved.save(preserved_path)
    print(f"✅ Face preserved: {preserved_path}")
    
    # Step 3: Cartoonize body (CartoonGAN) while keeping face region unchanged
    print("🎭 Step 3: Cartoonizing body...")
    cartoon = cartoonize_image(preserved_path, face_bbox)
    cartoon_path = os.path.join(result_dir, "step2_cartoon_body.png")
    cartoon.save(cartoon_path)
    print(f"✅ Body cartoonized: {cartoon_path}")
    
    # Step 4: Virtual try-on of selected garment using TryOnDiffusion or VITON
    print("👗 Step 4: Applying virtual try-on...")
    final = try_on_garment(cartoon_path, garment_path)
    
    # Generate final output path
    base_name = os.path.splitext(os.path.basename(user_image_path))[0]
    final_path = os.path.join(result_dir, f"final_tryon_{base_name}.png")
    final.save(final_path)
    print(f"✅ Final result: {final_path}")
    
    return final_path


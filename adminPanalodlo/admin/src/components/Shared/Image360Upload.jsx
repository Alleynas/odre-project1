import { useState, useRef } from "react";
import { UploadCloud, X, Image as ImageIcon } from "lucide-react";

const Image360Upload = ({ productId, onUploadComplete }) => {
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        
        if (selectedFiles.length < 8) {
            alert("⚠️ Please select at least 8 images for smooth 360° rotation");
            return;
        }

        if (selectedFiles.length > 36) {
            alert("⚠️ Maximum 36 images allowed");
            return;
        }

        const fileObjects = selectedFiles.map((file, index) => ({
            file,
            name: `360-${index + 1}.jpg`,
            url: URL.createObjectURL(file),
        }));

        setFiles(fileObjects);
    };

    const handleRemoveFile = (index) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const handleUpload = async () => {
        if (files.length === 0) return;

        setUploading(true);
        try {
            const formData = new FormData();
            files.forEach(f => formData.append('images360', f.file));

            const response = await fetch(
                `http://localhost:8080/api/product/admin/${productId}/upload-360`,
                {
                    method: 'POST',
                    body: formData,
                    credentials: 'include'
                }
            );

            const data = await response.json();

            if (data.success) {
                alert("✅ 360° images uploaded successfully!");
                if (onUploadComplete) onUploadComplete(data.images360);
                setFiles([]);
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert("❌ Upload failed");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="border-2 border-dashed border-purple-300 rounded-xl p-6 bg-purple-50">
            <h3 className="text-lg font-bold text-purple-800 mb-4 flex items-center gap-2">
                <span className="text-2xl">🔄</span>
                360° Product Images
            </h3>

            <div
                className="border-2 border-dashed border-purple-400 rounded-lg p-8 text-center cursor-pointer hover:border-purple-600 hover:bg-purple-100 transition-all"
                onClick={() => fileInputRef.current?.click()}
            >
                <UploadCloud className="w-16 h-16 mx-auto text-purple-500 mb-3" />
                <p className="text-sm text-purple-700 font-medium">
                    Select 8-36 images for 360° view
                </p>
                <p className="text-xs text-purple-600 mt-2">
                    📸 More images = smoother rotation
                </p>
                <input
                    type="file"
                    multiple
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*"
                />
            </div>

            {files.length > 0 && (
                <div className="mt-6">
                    <p className="text-sm font-medium text-purple-700 mb-3">
                        {files.length} images selected
                    </p>
                    <div className="grid grid-cols-6 gap-2 max-h-64 overflow-y-auto">
                        {files.map((file, index) => (
                            <div key={index} className="relative group">
                                <img
                                    src={file.url}
                                    alt={file.name}
                                    className="w-full h-20 object-cover rounded border-2 border-purple-200"
                                />
                                <button
                                    type="button"
                                    onClick={() => handleRemoveFile(index)}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <X size={12} />
                                </button>
                                <span className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs text-center py-1">
                                    #{index + 1}
                                </span>
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={handleUpload}
                        disabled={uploading}
                        className="mt-4 w-full bg-purple-600 text-white py-3 rounded-lg font-bold hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {uploading ? "Uploading..." : `Upload ${files.length} Images`}
                    </button>
                </div>
            )}
        </div>
    );
};

export default Image360Upload;
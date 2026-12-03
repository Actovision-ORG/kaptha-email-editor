import React, { useState, useRef, DragEvent } from "react";
import { createPortal } from "react-dom";
import type { ImageUploadModalProps } from "../types";

export const ImageUploadModal: React.FC<ImageUploadModalProps> = ({
  onImageSelect,
  onClose,
  currentImageUrl = "",
}) => {
  const [activeTab, setActiveTab] = useState<"upload" | "url">("url");
  const [imageUrl, setImageUrl] = useState(currentImageUrl);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setUploadedImage(result);
      };
      reader.readAsDataURL(file);
    } else {
      alert("Please select a valid image file (jpg, png, gif)");
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleSubmit = () => {
    if (activeTab === "url" && imageUrl) {
      onImageSelect(imageUrl);
      onClose();
    } else if (activeTab === "upload" && uploadedImage) {
      onImageSelect(uploadedImage);
      onClose();
    } else {
      alert("Please provide an image URL or upload an image");
    }
  };

  return createPortal(
    <div className="imageUpload-modal" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal_header">
          <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "bold" }}>
            Select Image
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "24px",
              cursor: "pointer",
              color: "#6c757d",
              padding: "0",
              width: "30px",
              height: "30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
        </div>

        {/* Tabs */}
        {/* <div
          className="image_upload_tab"
        >
          <div className="image_upload_tab">
            <button
              onClick={() => setActiveTab("url")}
              className={`tab-btn ${activeTab === "url" ? "active" : ""}`}
            >
              🔗 Image URL
            </button>

            <button
              onClick={() => setActiveTab("upload")}
              className={`tab-btn ${activeTab === "upload" ? "active" : ""}`}
            >
              📤 Upload Image
            </button>
          </div>
        </div> */}

        {/* Content */}
        <div
          style={{
            padding: "20px",
            overflowY: "auto",
            flex: 1,
          }}
        >
          {activeTab === "url" ? (
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "bold",
                  color: "#495057",
                }}
              >
                Image URL
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="eb-input"
              />
              {imageUrl && (
                <div
                  className="eb-input"
                  style={{
                    marginTop: "20px",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 10px 0",
                      fontWeight: "bold",
                      color: "#495057",
                      fontSize: "14px",
                    }}
                  >
                    Preview:
                  </p>
                  <img
                    src={imageUrl}
                    alt="Preview"
                    style={{
                      maxWidth: "100%",
                      maxHeight: "300px",
                      display: "block",
                      margin: "0 auto",
                    }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div>
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`upload-dropzone ${isDragging ? "dragging" : ""}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <div style={{ fontSize: "48px", marginBottom: "10px" }}>📷</div>
                <p
                  style={{
                    margin: "0 0 10px 0",
                    fontSize: "16px",
                    color: "#495057",
                    fontWeight: "bold",
                  }}
                >
                  {isDragging ? "Drop image here" : "Drag & drop an image here"}
                </p>
                <p
                  style={{
                    margin: "0 0 15px 0",
                    fontSize: "14px",
                    color: "#6c757d",
                  }}
                >
                  or
                </p>
                <button
                  type="button"
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#007bff",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "bold",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                >
                  Choose File
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  style={{ display: "none" }}
                />
                <p
                  style={{
                    margin: "15px 0 0 0",
                    fontSize: "12px",
                    color: "#6c757d",
                  }}
                >
                  Supported formats: JPG, PNG, GIF
                </p>
              </div>

              {uploadedImage && (
                <div
                  style={{
                    marginTop: "20px",
                    border: "1px solid var(--eb-border-strong)",
                    borderRadius: "4px",
                    padding: "10px",
                    backgroundColor: "var(--eb-surface)",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 10px 0",
                      fontWeight: "bold",
                      color: "#495057",
                      fontSize: "14px",
                    }}
                  >
                    Preview:
                  </p>
                  <img
                    src={uploadedImage}
                    alt="Uploaded preview"
                    style={{
                      maxWidth: "100%",
                      maxHeight: "300px",
                      display: "block",
                      margin: "0 auto",
                    }}
                  />
                  <button
                    onClick={() => setUploadedImage(null)}
                    style={{
                      marginTop: "10px",
                      padding: "6px 12px",
                      backgroundColor: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                      fontSize: "12px",
                      width: "100%",
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "10px 20px",
            borderTop: "1px solid var(--eb-border-strong)",
            display: "flex",
            justifyContent: "flex-end",
            gap: "10px",
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: "10px 20px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            style={{
              padding: "10px 20px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "bold",
            }}
          >
            Insert Image
          </button>
        </div>
      </div>
    </div>,
    (document.body.querySelector(".eb-root") as HTMLElement) || document.body,
  );
};

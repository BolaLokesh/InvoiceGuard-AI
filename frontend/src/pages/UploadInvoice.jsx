
import { useRef, useState } from "react";
import {
  UploadCloud,
  FileText,
  Image,
  X,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

import Header from "../components/Header";
import { uploadInvoice } from "../services/invoiceService";
import { useNavigate } from "react-router-dom";

export default function UploadInvoice({ onMenuClick }) {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const inputRef = useRef(null);
  const navigate = useNavigate();

  const validateFile = (selected) => {
    setError("");
    setMessage("");

    if (!selected) return;

    const allowed = [
      "application/pdf",
      "image/png",
      "image/jpeg"
    ];

    if (!allowed.includes(selected.type)) {
      setError("Only PDF, PNG and JPG files are supported.");
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB.");
      return;
    }

    setFile(selected);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select an invoice first.");
      return;
    }

    try {
      setLoading(true);
      const invoice = await uploadInvoice(file);
      setMessage("Invoice uploaded successfully. AI extraction is pending.");
      setFile(null);

      setTimeout(() => {
        navigate(`/review/${invoice.id}`);
      }, 1200);
    } catch (err) {
      setError(err.message || "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header
        title="Upload Invoice"
        subtitle="Upload a supplier invoice for processing."
        onMenuClick={onMenuClick}
      />

      <section className="content-card upload-container">
        <div className="section-heading">
          <div>
            <h2>Upload your document</h2>
            <p>Choose an invoice from your computer.</p>
          </div>
        </div>

        <div
          className={`drop-zone ${dragging ? "dragging" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            validateFile(e.dataTransfer.files[0]);
          }}
          onClick={() => inputRef.current.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              inputRef.current.click();
            }
          }}
        >
          <div className="upload-icon">
            <UploadCloud size={38} />
          </div>

          <h3>Drag and drop your invoice here</h3>
          <p>or click to browse files</p>

          <span className="file-types">
            PDF, JPG, PNG · Maximum 10 MB
          </span>

          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            hidden
            onChange={(e) => validateFile(e.target.files[0])}
          />
        </div>

        {file && (
          <div className="selected-file">
            <FileText size={25} />
            <div>
              <strong>{file.name}</strong>
              <span>{(file.size / 1024).toFixed(1)} KB</span>
            </div>
            <button
              className="icon-button"
              onClick={() => setFile(null)}
              aria-label="Remove file"
            >
              <X size={19} />
            </button>
          </div>
        )}

        {error && (
          <div className="message error-message">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {message && (
          <div className="message success-message">
            <CheckCircle2 size={18} /> {message}
          </div>
        )}

        <div className="upload-actions">
          <button
            className="secondary-button"
            onClick={() => {
              setFile(null);
              setError("");
              setMessage("");
            }}
          >
            Cancel
          </button>

          <button
            className="primary-button"
            onClick={handleUpload}
            disabled={!file || loading}
          >
            {loading ? "Uploading..." : "Upload Invoice"}
          </button>
        </div>

        <div className="security-note">
          <Image size={19} />
          <span>
            Files are stored only as invoice metadata in this frontend demo.
            Secure document storage will be implemented in the backend.
          </span>
        </div>
      </section>
    </>
  );
}

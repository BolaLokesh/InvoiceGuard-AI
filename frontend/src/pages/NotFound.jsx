
import { useNavigate } from "react-router-dom";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="not-found">
      <FileQuestion size={65} />
      <h1>404 – Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <button
        className="primary-button"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={17} /> Back to Dashboard
      </button>
    </div>
  );
}

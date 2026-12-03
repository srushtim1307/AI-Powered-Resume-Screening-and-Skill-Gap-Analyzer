
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";
import { API_URL, getFriendlyApiError, isReadOnlyDemoUser } from "../../config";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_RESUME_CHARS = 50000;

export default function ResumeUpload() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [demoMode, setDemoMode] = useState(false);
  const isReadOnlyDemo = isReadOnlyDemoUser();

  useEffect(() => {
    fetch(`${API_URL}/auth/demo-config`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.demo_mode) setDemoMode(true);
      })
      .catch(() => {});
  }, []);

  async function extractText(selectedFile) {
    const name = selectedFile.name.toLowerCase();
    const buffer = await selectedFile.arrayBuffer();

    if (name.endsWith(".pdf")) {
      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
      }).promise;

      const pages = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        pages.push(content.items.map((item) => item.str).join(" "));
      }

      return pages.join("\n");
    }

    if (name.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ arrayBuffer: buffer });
      return result.value;
    }

    throw new Error("Please upload a PDF or DOCX resume.");
  }

  async function handleAnalyze() {
    if (!file) {
      setError("Please select your resume first.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError("Resume file exceeds the 5 MB upload limit.");
      return;
    }

    const token = sessionStorage.getItem("access_token");
    if (!token) {
      setError("Session expired. Please log in again.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const resumeText = await extractText(file);

      if (resumeText.trim().length < 30) {
        throw new Error(
          "We couldn't extract enough text. Please try a text-based PDF or DOCX."
        );
      }

      if (resumeText.length > MAX_RESUME_CHARS) {
        throw new Error(
          `Extracted resume text exceeds the ${MAX_RESUME_CHARS.toLocaleString()}-character limit.`
        );
      }

      const response = await fetch(`${API_URL}/predict-role`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ resume_text: resumeText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Resume analysis failed.");
      }

      const currentUser = JSON.parse(sessionStorage.getItem("resumeai_user") || "null");
      const analysis = {
        userId: currentUser?.id,
        filename: file.name,
        resumeText,
        predictedRole: data.predicted_role,
        confidence: data.confidence,
      };

const saveResponse = await fetch(`${API_URL}/resumes/save`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({
    filename: file.name,
    resume_text: resumeText,
    predicted_role: data.predicted_role,
  }),
});

const savedResume = await saveResponse.json();

if (!saveResponse.ok) {
  throw new Error(savedResume.detail || "Failed to save resume.");
}

analysis.resumeId = savedResume.resume_id;

      // Store analysis in sessionStorage
      sessionStorage.setItem("resumeai_analysis", JSON.stringify(analysis));

      // Extract name from resume text (first line starting with "Name:")


      navigate("/applicant/analysis/results", {
  state: analysis,
});
    } catch (err) {
      setError(getFriendlyApiError(err, "Something went wrong while analyzing your resume."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl p-6">
      <h1 className="mb-2 text-2xl font-bold">Upload Your Resume</h1>
      <p className="mb-4 text-gray-600">
        Upload a PDF or DOCX file (up to 5 MB) to analyze your resume using ResumeAI.
      </p>

      {demoMode && (
        <div className="mb-5 rounded-xl border border-primary/25 bg-primary-container/10 p-3.5 text-xs text-on-surface-variant">
          <strong className="text-primary">Portfolio Demo Privacy Notice:</strong> Please upload fictional or anonymized sample resumes only—do not upload sensitive personal information such as phone numbers, home addresses, or government IDs.
        </div>
      )}

      <label className="flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-gray-300 p-10 text-center hover:border-pink-400">
        <span className="mb-2 text-lg font-semibold">
          {file ? file.name : "Choose your resume"}
        </span>
        <span className="text-sm text-gray-500">
          PDF or DOCX, text-based documents
        </span>
        <input
          className="mt-4 block max-w-full"
          type="file"
          accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={(event) => {
            setFile(event.target.files?.[0] || null);
            setError("");
          }}
        />
      </label>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={handleAnalyze}
        disabled={!file || loading || isReadOnlyDemo}
        className="mt-6 w-full rounded-lg bg-pink-500 px-5 py-3 font-semibold text-white hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isReadOnlyDemo
          ? "Read-Only Demo (Register Account to Save Resumes)"
          : loading
          ? "Analyzing Resume..."
          : "Analyze Resume"}
      </button>
    </div>
  );
}

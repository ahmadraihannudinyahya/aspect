"use client";
import { useState, useCallback, useEffect } from 'react';

export default function AspectApp() {
  const [apiKey, setApiKey] = useState('');
  const [models, setModels] = useState<any[]>([]);
  const [selectedModel, setSelectedModel] = useState('models/gemini-1.5-flash');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const fetchModels = async () => {
    if (apiKey.length < 10) return; // Minimal karakter API key
    try {
      const res = await fetch('/api/models', {
        headers: { 'x-gemini-key': apiKey }
      });
      const data = await res.json();
      if (data.models) {
        setModels(data.models);
        // Default ke flash jika tersedia
        const flash = data.models.find((m: any) => m.name.includes('flash'));
        if (flash) setSelectedModel(flash.name);
      }
    } catch (err) {
      console.error("Gagal mengambil model");
    }
  };

  // Trigger fetch models ketika API key selesai diketik (debounce sederhana)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (apiKey) fetchModels();
    }, 1000);
    return () => clearTimeout(timer);
  }, [apiKey]);

  // Handle file selection and generate preview URL
  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file)); // Create a URL for image preview
      setError(''); // Clear previous errors
      setResult(''); // Clear previous results
    } else {
      setSelectedFile(null);
      setPreviewUrl(null);
    }
  }, []);

  // Handle the transformation process when 'Send' is clicked
  const handleSend = async () => {
    if (!apiKey) {
      setError("Please provide your Gemini API Key.");
      return;
    }
    if (!selectedFile) {
      setError("Please select an image to transform.");
      return;
    }

    setLoading(true);
    setError('');
    setResult(''); // Clear previous results before new transformation


    const formData = new FormData();
    formData.append('image', selectedFile!);
    formData.append('modelName', selectedModel);

    try {
      const response = await fetch('/api/transform', {
        method: 'POST',
        headers: { 'x-gemini-key': apiKey },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setResult(data.description);
    } catch (err: any) {
      console.error("Transformation failed:", err);
      setError(`Transformation failed: ${err.message || 'Unknown error'}. Please check your API key and try again.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center p-8">
      {/* Header */}
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tighter mb-2">ASPECT</h1>
        <p className="text-zinc-400">Transform photos into cartoon vision with Gemini AI.</p>
      </header>

      {/* API Key Input Section */}
      <section className="w-full max-w-md mb-8 space-y-4">
        {/* Input API Key */}
        <div>
          <label className="block text-sm font-medium mb-2 text-zinc-300">Gemini API Key</label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Paste your key..."
          />
        </div>

        {/* Dropdown Model (Hanya muncul jika model berhasil di-fetch) */}
        {models.length > 0 && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-500">
            <label className="block text-sm font-medium mb-2 text-zinc-300">Select AI Model</label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
            >
              {models.map((m) => (
                <option key={m.name} value={m.name}>
                  {m.displayName}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      {/* Upload & Preview Section */}
      <section className="w-full max-w-md mb-8">
        <div className="border-2 border-dashed border-zinc-800 rounded-2xl p-6 text-center hover:border-zinc-600 transition">
          <input
            type="file"
            id="imageUpload"
            className="hidden"
            onChange={handleFileChange}
            accept="image/*"
          />
          <label htmlFor="imageUpload" className="cursor-pointer block">
            <div className="text-5xl mb-4">🖼️</div>
            <p className="font-semibold text-zinc-300">Drag photo or click to upload</p>
          </label>

          {previewUrl && (
            <div className="mt-6">
              <h3 className="text-sm font-medium mb-2 text-zinc-400">Image Preview:</h3>
              <img src={previewUrl} alt="Preview" className="max-w-full h-auto rounded-lg mx-auto border border-zinc-700 shadow-lg" />
            </div>
          )}
        </div>
      </section>

      {/* Send Button */}
      <button
        onClick={handleSend}
        disabled={loading || !apiKey || !selectedFile}
        className={`w-full max-w-md py-3 px-6 rounded-lg font-bold text-lg transition-all 
          ${loading || !apiKey || !selectedFile
            ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg'
          }`}
      >
        {loading ? "Processing Aspect..." : "Transform with Gemini"}
      </button>

      {/* Error Display */}
      {error && (
        <section className="mt-8 w-full max-w-md bg-red-900 bg-opacity-30 border border-red-700 text-red-300 p-4 rounded-xl">
          <p className="font-medium">Error:</p>
          <p className="text-sm">{error}</p>
        </section>
      )}

      {/* Result Display */}
      {result && (
        <section className="mt-12 w-full max-w-2xl bg-zinc-900 p-6 rounded-xl border border-zinc-800">
          <h3 className="text-blue-400 font-bold mb-2">Gemini Aspect Analysis:</h3>
          <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{result}</p>
        </section>
      )}
    </div>
  );
}
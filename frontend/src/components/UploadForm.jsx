import { useState } from 'react';
import axios from 'axios';
import PredictionResult from './PredictionResult';

function UploadForm() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      setError('Please select an image first.');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    try {
      setLoading(true);
      setError(null);

      const response = await axios.post(
        'http://127.0.0.1:8000/api/predict/',
        formData
      );

      setResult(response.data);
    } catch (err) {
      const message =
        err?.response?.data?.error || err?.message || 'Upload failed.';
      setResult(null);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setFile(selected);
    if (selected) setPreview(URL.createObjectURL(selected));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-300 via-purple-300 to-pink-300">

      <div className="backdrop-blur-lg bg-white/30 border border-white/40 p-8 rounded-3xl shadow-2xl w-[380px] text-center transition-all duration-300 hover:scale-105">

        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          ✨ handwritten digit recognition
        </h1>

        <p className="text-gray-700 mb-5">
          Upload handwritten digit (0–9)
        </p>

        <input
          type="file"
          onChange={handleFileChange}
          className="mb-4 block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-500 file:text-white hover:file:bg-indigo-600"
        />

        {preview && (
          <img
            src={preview}
            alt="preview"
            className="w-32 h-32 mx-auto rounded-xl border shadow mb-3"
          />
        )}

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="w-full bg-indigo-500 text-white py-2 rounded-lg font-semibold hover:bg-indigo-600 transition-all duration-300 disabled:bg-gray-400"
        >
          {loading ? '⏳ Predicting...' : '🚀 Predict Digit'}
        </button>

        {error && (
          <p className="text-red-500 mt-3 text-sm">{error}</p>
        )}

        {result && (
          <div className="mt-5 animate-fade-in">
            <PredictionResult result={result} />
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadForm;
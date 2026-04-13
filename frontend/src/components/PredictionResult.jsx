function PredictionResult({ result }) {
  const digit = result.predicted_digit;
  const probs = result.probabilities[0];

  const maxProb = Math.max(...probs) * 100;

  return (
    <div className="bg-white/60 backdrop-blur-md p-4 rounded-xl shadow mt-3">

      <h2 className="text-xl font-bold text-gray-800 mb-2">
        🎯 Prediction: {digit}
      </h2>

      <p className="text-gray-600 mb-2">
        Confidence: {maxProb.toFixed(2)}%
      </p>

      {/* Progress bar */}
      <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
        <div
          className="bg-green-500 h-3 rounded-full transition-all duration-500"
          style={{ width: `${maxProb}%` }}
        ></div>
      </div>

      {/* Probabilities */}
      <div className="grid grid-cols-5 gap-2 text-sm">
        {probs.map((p, i) => (
          <div
            key={i}
            className={`p-2 rounded ${
              i === digit ? 'bg-green-400 text-white' : 'bg-gray-200'
            }`}
          >
            {i}: {(p * 100).toFixed(1)}%
          </div>
        ))}
      </div>
    </div>
  );
}

export default PredictionResult;

import React from 'react';
import type { AnalysisResult } from '../types';

interface AnalysisDisplayProps {
  result: AnalysisResult;
  onReset: () => void;
}

const getProbabilityColor = (probability: number) => {
  if (probability < 30) return 'text-green-400';
  if (probability < 70) return 'text-yellow-400';
  return 'text-red-400';
};

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ result, onReset }) => {
  const probabilityColor = getProbabilityColor(result.probability);

  return (
    <div className="flex flex-col items-center text-center space-y-6 animate-fade-in">
      <div>
        <h2 className="text-lg font-medium text-gray-400">Probabilité de génération par IA</h2>
        <p className={`text-7xl font-bold my-2 ${probabilityColor}`}>
          {result.probability}%
        </p>
        <p className="text-xl font-semibold text-indigo-300">{result.verdict}</p>
      </div>

      <div className="w-full p-4 bg-gray-900/50 rounded-lg border border-gray-700 text-left">
        <h3 className="font-semibold text-gray-200 mb-2">Analyse Détaillée :</h3>
        <p className="text-gray-400 whitespace-pre-wrap">{result.reasoning}</p>
      </div>
      
      <button
        onClick={onReset}
        className="w-full py-3 px-6 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-gray-500 transition-colors duration-300"
      >
        Analyser une autre vidéo
      </button>
    </div>
  );
};

export default AnalysisDisplay;

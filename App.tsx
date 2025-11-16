
import React, { useState, useCallback, useRef } from 'react';
import { analyzeVideoFrames } from './services/geminiService';
import type { AnalysisResult } from './types';
import VideoUploader from './components/VideoUploader';
import AnalysisDisplay from './components/AnalysisDisplay';
import Loader from './components/Loader';
import { extractFramesFromVideo } from './utils/videoUtils';

const App: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleFileChange = useCallback((file: File) => {
    setVideoFile(file);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setAnalysisResult(null);
    setError(null);
  }, []);

  const handleAnalyze = async () => {
    if (!videoRef.current || !videoFile) return;
    
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const frames = await extractFramesFromVideo(videoRef.current, 5);
      const result = await analyzeVideoFrames(frames);
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setError("Une erreur est survenue lors de l'analyse. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    setVideoFile(null);
    setVideoUrl(null);
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4 selection:bg-indigo-500 selection:text-white">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
            Détecteur de Vidéo IA
          </h1>
          <p className="text-gray-400 mt-2">
            Téléchargez une vidéo pour déterminer si elle a été générée par une IA.
          </p>
        </header>
        <main className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-2xl shadow-indigo-900/20 p-6 md:p-8 border border-gray-700">
          {isLoading ? (
            <Loader />
          ) : analysisResult ? (
            <AnalysisDisplay result={analysisResult} onReset={handleReset} />
          ) : (
            <VideoUploader 
              videoFile={videoFile}
              videoUrl={videoUrl}
              videoRef={videoRef}
              onFileChange={handleFileChange}
              onAnalyze={handleAnalyze}
            />
          )}
          {error && <p className="text-red-400 text-center mt-4">{error}</p>}
        </main>
        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>Propulsé par l'API Gemini de Google.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;

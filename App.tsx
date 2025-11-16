import React, { useState, useCallback, useRef } from 'react';
import { analyzeVideoFrames, analyzeImage } from './services/geminiService';
import type { AnalysisResult } from './types';
import FileUploader from './components/FileUploader';
import AnalysisDisplay from './components/AnalysisDisplay';
import Loader from './components/Loader';
import { extractFramesFromVideo, fileToBase64, urlToBase64 } from './utils/videoUtils';

type Mode = 'video' | 'image' | 'url';

const App: React.FC = () => {
  const [mode, setMode] = useState<Mode>('video');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [textUrl, setTextUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleReset = useCallback(() => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl(null);
    setTextUrl('');
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
  }, [previewUrl]);

  const handleModeChange = useCallback((newMode: Mode) => {
    if (mode === newMode) return;
    handleReset();
    setMode(newMode);
  }, [mode, handleReset]);

  const handleFileChange = useCallback((selectedFile: File) => {
    handleReset();
    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
  }, [handleReset]);
  
  const handleUrlChange = (url: string) => {
    setTextUrl(url);
    setError(null);
    // Basic check to see if it's likely an image URL for preview
    if (url.match(/\.(jpeg|jpg|gif|png|webp|svg)$/i) != null) {
        setPreviewUrl(url);
    } else {
        setPreviewUrl(null);
    }
  };

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      let result: AnalysisResult | null = null;
      if (mode === 'video' && videoRef.current && file) {
        const frames = await extractFramesFromVideo(videoRef.current, 5);
        result = await analyzeVideoFrames(frames);
      } else if (mode === 'image' && file) {
        const base64Data = await fileToBase64(file);
        result = await analyzeImage(base64Data);
      } else if (mode === 'url' && textUrl) {
        const base64Data = await urlToBase64(textUrl);
        result = await analyzeImage(base64Data);
      } else {
        throw new Error("Aucun contenu à analyser.");
      }
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : "Une erreur est survenue.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  
  const isAnalyzeDisabled = () => {
    if (isLoading) return true;
    if (mode === 'video' || mode === 'image') return !file;
    if (mode === 'url') return !textUrl.trim();
    return true;
  };

  const getButtonText = () => {
    switch(mode) {
      case 'video': return 'Analyser la Vidéo';
      case 'image': return "Analyser l'Image";
      case 'url': return "Analyser l'URL";
      default: return 'Analyser';
    }
  };

  const TabButton: React.FC<{
    buttonMode: Mode,
    children: React.ReactNode
  }> = ({ buttonMode, children }) => (
    <button
      onClick={() => handleModeChange(buttonMode)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 ${
        mode === buttonMode
          ? 'bg-indigo-600 text-white'
          : 'text-gray-400 hover:bg-gray-700/50 hover:text-gray-200'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4 selection:bg-indigo-500 selection:text-white">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
            Détecteur de Média IA
          </h1>
          <p className="text-gray-400 mt-2">
            Analysez une vidéo, une image ou une URL pour déterminer si elle a été générée par une IA.
          </p>
        </header>
        <main className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-2xl shadow-indigo-900/20 p-6 md:p-8 border border-gray-700">
          {isLoading ? (
            <Loader />
          ) : analysisResult ? (
            <AnalysisDisplay result={analysisResult} onReset={handleReset} />
          ) : (
            <div className="flex flex-col space-y-6">
              <div className="flex justify-center p-1 space-x-2 bg-gray-900/60 rounded-lg">
                  <TabButton buttonMode="video">Vidéo</TabButton>
                  <TabButton buttonMode="image">Image</TabButton>
                  <TabButton buttonMode="url">URL</TabButton>
              </div>

              { (mode === 'video' || mode === 'image') && (
                  <FileUploader
                      onFileChange={handleFileChange}
                      mode={mode}
                  />
              )}
              
              { mode === 'url' && (
                  <input
                      type="url"
                      value={textUrl}
                      onChange={(e) => handleUrlChange(e.target.value)}
                      placeholder="https://exemple.com/image.jpg"
                      className="w-full px-4 py-3 bg-gray-900/70 border border-gray-600 rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
              )}

              {previewUrl && mode === 'video' && (
                 <video ref={videoRef} src={previewUrl} controls className="w-full rounded-lg max-h-80" crossOrigin="anonymous" />
              )}

              {previewUrl && (mode === 'image' || mode === 'url') && (
                  <div className="flex justify-center bg-gray-900/30 p-2 rounded-lg">
                     <img src={previewUrl} alt="Aperçu" className="max-h-80 rounded-md object-contain" onError={() => setError("L'URL de l'image est invalide ou inaccessible.")}/>
                  </div>
              )}
              
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzeDisabled()}
                className="w-full py-3 px-6 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 transition-all duration-300"
              >
                {getButtonText()}
              </button>
            </div>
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

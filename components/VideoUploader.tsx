
import React, { useCallback } from 'react';

interface VideoUploaderProps {
  videoFile: File | null;
  videoUrl: string | null;
  videoRef: React.RefObject<HTMLVideoElement>;
  onFileChange: (file: File) => void;
  onAnalyze: () => void;
}

const VideoUploader: React.FC<VideoUploaderProps> = ({ 
  videoFile,
  videoUrl,
  videoRef,
  onFileChange,
  onAnalyze 
}) => {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/')) {
        onFileChange(file);
      }
    }
  }, [onFileChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileChange(e.target.files[0]);
    }
  };

  const handleUploadClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      {!videoUrl ? (
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={handleUploadClick}
          className="w-full h-64 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 hover:bg-gray-800 transition-colors duration-300"
        >
          <input
            type="file"
            ref={inputRef}
            onChange={handleInputChange}
            accept="video/*"
            className="hidden"
          />
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <p className="mt-2 text-gray-400">Glissez-déposez une vidéo ici</p>
          <p className="text-sm text-gray-500">ou cliquez pour sélectionner</p>
        </div>
      ) : (
        <div className="w-full">
          <video 
            ref={videoRef}
            src={videoUrl}
            controls
            className="w-full rounded-lg max-h-96"
            crossOrigin="anonymous" // Important for canvas operations
          />
        </div>
      )}
      <button
        onClick={onAnalyze}
        disabled={!videoFile}
        className="w-full py-3 px-6 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 transition-all duration-300"
      >
        Analyser la Vidéo
      </button>
    </div>
  );
};

export default VideoUploader;

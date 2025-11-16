import React, { useCallback, useRef } from 'react';

interface FileUploaderProps {
  onFileChange: (file: File) => void;
  mode: 'video' | 'image';
}

const FileUploader: React.FC<FileUploaderProps> = ({ 
  onFileChange,
  mode
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const fileType = mode === 'video' ? 'video/' : 'image/';
      if (file.type.startsWith(fileType)) {
        onFileChange(file);
      }
    }
  }, [onFileChange, mode]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileChange(e.target.files[0]);
    }
  };

  const handleUploadClick = () => {
    inputRef.current?.click();
  };
  
  const acceptType = mode === 'video' ? 'video/*' : 'image/*';
  const primaryText = mode === 'video' ? 'Glissez-déposez une vidéo ici' : 'Glissez-déposez une image ici';


  return (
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
        accept={acceptType}
        className="hidden"
      />
      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>
      <p className="mt-2 text-gray-400">{primaryText}</p>
      <p className="text-sm text-gray-500">ou cliquez pour sélectionner</p>
    </div>
  );
};

export default FileUploader;

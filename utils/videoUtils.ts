export const extractFramesFromVideo = (
  videoElement: HTMLVideoElement,
  frameCount: number
): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const frames: string[] = [];

    if (!context) {
      return reject(new Error('Could not get canvas context.'));
    }

    const onLoadedData = () => {
      canvas.width = videoElement.videoWidth;
      canvas.height = videoElement.videoHeight;
      const duration = videoElement.duration;
      if (duration <= 0) {
        // Handle cases where duration is not available
        reject(new Error('Video duration is invalid or not available.'));
        return;
      }
      const interval = duration / frameCount;
      let currentTime = 0;
      let framesExtracted = 0;

      const onSeeked = () => {
        context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
        const base64Data = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
        frames.push(base64Data);
        framesExtracted++;

        if (framesExtracted < frameCount) {
          currentTime += interval;
          if (currentTime <= duration) {
            videoElement.currentTime = currentTime;
          } else {
            cleanupAndResolve();
          }
        } else {
          cleanupAndResolve();
        }
      }
      
      const cleanupAndResolve = () => {
        videoElement.removeEventListener('loadeddata', onLoadedData);
        videoElement.removeEventListener('seeked', onSeeked);
        resolve(frames);
      }

      videoElement.addEventListener('seeked', onSeeked);
      videoElement.currentTime = currentTime; // Start seeking
    }

    videoElement.addEventListener('loadeddata', onLoadedData);
    videoElement.addEventListener('error', () => reject(new Error('Error loading video file.')));

    // Preload metadata to ensure duration is available
    if (videoElement.readyState >= 1) {
        onLoadedData();
    } else {
        videoElement.load();
    }
  });
};


export const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // remove "data:image/jpeg;base64," prefix
        resolve(result.split(',')[1]);
      };
      reader.onerror = error => reject(error);
    });
};

export const urlToBase64 = async (url: string): Promise<string> => {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status} ${response.statusText}`);
    }
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result.split(',')[1]);
        } else {
          reject(new Error('Failed to read blob as string.'));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.error("Failed to fetch or convert URL to base64", e);
    throw new Error("Impossible de charger l'image depuis l'URL. Cela peut être dû à des restrictions CORS. Essayez de télécharger l'image et de l'envoyer directement.");
  }
};

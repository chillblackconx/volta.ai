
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

    videoElement.addEventListener('loadeddata', onLoadedData);
    videoElement.load();

    function onLoadedData() {
      canvas.width = videoElement.videoWidth;
      canvas.height = videoElement.videoHeight;
      const duration = videoElement.duration;
      const interval = duration / frameCount;
      let currentTime = 0;
      let framesExtracted = 0;

      videoElement.addEventListener('seeked', onSeeked);

      // Start seeking to the first frame
      videoElement.currentTime = currentTime;

      function onSeeked() {
        context!.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
        // a base64 string without the "data:image/jpeg;base64," prefix
        const base64Data = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
        frames.push(base64Data);
        framesExtracted++;

        if (framesExtracted < frameCount) {
          currentTime += interval;
          if (currentTime <= duration) {
            videoElement.currentTime = currentTime;
          } else {
            // End of video reached before extracting all frames
            cleanupAndResolve();
          }
        } else {
          cleanupAndResolve();
        }
      }
      
      function cleanupAndResolve() {
        videoElement.removeEventListener('loadeddata', onLoadedData);
        videoElement.removeEventListener('seeked', onSeeked);
        resolve(frames);
      }
    }

    videoElement.addEventListener('error', (e) => {
        reject(new Error('Error loading video file.'));
    });
  });
};

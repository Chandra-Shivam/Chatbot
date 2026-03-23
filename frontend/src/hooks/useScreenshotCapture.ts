import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useConversationStore } from '../stores/conversationStore';
import apiClient from '../api/client';

/**
 * Hook for capturing screen content, OCR processing, and generating AI replies.
 * Uses Screen Capture API (getDisplayMedia) with file-upload fallback.
 * Image is never stored — processed in memory and discarded.
 */
export function useScreenshotCapture(conversationId: string | null) {
  const [isCapturing, setIsCapturing] = useState(false);
  const queryClient = useQueryClient();

  const uploadAndProcess = useCallback(async (blob: Blob) => {
    if (!conversationId) return;
    setIsCapturing(true);
    try {
      const formData = new FormData();
      formData.append('file', blob, 'screenshot.png');
      const { data } = await apiClient.post(
        `/conversations/${conversationId}/screenshot`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );

      if (data.message) {
        // Refresh messages and suggestions to show the new incoming message + AI replies
        queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
        queryClient.invalidateQueries({ queryKey: ['suggestions', conversationId] });
      }
    } catch (err) {
      console.error('Screenshot processing failed:', err);
    } finally {
      setIsCapturing(false);
    }
  }, [conversationId, queryClient]);

  const capture = useCallback(async () => {
    if (!conversationId || isCapturing) return;

    // Try Screen Capture API first
    if (navigator.mediaDevices?.getDisplayMedia) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: { displaySurface: 'monitor' } as any,
        });

        // Grab a single frame from the stream
        const track = stream.getVideoTracks()[0];
        const canvas = document.createElement('canvas');
        const video = document.createElement('video');
        video.srcObject = stream;
        video.muted = true;

        await new Promise<void>((resolve) => {
          video.onloadedmetadata = () => {
            video.play();
            resolve();
          };
        });

        // Wait a frame for the video to render
        await new Promise((r) => requestAnimationFrame(r));

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')!.drawImage(video, 0, 0);

        // Stop all tracks immediately (no continuous capture)
        stream.getTracks().forEach((t) => t.stop());

        // Convert canvas to blob and process
        const blob = await new Promise<Blob>((resolve) =>
          canvas.toBlob((b) => resolve(b!), 'image/png'),
        );
        await uploadAndProcess(blob);
        return;
      } catch (err) {
        // User cancelled or API not available — fall through to file picker
        if ((err as Error).name === 'NotAllowedError') return;
      }
    }

    // Fallback: file picker
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) await uploadAndProcess(file);
    };
    input.click();
  }, [conversationId, isCapturing, uploadAndProcess]);

  return { capture, isCapturing };
}

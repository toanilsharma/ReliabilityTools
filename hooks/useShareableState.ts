import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

function encodeUtf8Base64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeUtf8Base64(base64: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * A hook to sync component state with the URL for shareable links.
 * Automatically serializes state into a UTF-8 safe Base64 encoded 'share' URL parameter.
 * If the 'share' parameter exists on mount, it deserializes and returns it to hydrate the app.
 *
 * @param initialState - The default state if no share parameter is present.
 * @returns [state, setState, shareUrl]
 */
export function useShareableState<T>(initialState: T): [T, (newState: T | ((prevState: T) => T)) => void, string] {
  const [searchParams, setSearchParams] = useSearchParams();
  const [state, setState] = useState<T>(() => {
    const shareParam = searchParams.get('share');
    if (shareParam) {
      try {
        const decodedString = decodeUtf8Base64(shareParam);
        const parsedState = JSON.parse(decodedString);
        return parsedState as T;
      } catch (error) {
        console.error('Failed to parse shareable state from URL:', error);
        return initialState;
      }
    }
    return initialState;
  });

  const [shareUrl, setShareUrl] = useState<string>('');

  useEffect(() => {
    try {
      const jsonString = JSON.stringify(state);
      const encodedString = encodeUtf8Base64(jsonString);
      
      // Construct the full URL for sharing
      const currentUrl = new URL(window.location.href);
      currentUrl.searchParams.set('share', encodedString);
      setShareUrl(currentUrl.toString());
    } catch (error) {
      console.error('Failed to encode shareable state:', error);
      setShareUrl(typeof window !== 'undefined' ? window.location.href : '');
    }
  }, [state]);

  return [state, setState, shareUrl];
}

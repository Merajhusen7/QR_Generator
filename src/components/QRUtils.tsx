'use client';

import { useState, useEffect } from 'react';

export interface QRHistory {
  id: string;
  url: string;
  timestamp: number;
  options: QROptions;
}

export interface QROptions {
  data: string;
  width: number;
  height: number;
  margin: number;
  qrOptions: {
    errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  };
  imageOptions: {
    hideBackgroundDots: boolean;
    imageSize: number;
    margin: number;
  };
  dotsOptions: {
    color: string;
    type: 'rounded' | 'dots' | 'classy' | 'classy-rounded' | 'square' | 'extra-rounded';
  };
  backgroundOptions: {
    color: string;
  };
  cornersSquareOptions: {
    color: string;
    type: 'dot' | 'square' | 'extra-rounded';
  };
  cornersDotOptions: {
    color: string;
    type: 'dot' | 'square';
  };
}

export const useQRHistory = () => {
  const [history, setHistory] = useState<QRHistory[]>([]);

  useEffect(() => {
    // Load history from localStorage on component mount
    const savedHistory = localStorage.getItem('qr-history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (error) {
        console.error('Error loading QR history:', error);
      }
    }
  }, []);

  const saveToHistory = (url: string, options: QROptions) => {
    const newEntry: QRHistory = {
      id: Date.now().toString(),
      url,
      timestamp: Date.now(),
      options: { ...options },
    };

    const updatedHistory = [newEntry, ...history.slice(0, 9)]; // Keep only last 10 entries
    setHistory(updatedHistory);
    localStorage.setItem('qr-history', JSON.stringify(updatedHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('qr-history');
  };

  const loadFromHistory = (entry: QRHistory) => {
    return {
      url: entry.url,
      options: entry.options,
    };
  };

  return {
    history,
    saveToHistory,
    clearHistory,
    loadFromHistory,
  };
};

export const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
};

export const shareQRCode = async (url: string) => {
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'QR Code',
        text: `Check out this QR code: ${url}`,
        url: url,
      });
      return true;
    } catch (error) {
      console.error('Error sharing:', error);
      return false;
    }
  } else {
    // Fallback to copying to clipboard
    return await copyToClipboard(url);
  }
};
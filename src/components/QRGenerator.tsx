'use client';

import React, { useState, useEffect, useRef } from 'react';
import QRCodeStyling from 'qr-code-styling';
import { Download, Upload, Palette, Settings, Moon, Sun, History, Share, Copy, Trash2 } from 'lucide-react';
import { useQRHistory, copyToClipboard, shareQRCode, QRHistory } from './QRUtils';

interface QROptions {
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

const QRGenerator: React.FC = () => {
  const [url, setUrl] = useState('https://github.com');
  const [qrCode, setQrCode] = useState<QRCodeStyling | null>(null);
  const [logo, setLogo] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { history, saveToHistory, clearHistory, loadFromHistory } = useQRHistory();

  const [options, setOptions] = useState<QROptions>({
    data: url,
    width: 300,
    height: 300,
    margin: 10,
    qrOptions: {
      errorCorrectionLevel: 'M',
    },
    imageOptions: {
      hideBackgroundDots: true,
      imageSize: 0.4,
      margin: 10,
    },
    dotsOptions: {
      color: '#000000',
      type: 'rounded',
    },
    backgroundOptions: {
      color: '#ffffff',
    },
    cornersSquareOptions: {
      color: '#000000',
      type: 'extra-rounded',
    },
    cornersDotOptions: {
      color: '#000000',
      type: 'dot',
    },
  });

  useEffect(() => {
    const qr = new QRCodeStyling({
      ...options,
      image: logo || undefined,
    });
    setQrCode(qr);
  }, [options, logo]);

  useEffect(() => {
    if (qrCode && ref.current) {
      ref.current.innerHTML = '';
      qrCode.append(ref.current);
    }
  }, [qrCode]);

  useEffect(() => {
    if (qrCode) {
      qrCode.update({
        data: url,
      });
    }
  }, [url, qrCode]);

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogo(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const downloadQR = (extension: 'png' | 'svg') => {
    if (!qrCode) return;
    qrCode.download({
      extension,
      name: 'qr-code',
    });
    // Save to history when downloaded
    saveToHistory(url, options);
  };

  const handleCopyUrl = async () => {
    const success = await copyToClipboard(url);
    if (success) {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
  };

  const handleShare = async () => {
    await shareQRCode(url);
  };

  const loadHistoryItem = (item: QRHistory) => {
    const { url: historyUrl, options: historyOptions } = loadFromHistory(item);
    setUrl(historyUrl);
    setOptions(historyOptions);
    setShowHistory(false);
  };

  const updateOption = (path: string, value: string | number) => {
    const keys = path.split('.');
    setOptions(prev => {
      const updated = { ...prev };
      let current: Record<string, unknown> = updated as Record<string, unknown>;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] as Record<string, unknown> };
        current = current[keys[i]] as Record<string, unknown>;
      }
      
      current[keys[keys.length - 1]] = value;
      return updated;
    });
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      updateOption('dotsOptions.color', '#ffffff');
      updateOption('backgroundOptions.color', '#1f2937');
      updateOption('cornersSquareOptions.color', '#ffffff');
      updateOption('cornersDotOptions.color', '#ffffff');
    } else {
      updateOption('dotsOptions.color', '#000000');
      updateOption('backgroundOptions.color', '#ffffff');
      updateOption('cornersSquareOptions.color', '#000000');
      updateOption('cornersDotOptions.color', '#000000');
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-blue-50 to-indigo-100 text-gray-900'}`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            QR Code Generator
          </h1>
          <p className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Create beautiful, customizable QR codes in seconds
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Left Panel - Controls */}
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6 space-y-6`}>
            {/* Dark Mode Toggle & History */}
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Settings
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'}`}
                  title="View History"
                >
                  <History className="w-5 h-5" />
                </button>
                <button
                  onClick={toggleDarkMode}
                  className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'}`}
                  title="Toggle Dark Mode"
                >
                  {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* History Panel */}
            {showHistory && (
              <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-medium">Recent QR Codes</h3>
                  {history.length > 0 && (
                    <button
                      onClick={clearHistory}
                      className="text-red-500 hover:text-red-700 text-sm flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Clear
                    </button>
                  )}
                </div>
                {history.length === 0 ? (
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    No QR codes generated yet
                  </p>
                ) : (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className={`p-2 rounded cursor-pointer transition-colors ${isDarkMode ? 'hover:bg-gray-600' : 'hover:bg-gray-100'}`}
                        onClick={() => loadHistoryItem(item)}
                      >
                        <p className="text-sm font-medium truncate">{item.url}</p>
                        <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {new Date(item.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* URL Input */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Enter URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className={`flex-1 px-4 py-3 rounded-lg border transition-colors ${
                    isDarkMode 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20`}
                />
                <button
                  onClick={handleCopyUrl}
                  className={`p-3 rounded-lg transition-colors ${
                    copySuccess 
                      ? 'bg-green-600 text-white' 
                      : isDarkMode 
                        ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                  title="Copy URL"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={handleShare}
                  className={`p-3 rounded-lg transition-colors ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'}`}
                  title="Share URL"
                >
                  <Share className="w-4 h-4" />
                </button>
              </div>
              {copySuccess && (
                <p className="text-green-500 text-sm mt-1">URL copied to clipboard!</p>
              )}
            </div>

            {/* Logo Upload */}
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Upload Logo
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white file:bg-gray-600 file:text-white' 
                    : 'bg-white border-gray-300 text-gray-900 file:bg-gray-100 file:text-gray-700'
                } file:border-0 file:rounded-md file:px-4 file:py-1 file:mr-4 file:text-sm file:font-medium hover:file:bg-opacity-80`}
              />
              {logo && (
                <button
                  onClick={() => setLogo(null)}
                  className="mt-2 text-sm text-red-500 hover:text-red-700 transition-colors"
                >
                  Remove Logo
                </button>
              )}
            </div>

            {/* Color Controls */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Foreground Color
                </label>
                <input
                  type="color"
                  value={options.dotsOptions.color}
                  onChange={(e) => {
                    updateOption('dotsOptions.color', e.target.value);
                    updateOption('cornersSquareOptions.color', e.target.value);
                    updateOption('cornersDotOptions.color', e.target.value);
                  }}
                  className="w-full h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Background Color
                </label>
                <input
                  type="color"
                  value={options.backgroundOptions.color}
                  onChange={(e) => updateOption('backgroundOptions.color', e.target.value)}
                  className="w-full h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
                />
              </div>
            </div>

            {/* Size and Margin */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Size: {options.width}px
                </label>
                <input
                  type="range"
                  min="200"
                  max="600"
                  value={options.width}
                  onChange={(e) => {
                    const size = parseInt(e.target.value);
                    updateOption('width', size);
                    updateOption('height', size);
                  }}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Margin: {options.margin}px
                </label>
                <input
                  type="range"
                  min="0"
                  max="50"
                  value={options.margin}
                  onChange={(e) => updateOption('margin', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            {/* Style Options */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Dot Style
              </label>
              <select
                value={options.dotsOptions.type}
                onChange={(e) => updateOption('dotsOptions.type', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20`}
              >
                <option value="rounded">Rounded</option>
                <option value="dots">Dots</option>
                <option value="classy">Classy</option>
                <option value="classy-rounded">Classy Rounded</option>
                <option value="square">Square</option>
                <option value="extra-rounded">Extra Rounded</option>
              </select>
            </div>

            {/* Error Correction Level */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Error Correction Level
              </label>
              <select
                value={options.qrOptions.errorCorrectionLevel}
                onChange={(e) => updateOption('qrOptions.errorCorrectionLevel', e.target.value)}
                className={`w-full px-4 py-3 rounded-lg border transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-20`}
              >
                <option value="L">Low (7%)</option>
                <option value="M">Medium (15%)</option>
                <option value="Q">Quartile (25%)</option>
                <option value="H">High (30%)</option>
              </select>
            </div>

            {/* Download Buttons */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <Download className="w-4 h-4" />
                Download Options
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => downloadQR('png')}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  <Download className="w-4 h-4" />
                  PNG
                </button>
                <button
                  onClick={() => downloadQR('svg')}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                >
                  <Download className="w-4 h-4" />
                  SVG
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel - QR Code Preview */}
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Palette className="w-5 h-5" />
              Preview
            </h2>
            
            <div className="flex items-center justify-center min-h-[400px]">
              <div 
                ref={ref}
                className={`rounded-2xl p-4 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} shadow-inner`}
              />
            </div>

            <div className={`mt-6 p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <p className="text-sm font-medium mb-1">Current URL:</p>
              <p className={`text-sm break-all ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                {url}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRGenerator;
import React, { useState, useEffect } from 'react';
import { Key } from 'lucide-react';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

// Extend window interface to include aistudio helper
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}

export const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
  const [hasKey, setHasKey] = useState(false);
  const [checking, setChecking] = useState(true);

  const checkKey = async () => {
    if (window.aistudio) {
      const selected = await window.aistudio.hasSelectedApiKey();
      setHasKey(selected);
      if (selected) {
        onKeySelected();
      }
    }
    setChecking(false);
  };

  useEffect(() => {
    checkKey();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      try {
        await window.aistudio.openSelectKey();
        // Assume success after closing dialog to mitigate race condition as per instructions
        setHasKey(true);
        onKeySelected();
      } catch (e) {
        console.error("Failed to select key", e);
        // Reset if failed
        setHasKey(false);
      }
    }
  };

  if (checking) return null; // Don't show anything while checking initial state

  if (hasKey) {
    return (
      <div className="flex items-center gap-2 text-xs text-green-400 bg-green-400/10 px-3 py-1 rounded-full border border-green-400/20">
        <Key size={12} />
        <span>Pro Key Active</span>
      </div>
    );
  }

  return (
    <button
      onClick={handleSelectKey}
      className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-lg hover:shadow-orange-500/20"
    >
      <Key size={16} />
      <span>Select Pro API Key</span>
    </button>
  );
};
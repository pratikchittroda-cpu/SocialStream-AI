import React from 'react';
import { SocialPlatform, GeneratedPost } from '../types';
import { Copy, Download, Loader2, RefreshCw } from 'lucide-react';
import { ReactMarkdown } from 'react-markdown/lib/react-markdown'; // Ensure this package is available or handle plain text

interface PlatformCardProps {
  platform: SocialPlatform;
  data?: GeneratedPost;
  isLoadingText: boolean;
  onRegenerateImage: () => void;
}

export const PlatformCard: React.FC<PlatformCardProps> = ({ 
  platform, 
  data, 
  isLoadingText,
  onRegenerateImage
}) => {
  
  const handleCopy = () => {
    if (data?.text) {
      navigator.clipboard.writeText(data.text);
      // Optional: Show toast
    }
  };

  const handleDownloadImage = () => {
    if (data?.imageData) {
      const link = document.createElement('a');
      link.href = `data:image/png;base64,${data.imageData}`;
      link.download = `${platform.toLowerCase()}_post_image.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const getPlatformColor = () => {
    switch (platform) {
      case SocialPlatform.LINKEDIN: return 'border-blue-500/50 text-blue-400';
      case SocialPlatform.TWITTER: return 'border-sky-500/50 text-sky-400';
      case SocialPlatform.INSTAGRAM: return 'border-pink-500/50 text-pink-400';
      default: return 'border-gray-500';
    }
  };

  const getIcon = () => {
     switch (platform) {
      case SocialPlatform.LINKEDIN: return (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
      );
      case SocialPlatform.TWITTER: return (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
      );
      case SocialPlatform.INSTAGRAM: return (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
      );
    }
  }

  return (
    <div className={`bg-slate-800/50 rounded-xl border ${getPlatformColor()} flex flex-col overflow-hidden h-full shadow-lg`}>
      {/* Header */}
      <div className="p-4 border-b border-slate-700/50 flex items-center justify-between bg-slate-900/30">
        <div className="flex items-center gap-2 font-bold text-lg">
          {getIcon()}
          <span>{platform}</span>
        </div>
        {data && (
          <button 
            onClick={handleCopy}
            className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
            title="Copy Text"
          >
            <Copy size={16} />
          </button>
        )}
      </div>

      {/* Content Body */}
      <div className="flex-1 p-4 flex flex-col gap-4 overflow-y-auto">
        {isLoadingText ? (
          <div className="flex flex-col gap-3 animate-pulse">
            <div className="h-4 bg-slate-700 rounded w-3/4"></div>
            <div className="h-4 bg-slate-700 rounded w-full"></div>
            <div className="h-4 bg-slate-700 rounded w-5/6"></div>
          </div>
        ) : data ? (
          <>
            {/* Text Content */}
            <div className="text-slate-200 text-sm whitespace-pre-wrap leading-relaxed">
              {data.text}
            </div>
            {data.hashtags && data.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {data.hashtags.map((tag, i) => (
                  <span key={i} className="text-xs text-blue-400 font-medium">#{tag}</span>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="text-slate-500 text-center italic text-sm mt-10">
            Content will appear here...
          </div>
        )}
      </div>

      {/* Image Section */}
      <div className="p-4 bg-slate-900/50 border-t border-slate-700/50 min-h-[250px] flex items-center justify-center relative group">
        {data?.isLoadingImage ? (
          <div className="flex flex-col items-center gap-2 text-slate-400">
            <Loader2 className="animate-spin text-purple-500" size={32} />
            <span className="text-xs font-medium">Generating Visual...</span>
          </div>
        ) : data?.imageData ? (
          <div className="relative w-full h-full flex items-center justify-center">
            <img 
              src={`data:image/png;base64,${data.imageData}`} 
              alt="Generated social media visual" 
              className="max-h-[300px] w-auto rounded-lg shadow-xl object-contain"
            />
            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 rounded-lg">
               <button 
                onClick={handleDownloadImage}
                className="p-3 bg-white text-slate-900 rounded-full hover:scale-110 transition-transform shadow-lg"
                title="Download Image"
              >
                <Download size={20} />
              </button>
              <button 
                onClick={onRegenerateImage}
                className="p-3 bg-slate-700 text-white rounded-full hover:scale-110 transition-transform shadow-lg"
                title="Regenerate Image"
              >
                <RefreshCw size={20} />
              </button>
            </div>
            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] px-2 py-1 rounded">
               {data.aspectRatio}
            </div>
          </div>
        ) : data && !isLoadingText ? (
           <div className="text-center">
             <button 
               onClick={onRegenerateImage}
               className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-2 border border-purple-500/30 px-4 py-2 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 transition-all"
             >
               <RefreshCw size={16} />
               <span>Generate Image</span>
             </button>
           </div>
        ) : null}
      </div>
    </div>
  );
};

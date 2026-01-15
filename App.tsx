import React, { useState } from 'react';
import { 
  SocialPlatform, 
  Tone, 
  GeneratedPost, 
  getDefaultAspectRatio, 
  ImageResolution, 
  AspectRatio 
} from './types';
import { generatePostText, generateImageForPlatform } from './services/geminiService';
import { PlatformCard } from './components/PlatformCard';
import { ApiKeySelector } from './components/ApiKeySelector';
import { Wand2, Image as ImageIcon, Sparkles, AlertCircle, Maximize2, MonitorSmartphone } from 'lucide-react';

const App: React.FC = () => {
  const [idea, setIdea] = useState('');
  const [tone, setTone] = useState<Tone>(Tone.PROFESSIONAL);
  const [resolution, setResolution] = useState<ImageResolution>(ImageResolution.RES_1K);
  // Optional manual aspect ratio override. If null, use platform defaults (tailored).
  const [manualAspectRatio, setManualAspectRatio] = useState<AspectRatio | 'AUTO'>('AUTO');
  
  const [isGeneratingText, setIsGeneratingText] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasValidKey, setHasValidKey] = useState(false);

  const [posts, setPosts] = useState<{ [key in SocialPlatform]?: GeneratedPost }>({});

  const handleGenerate = async () => {
    if (!idea.trim()) {
      setError("Please enter a content idea.");
      return;
    }
    if (!hasValidKey) {
      setError("Please select a Pro API Key first to enable Gemini 3 Pro features.");
      return;
    }

    setError(null);
    setIsGeneratingText(true);
    // Reset previous images/content mostly, but maybe keep structure? No, clear for new idea.
    setPosts({});

    try {
      // 1. Generate Text Content
      const textData = await generatePostText(idea, tone);
      
      const newPosts: { [key in SocialPlatform]?: GeneratedPost } = {};

      // Initialize posts with text data
      const platforms = [SocialPlatform.LINKEDIN, SocialPlatform.TWITTER, SocialPlatform.INSTAGRAM];
      
      platforms.forEach(p => {
        const key = p === SocialPlatform.LINKEDIN ? 'linkedin' : p === SocialPlatform.TWITTER ? 'twitter' : 'instagram';
        const pData = textData[key];
        
        // Determine Aspect Ratio: Manual override OR Platform Default
        const finalAspectRatio = manualAspectRatio === 'AUTO' 
          ? getDefaultAspectRatio(p) 
          : manualAspectRatio;

        newPosts[p] = {
          platform: p,
          text: pData.content,
          hashtags: pData.hashtags || [],
          imagePrompt: pData.imagePrompt,
          aspectRatio: finalAspectRatio,
          isLoadingImage: true // Start loading immediately after text
        };
      });

      setPosts(newPosts);
      setIsGeneratingText(false);

      // 2. Trigger Image Generation in Parallel
      // We don't await this here to keep UI responsive. 
      // Individual promises will update state.
      Object.values(newPosts).forEach(post => {
        if(post) triggerImageGeneration(post);
      });

    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to generate content. Please try again.");
      setIsGeneratingText(false);
    }
  };

  const triggerImageGeneration = async (post: GeneratedPost) => {
    try {
      setPosts(prev => ({
        ...prev,
        [post.platform]: { ...prev[post.platform]!, isLoadingImage: true }
      }));

      const base64Data = await generateImageForPlatform(post.imagePrompt, resolution, post.aspectRatio);

      setPosts(prev => ({
        ...prev,
        [post.platform]: { 
          ...prev[post.platform]!, 
          imageData: base64Data, 
          isLoadingImage: false 
        }
      }));
    } catch (e) {
      console.error(`Failed image for ${post.platform}`, e);
      setPosts(prev => ({
        ...prev,
        [post.platform]: { ...prev[post.platform]!, isLoadingImage: false } // Just stop loading
      }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      
      {/* Sidebar Controls */}
      <aside className="w-full md:w-[350px] bg-slate-900 border-r border-slate-800 p-6 flex flex-col gap-8 shrink-0 overflow-y-auto max-h-screen sticky top-0">
        
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent mb-2 flex items-center gap-2">
            <Sparkles className="text-purple-400" />
            SocialStream AI
          </h1>
          <p className="text-slate-400 text-sm">
            Powered by Gemini 3 Pro & Nano Banana Pro
          </p>
        </div>

        {/* API Key Selection */}
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
           <div className="flex justify-between items-center mb-2">
             <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Access</label>
             <ApiKeySelector onKeySelected={() => setHasValidKey(true)} />
           </div>
           {!hasValidKey && (
             <p className="text-xs text-amber-500 mt-2">
               *Required for image generation models.
               <br/>
               <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-amber-400">Billing Info</a>
             </p>
           )}
        </div>

        {/* Input Section */}
        <div className="flex flex-col gap-6">
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Content Idea</label>
            <textarea 
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="e.g., A post about the benefits of remote work for mental health..."
              className="w-full h-32 bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Tone</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(Tone).map((t) => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  className={`text-xs px-3 py-2 rounded-md border transition-all ${
                    tone === t 
                      ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-500/20' 
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <ImageIcon size={14} /> Image Settings
            </h3>
            
            <div className="space-y-2">
              <label className="text-xs text-slate-500">Quality (Resolution)</label>
              <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
                {Object.values(ImageResolution).map((res) => (
                  <button
                    key={res}
                    onClick={() => setResolution(res)}
                    className={`flex-1 text-xs py-1.5 rounded-md transition-all ${
                      resolution === res ? 'bg-slate-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {res}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
               <div className="flex justify-between items-center">
                <label className="text-xs text-slate-500">Aspect Ratio</label>
                <span className="text-[10px] text-slate-600 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {manualAspectRatio === 'AUTO' ? 'Auto-Tailored' : manualAspectRatio}
                </span>
               </div>
               <div className="grid grid-cols-3 gap-1">
                 <button
                    onClick={() => setManualAspectRatio('AUTO')}
                    className={`text-[10px] py-1.5 rounded border ${manualAspectRatio === 'AUTO' ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                  >
                    Auto
                  </button>
                 {(["1:1", "3:4", "4:3", "9:16", "16:9"] as AspectRatio[]).map(ar => (
                   <button
                    key={ar}
                    onClick={() => setManualAspectRatio(ar)}
                    className={`text-[10px] py-1.5 rounded border ${manualAspectRatio === ar ? 'bg-purple-600/20 border-purple-500 text-purple-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                  >
                    {ar}
                   </button>
                 ))}
               </div>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGeneratingText || !idea || !hasValidKey}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-purple-900/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
          >
            {isGeneratingText ? (
              <>
                <Wand2 className="animate-spin" size={18} />
                Drafting Content...
              </>
            ) : (
              <>
                <Wand2 size={18} />
                Generate All
              </>
            )}
          </button>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2 text-red-400 text-xs">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        {Object.keys(posts).length === 0 && !isGeneratingText ? (
           <div className="h-full flex flex-col items-center justify-center text-slate-600 gap-4 min-h-[500px]">
             <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800">
               <MonitorSmartphone size={32} />
             </div>
             <div className="text-center max-w-md">
               <h2 className="text-xl font-semibold text-slate-400 mb-2">Ready to Create</h2>
               <p className="text-sm">
                 Enter your idea on the left. We'll generate tailored text and professional imagery for LinkedIn, X, and Instagram simultaneously.
               </p>
             </div>
           </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            <div className="h-full min-h-[500px]">
              <PlatformCard 
                platform={SocialPlatform.LINKEDIN} 
                data={posts[SocialPlatform.LINKEDIN]} 
                isLoadingText={isGeneratingText}
                onRegenerateImage={() => posts[SocialPlatform.LINKEDIN] && triggerImageGeneration(posts[SocialPlatform.LINKEDIN]!)}
              />
            </div>
            <div className="h-full min-h-[500px]">
              <PlatformCard 
                platform={SocialPlatform.TWITTER} 
                data={posts[SocialPlatform.TWITTER]} 
                isLoadingText={isGeneratingText}
                onRegenerateImage={() => posts[SocialPlatform.TWITTER] && triggerImageGeneration(posts[SocialPlatform.TWITTER]!)}
              />
            </div>
            <div className="h-full min-h-[500px]">
              <PlatformCard 
                platform={SocialPlatform.INSTAGRAM} 
                data={posts[SocialPlatform.INSTAGRAM]} 
                isLoadingText={isGeneratingText}
                onRegenerateImage={() => posts[SocialPlatform.INSTAGRAM] && triggerImageGeneration(posts[SocialPlatform.INSTAGRAM]!)}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;

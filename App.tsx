import React, { useState, useCallback, useEffect } from 'react';
import { ContentStyle, SocialMediaChannel, ContentLength, GenerationParams, Language, HistoryItem } from './types';
import { CONTENT_STYLE_OPTIONS, SOCIAL_MEDIA_CHANNEL_OPTIONS, CONTENT_LENGTH_OPTIONS, LANGUAGE_OPTIONS } from './constants';
import { generateContent } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import SelectInput from './components/SelectInput';
import ContentDisplay from './components/ContentDisplay';
import HistoryPanel from './components/HistoryPanel';
import { SparklesIcon } from './components/icons/SparklesIcon';

const App: React.FC = () => {
  const [image, setImage] = useState<{ mimeType: string; data: string } | null>(null);
  const [brandName, setBrandName] = useState<string>('');
  const [language, setLanguage] = useState<Language>(Language.BURMESE);
  const [style, setStyle] = useState<ContentStyle>(ContentStyle.PROFESSIONAL);
  const [channel, setChannel] = useState<SocialMediaChannel>(SocialMediaChannel.FACEBOOK);
  const [length, setLength] = useState<ContentLength>(ContentLength.MEDIUM);
  const [generatedContent, setGeneratedContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'current' | 'history'>('current');
  
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const savedHistory = localStorage.getItem('yayphaw-history');
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch (e) {
      console.error("Failed to parse history from localStorage", e);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('yayphaw-history', JSON.stringify(history));
  }, [history]);

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      setImage({ mimeType: file.type, data: base64String });
      setGeneratedContent('');
      setError('');
    };
    reader.onerror = () => {
      setError('Failed to read the image file.');
    };
    reader.readAsDataURL(file);
  };
  
  const handleGenerate = useCallback(async () => {
    if (!image) {
      setError('Please upload a product photo first.');
      return;
    }

    setIsLoading(true);
    setGeneratedContent('');
    setError('');
    setActiveTab('current');

    try {
      const params: GenerationParams = { image, brandName, style, channel, length, language };
      const content = await generateContent(params);
      setGeneratedContent(content);
      
      const newHistoryItem: HistoryItem = {
        id: Date.now(),
        content,
        params: { brandName, style, channel, length, language },
        createdAt: new Date().toISOString(),
      };
      setHistory(prev => [newHistoryItem, ...prev]);

    } catch (e: any) {
      setError(`Failed to generate content: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [image, brandName, style, channel, length, language]);

  const handleDeleteHistoryItem = (id: number) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const handleViewHistoryItem = (item: HistoryItem) => {
    setGeneratedContent(item.content);
    setError('');
    setActiveTab('current');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <header className="text-center mb-8">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-gray-800">
          Yay Phaw
        </h1>
        <p className="text-xl md:text-2xl text-gray-500 mt-2">Your Professional AI Content Writer</p>
      </header>
      
      <main className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Panel: Controls */}
        <div className="bg-white/40 backdrop-blur-xl rounded-2xl p-8 shadow-lg border border-white/20">
          <h2 className="text-2xl font-bold mb-6 text-center text-gray-700">Customize Your Content</h2>
          <div className="space-y-6">
            <ImageUploader onImageUpload={handleImageUpload} />
            <div>
              <label htmlFor="brand-name" className="block text-sm font-medium text-gray-600 mb-2">Brand Name (Optional)</label>
              <input
                type="text"
                id="brand-name"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Your Brand Name"
                className="block w-full bg-white/70 border border-gray-300 rounded-lg shadow-sm py-2.5 px-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 sm:text-sm"
              />
            </div>
            <SelectInput 
              id="language-select"
              label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              options={LANGUAGE_OPTIONS}
            />
            <SelectInput
              id="style-select"
              label="Content Style"
              value={style}
              onChange={(e) => setStyle(e.target.value as ContentStyle)}
              options={CONTENT_STYLE_OPTIONS}
            />
            <SelectInput 
              id="channel-select"
              label="Social Media Channel"
              value={channel}
              onChange={(e) => setChannel(e.target.value as SocialMediaChannel)}
              options={SOCIAL_MEDIA_CHANNEL_OPTIONS}
            />
            <SelectInput 
              id="length-select"
              label="Content Length"
              value={length}
              onChange={(e) => setLength(e.target.value as ContentLength)}
              options={CONTENT_LENGTH_OPTIONS}
            />
            <button
              onClick={handleGenerate}
              disabled={isLoading || !image}
              className="w-full flex items-center justify-center bg-blue-500 hover:bg-blue-600 disabled:bg-blue-400/50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300"
            >
              <SparklesIcon className="w-6 h-6 mr-2" />
              {isLoading ? 'Generating...' : 'Generate Content'}
            </button>
          </div>
        </div>
        
        {/* Right Panel: Display */}
        <div className="bg-white/40 backdrop-blur-xl rounded-2xl p-8 shadow-lg border border-white/20 flex flex-col">
            <div className="flex border-b border-gray-300/50 mb-4" role="tablist" aria-label="Content History Tabs">
                <button 
                  id="tab-current"
                  role="tab"
                  aria-controls="panel-current"
                  aria-selected={activeTab === 'current'}
                  onClick={() => setActiveTab('current')} 
                  className={`py-2 px-4 text-lg font-semibold transition-colors ${activeTab === 'current' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  Current
                </button>
                <button 
                  id="tab-history"
                  role="tab"
                  aria-controls="panel-history"
                  aria-selected={activeTab === 'history'}
                  onClick={() => setActiveTab('history')} 
                  className={`py-2 px-4 text-lg font-semibold transition-colors relative ${activeTab === 'history' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  History
                  {history.length > 0 && (
                      <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-xs font-medium text-white" aria-hidden="true">
                          {history.length > 99 ? '99+' : history.length}
                      </span>
                  )}
                </button>
            </div>
            <div className="flex-grow min-h-0">
                <div 
                  id="panel-current"
                  role="tabpanel"
                  aria-labelledby="tab-current"
                  hidden={activeTab !== 'current'}
                  className="h-full"
                >
                    <ContentDisplay 
                        content={generatedContent}
                        isLoading={isLoading}
                        error={error}
                        hasImage={!!image}
                    />
                </div>
                <div 
                  id="panel-history"
                  role="tabpanel"
                  aria-labelledby="tab-history"
                  hidden={activeTab !== 'history'}
                   className="h-full"
                >
                    <HistoryPanel 
                        history={history}
                        onView={handleViewHistoryItem}
                        onDelete={handleDeleteHistoryItem}
                    />
                </div>
            </div>
        </div>
      </main>

       <footer className="text-center mt-12 text-gray-500">
          <p>Made by Ko Hein</p>
        </footer>
    </div>
  );
};

export default App;
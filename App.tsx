import React, { useState, useCallback, useContext } from 'react';
import { SolutionPlan, Task } from './types';
import { generateSolutionPlan, generateText, generateImage, searchWeb } from './services/geminiService';
import SolutionDisplay from './components/SolutionDisplay';
import LoadingSpinner from './components/LoadingSpinner';
import Header from './components/Header';
import { LanguageContext } from './contexts/LanguageContext';
import { translations } from './lib/translations';

const App: React.FC = () => {
  const [problemStatement, setProblemStatement] = useState<string>('');
  const [solutionPlan, setSolutionPlan] = useState<SolutionPlan | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [activeResults, setActiveResults] = useState<Map<string, any>>(new Map());
  
  const { language } = useContext(LanguageContext);
  const t = translations[language];

  const loadingMessages = t.loadingMessages;

  const handleGeneratePlan = async () => {
    if (!problemStatement.trim()) {
      setError(t.error.enterProblem);
      return;
    }
    setIsLoading(true);
    setError(null);
    setSolutionPlan(null);
    setActiveResults(new Map());
    
    const interval = setInterval(() => {
      setLoadingMessage(loadingMessages[Math.floor(Math.random() * loadingMessages.length)]);
    }, 2000);
    
    setLoadingMessage(loadingMessages[0]);

    try {
      const plan = await generateSolutionPlan(problemStatement, language);
      setSolutionPlan(plan);
    } catch (err) {
      console.error(err);
      setError(t.error.generationFailed);
    } finally {
      setIsLoading(false);
      clearInterval(interval);
      setLoadingMessage('');
    }
  };

  const handleActionClick = useCallback(async (task: Task) => {
    const { id, actionableItem } = task;
    setActiveResults(prev => new Map(prev).set(id, { loading: true }));
    
    try {
      let result: any;
      switch (actionableItem.type) {
        case 'GENERATE_TEXT':
          result = await generateText(actionableItem.prompt, language);
          break;
        case 'GENERATE_IMAGE':
          result = await generateImage(actionableItem.prompt);
          break;
        case 'WEB_SEARCH':
          result = await searchWeb(actionableItem.prompt, language);
          break;
        case 'EXTERNAL_LINK':
          window.open(actionableItem.url, '_blank');
          result = { viewed: true, url: actionableItem.url };
          break;
        default:
          throw new Error('Unknown action type');
      }
      setActiveResults(prev => new Map(prev).set(id, { data: result, type: actionableItem.type }));
    } catch (err) {
      console.error(err);
      setActiveResults(prev => new Map(prev).set(id, { error: t.error.actionFailed }));
    }
  }, [language, t.error.actionFailed]);

  const handleExampleClick = () => {
    setProblemStatement(t.examplePrompt);
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 text-gray-800 dark:text-white font-sans p-4 sm:p-6 md:p-8 transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        <Header />
        <header className="text-center my-8 md:my-12">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-wide drop-shadow-sm">
            <span className="animate-gradient text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 px-2">
              {t.title.part1} {t.title.part2}
            </span>
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            {t.subtitle}
          </p>
        </header>

        <main>
          <div className="bg-white/80 dark:bg-white/10 backdrop-blur-md rounded-xl shadow-2xl p-6 border border-gray-200 dark:border-white/20">
            <div className="flex flex-col gap-4">
              <textarea
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
                placeholder={t.placeholder}
                className="w-full h-28 p-4 bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 resize-none"
                rows={3}
              />
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-center">
                  <button
                    onClick={handleGeneratePlan}
                    disabled={isLoading}
                    className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-lg shadow-lg hover:scale-105 hover:shadow-purple-500/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-900 focus:ring-purple-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                  >
                    {isLoading ? t.buttons.generating : t.buttons.createPlan}
                  </button>
                   <button
                    onClick={handleExampleClick}
                    disabled={isLoading}
                    className="w-full sm:w-auto px-8 py-3 bg-gray-600/10 dark:bg-white/20 text-gray-800 dark:text-white font-semibold rounded-lg hover:bg-gray-600/20 dark:hover:bg-white/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-900 focus:ring-gray-500 dark:focus:ring-white transition-all duration-300"
                  >
                    {t.buttons.useExample}
                  </button>
              </div>
            </div>
          </div>
          
          {error && (
            <div className="mt-6 bg-red-500/20 border border-red-500 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-center">
              <p>{error}</p>
            </div>
          )}

          {isLoading && (
            <div className="mt-8 text-center flex flex-col items-center justify-center">
              <LoadingSpinner />
              <p className="mt-4 text-lg text-gray-600 dark:text-gray-300 animate-pulse">{loadingMessage}</p>
            </div>
          )}

          {solutionPlan && (
            <div className="mt-8">
              <h2 className="text-3xl font-bold text-center mb-2">{solutionPlan.projectName}</h2>
              <p className="text-center text-gray-500 dark:text-gray-400 mb-6">{t.planSubtitle}</p>
              <SolutionDisplay 
                plan={solutionPlan} 
                onActionClick={handleActionClick} 
                activeResults={activeResults} 
              />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
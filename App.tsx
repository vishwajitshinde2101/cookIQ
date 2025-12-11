import React, { useState, useCallback, useEffect } from 'react';
import type { Recipe } from './types';
import { generateRecipes, generateRecipeImage, generateRecipeVideo } from './services/geminiService';
import { LanguageSelector } from './components/LanguageSelector';
import { IngredientInput } from './components/IngredientInput';
import { RecipeCard } from './components/RecipeCard';
import { Spinner } from './components/Spinner';
import { ChefHatIcon, SparklesIcon, SaveIcon, LoadIcon } from './components/icons';

const App: React.FC = () => {
  const [language, setLanguage] = useState<string>('English');
  const [ingredients, setIngredients] = useState<string[]>(['chicken breast', 'rice', 'broccoli']);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [imagesLoading, setImagesLoading] = useState<Record<string, boolean>>({});
  const [videoUrls, setVideoUrls] = useState<Record<string, string>>({});
  const [videosLoading, setVideosLoading] = useState<Record<string, boolean>>({});
  const [videoErrors, setVideoErrors] = useState<Record<string, string | null>>({});
  const [hasSavedRecipes, setHasSavedRecipes] = useState<boolean>(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);


  // On initial mount, check if there are saved recipes to enable the "Load" button.
  useEffect(() => {
    try {
      const savedRecipesJSON = localStorage.getItem('savedRecipes');
      if (savedRecipesJSON && JSON.parse(savedRecipesJSON).length > 0) {
        setHasSavedRecipes(true);
      } else {
        setHasSavedRecipes(false);
      }
    } catch (error) {
      console.error("Failed to check for saved recipes:", error);
      setHasSavedRecipes(false);
    }
  }, []);

  const handleSaveRecipes = useCallback(() => {
    try {
      localStorage.setItem('savedRecipes', JSON.stringify(recipes));
      localStorage.setItem('savedImageUrls', JSON.stringify(imageUrls));
      setHasSavedRecipes(true);
      setSaveMessage('Recipes saved successfully!');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err) {
      console.error("Failed to save data to local storage:", err);
      setError("Could not save recipes. Local storage might be full.");
    }
  }, [recipes, imageUrls]);

  const handleLoadRecipes = useCallback(() => {
    const confirmed = window.confirm(
      "Are you sure? This will replace any unsaved recipes currently on screen with your previously saved collection."
    );
    if (confirmed) {
      try {
        const savedRecipesJSON = localStorage.getItem('savedRecipes');
        const savedImageUrlsJSON = localStorage.getItem('savedImageUrls');

        if (savedRecipesJSON) {
          const savedRecipes = JSON.parse(savedRecipesJSON);
          if (Array.isArray(savedRecipes)) {
            setRecipes(savedRecipes);
          }
        } else {
            setRecipes([]); // Clear recipes if nothing is saved
        }

        if (savedImageUrlsJSON) {
          const savedImageUrls = JSON.parse(savedImageUrlsJSON);
          if (typeof savedImageUrls === 'object' && savedImageUrls !== null && !Array.isArray(savedImageUrls)) {
            setImageUrls(savedImageUrls);
          }
        } else {
            setImageUrls({}); // Clear images if nothing is saved
        }

        setSaveMessage('Recipes loaded successfully!');
        setTimeout(() => setSaveMessage(null), 3000);
      } catch (err) {
        console.error("Failed to load data from local storage:", err);
        setError("Could not load recipes. The saved data might be corrupted.");
      }
    }
  }, []);


  const handleAddIngredient = (ingredient: string) => {
    if (ingredient && !ingredients.includes(ingredient.toLowerCase())) {
      setIngredients(prev => [...prev, ingredient.toLowerCase()]);
    }
  };

  const handleRemoveIngredient = (ingredientToRemove: string) => {
    setIngredients(prev => prev.filter(item => item !== ingredientToRemove));
  };

  const handleGenerateRecipes = useCallback(async () => {
    if (ingredients.length === 0) {
      setError('Please add at least one ingredient.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const newRecipes = await generateRecipes(ingredients, language);
      setRecipes(prev => [...newRecipes, ...prev]);

      newRecipes.forEach(async (recipe) => {
        try {
          setImagesLoading(prev => ({ ...prev, [recipe.recipeName]: true }));
          const imageUrl = await generateRecipeImage(recipe.recipeName, recipe.description);
          setImageUrls(prev => ({ ...prev, [recipe.recipeName]: imageUrl }));
        } catch (imgErr) {
          console.error(`Failed to generate image for ${recipe.recipeName}`, imgErr);
        } finally {
          setImagesLoading(prev => ({ ...prev, [recipe.recipeName]: false }));
        }
      });

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [ingredients, language]);

  const handleGenerateVideo = useCallback(async (recipe: Recipe) => {
    const recipeName = recipe.recipeName;
    setVideosLoading(prev => ({ ...prev, [recipeName]: true }));
    setVideoErrors(prev => ({ ...prev, [recipeName]: null }));

    try {
        const videoUrl = await generateRecipeVideo(recipe);
        setVideoUrls(prev => ({ ...prev, [recipeName]: videoUrl }));
    } catch (err) {
        console.error(`Failed to generate video for ${recipeName}`, err);
        setVideoErrors(prev => ({ ...prev, [recipeName]: err instanceof Error ? err.message : 'An unknown error occurred.' }));
    } finally {
        setVideosLoading(prev => ({ ...prev, [recipeName]: false }));
    }
  }, []);
  
  return (
    <div className="min-h-screen font-sans text-slate-800">
      <div className="container mx-auto px-4 py-8">
        
        <header className="text-center mb-10">
          <div className="flex justify-center items-center gap-3">
            <ChefHatIcon className="w-12 h-12 text-emerald-500" />
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900">
              Cook<span className="text-emerald-500">IQ</span>
            </h1>
          </div>
          <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
            Got ingredients? We've got ideas! Enter what's in your pantry, and let our smart AI cook up some delicious recipes for you.
          </p>
        </header>

        <main>
          <div className="max-w-3xl mx-auto bg-white p-6 md:p-8 rounded-2xl shadow-lg border border-slate-200">
            <LanguageSelector selectedLanguage={language} onLanguageChange={setLanguage} />
            <IngredientInput
              onAddIngredient={handleAddIngredient}
              onRemoveIngredient={handleRemoveIngredient}
              ingredients={ingredients}
            />
            <button
              onClick={handleGenerateRecipes}
              disabled={isLoading || ingredients.length === 0}
              className="mt-6 w-full flex items-center justify-center gap-2 bg-emerald-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-emerald-600 transition-all duration-300 transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:scale-100"
            >
              {isLoading ? (
                <>
                  <Spinner />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5" />
                  <span>Generate Recipes</span>
                </>
              )}
            </button>
          </div>
          
          <div className="max-w-3xl mx-auto mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-100 rounded-lg border border-slate-200 relative">
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <button
                    onClick={handleSaveRecipes}
                    disabled={recipes.length === 0}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-500 text-white font-bold py-2.5 px-5 rounded-lg hover:bg-blue-600 transition-all duration-300 disabled:bg-slate-400 disabled:cursor-not-allowed"
                >
                    <SaveIcon className="w-5 h-5" />
                    <span>Save My Recipes</span>
                </button>
                <button
                    onClick={handleLoadRecipes}
                    disabled={!hasSavedRecipes}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-500 text-white font-bold py-2.5 px-5 rounded-lg hover:bg-green-600 transition-all duration-300 disabled:bg-slate-400 disabled:cursor-not-allowed"
                >
                    <LoadIcon className="w-5 h-5" />
                    <span>Load My Recipes</span>
                </button>
            </div>
            {saveMessage && (
                <p className="text-sm font-medium text-slate-700">{saveMessage}</p>
            )}
          </div>

          <div className="mt-12">
            {error && (
              <div className="max-w-3xl mx-auto bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
                <p className="font-bold">Oops! Something went wrong.</p>
                <p>{error}</p>
              </div>
            )}
            
            {isLoading && recipes.length === 0 && (
              <div className="flex flex-col items-center justify-center text-center text-slate-500 mt-16">
                 <Spinner className="w-12 h-12 text-slate-500"/>
                 <p className="mt-4 text-lg font-semibold">Brewing up some tasty ideas...</p>
                 <p>This may take a moment.</p>
              </div>
            )}

            {recipes.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                {recipes.map((recipe, index) => (
                  <RecipeCard 
                    key={`${recipe.recipeName}-${index}`}
                    recipe={recipe} 
                    userIngredients={ingredients}
                    imageUrl={imageUrls[recipe.recipeName]}
                    isImageLoading={imagesLoading[recipe.recipeName]}
                    videoUrl={videoUrls[recipe.recipeName]}
                    isVideoLoading={videosLoading[recipe.recipeName]}
                    videoError={videoErrors[recipe.recipeName]}
                    onGenerateVideo={() => handleGenerateVideo(recipe)}
                  />
                ))}
              </div>
            )}

            {!isLoading && recipes.length === 0 && !error && (
               <div className="text-center text-slate-500 mt-16">
                  <ChefHatIcon className="w-16 h-16 mx-auto text-slate-400" />
                  <h3 className="mt-4 text-2xl font-semibold">Ready to cook?</h3>
                  <p className="mt-1 text-lg">Your delicious recipes will appear here.</p>
               </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
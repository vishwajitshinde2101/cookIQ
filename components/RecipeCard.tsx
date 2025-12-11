import React from 'react';
import type { Recipe } from '../types';
import { CheckCircleIcon, ChefHatIcon, FilmIcon, HeartIcon, StarIconOutline, StarIconSolid, FireIcon } from './icons';
import { Spinner } from './Spinner';

interface RecipeCardProps {
  recipe: Recipe;
  userIngredients: string[];
  imageUrl?: string;
  isImageLoading?: boolean;
  videoUrl?: string;
  isVideoLoading?: boolean;
  videoError?: string | null;
  onGenerateVideo: () => void;
}

const loadingMessages = [
    "Animating your recipe...",
    "Stirring up the visuals...",
    "Preheating the render farm...",
    "Slicing the video frames...",
    "This can take a few minutes...",
];

export const RecipeCard: React.FC<RecipeCardProps> = ({ 
    recipe, 
    userIngredients, 
    imageUrl, 
    isImageLoading,
    videoUrl,
    isVideoLoading,
    videoError,
    onGenerateVideo
}) => {
  const userIngredientsSet = new Set(userIngredients.map(i => i.toLowerCase()));
  const [currentMessageIndex, setCurrentMessageIndex] = React.useState(0);
  const [rating, setRating] = React.useState<number>(0);
  const [hoverRating, setHoverRating] = React.useState<number>(0);

  const storageKey = `recipe-rating-${recipe.recipeName}`;

  React.useEffect(() => {
    const savedRating = localStorage.getItem(storageKey);
    if (savedRating) {
      setRating(parseInt(savedRating, 10));
    }
  }, [storageKey]);
  
  React.useEffect(() => {
    let interval: number;
    if (isVideoLoading) {
      interval = window.setInterval(() => {
        setCurrentMessageIndex(prevIndex => (prevIndex + 1) % loadingMessages.length);
      }, 3000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isVideoLoading]);

  const handleSetRating = (newRating: number) => {
    setRating(newRating);
    localStorage.setItem(storageKey, newRating.toString());
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col transition-transform duration-300 hover:shadow-2xl hover:-translate-y-1">
      <div className="relative w-full h-48 bg-slate-200">
        {isImageLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm">
            <Spinner className="w-10 h-10 text-emerald-500" />
          </div>
        )}
        {!isImageLoading && imageUrl && (
          <img 
            src={imageUrl} 
            alt={recipe.recipeName}
            className="w-full h-full object-cover" 
          />
        )}
        {!isImageLoading && !imageUrl && (
          <div className="w-full h-full flex items-center justify-center">
            <ChefHatIcon className="w-20 h-20 text-slate-300" />
          </div>
        )}
      </div>
      <div className="p-6 flex-grow flex flex-col">
        <h3 className="text-2xl font-bold text-slate-900 mb-2">{recipe.recipeName}</h3>
        
        {recipe.calories > 0 && (
          <div className="mb-4 w-fit">
              <div className="flex items-center gap-1.5 text-sm bg-amber-100 text-amber-800 font-semibold px-3 py-1 rounded-full">
                  <FireIcon className="w-4 h-4" />
                  <span>{recipe.calories} kcal</span>
              </div>
          </div>
        )}
        
        <p className="text-slate-600 mb-4 flex-grow">{recipe.description}</p>
        
        <div className="space-y-4">
            <div>
                <h4 className="text-lg font-semibold text-slate-800 border-b-2 border-emerald-200 pb-1 mb-2">Ingredients</h4>
                <ul className="space-y-1.5 pl-2">
                {recipe.ingredients.map((ing, index) => {
                    const hasIngredient = userIngredientsSet.has(ing.name.toLowerCase());
                    return (
                    <li key={index} className={`flex items-start gap-2 ${hasIngredient ? 'font-semibold text-emerald-800' : 'text-slate-700'}`}>
                       {hasIngredient ? <CheckCircleIcon className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" /> : <span className="w-5 h-5 flex-shrink-0 text-center">-</span>}
                        <span>{ing.quantity} {ing.name}</span>
                    </li>
                    );
                })}
                </ul>
            </div>

            {recipe.benefits && recipe.benefits.length > 0 && (
              <div>
                  <h4 className="text-lg font-semibold text-slate-800 border-b-2 border-rose-200 pb-1 mb-2 flex items-center gap-2">
                    <HeartIcon className="w-5 h-5 text-rose-500"/>
                    Benefits
                  </h4>
                  <ul className="space-y-1.5 pl-2">
                  {recipe.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start gap-2 text-slate-700">
                          <HeartIcon className="w-4 h-4 text-rose-400 flex-shrink-0 mt-1" />
                          <span>{benefit}</span>
                      </li>
                  ))}
                  </ul>
              </div>
            )}
            
            <div>
                <h4 className="text-lg font-semibold text-slate-800 border-b-2 border-emerald-200 pb-1 mb-2">Instructions</h4>
                <ol className="list-decimal list-inside space-y-2 text-slate-700">
                {recipe.instructions.map((step, index) => (
                    <li key={index} className="pl-2">{step}</li>
                ))}
                </ol>
            </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200">
            <h4 className="text-lg font-semibold text-slate-800 mb-3">Cooking Video</h4>
            {videoUrl && !isVideoLoading && (
                <video controls src={videoUrl} className="w-full rounded-lg aspect-video bg-slate-800" key={videoUrl}>
                    Your browser does not support the video tag.
                </video>
            )}
            {isVideoLoading && (
                <div className="text-center p-4 bg-slate-100 rounded-lg">
                    <Spinner className="w-8 h-8 text-emerald-500 mx-auto" />
                    <p className="mt-2 font-semibold text-slate-600 animate-pulse">{loadingMessages[currentMessageIndex]}</p>
                </div>
            )}
            {!videoUrl && !isVideoLoading && (
                <button
                    onClick={onGenerateVideo}
                    className="w-full flex items-center justify-center gap-2 bg-blue-500 text-white font-bold py-2.5 px-4 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105"
                >
                    <FilmIcon className="w-5 h-5" />
                    <span>Generate Animated Video</span>
                </button>
            )}
            {videoError && !isVideoLoading && (
                <div className="mt-2 text-sm text-red-600 bg-red-100 p-3 rounded-md">
                    <p><strong>Video Failed:</strong> {videoError}</p>
                </div>
            )}
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200">
            <h4 className="text-lg font-semibold text-slate-800 mb-3">Your Rating</h4>
            <div 
                className="flex items-center space-x-1"
                onMouseLeave={() => setHoverRating(0)}
            >
                {[1, 2, 3, 4, 5].map((starIndex) => {
                    const displayRating = hoverRating || rating;
                    return (
                        <button
                            key={starIndex}
                            onClick={() => handleSetRating(starIndex)}
                            onMouseEnter={() => setHoverRating(starIndex)}
                            className="focus:outline-none"
                            aria-label={`Rate ${starIndex} star${starIndex > 1 ? 's' : ''}`}
                        >
                            {starIndex <= displayRating ? (
                                <StarIconSolid className="w-7 h-7 text-amber-400" />
                            ) : (
                                <StarIconOutline className="w-7 h-7 text-amber-400" />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { XIcon } from './icons';

interface IngredientInputProps {
  ingredients: string[];
  onAddIngredient: (ingredient: string) => void;
  onRemoveIngredient: (ingredient: string) => void;
}

export const IngredientInput: React.FC<IngredientInputProps> = ({
  ingredients,
  onAddIngredient,
  onRemoveIngredient,
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      onAddIngredient(inputValue.trim());
      setInputValue('');
    }
  };

  const handleAddClick = () => {
    if (inputValue.trim()) {
      onAddIngredient(inputValue.trim());
      setInputValue('');
    }
  };

  return (
    <div>
      <label htmlFor="ingredient-input" className="block text-lg font-medium text-slate-700 mb-2">
        Your Ingredients
      </label>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-300 p-2 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500 transition-all duration-200">
        {ingredients.map(ingredient => (
          <span
            key={ingredient}
            className="flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-sm font-medium px-3 py-1.5 rounded-full"
          >
            {ingredient}
            <button
              onClick={() => onRemoveIngredient(ingredient)}
              className="text-emerald-600 hover:text-emerald-900 focus:outline-none"
              aria-label={`Remove ${ingredient}`}
            >
              <XIcon className="w-4 h-4" />
            </button>
          </span>
        ))}
        <input
          id="ingredient-input"
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={ingredients.length === 0 ? "e.g., chicken, rice, broccoli" : "Add another..."}
          className="flex-grow bg-transparent p-2 text-base placeholder-slate-400 focus:outline-none"
        />
      </div>
       <button 
        onClick={handleAddClick} 
        className="mt-3 w-full sm:w-auto bg-slate-200 text-slate-700 font-semibold py-2 px-4 rounded-lg hover:bg-slate-300 transition-colors text-sm"
       >
        Add Ingredient
       </button>
    </div>
  );
};

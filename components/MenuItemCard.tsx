import React from 'react';
import { MenuItem } from '../types';
import { Plus, Minus } from 'lucide-react';
import { Button } from './ui/Button';

interface MenuItemCardProps {
  item: MenuItem;
  onAdd?: (item: MenuItem) => void;
  onRemove?: (item: MenuItem) => void;
  quantity?: number;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onAdd, onRemove, quantity = 0 }) => {
  return (
    <div className="group relative bg-white dark:bg-gray-800 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700 flex flex-col h-full">
      <div className="relative h-48 w-full overflow-hidden">
        <img 
          src={item.imageUrl} 
          alt={item.name} 
          className="h-full w-full object-cover transform group-hover:scale-110 transition-transform duration-500"
        />
        {!item.available && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-bold bg-red-600 px-3 py-1 rounded-full text-sm">Sold Out</span>
          </div>
        )}
        <div className="absolute top-2 right-2">
            <span className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold text-gray-700 dark:text-gray-200">
                {item.category}
            </span>
        </div>
      </div>
      
      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">{item.name}</h3>
          <span className="text-primary-600 dark:text-primary-400 font-bold text-lg">₹{item.price}</span>
        </div>
        
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex-grow line-clamp-2">
          {item.description}
        </p>
        
        {quantity > 0 ? (
          <div className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 rounded-xl p-1 mt-auto">
             <button 
                onClick={() => onRemove && onRemove(item)}
                className="w-10 h-10 flex items-center justify-center rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-white shadow-sm hover:bg-gray-50 transition-colors"
             >
                <Minus className="w-4 h-4" />
             </button>
             <span className="font-bold text-gray-900 dark:text-white px-4">{quantity}</span>
             <button 
                onClick={() => onAdd && onAdd(item)}
                className="w-10 h-10 flex items-center justify-center rounded-lg bg-primary-600 text-white shadow-sm hover:bg-primary-700 transition-colors"
             >
                <Plus className="w-4 h-4" />
             </button>
          </div>
        ) : (
          <Button 
            variant="primary"
            disabled={!item.available}
            onClick={() => onAdd && onAdd(item)}
            className="w-full mt-auto"
          >
            <Plus className="w-4 h-4 mr-2" /> Add
          </Button>
        )}
      </div>
    </div>
  );
};
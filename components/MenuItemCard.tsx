import React from 'react';
import { MenuItem } from '../types';
import { Plus, Minus } from 'lucide-react';

interface MenuItemCardProps {
  item: MenuItem;
  onAdd?: (item: MenuItem) => void;
  onRemove?: (item: MenuItem) => void;
  quantity?: number;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onAdd, onRemove, quantity = 0 }) => {
  return (
    <div className={`flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 ${!item.available ? 'opacity-50' : ''}`}>
      {/* Left — name + price */}
      <div className="flex-1 min-w-0 pr-4">
        <p className="font-semibold text-gray-900 dark:text-white text-sm leading-snug truncate">{item.name}</p>
        <p className="text-orange-500 font-bold text-sm mt-0.5">₹{item.price}</p>
        {!item.available && (
          <span className="text-[10px] text-red-500 font-semibold">Sold Out</span>
        )}
      </div>

      {/* Right — add/remove */}
      {item.available && (
        quantity > 0 ? (
          <div className="flex items-center gap-2 bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-700 rounded-xl px-2 py-1">
            <button
              onClick={() => onRemove && onRemove(item)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-white"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="font-bold text-sm text-orange-600 dark:text-orange-400 w-5 text-center">{quantity}</span>
            <button
              onClick={() => onAdd && onAdd(item)}
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-orange-500 text-white"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => onAdd && onAdd(item)}
            className="flex items-center gap-1 px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-xl transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        )
      )}
    </div>
  );
};
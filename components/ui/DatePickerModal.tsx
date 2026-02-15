import React, { useState, useEffect, useRef } from 'react';
import { Button } from './Button';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

interface DatePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (dateString: string) => void;
  initialDate?: string; // DD/MM/YYYY
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const DatePickerModal: React.FC<DatePickerModalProps> = ({ isOpen, onClose, onConfirm, initialDate }) => {
  const [day, setDay] = useState(1);
  const [month, setMonth] = useState(0); // 0-indexed
  const [year, setYear] = useState(new Date().getFullYear() - 18);

  // Initialize from props
  useEffect(() => {
    if (isOpen) {
        if (initialDate && initialDate.length === 10) {
            const parts = initialDate.split('/');
            const d = parseInt(parts[0]);
            const m = parseInt(parts[1]);
            const y = parseInt(parts[2]);
            if (!isNaN(d)) setDay(d);
            if (!isNaN(m)) setMonth(m - 1);
            if (!isNaN(y)) setYear(y);
        }
    }
  }, [isOpen, initialDate]);

  const handleConfirm = () => {
    const d = day.toString().padStart(2, '0');
    const m = (month + 1).toString().padStart(2, '0');
    const y = year.toString();
    onConfirm(`${d}/${m}/${y}`);
    onClose();
  };

  const currentYear = new Date().getFullYear();
  // Years from Current+1 down to 1950
  const years = Array.from({ length: 100 }, (_, i) => (currentYear + 2) - i); 
  // Days 1-31
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white dark:bg-gray-800 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl relative z-10 flex flex-col"
          >
            <div className="p-6">
              <h3 className="text-center text-lg font-bold text-gray-900 dark:text-white mb-6">
                Select Date of Birth
              </h3>

              {/* Picker Container */}
              <div className="flex justify-between items-center h-48 mb-8 relative select-none">
                 {/* Selection Highlight Bar */}
                 <div className="absolute top-1/2 left-4 right-4 -translate-y-1/2 h-12 bg-orange-50 dark:bg-orange-500/10 rounded-xl -z-10 pointer-events-none border border-orange-100 dark:border-orange-500/20" />

                 {/* Days */}
                 <ScrollColumn 
                    items={days} 
                    selectedValue={day} 
                    onSelect={setDay} 
                    labelFn={(d: number) => d.toString()} 
                 />

                 {/* Months */}
                 <ScrollColumn 
                    items={MONTHS.map((_, i) => i)} 
                    selectedValue={month} 
                    onSelect={setMonth} 
                    labelFn={(m: number) => MONTHS[m]} 
                    className="flex-[1.5]"
                 />

                 {/* Years */}
                 <ScrollColumn 
                    items={years} 
                    selectedValue={year} 
                    onSelect={setYear} 
                    labelFn={(y: number) => y.toString()} 
                 />
              </div>

              {/* Footer Buttons */}
              <div className="flex gap-4">
                <Button 
                    variant="secondary" 
                    fullWidth 
                    onClick={onClose}
                    className="!bg-gray-100 dark:!bg-gray-700 !text-gray-600 dark:!text-gray-300 hover:!bg-gray-200 !rounded-full !py-3"
                >
                    Cancel
                </Button>
                <Button 
                    fullWidth 
                    onClick={handleConfirm}
                    className="!bg-orange-500 hover:!bg-orange-600 text-white !rounded-full !py-3 shadow-orange-500/30"
                >
                    Confirm
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// Scroll Column Component
const ScrollColumn = ({ items, selectedValue, onSelect, labelFn, className }: any) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const isUserScrolling = useRef(false);
    const timeoutRef = useRef<any>(null);

    // Initial scroll setup
    useEffect(() => {
        if (scrollRef.current) {
            const el = scrollRef.current.querySelector(`[data-value="${selectedValue}"]`);
            if (el) {
                el.scrollIntoView({ block: 'center' });
            }
        }
    }, []); 

    // Update scroll position when value changes externally (not by user scroll)
    useEffect(() => {
        if (isUserScrolling.current) return;
        
        if (scrollRef.current) {
            const el = scrollRef.current.querySelector(`[data-value="${selectedValue}"]`);
            if (el) {
                el.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }
        }
    }, [selectedValue]);

    const handleScroll = () => {
        if (!scrollRef.current) return;
        
        isUserScrolling.current = true;
        clearTimeout(timeoutRef.current);

        const container = scrollRef.current;
        // Calculate center point relative to the container's scroll window
        const containerCenter = container.scrollTop + (container.clientHeight / 2);

        const children = Array.from(container.children) as HTMLElement[];
        let closestItem = null;
        let minDiff = Infinity;

        for (const child of children) {
            const childCenter = child.offsetTop + (child.offsetHeight / 2);
            const diff = Math.abs(containerCenter - childCenter);
            
            if (diff < minDiff) {
                minDiff = diff;
                closestItem = child;
            }
        }

        if (closestItem) {
            const val = parseInt(closestItem.getAttribute('data-value') || '');
            if (!isNaN(val) && val !== selectedValue) {
                onSelect(val);
            }
        }

        // Reset user scrolling flag when scrolling stops
        timeoutRef.current = setTimeout(() => {
            isUserScrolling.current = false;
        }, 100);
    };

    return (
        <div 
            ref={scrollRef}
            onScroll={handleScroll}
            className={clsx(
                "h-full overflow-y-auto scrollbar-hide snap-y snap-mandatory py-[4.5rem] flex-1 text-center no-scrollbar",
                className
            )}
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
            {items.map((item: any) => {
                const isSelected = item === selectedValue;
                return (
                    <div 
                        key={item} 
                        data-value={item}
                        onClick={() => {
                            isUserScrolling.current = false;
                            onSelect(item);
                        }}
                        className={clsx(
                            "h-12 flex items-center justify-center snap-center cursor-pointer transition-all duration-200 select-none",
                            isSelected 
                                ? "text-orange-600 dark:text-orange-400 font-bold text-xl scale-110" 
                                : "text-gray-400 dark:text-gray-600 text-base font-medium opacity-50 hover:opacity-100"
                        )}
                    >
                        {labelFn(item)}
                    </div>
                );
            })}
        </div>
    );
}
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface MenuAction {
  label: string;
  icon?: React.ReactNode;
  onClick: (data: any) => void;
  color?: 'error' | 'success' | 'info' | 'warning' | 'default';
  disabled?: boolean;
}

interface ActionMenuProps {
  actions: MenuAction[];
  data: any;
}

const ActionMenu: React.FC<ActionMenuProps> = ({ actions, data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [placement, setPlacement] = useState<'top' | 'bottom'>('bottom');
  const [coords, setCoords] = useState({ top: 0, right: 0, bottom: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updateCoords = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const estimatedHeight = actions.length * 46 + 20; // safe estimation of menu height
      const spaceBelow = window.innerHeight - rect.bottom;
      
      if (spaceBelow < estimatedHeight && rect.top > estimatedHeight) {
        setPlacement('top');
        setCoords({
          top: 0,
          right: window.innerWidth - rect.right,
          bottom: window.innerHeight - rect.top + 8,
        });
      } else {
        setPlacement('bottom');
        setCoords({
          top: rect.bottom + 8,
          right: window.innerWidth - rect.right,
          bottom: 0,
        });
      }
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current && !menuRef.current.contains(event.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleScrollOrResize = () => {
      if (isOpen) setIsOpen(false);
    };

    if (isOpen) {
      updateCoords();
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('scroll', handleScrollOrResize, true);
      window.addEventListener('resize', handleScrollOrResize);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen]);

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isOpen) {
      updateCoords();
    }
    setIsOpen(!isOpen);
  };

  const getColorClasses = (color?: string) => {
    switch (color) {
      case 'error':
        return 'text-error-brand hover:bg-error-brand/10';
      case 'success':
        return 'text-success-brand hover:bg-success-brand/10';
      case 'info':
        return 'text-info-brand hover:bg-info-brand/10';
      case 'warning':
        return 'text-warning-brand hover:bg-warning-brand/10';
      default:
        return 'text-on-surface/70 hover:bg-surface-container-low hover:text-primary-brand';
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        onClick={toggleMenu}
        className={`flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-300 ${
          isOpen 
            ? 'bg-primary-brand/10 text-primary-brand shadow-[inset_0px_2px_4px_rgba(0,0,0,0.05)]' 
            : 'text-on-surface/30 hover:bg-surface-container-low hover:text-primary-brand'
        }`}
        type="button"
      >
        <MoreVertical className="w-5 h-5" />
      </button>

      {isOpen && createPortal(
        <div className="fixed inset-0 z-[99999] pointer-events-none">
          <AnimatePresence mode="wait">
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, scale: 0.9, y: placement === 'top' ? 10 : -10, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.9, y: placement === 'top' ? 10 : -10, filter: 'blur(10px)' }}
              transition={{ 
                duration: 0.2, 
                ease: [0.23, 1, 0.32, 1] 
              }}
              className="absolute bg-white/95 backdrop-blur-2xl rounded-2xl shadow-[0px_25px_60px_rgba(0,0,0,0.25)] border border-white p-2 min-w-[220px] pointer-events-auto"
              style={
                placement === 'top'
                  ? {
                      bottom: coords.bottom,
                      right: coords.right,
                    }
                  : {
                      top: coords.top,
                      right: coords.right,
                    }
              }
            >
              <div className="flex flex-col gap-1">
                {actions.map((action, index) => (
                  <button
                    key={index}
                    disabled={action.disabled}
                    onClick={(e) => {
                      e.stopPropagation();
                      action.onClick(data);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-[13px] font-bold tracking-tight transition-all duration-200 group ${
                      action.disabled
                        ? 'opacity-40 cursor-not-allowed text-on-surface/40'
                        : getColorClasses(action.color)
                    }`}
                    type="button"
                  >
                    {action.icon && (
                      <span className="flex-shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:translate-x-0.5">
                        {action.icon}
                      </span>
                    )}
                    <span className="flex-1 text-left">{action.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>,
        document.body
      )}
    </>
  );
};

export default ActionMenu;

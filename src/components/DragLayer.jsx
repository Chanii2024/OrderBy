
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const DragLayer = ({ isDragging, draggedItem, selectedItems }) => {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const updateMousePosition = (e) => {
            setMousePosition({ x: e.clientX, y: e.clientY });
        };

        if (isDragging) {
            window.addEventListener('mousemove', updateMousePosition);
        }

        return () => {
            window.removeEventListener('mousemove', updateMousePosition);
        };
    }, [isDragging]);

    if (!isDragging || !draggedItem) return null;

    // Use current mouse position to position the preview
    // We center the preview on the cursor for better visibility
    const style = {
        position: 'fixed',
        top: 0,
        left: 0, 
        transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
        pointerEvents: 'none',
        zIndex: 9999,
        willChange: 'transform'
    };

    // Determine how many items are being dragged
    const count = selectedItems && selectedItems.length > 0 ? selectedItems.length : 1;
    
    // Get preview image
    const previewImage = draggedItem.preview;

    return createPortal(
        <div style={style}>
            <div className="relative -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                {/* Clean thumbnail stack */}
                <div className="relative">
                    {/* Stack effect for multiple items */}
                    {count > 1 && (
                        <>
                            <div className="absolute top-0 left-0 w-16 h-16 bg-white/20 rounded-xl border border-white/40 transform rotate-6 translate-x-2 translate-y-2" />
                            <div className="absolute top-0 left-0 w-16 h-16 bg-white/40 rounded-xl border border-white/60 transform -rotate-3 translate-x-1 translate-y-1" />
                        </>
                    )}
                    
                    {/* Main Preview Container */}
                    <div className="relative w-16 h-16 rounded-xl border-2 border-white/80 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden ring-4 ring-primary/30 bg-app-bg">
                        <img 
                            src={previewImage} 
                            alt="Drag Preview" 
                            className="w-full h-full object-cover" 
                        />
                        
                        {/* Count Badge */}
                        {count > 1 && (
                            <div className="absolute inset-0 bg-primary/20 backdrop-blur-[1px] flex items-center justify-center">
                                <span className="bg-primary text-white text-xs font-black px-2 py-1 rounded-full shadow-lg border border-white/20">
                                    {count}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default DragLayer;

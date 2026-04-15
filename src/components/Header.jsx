import React from 'react';


const Header = () => {
    return (
        <header className="py-8 sm:py-12 px-4 sm:px-6 text-center animate-in fade-in zoom-in duration-1000">
            <div className="flex items-center justify-center gap-3 sm:gap-4 mb-3">
                <div className="p-1 rounded-2xl shadow-xl shadow-primary/30 rotate-3 overflow-hidden">
                    <img src="/logo.svg" alt="OrderBy Logo" className="w-12 h-12 sm:w-16 h-16" />
                </div>
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-text-main">
                    OrderBy
                </h1>
            </div>
            <p className="text-text-muted max-w-lg mx-auto italic text-sm sm:text-base font-medium opacity-80">
                Bulk rename, group, and process your images with high-performance lanes.
            </p>
        </header>
    );
};

export default Header;

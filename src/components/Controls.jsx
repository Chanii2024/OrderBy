import React from 'react';
import { Settings, Zap, Play, Download, Loader2, Archive, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import Select from './Select';
import { formatIndex } from '../utils/imageProcessor';

const Controls = ({
    config,
    onConfigChange,
    onProcess,
    onDownload,
    onReset,
    processing,
    progress,
    total,
    hasImages,
    isDone,
    downloadComplete
}) => {
    // Generate preview filename
    const separator = config.style === 'none' ? '' : config.style;
    const samplePad = config.indexStyle === '1' ? (config.padding || 1) : 0;
    const sampleIndex = formatIndex(config.start, config.indexStyle, samplePad);
    const sampleExt = config.format === 'original' ? 'jpg' : config.format;
    const previewFilename = `${config.prefix}${separator}${sampleIndex}.${sampleExt}`;

    return (
        <div className="glass-card p-5 sm:p-8 md:p-10 space-y-8 sm:space-y-10 relative overflow-hidden">
            {/* Background Polish */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2" />

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 sm:gap-3">
                    <div className="bg-primary/10 p-2 rounded-xl border border-primary/20 sm:p-2.5">
                        <Settings className="text-primary w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <h3 className="font-heading text-xl sm:text-2xl font-bold text-text-main">Global Settings</h3>
                </div>

                {/* Live Preview Panel */}
                <div className="hidden sm:flex flex-col items-end gap-1.5 px-8 py-3.5 bg-white dark:bg-slate-900 rounded-2xl border border-primary/20 dark:border-primary/40 shadow-sm group transition-all duration-500 hover:border-primary/50">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 leading-none">Live Preview</span>
                    <span className="text-sm font-mono font-bold text-primary leading-none tracking-tight">{previewFilename}</span>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text-muted block ml-1">Name Prefix</label>
                    <input
                        type="text"
                        value={config.prefix}
                        onChange={(e) => onConfigChange({ prefix: e.target.value })}
                        placeholder="e.g. T"
                        className="input-field w-full text-lg shadow-sm"
                    />
                </div>

                <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text-muted block ml-1">Start Index</label>
                    <input
                        type="number"
                        min="1"
                        value={config.start}
                        onChange={(e) => onConfigChange({ start: parseInt(e.target.value) || 1 })}
                        className="input-field w-full text-lg shadow-sm"
                    />
                </div>

                <div className="space-y-3 relative z-[30]">
                    <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text-muted block ml-1">Style Separator</label>
                    <Select
                        value={config.style}
                        onChange={(e) => onConfigChange({ style: e.target.value })}
                        options={[
                            { value: 'none', label: 'None' },
                            { value: '-', label: 'Dash (-)' },
                            { value: '_', label: 'Underscore (_)' },
                            { value: ' ', label: 'Space ( )' },
                        ]}
                        className="py-3"
                    />
                </div>

                <div className="space-y-3 relative z-[25]">
                    <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text-muted block ml-1">Indexing Style</label>
                    <Select
                        value={config.indexStyle}
                        onChange={(e) => onConfigChange({ indexStyle: e.target.value })}
                        options={[
                            { value: '1', label: 'Numeric (1, 2, 3)' },
                            { value: 'a', label: 'Alpha Lower (a, b, c)' },
                            { value: 'A', label: 'Alpha Upper (A, B, C)' },
                            { value: 'i', label: 'Roman Lower (i, ii, iii)' },
                            { value: 'I', label: 'Roman Upper (I, II, III)' },
                        ]}
                        className="py-3"
                    />
                </div>

                {config.indexStyle === '1' && (
                    <div className="space-y-3 relative z-[23] animate-in slide-in-from-top-2 duration-300">
                        <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text-muted block ml-1">Numeric Padding</label>
                        <Select
                            value={String(config.padding)}
                            onChange={(e) => onConfigChange({ padding: parseInt(e.target.value) })}
                            options={[
                                { value: '1', label: 'No Padding (1)' },
                                { value: '2', label: '2 Digits (01)' },
                                { value: '3', label: '3 Digits (001)' },
                                { value: '4', label: '4 Digits (0001)' },
                            ]}
                            className="py-3"
                        />
                    </div>
                )}

                <div className="space-y-3 relative z-[20]">
                    <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text-muted block ml-1">Export Format</label>
                    <Select
                        value={config.format}
                        onChange={(e) => onConfigChange({ format: e.target.value })}
                        options={[
                            { value: 'original', label: 'Original' },
                            { value: 'png', label: 'PNG' },
                            { value: 'jpg', label: 'JPG' },
                            { value: 'webp', label: 'WebP' },
                        ]}
                        className="py-3"
                    />
                </div>

                <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text-muted block ml-1">ZIP File Name</label>
                    <input
                        type="text"
                        value={config.zipName}
                        onChange={(e) => onConfigChange({ zipName: e.target.value })}
                        placeholder="OrderBy"
                        className="input-field w-full text-lg shadow-sm"
                    />
                </div>
            </div>

            {/* Mobile Only Preview */}
            <div className="sm:hidden p-4 bg-primary/5 rounded-xl border border-primary/10 flex flex-col gap-1 items-center">
                <span className="text-[9px] font-black uppercase tracking-widest text-primary/60">Sample Filename</span>
                <span className="text-sm font-mono font-bold text-primary">{previewFilename}</span>
            </div>

            <div className="space-y-4 pt-6 border-t border-primary/10">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text-muted block ml-1">Processing Speed</label>
                <div className="flex p-1.5 bg-input-bg rounded-2xl w-full border border-primary/10 shadow-inner">
                    <button
                        onClick={() => onConfigChange({ mode: 'single' })}
                        className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${config.mode === 'single' ? 'bg-card-bg shadow-sm text-primary scale-[1.02] border border-primary/10' : 'text-text-muted hover:text-text-main'}`}
                    >
                        Single Lane
                    </button>
                    <button
                        onClick={() => onConfigChange({ mode: 'multi' })}
                        className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${config.mode === 'multi' ? 'btn-primary shadow-xl scale-[1.02]' : 'text-text-muted hover:text-text-main'}`}
                    >
                        <Zap size={14} fill="currentColor" />
                        Parallel Lane
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 pt-6">
                <div className="flex flex-col sm:flex-row gap-4">
                    <button
                        onClick={onProcess}
                        disabled={!hasImages || processing || isDone}
                        className={`flex-1 w-full flex items-center justify-center gap-2 py-3 shadow-xl whitespace-nowrap rounded-xl transition-all font-bold text-sm tracking-wide ${(!hasImages || processing || isDone) ? 'bg-primary/50 text-white/50 cursor-not-allowed' : 'btn-primary hover:scale-[1.02] active:scale-95'}`}
                    >
                        {processing ? (
                            <>
                                <Loader2 className="animate-spin" size={18} />
                                Processing {progress}/{total}
                            </>
                        ) : (
                            <>
                                <Play size={18} fill="currentColor" />
                                Start Processing
                            </>
                        )}
                    </button>

                    <button
                        onClick={onDownload}
                        disabled={!isDone || processing}
                        className={`flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-sm tracking-wide transition-all border-2 border-primary/20 bg-card-bg text-primary hover:bg-primary hover:text-white shadow-lg relative overflow-hidden group ${!isDone ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer hover:border-primary'} ${isDone && !downloadComplete ? 'animate-pulse ring-4 ring-primary/20' : ''}`}
                    >
                        <div className={`absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ${isDone && !downloadComplete ? 'translate-y-0 animate-pulse' : ''}`} />
                        <span className="relative z-10 flex items-center gap-2">
                            {total > 1 ? <Archive size={18} /> : <Download size={18} />}
                            Download
                        </span>
                    </button>
                </div>

                {/* Progress Bar */}
                {(processing || isDone) && (
                    <div className="w-full bg-primary/5 h-2 rounded-full overflow-hidden mt-6 relative border border-primary/10">
                        <motion.div
                            className="bg-primary h-full shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                            initial={{ width: 0 }}
                            animate={{ width: `${(progress / (total || 1)) * 100}%` }}
                        />
                    </div>
                )}

                {/* Success Message & New Batch Action */}
                {isDone && (
                    <div className="animate-in slide-in-from-bottom-4 duration-500 mt-6 p-4 rounded-xl border border-green-500/20 bg-green-500/5 dark:bg-green-500/10 flex flex-col items-center gap-4 text-center">
                        <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            <div className="p-1 bg-green-500/20 rounded-full">
                                <Check size={16} strokeWidth={3} />
                            </div>
                            <span className="font-bold text-sm">Processed {total} images successfully!</span>
                        </div>

                        {!downloadComplete ? (
                            <p className="text-xs text-text-muted animate-pulse">
                                Click <span className="font-bold text-primary">Download</span> to save your files.
                            </p>
                        ) : (
                            <button
                                onClick={onReset}
                                className="px-8 py-2 bg-text-main text-app-bg rounded-lg font-bold text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg"
                            >
                                Start New Batch
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Controls;

import React, { useState } from 'react';
import { Folder, X, Plus, FolderPlus } from 'lucide-react';

const GroupManager = ({ groups, onAddGroup, onDeleteGroup, activeGroupId, onSelectGroup, dragOverGroupId, compact = false }) => {
    const [newGroupName, setNewGroupName] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!newGroupName.trim()) return;
        onAddGroup(newGroupName.trim());
        setNewGroupName('');
    };

    return (
        <div className={compact ? "flex flex-wrap items-center gap-3 w-full" : "space-y-5 animate-in fade-in duration-500"}>
            {!compact && (
                <div className="flex items-center justify-between">
                    <h3 className="font-heading text-lg sm:text-xl font-bold flex items-center gap-2 text-text-main">
                        <div className="p-1.5 bg-accent/10 rounded-lg">
                            <FolderPlus className="text-accent w-4 h-4 sm:w-5 sm:h-5" />
                        </div>
                        Folders / Groups
                    </h3>
                </div>
            )}

            <div className="flex flex-wrap gap-2 sm:gap-3">
                {groups.map((group) => {
                    const isDragOver = dragOverGroupId === group.id;
                    const isActive = activeGroupId === group.id;

                    return (
                        <button
                            key={group.id}
                            data-group-id={group.id}
                            onClick={() => onSelectGroup(group.id)}
                            className={`flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl border transition-all duration-300 relative group
                  ${isActive
                                    ? 'bg-primary text-white border-primary shadow-lg shadow-primary/25 scale-105 z-10 font-bold'
                                    : 'glass-card border-border/50 text-text-muted hover:text-text-main hover:border-primary/30 font-medium'}
                  ${isDragOver ? 'scale-115 !border-primary ring-4 ring-primary/30 bg-primary shadow-2xl shadow-primary/40 !text-white z-50 animate-pulse' : ''}
                  `}
                        >
                            <Folder size={14} className={`${isActive || isDragOver ? 'fill-white/20 text-white' : 'text-text-muted group-hover:text-primary'} ${isDragOver ? 'scale-125' : ''} transition-transform sm:w-4 sm:h-4`} />
                            <span className="text-xs sm:text-sm">{group.name}</span>
                            {group.id !== 'default' && (
                                <div
                                    className={`p-0.5 rounded-full transition-colors ${isActive ? 'hover:bg-white/20' : 'hover:bg-red-500/10 hover:text-red-500'}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteGroup(group.id);
                                    }}
                                >
                                    <X size={12} className="sm:w-3.5 sm:h-3.5" />
                                </div>
                            )}
                        </button>
                    )
                })}

                <form onSubmit={handleSubmit} className="relative group w-full sm:w-auto mt-2 sm:mt-0">
                    <input
                        type="text"
                        value={newGroupName}
                        onChange={(e) => setNewGroupName(e.target.value)}
                        placeholder="New Group..."
                        className="input-field py-2 sm:py-2.5 pr-10 text-sm w-full sm:w-[160px] sm:focus:w-[200px] transition-all duration-300 bg-input-bg"
                    />
                    <button
                        type="submit"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all duration-300 group-hover:scale-105"
                    >
                        <Plus size={16} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default GroupManager;

import React from 'react';
import { motion, Reorder, AnimatePresence } from 'framer-motion';
import { GripVertical, X, Image as ImageIcon } from 'lucide-react';
import Select from './Select';
import DragLayer from './DragLayer';

const ImageGrid = ({ images, onReorder, onDelete, onMoveGroup, groups, selectionMode, selectedOrder, selectionLabels, onImageClick, onDragOverGroup, onDragStart, onDragEnd, isExpanded = false }) => {

    const [draggedItemId, setDraggedItemId] = React.useState(null);

    // Helper to get selection index
    const getSelectionIndex = (id) => {
        if (selectionLabels && selectionLabels[id]) {
            return selectionLabels[id];
        }
        const index = selectedOrder.indexOf(id);
        return index > -1 ? index + 1 : null;
    };

    const internalOnDragStart = (id) => {
        onDragStart();
        setDraggedItemId(id);
    };

    const handleDrag = (event, info) => {
        // Use client coordinates for more consistent element detection
        const x = event.clientX || info.point.x;
        const y = event.clientY || info.point.y;

        const elements = document.elementsFromPoint(x, y);

        // Find the first element that is a group button or inside one
        const groupBtn = elements.find(el =>
            el.hasAttribute?.('data-group-id') || el.closest?.('[data-group-id]')
        )?.closest?.('[data-group-id]');

        if (groupBtn) {
            onDragOverGroup(groupBtn.getAttribute('data-group-id'));
        } else {
            onDragOverGroup(null);
        }
    };

    const internalOnDragEnd = (event, info, image) => {
        onDragOverGroup(null);
        setDraggedItemId(null);

        const x = event.clientX || info.point.x;
        const y = event.clientY || info.point.y;
        const elements = document.elementsFromPoint(x, y);

        const groupBtn = elements.find(el =>
            el.hasAttribute?.('data-group-id') || el.closest?.('[data-group-id]')
        )?.closest?.('[data-group-id]');

        let targetGroupId = null;
        if (groupBtn) {
            targetGroupId = groupBtn.getAttribute('data-group-id');
            if (targetGroupId === image.groupId) targetGroupId = null;
        }

        const imageIds = selectedOrder.includes(image.id) ? selectedOrder : [image.id];
        onDragEnd(imageIds, targetGroupId);
    };

    const handlePointerDown = (image, e) => {
        // Skip if clicking interactive elements
        if (e.target.closest('button, select, div[role="button"]')) return;

        const startX = e.clientX;
        const startY = e.clientY;
        let dragStarted = false;

        const onMouseMove = (moveEvent) => {
            if (!dragStarted) {
                const dist = Math.sqrt(
                    Math.pow(moveEvent.clientX - startX, 2) +
                    Math.pow(moveEvent.clientY - startY, 2)
                );
                if (dist > 5) {
                    dragStarted = true;
                    internalOnDragStart(image.id);
                }
            }

            if (dragStarted) {
                handleDrag(moveEvent, { point: { x: moveEvent.clientX, y: moveEvent.clientY } });
            }
        };

        const onMouseUp = (upEvent) => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);

            if (dragStarted) {
                internalOnDragEnd(upEvent, { point: { x: upEvent.clientX, y: upEvent.clientY } }, image);
            } else {
                // If it was just a click, selection is handled by ItemContent's onClick
                // which will fire after pointer up.
            }
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
    };

    const ItemContent = ({ image, index, selectedCount }) => {
        const selectionIndex = getSelectionIndex(image.id);
        const isSelected = selectionIndex !== null;

        const handleMouseEnter = (e) => {
            // "Paint" selection: If Shift is held in selection mode, toggle the item selection.
            if (selectionMode && e.shiftKey) {
                onImageClick(image.id);
            }
        };

        return (
            <div
                data-id={image.id}
                onMouseEnter={handleMouseEnter}
                className={`flex ${isExpanded ? 'flex-col h-full gap-3' : 'flex-col sm:flex-row sm:items-center gap-4'} p-3 ${isExpanded ? '' : 'pr-4'} rounded-xl glass-card border transition-all duration-300 group hover:shadow-lg relative overflow-hidden select-none
                    ${selectionMode
                        ? 'cursor-pointer hover:border-primary border-transparent'
                        : 'border-transparent hover:border-primary/30'
                    }
                    ${isSelected ? 'border-primary bg-primary/5 ring-1 ring-primary/20' : ''}
                `}
                onClick={(e) => {
                    // Toggle selection if in selection mode OR if Ctrl/Cmd is pressed
                    if (selectionMode || e.ctrlKey || e.metaKey) {
                        e.stopPropagation();
                        onImageClick(image.id);
                    }
                }}
            >
                {isSelected && (
                    <div className="absolute top-0 right-0 p-1 bg-primary text-white rounded-bl-xl text-[10px] font-black z-10">
                        #{selectionIndex}
                    </div>
                )}

                <div className={`flex items-center ${isExpanded ? 'flex-col w-full gap-3' : 'gap-4 w-full sm:w-auto'}`}>
                    {!isExpanded && (
                        <div className={`flex items-center justify-center transition-colors ${selectionMode ? 'px-2' : 'cursor-grab text-text-muted/40 hover:text-primary'}`}>
                            {selectionMode ? (
                                <div className={`w-8 flex justify-center shrink-0`}>
                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] font-bold transition-all shrink-0
                                        ${isSelected
                                            ? 'border-primary bg-primary text-white scale-110'
                                            : 'border-text-muted/30 text-transparent group-hover:border-primary/50'
                                        }`}>
                                        {isSelected && selectionIndex}
                                    </div>
                                </div>
                            ) : (
                                <div className="w-8 flex items-center justify-center gap-1 shrink-0 select-none">
                                    <span className="text-[10px] font-black tabular-nums text-text-muted/40 w-4 text-right">
                                        {index + 1}
                                    </span>
                                    <GripVertical size={16} className="shrink-0" />
                                </div>
                            )}
                        </div>
                    )}

                    <div className={`relative ${isExpanded ? 'w-full aspect-[4/3]' : 'w-16 h-16'} rounded-lg overflow-hidden flex-shrink-0 border border-primary/10 shadow-sm group-hover:shadow-md transition-all pointer-events-none`}>
                        <img
                            src={image.preview}
                            alt={image.name}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                        {isExpanded && selectionMode && (
                            <div className="absolute top-2 left-2">
                                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all shadow-sm
                                    ${isSelected
                                        ? 'border-primary bg-primary text-white scale-110'
                                        : 'border-white/50 bg-black/20 text-transparent backdrop-blur-sm group-hover:border-primary/50'
                                    }`}>
                                    {isSelected && selectionIndex}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className={`${isExpanded ? 'w-full text-center' : 'flex-grow min-w-0'} flex flex-col justify-center gap-0.5 pointer-events-none`}>
                        <p className={`font-bold text-sm truncate transition-colors ${isSelected ? 'text-primary' : 'text-text-main group-hover:text-primary'}`}>
                            {image.name}
                        </p>
                        <div className={`flex items-center gap-2 ${isExpanded ? 'justify-center' : ''}`}>
                            {!isExpanded && isSelected && (
                                <span className="text-[10px] font-bold uppercase tracking-wider text-white bg-primary px-1.5 py-0.5 rounded">
                                    #{selectionIndex}
                                </span>
                            )}
                            <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted bg-primary/5 px-1.5 py-0.5 rounded">
                                {(image.file.size / 1024).toFixed(1)} KB
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted/60">
                                {image.file.type.split('/')[1]}
                            </span>
                        </div>
                    </div>

                    {!isExpanded && (
                        <div className="sm:hidden ml-auto">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(image.id);
                                }}
                                className="p-2 rounded-lg text-text-muted hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 transition-all"
                                title="Remove image"
                            >
                                <X size={18} />
                            </button>
                        </div>
                    )}
                </div>

                {!isExpanded && (
                    <div className="flex items-center gap-3 relative z-30 w-full sm:w-auto sm:ml-auto justify-between sm:justify-end">
                        <div className="relative flex-grow sm:flex-grow-0 sm:w-[140px]" onClick={(e) => e.stopPropagation()}>
                            <Select
                                value={image.groupId}
                                onChange={(e) => onMoveGroup(image.id, e.target.value)}
                                options={groups.map(g => ({ value: g.id, label: g.name }))}
                                placeholder="Group"
                                className="!h-9 !py-0 !px-4 text-[11px] font-bold !border-primary dark:!border-white/10 !bg-white dark:!bg-slate-900 text-slate-900 dark:text-white shadow-lg !rounded-full transition-all"
                            />
                        </div>

                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete(image.id);
                            }}
                            className="hidden sm:block p-2 rounded-lg text-text-muted hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 transition-all"
                            title="Remove image"
                        >
                            <X size={18} />
                        </button>
                    </div>
                )}
            </div>
        );
    }



    const renderItem = (image, index) => {
        const isBeingDragged = draggedItemId === image.id;
        const Component = isExpanded ? motion.div : Reorder.Item;
        const props = isExpanded ? {
            layout: true,
            initial: { opacity: 0, y: 15 },
            animate: {
                opacity: isBeingDragged ? 0.4 : 1,
                scale: isBeingDragged ? 0.98 : 1
            },
            className: `relative touch-none h-full`
        } : {
            value: image,
            dragListener: !selectionMode,
            onDragStart: () => internalOnDragStart(image.id),
            onDrag: handleDrag,
            onDragEnd: (e, info) => internalOnDragEnd(e, info, image),
            initial: { opacity: 0, y: 15 },
            animate: {
                opacity: isBeingDragged ? 0.4 : 1,
                scale: isBeingDragged ? 0.98 : 1
            },
            className: `relative touch-none`
        };

        // For expanded mode, we keep manual pointer handling if needed, 
        // but for now reordering is only fully enabled in list view via Reorder.
        if (isExpanded) {
            props.onPointerDown = (e) => handlePointerDown(image, e);
        }

        return (
            <Component key={image.id} {...props}>
                <ItemContent
                    image={image}
                    index={index}
                    selectedCount={selectedOrder.length}
                />
            </Component>
        );
    };

    return (
        <>
            <DragLayer
                isDragging={!!draggedItemId && selectedOrder.length > 1}
                draggedItem={images.find(i => i.id === draggedItemId)}
                selectedItems={selectedOrder.length > 0 ? selectedOrder : (draggedItemId ? [draggedItemId] : [])}
            />

            {isExpanded ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pb-20">
                    {images.map((image, index) => renderItem(image, index))}
                </div>
            ) : (
                <Reorder.Group axis="y" values={images} onReorder={onReorder} className="flex flex-col gap-3">
                    {images.map((image, index) => renderItem(image, index))}
                </Reorder.Group>
            )}
        </>
    );
};


export default ImageGrid;

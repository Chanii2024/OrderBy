import React, { useState, useEffect, useMemo } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import Dropzone from './components/Dropzone'
import GroupManager from './components/GroupManager'
import ImageGrid from './components/ImageGrid'
import Controls from './components/Controls'
import { processImage, generateZip, downloadSingle } from './utils/imageProcessor'
import confetti from 'canvas-confetti'
import { Sun, Moon, Maximize2, Minimize2, Check, HelpCircle } from 'lucide-react'

function App() {
  const [images, setImages] = useState([])
  const [darkMode, setDarkMode] = useState(true)
  const [isDragging, setIsDragging] = useState(false)
  const [groups, setGroups] = useState([{ id: 'default', name: 'Main Folder' }])
  const [activeGroupId, setActiveGroupId] = useState('default')
  const [config, setConfig] = useState({
    prefix: 'T',
    start: 1,
    style: '-',
    format: 'original',
    mode: 'single',
    indexStyle: '1',
    padding: 2,
    zipName: 'OrderBy'
  })

  const [processing, setProcessing] = useState(false)
  const [processedResults, setProcessedResults] = useState([])
  const [progress, setProgress] = useState(0)

  // Initialize theme based on preference or local storage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      setDarkMode(true)
    } else if (savedTheme === 'light') {
      setDarkMode(false)
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true)
    }
  }, [])

  useEffect(() => {
    if (isDragging) {
      document.body.style.userSelect = 'none'
      document.body.style.webkitUserSelect = 'none'
    } else {
      document.body.style.userSelect = ''
      document.body.style.webkitUserSelect = ''
    }
  }, [isDragging])

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [darkMode])

  const handleImagesAdded = (newImages) => {
    setImages(prev => [...prev, ...newImages.map(img => ({ ...img, groupId: activeGroupId }))])
  }

  const handleReset = () => {
    setImages([])
    setProcessedResults([])
    setGroups([{ id: 'default', name: 'Main Folder' }])
    setActiveGroupId('default')
    setProcessing(false)
    setDownloadComplete(false)
    setProgress(0)
    setConfig(prev => ({ ...prev, start: 1 }))
  }

  const handleAddGroup = (name) => {
    const newGroup = { id: Math.random().toString(36).substr(2, 9), name }
    setGroups(prev => [...prev, newGroup])
  }

  const handleDeleteGroup = (id) => {
    setGroups(prev => prev.filter(g => g.id !== id))
    setImages(prev => prev.map(img => img.groupId === id ? { ...img, groupId: 'default' } : img))
    if (activeGroupId === id) setActiveGroupId('default')
  }

  const [dragOverGroupId, setDragOverGroupId] = useState(null)

  const handleDragOverGroup = (id) => {
    setDragOverGroupId(id)
  }

  const handleMoveGroup = (imageIds, groupId) => {
    const ids = Array.isArray(imageIds) ? imageIds : [imageIds];
    setImages(prev => prev.map(img => ids.includes(img.id) ? { ...img, groupId } : img))
    // Remove moved items from selection
    setSelectedOrder(prev => prev.filter(id => !ids.includes(id)))
    setDragOverGroupId(null)
    // If no items selected left, maybe exit selection mode? Optional.
    if (selectedOrder.length === ids.length && isSelectionMode) {
      setIsSelectionMode(false)
    }
  }

  const activeImages = images.filter(img => img.groupId === activeGroupId)

  const [isSelectionMode, setIsSelectionMode] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState([])
  const [isExpandedMode, setIsExpandedMode] = useState(false) // State for full screen mode

  // Clip Mode State
  const [isClipMode, setIsClipMode] = useState(false)
  const [clipParentId, setClipParentId] = useState(null)
  const [subItems, setSubItems] = useState({}) // { childId: { parentId: '...', subIndex: 1 } }

  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode)
    if (isSelectionMode) setIsExpandedMode(false)
    setSelectedOrder([])
  }

  const handleSelectionClick = (id) => {
    if (!isSelectionMode) {
      setIsSelectionMode(true)
    }

    if (isClipMode) {
      if (!clipParentId) {
        // First selection in Clip Mode becomes the parent
        setClipParentId(id);
        if (!selectedOrder.includes(id)) {
          setSelectedOrder(prev => [...prev, id]);
        }
      } else {
        // Subsequent selections are sub-items
        if (selectedOrder.includes(id)) {
          // Deselecting: remove from subItems and selectedOrder
          setSubItems(prev => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
          setSelectedOrder(prev => prev.filter(itemId => itemId !== id));
          if (id === clipParentId) {
            setClipParentId(null);
          }
        } else {
          // Selecting new sub-item
          // Calculate sub-index based on existing sub-items for this parent
          const existingSubItems = Object.values(subItems).filter(item => item.parentId === clipParentId);
          const nextSubIndex = existingSubItems.length + 1;

          setSubItems(prev => ({
            ...prev,
            [id]: { parentId: clipParentId, subIndex: nextSubIndex }
          }));
          setSelectedOrder(prev => [...prev, id]);
        }
      }
    } else {
      // Normal Selection
      // Use standard logic but also clear any clip-related state for this specific item if deselecting
      if (selectedOrder.includes(id)) {
        setSelectedOrder(prev => prev.filter(itemId => itemId !== id));
        // Cleanup if it was a parent or sub-item
        if (id === clipParentId) setClipParentId(null);
        setSubItems(prev => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      } else {
        setSelectedOrder(prev => [...prev, id]);
        // If we start clicking normally, we might want to reset the current clip parent?
        // The user requirement says "it should work till i off C mode".
        // So normal clicks shouldn't disturb the *current* clip parent potentially, 
        // but usually you wouldn't mix regular clicks while "holding" a parent. 
        // Let's reset clipParentId to be safe/clean if they are clicking normally.
        setClipParentId(null);
      }
    }
  }

  const applySelectionOrder = () => {
    const selectedImagesList = selectedOrder.map(id => activeImages.find(img => img.id === id)).filter(Boolean)
    const unselectedImagesList = activeImages.filter(img => !selectedOrder.includes(img.id))
    const newActiveOrder = [...selectedImagesList, ...unselectedImagesList]

    const otherImages = images.filter(img => img.groupId !== activeGroupId)
    setImages([...otherImages, ...newActiveOrder])

    setIsSelectionMode(false)
    setIsExpandedMode(false)
    setSelectedOrder([])
    setIsClipMode(false)
    setClipParentId(null)
    setSubItems({})
  }

  // Toggle Clip Mode with 'C' key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key.toLowerCase() === 'c' && isSelectionMode) {
        setIsClipMode(prev => {
          const next = !prev;
          // Reset clip state when toggling
          if (!next) {
            setClipParentId(null);
          }
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSelectionMode]);

  // Calculate selection labels for display
  const selectionLabels = useMemo(() => {
    let mainCounter = 0;
    const labels = {};
    selectedOrder.forEach(id => {
      if (subItems[id]) {
        labels[id] = `${mainCounter}.${subItems[id].subIndex}`;
      } else {
        mainCounter++;
        labels[id] = mainCounter;
      }
    });
    return labels;
  }, [selectedOrder, subItems]);

  const [downloadComplete, setDownloadComplete] = useState(false)

  const handleProcess = async () => {
    if (images.length === 0) return
    setProcessing(true)
    setProgress(0)
    setProcessedResults([])
    setDownloadComplete(false)

    // 1. Determine the effective list of images.
    // If the user is in selection mode and has selected some images, we pretend they clicked "Apply Order"
    // so that the processing respects the visual numbers (#1, #2...) they see.
    let effectiveImages = [...images]
    if (isSelectionMode && selectedOrder.length > 0) {
      // Same logic as applySelectionOrder but on local variables
      const activeGroupImgs = images.filter(img => img.groupId === activeGroupId)
      const selectedImagesList = selectedOrder.map(id => {
        const img = activeGroupImgs.find(i => i.id === id);
        if (!img) return null;
        // Merge subItems state if present (for Selection Mode processing)
        if (subItems[id]) {
          return { ...img, customData: { ...subItems[id] } };
        }
        return img;
      }).filter(Boolean)
      const unselectedImagesList = activeGroupImgs.filter(img => !selectedOrder.includes(img.id))
      const newActiveOrder = [...selectedImagesList, ...unselectedImagesList]

      const otherImages = images.filter(img => img.groupId !== activeGroupId)
      effectiveImages = [...otherImages, ...newActiveOrder]
    }

    // 2. Sort images based on group order to ensure T-1, T-2... follows the visible group structure
    const sortedImages = []
    groups.forEach(group => {
      const groupImages = effectiveImages.filter(img => img.groupId === group.id)
      sortedImages.push(...groupImages)
    })

    const results = []

    if (config.mode === 'single') {
      let currentMainIndex = 0;
      const idToIndexMap = new Map(); // Store assigned main index for each ID

      for (let i = 0; i < sortedImages.length; i++) {
        const img = sortedImages[i];
        let indexForProcessing;

        if (img.customData && img.customData.subIndex) {
          // It's a sub-item. Try to find its specific parent's index.
          const parentIndex = idToIndexMap.get(img.customData.parentId);

          // If parent found, use it. If not (parent unavailable or comes later), fall back to current context.
          const baseIndex = parentIndex !== undefined ? parentIndex : currentMainIndex;

          // Format: Base.Sub (e.g., 5.1)
          indexForProcessing = `${baseIndex}.${img.customData.subIndex}`;
        } else {
          // Normal item
          currentMainIndex++;
          indexForProcessing = currentMainIndex;
          // Record this ID's assigned index for potential children
          idToIndexMap.set(img.id, currentMainIndex);
        }

        const result = await processImage(img, config, indexForProcessing, sortedImages.length);
        const group = groups.find(g => g.id === result.groupId);
        results.push({ ...result, groupName: group?.name });
        setProgress(i + 1);
      }
    } else {
      // Parallel mode - tricky because of the sequential dependency of counters.
      // We can pre-calculate indices first.
      let currentMainIndex = 0;
      const idToIndexMap = new Map();

      const tasks = sortedImages.map((img) => {
        let indexForProcessing;
        if (img.customData && img.customData.subIndex) {
          const parentIndex = idToIndexMap.get(img.customData.parentId);
          const baseIndex = parentIndex !== undefined ? parentIndex : currentMainIndex;
          indexForProcessing = `${baseIndex}.${img.customData.subIndex}`;
        } else {
          currentMainIndex++;
          indexForProcessing = currentMainIndex;
          idToIndexMap.set(img.id, currentMainIndex);
        }
        return { img, index: indexForProcessing };
      });

      const promises = tasks.map(async ({ img, index }, i) => {
        const result = await processImage(img, config, index, sortedImages.length)
        const group = groups.find(g => g.id === result.groupId)
        setProgress(prev => prev + 1)
        return { ...result, groupName: group?.name }
      })
      results.push(...(await Promise.all(promises)))
    }

    setProcessedResults(results)
    setProcessing(false)
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#06b6d4', '#FFFFFF']
    })
  }

  const handleDownload = async () => {
    if (processedResults.length === 0) return

    let success = false;
    if (processedResults.length === 1) {
      success = await downloadSingle(processedResults[0])
    } else {
      success = await generateZip(processedResults, config.zipName)
    }

    if (success) {
      setDownloadComplete(true)
    }
  }

  return (
    <div className={`min-h-screen bg-app-bg text-text-main flex flex-col pt-8 transition-colors duration-500 overflow-x-hidden relative ${isDragging ? 'select-none' : ''}`}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-20 dark:opacity-40 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent rounded-full blur-[120px] animate-float" style={{ animationDelay: '-3s' }} />
      </div>
      <div className="fixed top-6 right-6 z-50">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-3 glass-card hover:scale-110 active:scale-95 transition-all text-primary shadow-2xl group border-2 border-primary/20"
          aria-label="Toggle Theme"
        >
          {darkMode ? <Sun size={24} className="group-hover:rotate-45 transition-transform" /> : <Moon size={24} className="group-hover:-rotate-12 transition-transform" />}
        </button>
      </div>

      <div className="max-w-[95%] sm:max-w-[90%] mx-auto px-2 sm:px-4 w-full flex-grow space-y-8 sm:space-y-12 relative z-10 pb-16 sm:pb-24">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 md:gap-12">
          {/* Left Column: List & Groups */}
          <div className="lg:col-span-12 xl:col-span-7 space-y-6 sm:space-y-8">
            <Dropzone onImagesAdded={handleImagesAdded} />

            {images.length > 0 && (
              <div className="space-y-4 sm:space-y-6 animate-in slide-in-from-left duration-700">
                <div className={isDragging ? 'relative z-50' : ''}>
                  <GroupManager
                    groups={groups}
                    activeGroupId={activeGroupId}
                    dragOverGroupId={dragOverGroupId}
                    onAddGroup={handleAddGroup}
                    onDeleteGroup={handleDeleteGroup}
                    onSelectGroup={setActiveGroupId}
                  />
                </div>

                <div className={`glass-card p-6 border-primary/5 ${isDragging ? 'relative z-0' : ''}`}>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-text-muted mb-6 px-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-input-bg/50 p-3 sm:p-2 rounded-lg">
                    <span className="flex items-center gap-2">
                      {groups.find(g => g.id === activeGroupId)?.name}
                      <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[9px]">{activeImages.length} items</span>
                    </span>

                    <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                      {isSelectionMode ? (
                        <>
                          {isClipMode && (
                            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 text-amber-500 rounded-lg border border-amber-500/20 animate-pulse">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                              </span>
                              <span className="text-[10px] font-black uppercase tracking-wider">Clip Mode</span>
                            </div>
                          )}
                          <button
                            onClick={applySelectionOrder}
                            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-primary text-white rounded-lg text-[10px] sm:text-xs font-bold hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 active:scale-95 duration-200 animate-pulse ring-4 ring-primary/30 whitespace-nowrap`}
                          >
                            Apply Order ({selectedOrder.length})
                          </button>
                          <button
                            onClick={() => setIsExpandedMode(true)}
                            className="flex-none p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors active:scale-95"
                            title="Expand View"
                          >
                            <Maximize2 size={16} />
                          </button>
                          <button
                            onClick={toggleSelectionMode}
                            className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-red-50 text-red-500 rounded-lg text-[10px] sm:text-xs font-bold hover:bg-red-100 transition-colors active:scale-95 duration-200"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={toggleSelectionMode}
                          className="w-full sm:w-auto text-[11px] sm:text-sm text-primary font-bold hover:bg-primary/5 px-3 py-2 rounded-lg transition-colors border border-primary dark:border-white font-[var(--font-heading)] tracking-tight whitespace-nowrap"
                        >
                          Change Order
                        </button>
                      )}
                    </div>
                  </h4>
                  {activeImages.length > 0 ? (
                    <div className="max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar relative">
                      <ImageGrid
                        images={activeImages}
                        groups={groups}
                        selectionMode={isSelectionMode}
                        selectedOrder={selectedOrder}
                        selectionLabels={selectionLabels}
                        onImageClick={handleSelectionClick}
                        onDragOverGroup={handleDragOverGroup}
                        onDragStart={() => setIsDragging(true)}
                        onDragEnd={(imageIds, groupId) => {
                          setIsDragging(false);
                          if (groupId) handleMoveGroup(imageIds, groupId);
                        }}
                        onReorder={(newOrder) => {
                          if (isSelectionMode) return; // Disable drag reorder in selection mode
                          const otherImages = images.filter(img => img.groupId !== activeGroupId)
                          setImages([...otherImages, ...newOrder])
                        }}
                        onDelete={(id) => setImages(prev => prev.filter(img => img.id !== id))}
                        onMoveGroup={handleMoveGroup}
                      />
                    </div>
                  ) : (
                    <div className="text-center py-20 opacity-40 border-2 border-dashed border-primary/10 rounded-2xl">
                      <p className="text-sm font-bold lowercase tracking-widest text-text-muted">Empty Folder</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Controls */}
          <div className="lg:col-span-12 xl:col-span-5 relative">
            <div className="xl:sticky xl:top-8 space-y-8 animate-in slide-in-from-right duration-700">
              <Controls
                config={config}
                onConfigChange={(newConfig) => setConfig(prev => ({ ...prev, ...newConfig }))}
                onProcess={handleProcess}
                onDownload={handleDownload}
                onReset={handleReset}
                processing={processing}
                progress={progress}
                total={images.length}
                hasImages={images.length > 0}
                isDone={processedResults.length > 0 && !processing}
                downloadComplete={downloadComplete}
              />

              {images.length > 0 && (
                <>
                  <div className="p-6 rounded-2xl glass-card leading-relaxed relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[60px] group-hover:bg-primary/30 transition-colors" />
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-3">Hardware Acceleration</p>
                    <p className="text-sm text-text-muted font-medium">
                      All images processed locally. {config.mode === 'multi' ? 'Multi-core parallel lane active.' : 'Sequential safety lane active.'}
                    </p>
                  </div>

                  <div className="p-6 rounded-2xl glass-card leading-relaxed relative overflow-hidden group">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-4">Quick Tips</p>
                    <ul className="space-y-3 text-sm text-text-muted font-medium">
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        <span>Click <span className="text-text-main font-bold">Change Order</span> to manually number your files before processing.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        <span>Hold <kbd className="bg-primary/10 px-1.5 py-0.5 rounded text-[10px] font-bold text-primary font-mono">Ctrl</kbd> + Click to select multiple images.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        <span>Drag selected images to a folder tab to instantly organize them.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        <span>Files are renamed in order: <span className="text-text-main font-bold">Main Folder</span> items first, then subsequent folders.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        <span>Check the <span className="text-text-main font-bold">Live Preview</span> in Global Settings to see your naming style instantly.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span>
                        <span>Processing a large batch? Switch to <span className="text-text-main font-bold">Parallel Lane</span> for maximum speed.</span>
                      </li>
                    </ul>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {isExpandedMode && (
        <div className="fixed inset-0 z-[100] bg-app-bg/95 backdrop-blur-xl animate-in fade-in duration-300 flex flex-col">
          <div className="p-4 border-b border-primary/10 flex items-center justify-between bg-white/5">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-black tracking-tight text-primary flex items-center gap-2">
                <Maximize2 size={24} />
                Full Screen Edit
              </h2>
              <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">
                {activeImages.length} items
              </span>

              <div className="relative group ml-2 z-[101]">
                <div className="flex items-center gap-2 px-3 py-1.5 text-primary/60 hover:text-primary transition-colors cursor-help bg-primary/5 rounded-full hover:bg-primary/10">
                  <HelpCircle size={16} />
                  <span className="text-xs font-bold uppercase tracking-wide">Quick Tips</span>
                </div>
                {/* Tooltip positioned below */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-64 p-4 bg-app-bg/95 backdrop-blur-xl border border-primary/20 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-[-10px] group-hover:translate-y-0 z-[102] pointer-events-none text-left">
                  <div className="flex items-center gap-2 mb-3 pb-2 border-b border-primary/10">
                    <HelpCircle size={14} className="text-primary" />
                    <span className="text-[10px] font-black uppercase tracking-wider text-primary">Quick Tips</span>
                  </div>
                  <ul className="space-y-3">
                    <li className="flex gap-3 text-xs text-text-muted items-start">
                      <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded font-mono font-bold text-[10px] shrink-0">SHIFT</span>
                      <span>Hold Shift + Hover to <b className="text-text-main">paint select</b> multiple images instantly.</span>
                    </li>
                    <li className="flex gap-3 text-xs text-text-muted items-start">
                      <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded font-mono font-bold text-[10px] shrink-0">AGAIN</span>
                      <span>Hover over selected images to <b className="text-text-main">deselect</b> them.</span>
                    </li>
                  </ul>
                  {/* Triangle pointer at the top */}
                  <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-app-bg/95 border-l border-t border-primary/20 rotate-45 transform" />
                </div>
              </div>
            </div>

            {/* Success Message when all items are selected */}
            {selectedOrder.length === activeImages.length && activeImages.length > 0 && (
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 px-4 py-1.5 bg-green-500/10 text-green-500 rounded-full border border-green-500/20 animate-in fade-in zoom-in duration-300">
                <Check size={14} strokeWidth={3} />
                <span className="text-xs font-black uppercase tracking-wider">All Items Ordered</span>
              </div>
            )}

            {/* Success Message when all items are selected */}
            {selectedOrder.length > 0 && selectedOrder.length === activeImages.length && (
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 px-4 py-1.5 bg-green-500/10 text-green-500 rounded-full border border-green-500/20 animate-in fade-in zoom-in duration-300 pointer-events-none">
                <Check size={14} strokeWidth={3} />
                <span className="text-xs font-black uppercase tracking-wider">All Items Ordered</span>
              </div>
            )}

            <div className="flex items-center gap-3">
              {isClipMode && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 text-amber-500 rounded-lg border border-amber-500/20 animate-pulse mr-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-wider">Clip Mode On</span>
                </div>
              )}
              <button
                onClick={applySelectionOrder}
                className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 hover:scale-105 active:scale-95"
              >
                <Check size={18} />
                Apply Order ({selectedOrder.length})
              </button>
              <button
                onClick={() => setIsExpandedMode(false)}
                className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-500 rounded-xl text-sm font-bold hover:bg-red-100 transition-colors hover:scale-105 active:scale-95"
              >
                <Minimize2 size={18} />
                Exit
              </button>
            </div>
          </div>

          {/* Secondary Header: Folders */}
          <div className="px-8 py-3 bg-white/5 border-b border-primary/10 overflow-x-auto custom-scrollbar">
            <GroupManager
              groups={groups}
              activeGroupId={activeGroupId}
              dragOverGroupId={dragOverGroupId}
              onAddGroup={handleAddGroup}
              onDeleteGroup={handleDeleteGroup}
              onSelectGroup={setActiveGroupId}
              compact={true}
            />
          </div>

          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <div className="max-w-[1800px] mx-auto">
              <ImageGrid
                images={activeImages}
                groups={groups}
                selectionMode={isSelectionMode}
                selectedOrder={selectedOrder}
                selectionLabels={selectionLabels}
                onImageClick={handleSelectionClick}
                onDragOverGroup={handleDragOverGroup}
                onDragStart={() => setIsDragging(true)}
                onDragEnd={(imageIds, groupId) => {
                  setIsDragging(false);
                  if (groupId) handleMoveGroup(imageIds, groupId);
                }}
                onReorder={(newOrder) => {
                  if (isSelectionMode) return;
                  const otherImages = images.filter(img => img.groupId !== activeGroupId)
                  setImages([...otherImages, ...newOrder])
                }}
                onDelete={(id) => setImages(prev => prev.filter(img => img.id !== id))}
                onMoveGroup={handleMoveGroup}
                isExpanded={true}
              />
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default App

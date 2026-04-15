import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, ImagePlus } from 'lucide-react';

const Dropzone = ({ onImagesAdded }) => {
    const onDrop = useCallback((acceptedFiles) => {
        const imagesWithPreview = acceptedFiles.map((file) => ({
            file,
            id: Math.random().toString(36).substr(2, 9),
            preview: URL.createObjectURL(file),
            name: file.name,
            groupId: 'default',
        }));
        onImagesAdded(imagesWithPreview);
    }, [onImagesAdded]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.png', '.jpg', '.jpeg', '.webp', '.gif']
        },
    });

    return (
        <div
            {...getRootProps()}
            className={`glass-card relative overflow-hidden p-16 text-center cursor-pointer border-2 border-dashed transition-all duration-300 group
        ${isDragActive
                    ? 'border-primary bg-primary/5 scale-[1.01] shadow-2xl shadow-primary/10'
                    : 'border-primary/20 hover:border-primary/50 hover:bg-card-bg/50'}`}
        >
            <input {...getInputProps()} />

            {/* Background decoration */}
            <div className={`absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />

            <div className="relative z-10 flex flex-col items-center gap-6">
                <div className={`p-5 rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-lg
          ${isDragActive ? 'bg-primary text-white shadow-primary/30' : 'bg-card-bg text-primary shadow-sm border border-primary/10'}`}>
                    {isDragActive ? <UploadCloud className="w-12 h-12" /> : <ImagePlus className="w-12 h-12" />}
                </div>

                <div className="space-y-2">
                    <h3 className="text-2xl font-heading font-bold text-text-main">
                        {isDragActive ? 'Drop files now!' : 'Add your images'}
                    </h3>
                    <p className="text-text-muted font-medium text-lg">
                        Drag & drop or <span className="text-primary font-bold underline decoration-2 decoration-primary/30 underline-offset-2 group-hover:text-accent group-hover:decoration-accent transition-colors">browse</span> files
                    </p>
                </div>

                <div className="flex items-center gap-4 mt-2">
                    <span className="px-3 py-1 rounded-full bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/10">
                        JPG
                    </span>
                    <span className="px-3 py-1 rounded-full bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/10">
                        PNG
                    </span>
                    <span className="px-3 py-1 rounded-full bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/10">
                        WEBP
                    </span>
                </div>
            </div>
        </div>
    );
};

export default Dropzone;

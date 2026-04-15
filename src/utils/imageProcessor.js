import JSZip from 'jszip';

export const formatIndex = (num, style, padLength = 0) => {
    // Handle decimal/sub-item indices (e.g., "5.1")
    if (typeof num === 'string' && num.includes('.')) {
        const [main, sub] = num.split('.');
        const mainNum = parseInt(main, 10);
        // Format the main part according to style
        const formattedMain = formatIndex(mainNum, style, padLength);
        // Append the sub-part (always numeric for now)
        return `${formattedMain}.${sub}`;
    }

    switch (style) {
        case 'a': // lowercase letters
            return String.fromCharCode(96 + num);
        case 'A': // uppercase letters
            return String.fromCharCode(64 + num);
        case 'i': // lowercase roman
            return toRoman(num).toLowerCase();
        case 'I': // uppercase roman
            return toRoman(num);
        default: // numeric
            return String(num).padStart(padLength, '0');
    }
};

const toRoman = (num) => {
    const roman = { M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90, L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1 };
    let str = '';
    for (let i in roman) {
        while (num >= roman[i]) {
            str += i;
            num -= roman[i];
        }
    }
    return str;
};

export const processImage = async (image, config, index, total = 0) => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);

            let targetFormat = config.format;
            if (targetFormat === 'original') {
                const ext = image.file.name.split('.').pop().toLowerCase();
                targetFormat = ext === 'jpg' || ext === 'jpeg' ? 'jpeg' : ext;
            }

            const mimeType = `image/${targetFormat === 'jpg' ? 'jpeg' : targetFormat}`;
            const quality = targetFormat === 'jpeg' ? 0.9 : undefined;

            canvas.toBlob((blob) => {
                const separator = config.style === 'none' ? '' : config.style;

                let currentNum;
                if (typeof index === 'string' && index.includes('.')) {
                    const [main, sub] = index.split('.');
                    // Add config.start to the main part only
                    const mainWithOffset = config.start + parseInt(main, 10);
                    currentNum = `${mainWithOffset}.${sub}`;
                } else {
                    currentNum = config.start + index;
                }

                const effectivePad = config.indexStyle === '1' ? (config.padding || 1) : 0;

                const formattedIndex = formatIndex(currentNum, config.indexStyle, effectivePad);

                const newName = `${config.prefix}${separator}${formattedIndex}.${targetFormat}`;
                resolve({ blob, newName, groupId: image.groupId });
            }, mimeType, quality);
        };
        img.src = image.preview;
    });
};

export const generateZip = async (processedImages, zipName) => {
    const zip = new JSZip();
    const groupsUsed = new Set(processedImages.map(img => img.groupId));

    // If there are multiple groups or non-default groups, we use folder structures
    const useFolders = groupsUsed.size > 1 || !groupsUsed.has('default');

    processedImages.forEach((img) => {
        if (useFolders) {
            // Use the group name (e.g., "Main Folder" or a custom name) as the folder name
            const folderName = img.groupName || (img.groupId === 'default' ? 'Main Folder' : img.groupId);
            zip.folder(folderName).file(img.newName, img.blob);
        } else {
            zip.file(img.newName, img.blob);
        }
    });

    const content = await zip.generateAsync({ type: 'blob' });
    const filename = zipName.endsWith('.zip') ? zipName : `${zipName || 'OrderBy'}.zip`;

    try {
        if (window.showSaveFilePicker) {
            const handle = await window.showSaveFilePicker({
                suggestedName: filename,
                types: [{
                    description: 'ZIP Archive',
                    accept: { 'application/zip': ['.zip'] },
                }],
            });
            const writable = await handle.createWritable();
            await writable.write(content);
            await writable.close();
            return true;
        }
    } catch (err) {
        // If user creates an abort error (cancels), we just return false.
        if (err.name === 'AbortError') return false;
        console.warn('File System Access API failed, falling back to download link:', err);
    }

    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(link.href), 100);
    return true;
};

export const downloadSingle = async (processedImage) => {
    const filename = processedImage.newName;
    const ext = filename.split('.').pop().toLowerCase();

    // map extensions to mime types roughly
    const mimeMap = {
        'png': 'image/png',
        'jpg': 'image/jpeg',
        'jpeg': 'image/jpeg',
        'webp': 'image/webp',
        'gif': 'image/gif'
    };
    const mimeType = mimeMap[ext] || 'image/png';

    try {
        if (window.showSaveFilePicker) {
            const handle = await window.showSaveFilePicker({
                suggestedName: filename,
                types: [{
                    description: `${ext.toUpperCase()} Image`,
                    accept: { [mimeType]: [`.${ext}`] },
                }],
            });
            const writable = await handle.createWritable();
            await writable.write(processedImage.blob);
            await writable.close();
            return true;
        }
    } catch (err) {
        if (err.name === 'AbortError') return false;
        console.warn('File System Access API failed, falling back to download link:', err);
    }

    const link = document.createElement('a');
    link.href = URL.createObjectURL(processedImage.blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(link.href), 100);
    return true;
};

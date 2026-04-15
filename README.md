# OrderBy

OrderBy is a premium, high-performance web tool designed for bulk image renaming, format conversion, and organization. Built with a focus on speed and user experience, it leverages local GPU/CPU performance for all processing, ensuring your data never leaves your device.

## Features

- **Bulk Renaming**: Batch rename images with customizable prefixes, separators, and starting indices.
- **Smart Grouping**: Organize images into virtual groups that translate into physical folders in your final ZIP download.
- **Custom Ordering**: Intuitively drag and drop images to set their order (1, 2, 3...).
- **Dual Processing Modes**:
  - **Single Lane**: Process images sequentially.
  - **Multi-Lane**: Parallel processing for maximum speed (leveraging hardware concurrency).
- **Format Conversion**: Convert images on-the-fly to PNG, JPG, or WebP.
- **Privacy First**: All processing is done locally via the browser's Canvas API. No server uploads.
- **Responsive and Premium UI**: A sleek, modern design with a cream/rose/charcoal theme, glassmorphism, and smooth animations.

## Build Stack

- **Framework**: React + Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Logic Utilities**:
  - JSZip: For high-speed ZIP generation.
  - Canvas API: For client-side image processing.
  - React Dropzone: For handling image uploads.

## Navigation

- [Features](#features)
- [Build Stack](#build-stack)
- [Local Setup](#local-setup)
- [Usage](#usage)
- [Links](#links)

## Local Setup

To run OrderBy on your local machine, follow these steps:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Chanii2024/OrderBy.git
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run in development mode**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## Usage

1. **Upload**: Drag and drop your images into the tool.
2. **Organize**: Create groups and drag images to change their processing order.
3. **Configure**: Set your naming prefix, start index, separator, and target format.
4. **Lane Selection**: Choose between Single Lane (safer) or Multi-Lane (fastest).
5. **Process**: Hit "Process All Images".
6. **Download**: Download the individual processed images or a single organized ZIP file.

## Developed by Chaniru Weerasinghe

- [GitHub](https://github.com/Chanii2024)
- [LinkedIn](https://www.linkedin.com/in/chaniru-weerasinghe-36aa2a326/)
- [Instagram](https://www.instagram.com/chaniruweerasinghe)
- [Facebook](https://web.facebook.com/Chanii2003/)

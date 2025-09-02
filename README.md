# AI Image Generator

A modern web application for generating AI-powered images using OpenRouter API with Material-UI design.

## Features

- 🎨 **AI Image Generation** - Generate images from text descriptions using Google Gemini
- 💾 **Automatic Saving** - Images are saved locally with metadata
- 📝 **Prompt History** - Each image stores the prompt used to create it
- 🖼️ **Image Gallery** - Browse all generated images with thumbnails
- 📋 **Copy Prompts** - Easily copy prompts to clipboard for reuse
- 🎯 **Material Design** - Clean, modern UI using Material-UI components
- 📱 **Responsive** - Works on desktop and mobile devices

## Tech Stack

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Material-UI (MUI)** - Component library and design system
- **OpenRouter API** - AI image generation
- **OpenAI SDK** - API client

## Prerequisites

- Node.js 20 or higher
- npm or yarn
- OpenRouter API key

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd image-gen-app
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
OPENROUTER_API_KEY=your_api_key_here
SITE_URL=http://localhost:3000
SITE_NAME=AI Image Generator
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. Enter a detailed description of the image you want to create
2. Click "Generate Image" to create the image
3. View the generated image with its prompt and AI description
4. Browse previous images in the gallery
5. Click any gallery image to view it in full size
6. Copy prompts for reuse with the copy button

## Project Structure

```
image-gen-app/
├── app/
│   ├── api/
│   │   ├── generate-image/  # Image generation endpoint
│   │   └── images/          # Gallery images endpoint
│   ├── layout.tsx          # Root layout with MUI setup
│   ├── page.tsx            # Main application page
│   └── theme.ts            # MUI theme configuration
├── public/
│   └── generated-images/   # Stored images and metadata
└── package.json
```

## API Routes

- `POST /api/generate-image` - Generate a new image from prompt
- `GET /api/images` - Get all generated images with metadata

## Environment Variables

- `OPENROUTER_API_KEY` - Your OpenRouter API key (required)
- `SITE_URL` - Your site URL for OpenRouter tracking
- `SITE_NAME` - Your site name for OpenRouter tracking

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## License

MIT

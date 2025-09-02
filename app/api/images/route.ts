import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface ImageWithMetadata {
  url: string;
  prompt?: string;
  description?: string;
  createdAt?: string;
}

export async function GET() {
  try {
    const imagesDir = path.join(process.cwd(), 'public', 'generated-images');
    const metadataDir = path.join(imagesDir, 'metadata');
    
    if (!fs.existsSync(imagesDir)) {
      return NextResponse.json({ images: [] });
    }
    
    const files = fs.readdirSync(imagesDir);
    const imageFiles = files
      .filter(file => file.match(/\.(png|jpg|jpeg|gif|webp)$/i))
      .sort()
      .reverse();
    
    const imagesWithMetadata: ImageWithMetadata[] = imageFiles.map(file => {
      const imageData: ImageWithMetadata = {
        url: `/generated-images/${file}`
      };
      
      // Try to load metadata if it exists
      const metadataPath = path.join(metadataDir, `${file}.json`);
      if (fs.existsSync(metadataPath)) {
        try {
          const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));
          imageData.prompt = metadata.prompt;
          imageData.description = metadata.description;
          imageData.createdAt = metadata.createdAt;
        } catch (error) {
          console.error(`Failed to read metadata for ${file}:`, error);
        }
      }
      
      return imageData;
    });
    
    return NextResponse.json({ images: imagesWithMetadata });
  } catch (error) {
    console.error('Error reading images:', error);
    return NextResponse.json({ error: 'Failed to read images' }, { status: 500 });
  }
}
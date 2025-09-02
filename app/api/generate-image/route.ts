import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
    'X-Title': process.env.SITE_NAME || 'Image Generation App',
  },
});

async function saveBase64Image(base64Data: string, filepath: string) {
  const base64Image = base64Data.replace(/^data:image\/\w+;base64,/, '');
  const buffer = Buffer.from(base64Image, 'base64');
  fs.writeFileSync(filepath, buffer);
  return filepath;
}

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();
    
    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const completion = await openai.chat.completions.create({
      model: 'google/gemini-2.5-flash-image-preview',
      messages: [
        {
          role: 'user',
          content: `create an image: ${prompt}`,
        },
      ],
    });
    
    const message = completion.choices[0].message;
    
    if (message.images && message.images.length > 0) {
      const outputDir = path.join(process.cwd(), 'public', 'generated-images');
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }
      
      const savedImages = [];
      const metadataDir = path.join(process.cwd(), 'public', 'generated-images', 'metadata');
      if (!fs.existsSync(metadataDir)) {
        fs.mkdirSync(metadataDir, { recursive: true });
      }
      
      for (let i = 0; i < message.images.length; i++) {
        const image = message.images[i];
        
        if (image.image_url) {
          const imageUrl = image.image_url.url || image.image_url;
          
          if (imageUrl.startsWith('data:image')) {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `image_${timestamp}_${i}.png`;
            const filepath = path.join(outputDir, filename);
            
            await saveBase64Image(imageUrl, filepath);
            
            // Save metadata with prompt
            const metadataPath = path.join(metadataDir, `${filename}.json`);
            const metadata = {
              filename,
              prompt,
              description: message.content || '',
              createdAt: new Date().toISOString()
            };
            fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
            
            savedImages.push(`/generated-images/${filename}`);
          }
        }
      }
      
      return NextResponse.json({ 
        images: savedImages,
        description: message.content || '',
        prompt
      });
    } else {
      return NextResponse.json({ error: 'No images generated' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error generating image:', error);
    return NextResponse.json({ error: 'Failed to generate image' }, { status: 500 });
  }
}
import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';

export async function GET() {
  try {
    const bgsDirectory = path.join(process.cwd(), 'public', 'bgs');
    
    // Check if directory exists
    if (!fs.existsSync(bgsDirectory)) {
      return NextResponse.json({ backgrounds: [] });
    }

    // Read all files from bgs directory
    const files = fs.readdirSync(bgsDirectory);
    
    // Filter only image files (jpg, jpeg, png, webp, gif)
    const imageExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
    const backgrounds = files
      .filter(file => {
        const ext = path.extname(file).toLowerCase();
        return imageExtensions.has(ext);
      })
      .map(file => `/bgs/${file}`);

    return NextResponse.json({ backgrounds });
  } catch (error) {
    console.error('Error reading backgrounds directory:', error);
    return NextResponse.json({ backgrounds: [] }, { status: 500 });
  }
}

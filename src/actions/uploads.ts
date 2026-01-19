import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const uploads = {
    uploadImage: defineAction({
        accept: 'form',
        input: z.object({
            image: z.instanceof(File),
        }),
        handler: async ({ image }) => {
            const inputBuffer = Buffer.from(await image.arrayBuffer());
    
            const optimizedBuffer = await sharp(inputBuffer)
                .resize({ width: 1200, withoutEnlargement: true })
                .webp({ quality: 80 })
                .toBuffer();
            const nameOnly = path.parse(image.name).name;
            const filename = `${Date.now()}-${nameOnly}.webp`
          
            const filePath = path.join(process.cwd(), 'src', 'assets', filename);
            await fs.mkdir(path.dirname(filePath), { recursive: true })
            await fs.writeFile(filePath, optimizedBuffer);
    
            return {
                url: path.join('src', 'assets', filename)
            };
        },
    }),
};
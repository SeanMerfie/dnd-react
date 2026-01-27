import { and, eq } from 'drizzle-orm';
import {db} from '../db/client.ts';
import { contentAlias } from 'src/db/schema/content';
import { images } from 'src/db/schema/media.ts';

export const slugify = (text: string): string => {
    return text
        .toString()
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '');
};

export const addContentAlias = async (contentId: number, contentType: string, alias: string) => {
    // check to see if alias exists for contenttype
    const existingAlias = await db.select().from(contentAlias).where(and(eq(contentAlias.slug, alias), eq(contentAlias.contentType, contentType))).limit(1).then(rows => rows[0]);
    if(!existingAlias) {
        await db.insert(contentAlias).values({
            contentId: contentId,
            contentType: contentType,
            slug: alias
        });
    }
};

export const getContentImages = async (contentId: number, contentType: string) => {
    const contentImages = await db.select().from(images).where(and(eq(images.contentId, contentId), eq(images.contentType, contentType)));

    // Group by groupId, then key by imageSize
    const grouped = contentImages.reduce((acc, img) => {
        if (!acc[img.groupId]) acc[img.groupId] = {};
        acc[img.groupId][img.imageSize] = img;
        return acc;
    }, {} as Record<string, Record<string, typeof contentImages[0]>>);

    return Object.values(grouped);
};

export interface ImagePaths {
    full: string;
    content: string;
    thumbnail: string;
}

export interface ImageMetadata {
    alt?: string;
    focalX?: number;
    focalY?: number;
    artist?: string;
    artistUrl?: string;
}

export const saveContentImages = async (
    imagePaths: ImagePaths,
    contentId: number,
    contentType: string,
    metadata: ImageMetadata = {}
) => {
    const groupId = crypto.randomUUID();
    const sizes = ['full', 'content', 'thumbnail'] as const;

    await db.insert(images).values(
        sizes.map(size => ({
            groupId,
            contentId,
            contentType,
            imageSize: size,
            imagePath: imagePaths[size],
            imageAlt: metadata.alt,
            imageFocalX: metadata.focalX,
            imageFocalY: metadata.focalY,
            imageArtist: metadata.artist,
            imageArtistUrl: metadata.artistUrl,
        }))
    );

    return groupId;
};

export const replaceContentImages = async (
    imagePaths: ImagePaths,
    contentId: number,
    contentType: string,
    metadata: ImageMetadata = {}
) => {
    await db.delete(images).where(and(eq(images.contentId, contentId), eq(images.contentType, contentType)));
    return saveContentImages(imagePaths, contentId, contentType, metadata);
};
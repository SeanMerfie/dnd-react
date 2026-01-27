import { ActionError, defineAction } from 'astro:actions';
import { z } from 'astro/zod';
import { db } from '../db/client.ts';
import { sessions as sessionTable } from '../db/schema/content.ts';
import { SaveOptimizedImage } from './uploads.ts';
import { eq } from "drizzle-orm";
import { slugify, addContentAlias, getContentImages, saveContentImages, replaceContentImages } from './utils.ts';
import { upsertContentTags, getContentTags } from './tags.ts';

const formInputSchema = z.object({
    id: z.number().optional(),
    campaignId: z.number().min(1, "Campaign is required"),
    title: z.string().min(1, "Title is required"),
    subtitle: z.string().optional(),
    sessionDate: z.string().optional(),
    coverImage: z.instanceof(File).optional(),
    coverImageAlt: z.string().optional(),
    coverImageFocalX: z.number().min(0).max(100).optional(),
    coverImageFocalY: z.number().min(0).max(100).optional(),
    artistName: z.string().optional(),
    artistURL: z.string().optional(),
    content: z.string().min(1, "Content is required"),
    hiddenContent: z.string().optional(),
    tags: z.preprocess(
        (val) => typeof val === 'string' ? JSON.parse(val) : val,
        z.array(z.string()).optional()
    ),
});

const hasFile = (file: File | undefined): file is File => {
    return file !== undefined && file.size > 0;
};

const insertSession = async (formData: z.infer<typeof formInputSchema>) => {
    let imagePaths: { full: string; content: string; thumbnail: string } | null = null;
    let slug = slugify(formData.title);

    try {
        const existingCampaign = await db.select().from(sessionTable).where(eq(sessionTable.slug, slug)).limit(1).then(rows => rows[0]);
        if(existingCampaign) {
            throw new ActionError({code: 'CONFLICT', message: 'A session with this title already exists. Please choose a different title.'});
        }
    } catch (error) {
        throw new ActionError({code: 'CONFLICT', message: 'A session with this title already exists. Please choose a different title.'});
    }

    if (hasFile(formData.coverImage)) {
        const imageResult = await SaveOptimizedImage(formData.coverImage, `sessions/${slug}`);
        imagePaths = imageResult;
    }

    const result = await db.insert(sessionTable).values({
        campaignId: formData.campaignId,
        slug: slug,
        title: formData.title,
        subtitle: formData.subtitle,
        sessionDate: formData.sessionDate,
        content: formData.content,
        hiddenContent: formData.hiddenContent,
    }).returning({ id: sessionTable.id });

    if(imagePaths) {
        await saveContentImages(imagePaths, result[0].id, 'session', {
            alt: formData.coverImageAlt,
            focalX: formData.coverImageFocalX,
            focalY: formData.coverImageFocalY,
            artist: formData.artistName,
            artistUrl: formData.artistURL
        });
    }

    if(formData.tags) {
        await upsertContentTags(result[0].id, 'session', formData.tags);
    }

    return result;
};

const updateSession = async (formData: z.infer<typeof formInputSchema>) => {
    if (!formData.id) {
        throw new ActionError({ code: 'BAD_REQUEST', message: 'Session ID is required for update' });
    }
    const newSlug = slugify(formData.title);
    const existingSession = await db.select().from(sessionTable).where(eq(sessionTable.id, formData.id)).limit(1).then(rows => rows[0]);
    if(!existingSession) {
        throw new ActionError({code: 'NOT_FOUND', message: 'Campaign not found'});
    }
    if(existingSession.slug !== newSlug) {
        addContentAlias(formData.id, 'session', existingSession.slug);
    }

    const updateData: Record<string, unknown> = {
        campaignId: formData.campaignId,
        title: formData.title,
        subtitle: formData.subtitle,
        sessionDate: formData.sessionDate,
        content: formData.content,
        hiddenContent: formData.hiddenContent,
    };

    const result = await db.update(sessionTable).set(updateData).where(eq(sessionTable.id, formData.id)).returning({ id: sessionTable.id });

    if(hasFile(formData.coverImage)) {
        const imagePaths = await SaveOptimizedImage(formData.coverImage);
        await replaceContentImages(imagePaths, formData.id, 'session', {
            alt: formData.coverImageAlt,
            focalX: formData.coverImageFocalX,
            focalY: formData.coverImageFocalY,
            artist: formData.artistName,
            artistUrl: formData.artistURL
        });
    }

    if(formData.tags) {
        await upsertContentTags(result[0].id, 'session', formData.tags);
    }

    return result;
};

export const sessions = {
    upsertSession: defineAction({
        accept: 'form',
        input: formInputSchema,
        handler: async (input) => {
            if (input.id) {
                return updateSession(input);
            } else {
                return insertSession(input);
            }
        }
    }),
    getSessionById: defineAction({
        accept: 'json',
        input: z.object({
            id: z.number().min(1, "Session ID is required")
        }),
        handler: async (input) => {
            const session = await db.select().from(sessionTable).where(eq(sessionTable.id, input.id)).limit(1).then(rows => rows[0]);
            const [sessionImages, sessionTags] = await Promise.all([
                getContentImages(input.id, 'session'),
                getContentTags(input.id, 'session')
            ]);
            return session;
        }
    }),
};

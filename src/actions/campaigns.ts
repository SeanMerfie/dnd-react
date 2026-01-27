import { ActionError, defineAction } from 'astro:actions';
import { z } from 'astro/zod';
import {db} from '../db/client.ts';
import { campaigns as campaignTable, system as systemTable } from '../db/schema/content.ts';
import { images } from 'src/db/schema/media.ts';
import { SaveOptimizedImage } from './uploads.ts';
import { slugify, addContentAlias, getContentImages, saveContentImages, replaceContentImages } from './utils.ts';
import { upsertContentTags, getContentTags } from './tags.ts';
import { eq, or } from "drizzle-orm";

const formInputSchema = z.object({
    id: z.number().optional(),
    title: z.string().min(1, "Title is required"),
    subtitle: z.string().optional(),
    systemId: z.number().min(0, "System is required"),
    coverImage: z.instanceof(File).optional(),
    coverImageAlt: z.string().optional(),
    coverImageFocalX: z.number().min(0).max(100).optional(),
    coverImageFocalY: z.number().min(0).max(100).optional(),
    artistName: z.string().optional(),
    artistURL: z.string().optional(),
    content: z.string().min(1, "Content is required"),
    hiddenContent: z.string().optional(),
    status: z.string().optional(),
    tags: z.preprocess(
        (val) => typeof val === 'string' ? JSON.parse(val) : val,
        z.array(z.string()).optional()
    ),
})

export interface FormInputType extends z.ZodType<z.infer<typeof formInputSchema>> {}

const hasFile = (file: File | undefined): file is File => {
    return file !== undefined && file.size > 0;
};

const insertCampaign = async (formData: z.infer<typeof formInputSchema>) => {
    let imagePaths: { full: string; content: string; thumbnail: string } | null = null;
    let slug = slugify(formData.title);
    try{
        const existingCampaign = await db.select().from(campaignTable).where(eq(campaignTable.slug, slug)).limit(1).then(rows => rows[0]);
        if(existingCampaign) {
            throw new ActionError({code: 'CONFLICT', message: 'A campaign with this title already exists. Please choose a different title.'});
        }
    } catch (error) {
        throw new ActionError({code: 'CONFLICT', message: 'A campaign with this title already exists. Please choose a different title.'});
    }
    if(hasFile(formData.coverImage)) {
       const imageResult = await SaveOptimizedImage(formData.coverImage, `campaigns/${slug}`);
       imagePaths = imageResult;
    }
    const result = await db.insert(campaignTable).values({
        slug: slug,
        contentType: 'campaign',
        title: formData.title,
        subtitle: formData.subtitle,
        systemId: formData.systemId,
        content: formData.content,
        hiddenContent: formData.hiddenContent,
        status: formData.status || 'active',
    }).returning({ id: campaignTable.id, slug: campaignTable.slug });
    if(imagePaths) {
        await saveContentImages(imagePaths, result[0].id, 'campaign', {
            alt: formData.coverImageAlt,
            focalX: formData.coverImageFocalX,
            focalY: formData.coverImageFocalY,
            artist: formData.artistName,
            artistUrl: formData.artistURL
        });
    }
    if(formData.tags) {
        await upsertContentTags(result[0].id, 'campaign', formData.tags);
    }
    return result[0];
};

const updateCampaign = async (formData: z.infer<typeof formInputSchema>) => {
    if(!formData.id) {
        throw new ActionError({code: 'BAD_REQUEST', message: 'Campaign ID is required for update'});
    }

    const newSlug = slugify(formData.title);
    const existingCampaign = await db.select().from(campaignTable).where(eq(campaignTable.id, formData.id)).limit(1).then(rows => rows[0]);
    if(!existingCampaign) {
        throw new ActionError({code: 'NOT_FOUND', message: 'Campaign not found'});
    }
    if(existingCampaign.slug !== newSlug) {
        addContentAlias(formData.id, 'campaign', existingCampaign.slug);
    }

    const updateData: Record<string, unknown> = {
        title: formData.title,
        slug: newSlug,
        subtitle: formData.subtitle,
        systemId: formData.systemId,
        content: formData.content,
        hiddenContent: formData.hiddenContent,
        status: formData.status || 'active',
    };

    const result = await db.update(campaignTable).set(updateData).where(eq(campaignTable.id, formData.id)).returning({ id: campaignTable.id, slug: campaignTable.slug });

    if(hasFile(formData.coverImage)) {
        const imagePaths = await SaveOptimizedImage(formData.coverImage);
        await replaceContentImages(imagePaths, formData.id, 'campaign', {
            alt: formData.coverImageAlt,
            focalX: formData.coverImageFocalX,
            focalY: formData.coverImageFocalY,
            artist: formData.artistName,
            artistUrl: formData.artistURL
        });
    }

    if(formData.tags) {
        await upsertContentTags(result[0].id, 'campaign', formData.tags);
    }

    return result;
};

export const campaigns = {
    upsertCampaign: defineAction({
        accept: 'form',
        input: formInputSchema,
        handler: async (input) => {
            if (input.id) {
                return updateCampaign(input);
            } else {
                return insertCampaign(input);
            }
        }   
    }),
    getCampaignById: defineAction({
        accept: 'json',
        input: z.object({
            id: z.number().min(1, "Campaign ID is required")
        }),
        handler: async (input) => {
            const campaign = await db.select().from(campaignTable).where(eq(campaignTable.id, input.id)).limit(1).then(rows => rows[0]);
            if (!campaign) return null;

            const [campaignImages, campaignTags] = await Promise.all([
                getContentImages(input.id, 'campaign'),
                getContentTags(input.id, 'campaign')
            ]);
            return { ...campaign, images: campaignImages, tags: campaignTags };
        }
    }),
    getActiveCampaignsSelect: defineAction({
        accept: 'json',
        handler: async () => {
            const campaigns = await db.select({
                id: campaignTable.id,
                name: campaignTable.title
            }).from(campaignTable).where(or(eq(campaignTable.status, 'active'), eq(campaignTable.status, "")));
            console.log(campaigns)
            return campaigns;
        }
    }),
    getCampaignsWithSystem: defineAction({
        accept: 'json',
        handler: async () => {
            const campaignsList = await db.select({
                id: campaignTable.id,
                slug: campaignTable.slug,
                title: campaignTable.title,
                subtitle: campaignTable.subtitle,
                systemId: campaignTable.systemId,
                published: campaignTable.published,
                createdAt: campaignTable.createdAt,
                updatedAt: campaignTable.updatedAt,
                publishedAt: campaignTable.publishedAt,
                status: campaignTable.status,
                systemName: systemTable.name,
            }).from(campaignTable)
              .leftJoin(systemTable, eq(campaignTable.systemId, systemTable.id));

            const allImages = await db.select().from(images).where(eq(images.contentType, 'campaign'));
            // Group by contentId, then by groupId, then by imageSize
            const imagesByContentId = allImages.reduce((acc, img) => {
                if (!acc[img.contentId]) acc[img.contentId] = {};
                if (!acc[img.contentId][img.groupId]) acc[img.contentId][img.groupId] = {};
                acc[img.contentId][img.groupId][img.imageSize] = img;
                return acc;
            }, {} as Record<number, Record<string, Record<string, typeof allImages[0]>>>);

            return campaignsList.map(campaign => ({
                ...campaign,
                images: Object.values(imagesByContentId[campaign.id] || {})
            }));
        }
    })
};
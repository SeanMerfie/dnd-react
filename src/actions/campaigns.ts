import { defineAction } from 'astro:actions';
import { z } from 'astro/zod';
import {db} from '../db/client.ts';

const formInpitSchema = z.object({
        id: z.number().optional(),
        title: z.string().min(1, "Title is required"),
        subtitle: z.string().optional(),
        systemName: z.string().min(1, "System is required"),
        coverImage: z.instanceof(File).optional(),
        coverImageAlt: z.string().optional(),
        coverImageFocalX: z.number().min(0).max(100).optional(),
        coverImageFocalY: z.number().min(0).max(100).optional(),
        artistName: z.string().optional(),
        artistURL: z.string().optional(),
        content: z.string().min(1, "Content is required"),
        hiddenContent: z.string().optional()
    }).refine((data: any) => {
        if(data.coverImage && !data.coverImageAlt) {
            return false;
        }}, { message: "Alt text is required when an image is uploaded", path: ["coverImageAlt"]
    });

const insertCampaign = (formData: z.infer<typeof formInpitSchema>) => {

};

const updateCampaign = (formData: z.infer<typeof formInpitSchema>) => {

};

export const campaigns = {
    upsertCampaign: defineAction({
        accept: 'form',
        input: formInpitSchema,
        handler: async (input) => {
            if (input.id) {
                return updateCampaign(input);
            } else {
                return insertCampaign(input);
            }
        }   
    }),
};
import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro/zod';
import {db} from '../db/client.ts';
import { system, campaigns } from '../db/schema/content.ts';
import { eq, asc, sql, count } from "drizzle-orm";

export const systems = {
    getSystemByName: defineAction({
        accept: 'form',
        input : z.object({
            name: z.string().min(2).max(100),
            createIfNotexists: z.boolean().optional()
        }),
        handler: async ({ name, createIfNotexists }) => {
            const existingSystem = await getSystemByName(name);
            if(existingSystem) {
                return {existingSystem };
            }
            else if(createIfNotexists) {
                const system = await createSystem(name);
                return { system };
            }
        },
    }),
    getAllSystems: defineAction({
        handler: async () => {
            return await getAllSystems();
        },
    }),
    getSystemsWithCampaigns: defineAction({
        handler: async () => {
            return await getSystemsWithCampaigns();
        },
    }),
    createSystem: defineAction({
        accept: 'form',
        input : z.object({
            name: z.string().min(2).max(100),
        }),
        handler: async ({ name }) => {
            try {
                const system = await createSystem(name);
                return system;
            } catch (error) {
                throw new ActionError({code: 'CONFLICT', message:'System already exists'});
            }
        }
    }),
    deleteSystem: defineAction({
        accept: 'form',
        input: z.object({
            id: z.number(),
        }),
        handler: async ({ id }) => {
            return await deleteSystem(id);
        }
    }),
};

export const getSystemByName = async (name: string): Promise<{id: number, name: string, slug: string} | undefined> => {
    return await db.select().from(system).where(eq(system.name, name)).limit(1).then(rows => rows[0]);
}

export const createSystem = async (name: string): Promise<{id: number, name: string, slug: string}> => {
    const existingSystem = await getSystemByName(name);
    if(existingSystem) {
        throw new Error('System already exists'); 
    }
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
    const result = await db.insert(system).values({ name, slug }).returning({ id: system.id, name: system.name, slug: system.slug });
    console.log("Created system:", result[0]);
    return result[0];
}

export const getAllSystems = async (): Promise<Array<{id: number, name: string, slug: string}>> => {
    return await db.select().from(system).all();
}

export const deleteSystem = async (id: number): Promise<void> => {
    await db.delete(system).where(eq(system.id, id));
}

export const getSystemsWithCampaigns = async (): Promise<Array<{
    systemId: number,
    systemSlug: string,
    systemName: string,
    campaignId: number | null,
    campaignSlug: string | null,
    campaignName: string | null,
    campaignCount: number
}>> => {
    const campaignCounts = db
        .select({
            systemId: campaigns.systemId,
            count: count().as('count'),
        })
        .from(campaigns)
        .groupBy(campaigns.systemId)
        .as('campaign_counts');

    return await db
        .select({
            systemId: system.id,
            systemSlug: system.slug,
            systemName: system.name,
            campaignId: campaigns.id,
            campaignSlug: campaigns.slug,
            campaignName: campaigns.title,
            campaignCount: sql<number>`coalesce(${campaignCounts.count}, 0)`,
        })
        .from(system)
        .leftJoin(campaigns, eq(system.id, campaigns.systemId))
        .leftJoin(campaignCounts, eq(system.id, campaignCounts.systemId))
        .orderBy(asc(system.name), asc(campaigns.title));
}
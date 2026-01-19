import { defineAction, ActionError } from 'astro:actions';
import { z } from 'astro/zod';
import {db} from '../db/client.ts';
import { system } from '../db/schema/content.ts';
import { eq } from "drizzle-orm";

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
    createSystem: defineAction({
        accept: 'form',
        input : z.object({
            name: z.string().min(2).max(100),
        }),
        handler: async ({ name }) => {
            try {
                const system = await createSystem(name);
                return { system };
            } catch (error) {
                throw new ActionError({code: 'CONFLICT', message:'System already exists'});
            }
        }
    }),
};

export const getSystemByName = async (name: string): Promise<{id: number, name: string, slug: string} | undefined> => {
    return await db.select().from(system).where(eq(system.name, name)).get();
}

export const createSystem = async (name: string): Promise<{id: number, name: string, slug: string}> => {
    const existingSystem = await getSystemByName(name);
    if(existingSystem) {
        throw new Error('System already exists'); 
    }
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
    const result = await db.insert(system).values({ name, slug }).returning({ id: system.id, name: system.name, slug: system.slug }).all();
    return result[0];
}

export const getAllSystems = async (): Promise<Array<{id: number, name: string, slug: string}>> => {
    return await db.select().from(system).all();
}
import { defineAction } from 'astro:actions';
import { z } from 'astro/zod';
import { db } from '../db/client.ts';
import { oauthTokens } from '../db/schema/oauth.ts';
import { eq } from 'drizzle-orm';

export const auth = {
  storeToken: defineAction({
    accept: 'json',
    input: z.object({
      provider: z.string().min(1, 'Provider is required'),
      accessToken: z.string().min(1, 'Access token is required'),
      expiresIn: z.number().nullable().optional(),
      tokenType: z.string().optional(),
    }),
    handler: async (input) => {
      // Calculate expiration time
      const expiresAt = input.expiresIn
        ? new Date(Date.now() + input.expiresIn * 1000).toISOString()
        : null;

      // Delete any existing tokens for this provider (we only keep one per provider)
      await db.delete(oauthTokens).where(eq(oauthTokens.provider, input.provider));

      // Insert the new token
      await db.insert(oauthTokens).values({
        provider: input.provider,
        accessToken: input.accessToken,
        tokenType: input.tokenType || 'Bearer',
        expiresAt,
      });

      return { success: true };
    },
  }),

  getToken: defineAction({
    accept: 'json',
    input: z.object({
      provider: z.string().min(1, 'Provider is required'),
    }),
    handler: async (input) => {
      const token = await db
        .select()
        .from(oauthTokens)
        .where(eq(oauthTokens.provider, input.provider))
        .limit(1)
        .then((rows) => rows[0]);

      if (!token) {
        return { hasToken: false, expired: false };
      }

      const expired = token.expiresAt ? new Date(token.expiresAt) < new Date() : false;

      return {
        hasToken: true,
        expired,
        expiresAt: token.expiresAt,
      };
    },
  }),
};

import { z } from 'zod';

export const serverSchema = z.object({
  landscape: z.string().default('unknown'),
  auth: z.object({
    logto: z.object({
      app: z.object({
        secret: z.string(),
        id: z.string(),
        endpoint: z.string(),
      }),
      url: z.string(),
      cookie: z.object({
        secret: z.string(),
      }),
      resources: z.record(z.string(), z.url()),
      scopes: z.array(z.string()).default(['openid', 'profile', 'offline_access', 'email']),
    }),
  }),
  db: z.object({
    url: z.string(),
  }),
  // The neon app for this landscape, for the quest invite page's store and
  // app links: its bundle id (also the Android package and the app's link
  // scheme) and its App Store id ('' until it has one).
  neon: z.object({
    bundleId: z.string(),
    appleId: z.string().default(''),
  }),
});

export type ServerConfig = z.infer<typeof serverSchema>;

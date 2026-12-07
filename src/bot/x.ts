import { ApiError, Client, OAuth1 } from '@xdevplatform/xdk';

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

export function createClient(): Client {
  const oauth1 = new OAuth1({
    apiKey: env('X_API_KEY'),
    apiSecret: env('X_API_SECRET'),
    accessToken: env('X_ACCESS_TOKEN'),
    accessTokenSecret: env('X_ACCESS_TOKEN_SECRET'),
  });
  return new Client({ oauth1 });
}

/** Network failures, rate limits and server errors may pass; anything else (bad keys, duplicates) will not. */
export function isTransient(error: unknown): boolean {
  return !(error instanceof ApiError) || error.status === 0 || error.status === 429 || error.status >= 500;
}

export async function uploadImage(client: Client, png: Buffer, altText: string): Promise<string> {
  const { data, errors } = await client.media.upload({ media: png.toString('base64'), mediaCategory: 'tweet_image' });
  if (!data) throw new Error('Media upload returned no id', { cause: errors });
  await client.media.createMetadata({ id: data.id, metadata: { altText: { text: altText } } });
  return data.id;
}

export async function createPost(client: Client, text: string, mediaId: string): Promise<string> {
  const { data, errors } = await client.posts.create({ text, media: { mediaIds: [mediaId] } });
  if (!data) throw new Error('Post creation returned no id', { cause: errors });
  return data.id;
}

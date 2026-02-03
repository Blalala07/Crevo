import { ApifyClient } from 'apify-client';

const apifyToken = process.env.APIFY_API_TOKEN;

if (!apifyToken) {
    console.error("Missing APIFY_API_TOKEN. Apify integration will not work.");
}

export const apifyClient = new ApifyClient({
    token: apifyToken,
});

import { apifyClient } from './client';

export type LinkedInProfileData = {
    firstName: string;
    lastName: string;
    headline: string;
    summary: string;
    profileUrl: string;
    followersCount?: number;
};

// Using a standard LinkedIn Scraper Actor (e.g., 'trudax/linkedin-profile-scraper' or similar)
// For this implementation, we will use a generic actor ID placeholder.
// You should replace 'ACTOR_ID_HERE' with the specific actor you intend to use.
// Common choice: 'fresh-linkedin-profile-scraper' or similar.
const LINKEDIN_ACTOR_ID = 'hype/linkedin-profile-scraper'; // Example Actor ID

export async function fetchLinkedInProfile(profileUrl: string) {
    if (!profileUrl) throw new Error('Profile URL is required');

    try {
        // Run the Actor
        const run = await apifyClient.actor(LINKEDIN_ACTOR_ID).call({
            linkedinUrl: profileUrl,
            // Add other inputs specific to the chosen actor
        });

        // Fetch results from the dataset
        const { items } = await apifyClient.dataset(run.defaultDatasetId).listItems();

        if (items.length === 0) return null;

        return items[0] as unknown as LinkedInProfileData;
    } catch (error) {
        console.error('Failed to fetch LinkedIn profile via Apify:', error);
        throw error;
    }
}

import { getCollection } from 'astro:content'
import { isReviewPost } from './post-semantics'
import { isGuidePost } from './utils'

/** Counts quoted in the shell and homepage copy, always computed from the collection. */
export async function getSiteStats() {
    const posts = await getCollection('blog')
    const startYear = Math.min(...posts.map((p) => p.data.pubDate.getUTCFullYear()))
    return {
        postCount: posts.length,
        guideCount: posts.filter(isGuidePost).length,
        verdictCount: posts.filter(isReviewPost).length,
        startYear,
        years: Math.max(1, new Date().getFullYear() - startYear),
    }
}

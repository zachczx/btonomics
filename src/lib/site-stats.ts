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

const WORDS = [
    'zero',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
]

/** Spell out small numbers for running copy: 8 becomes "eight", 11 stays "11". */
export function numberWord(n: number): string {
    return WORDS[n] ?? String(n)
}

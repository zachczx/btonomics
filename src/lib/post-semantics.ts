/** `label` marks one post, `filterLabel` names the group. MoodMark.astro draws the shapes. */
export const MOOD_META = {
    positive: { label: 'Worth it', filterLabel: 'Worth it' },
    neutral: { label: 'Lesson', filterLabel: 'Lessons' },
    negative: { label: 'Regret', filterLabel: 'Regrets' },
} as const

export type Mood = keyof typeof MOOD_META

export const MOOD_FILTERS = [
    { value: 'positive', label: MOOD_META.positive.filterLabel },
    { value: 'neutral', label: MOOD_META.neutral.filterLabel },
    { value: 'negative', label: MOOD_META.negative.filterLabel },
] as const

export function getMoodMeta(mood?: string) {
    return mood && mood in MOOD_META ? MOOD_META[mood as Mood] : undefined
}

export const RECOMMENDATION_META = {
    yes: {
        label: 'Would do again',
    },
    no: {
        label: 'Would skip',
    },
    maybe: {
        label: 'It depends',
    },
} as const

export type Recommendation = keyof typeof RECOMMENDATION_META

/** "~$200" reads as "about $200" in running text. */
export function formatCost(cost?: string) {
    return cost?.trim().replace(/^~\s*/, 'about ')
}

export function getRecommendationMeta(recommend?: string) {
    return recommend && recommend in RECOMMENDATION_META
        ? RECOMMENDATION_META[recommend as Recommendation]
        : undefined
}

export interface ReviewFields {
    verdict?: string
    recommend?: Recommendation
    rating?: number
    cost?: string
    pros?: readonly string[]
    cons?: readonly string[]
}

export function hasReviewData(data: ReviewFields): boolean {
    return Boolean(
        data.verdict?.trim() ||
        data.recommend ||
        data.rating != null ||
        data.cost?.trim() ||
        data.pros?.length ||
        data.cons?.length,
    )
}

export function isReviewPost(post: { data: ReviewFields }): boolean {
    return hasReviewData(post.data)
}

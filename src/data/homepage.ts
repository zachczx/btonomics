/**
 * Hand-picked posts for the homepage. Labels are shorter than the post titles.
 * Slugs are checked at build time by resolvePicks() in src/lib/utils.ts.
 */
export interface GuidePick {
    slug: string
    label: string
}

export interface VerdictPick {
    slug: string
    /** describes the post's cover image */
    alt: string
}

/** In the order the work happened in 2018, which is why the homepage numbers them. */
export const renovationSteps: GuidePick[] = [
    {
        slug: 'choosing-between-an-id-or-contractor',
        label: 'Choosing between an ID and a contractor',
    },
    {
        slug: 'bto-key-collection-and-rectification-work',
        label: 'Key collection and defect checks',
    },
    {
        slug: 'having-hdb-do-cement-screeding-for-our-bto-home',
        label: 'Cement screeding',
    },
    {
        slug: 'how-to-choose-an-aircon-for-your-bto',
        label: 'Choosing an aircon',
    },
    {
        slug: 'multi-tone-painting-works-for-greater-contrast',
        label: 'Multi-tone painting',
    },
    {
        slug: 'choosing-vinyl-tile-laminate-or-cement-flooring-for-btos',
        label: 'Vinyl, tile, laminate or cement flooring',
    },
    {
        slug: 'how-to-buy-lights-from-taobao',
        label: 'Buying the lights from Taobao',
    },
    {
        slug: 'our-hdb-cabinet-design-kitchen-cabinets-wardrobe-storage-settee',
        label: 'Kitchen cabinets, wardrobes and the settee',
    },
]

export const buyingGuides: GuidePick[] = [
    {
        slug: 'how-to-buy-and-ship-from-taobao-to-singapore',
        label: 'Shopping and shipping from Taobao to Singapore',
    },
    {
        slug: 'should-you-buy-furniture-from-taobao-or-ikea',
        label: 'Furniture from Taobao or IKEA?',
    },
    {
        slug: 'guide-on-buying-a-bed',
        label: 'Buying a bed on a budget',
    },
    {
        slug: 'how-to-choose-basins-and-taps-for-your-hdb-homes',
        label: 'Choosing basins and taps',
    },
    {
        slug: 'getting-ceiling-fans-for-a-bto',
        label: 'Getting ceiling fans for a BTO',
    },
]

export const diyGuides: GuidePick[] = [
    {
        slug: 'how-change-ceiling-led-light-bulb-recessed-downlight',
        label: 'Changing a recessed LED downlight',
    },
    {
        slug: 'clean-glass-toilet-shower-screen',
        label: 'Cleaning a glass shower screen',
    },
    {
        slug: 'diy-washing-machine-installation',
        label: 'Installing a washing machine yourself',
    },
    {
        slug: 'hdb-wifi-setup-asus-router-deco-mesh',
        label: 'HDB WiFi with a router and a mesh',
    },
    {
        slug: 'taobao-tips-faqs-shopping-shipping-taobao',
        label: 'Taobao tips and FAQs',
    },
]

/**
 * Picked by hand, not by rating: many older covers are memes or GIFs from elsewhere.
 * The intended mix is two wins and one regret.
 */
export const featuredVerdicts: VerdictPick[] = [
    {
        slug: 'getting-nippon-paint-repaint-moldy-home',
        alt: 'Freshly repainted two-tone wall, white above grey',
    },
    {
        slug: 'review-varlux-cheap-laundry-rack-system-dry-clothes-automatic-height-adjustment',
        alt: 'Ceiling-mounted Varlux laundry rack in the service yard',
    },
    {
        slug: 'taobao-ceiling-fan-review-noisy-sucks-but-pretty',
        alt: 'Dark wood-look Taobao ceiling fan seen from below',
    },
]

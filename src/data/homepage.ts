import type { ImageMetadata } from 'astro'
import kitchen from './blog/honestReviews/4-room-bto-design-completed-home/upload_IMG_20180731_203807.jpg'
import aircon from './blog/renovation/aircon-first-trip-to-install-the-aircon-piping/20180326_173811-1024x576.jpg'
import keys from './blog/renovation/bto-key-collection-and-rectification-work/CameraZOOM-20180214121007762-1024x768.jpg'
import cement from './blog/renovation/having-hdb-do-cement-screeding-for-our-bto-home/20180317_141704-1-1024x576.jpg'
import vinyl from './blog/renovation/installation-of-vinyl-flooring-for-our-bto/20180414_122118-1024x576.jpg'
import paint from './blog/renovation/multi-tone-painting-works-for-greater-contrast/20180407_123111-1024x576.jpg'
import notes from './blog/renovation/multi-tone-painting-works-for-greater-contrast/Capture2-1024x685.jpg'
import lights from './blog/renovation/our-bto-home-lighting-design-and-lighting-installation/20180414_122427-1024x576.jpg'
import settee from './blog/renovation/our-hdb-cabinet-design-kitchen-cabinets-wardrobe-storage-settee/IMG_20180517_172123-1024x768.jpg'

/**
 * Hand-picked posts for the homepage. Labels are shorter than the post titles.
 * Slugs are checked at build time by resolvePicks() in src/lib/utils.ts.
 */
export interface GuidePick {
    slug: string
    label: string
}

export interface StepPick extends GuidePick {
    /** Our own photo of that stage, not always the post's cover: several covers are memes. */
    photo: ImageMetadata
    alt: string
    caption: string
    /** CSS object-position, when a centred crop loses the subject */
    position?: string
}

export interface VerdictPick {
    slug: string
    /** describes the post's cover image */
    alt: string
}

/**
 * In the order the work happened in 2018, which is why they are numbered.
 * Steps 3 and 5 to 8 are the living room from the same spot, so the room fills up down the list.
 */
export const renovationSteps: StepPick[] = [
    {
        slug: 'choosing-between-an-id-or-contractor',
        label: 'Choosing between an ID and a contractor',
        photo: notes,
        alt: '3D render of the bedroom with handwritten notes in blue ink',
        caption: 'Our ID’s notes on the bedroom render.',
    },
    {
        slug: 'bto-key-collection-and-rectification-work',
        label: 'Key collection and defect checks',
        photo: keys,
        alt: 'A row of new keys clipped into a black key case',
        caption: '14 February 2018. Not many keys, because the flat came without doors.',
    },
    {
        slug: 'having-hdb-do-cement-screeding-for-our-bto-home',
        label: 'Cement screeding',
        photo: cement,
        alt: 'Bags of cement stacked in the bare living room',
        caption: '17 March 2018. Cement for the screed, stacked in the living room.',
    },
    {
        slug: 'how-to-choose-an-aircon-for-your-bto',
        label: 'Choosing an aircon',
        photo: aircon,
        alt: 'Aircon piping sticking out of white trunking above two door frames',
        caption: '26 March 2018. The aircon piping goes in above the doors.',
    },
    {
        slug: 'multi-tone-painting-works-for-greater-contrast',
        label: 'Multi-tone painting',
        photo: paint,
        alt: 'The living room with freshly painted walls, a bare cement floor and boxes of vinyl planks',
        caption: '7 April 2018. The two-tone walls are done, the floor is not.',
    },
    {
        slug: 'choosing-vinyl-tile-laminate-or-cement-flooring-for-btos',
        label: 'Vinyl, tile, laminate or cement flooring',
        photo: vinyl,
        alt: 'The living room with pale wood-look vinyl on the floor',
        caption: '14 April 2018. Vinyl down in the same room, a week later.',
    },
    {
        slug: 'how-to-buy-lights-from-taobao',
        label: 'Buying the lights from Taobao',
        photo: lights,
        alt: 'The living room with black track lights and a ceiling fan wrapped in pink film',
        caption: '14 April 2018. The track lights, with the fan still in its wrapping.',
        position: 'left',
    },
    {
        slug: 'our-hdb-cabinet-design-kitchen-cabinets-wardrobe-storage-settee',
        label: 'Kitchen cabinets, wardrobes and the settee',
        photo: settee,
        alt: 'The living room with a long storage settee along one wall, and pendant lights and a table by the window',
        caption: '17 May 2018. A storage settee along the wall, instead of a sofa.',
        position: 'left bottom',
    },
]

/** Where the eight steps lead: shown as what comes after the last one. */
export const finishedFlat: GuidePick & { photo: ImageMetadata } = {
    slug: '4-room-bto-design-completed-home',
    label: 'Our flat after the renovation',
    photo: kitchen,
}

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

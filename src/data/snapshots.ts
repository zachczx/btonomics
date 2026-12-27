import type { ImageMetadata } from 'astro'
import vinyl from './blog/renovation/installation-of-vinyl-flooring-for-our-bto/IMG-20180409-WA0003-768x1024.jpg'
import cabinet from './blog/honestReviews/taobao-cabinet-review-not-cheap-quite-pretty-hard-install/IMG_20180526_112148-1024x768.jpg'
import washer from './blog/renovation/diy-washing-machine-installation/IMG_20180608_100417-1024x768.jpg'
import shelter from './blog/honestReviews/taobao-bomb-shelter-racks-review-super-cheap-lousy-quality/IMG_20181026_233714-768x1024.jpg'
import sink from './blog/maintenance/mold-invasion/PXL_20250302_074649567.webp'
import repaint from './blog/renovation/getting-nippon-paint-repaint-moldy-home/PXL_20251227_080055368.webp'

export interface Snapshot {
    /** the post the photo comes from; checked at build time by resolvePicks() */
    slug: string
    photo: ImageMetadata
    alt: string
    caption: string
}

/**
 * Everyday and mid-renovation photos for the About page, oldest first. Never the finished rooms.
 * StaggeredPhotos has a place for each of the six, set by whether it is upright or lying down.
 */
export const snapshots: Snapshot[] = [
    {
        slug: 'installation-of-vinyl-flooring-for-our-bto',
        photo: vinyl,
        alt: 'The living room floor covered in vinyl offcuts and open boxes',
        caption: 'April 2018. Vinyl going down in the living room.',
    },
    {
        slug: 'taobao-cabinet-review-not-cheap-quite-pretty-hard-install',
        photo: cabinet,
        alt: 'A wood, grey and white cabinet with plastic bags and a tote bag on top',
        caption: '26 May 2018. The Taobao cabinet, finally standing.',
    },
    {
        slug: 'diy-washing-machine-installation',
        photo: washer,
        alt: 'A washing machine in the service yard with bottles of detergent on the floor beside it',
        caption: '8 June 2018. The washing machine we installed ourselves.',
    },
    {
        slug: 'taobao-bomb-shelter-racks-review-super-cheap-lousy-quality',
        photo: shelter,
        alt: 'Metal racks in the bomb shelter, packed with bags and boxes',
        caption: '26 October 2018. The bomb shelter, already full.',
    },
    {
        slug: 'mold-invasion-under-sink',
        photo: sink,
        alt: 'The cabinet under the kitchen sink with white mold along its edges',
        caption: '2 March 2025. Mold under the kitchen sink.',
    },
    {
        slug: 'getting-nippon-paint-repaint-moldy-home',
        photo: repaint,
        alt: 'The kitchen wrapped in plastic sheets and masking tape',
        caption: '27 December 2025. The kitchen, wrapped up for repainting.',
    },
]

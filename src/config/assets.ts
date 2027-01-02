/**
 * Centralized references to local files inside `public/assests/`.
 * Active storefront imagery serves pre-compressed WebP files from `optimized/`
 * while original `.jpg`/`.jpeg` paths remain optimized in-place for DB/favicon compatibility.
 */
export const ASSETS = {
  brand: {
    logo: '/assests/optimized/logo.webp',
    frontLabel: '/assests/brand/font%20lable.jpeg',
    backLabel: '/assests/brand/back%20lable.jpeg',
  },
  mist: {
    layer1: '/assests/optimized/mist-layer-1.webp',
    layer2: '/assests/optimized/mist-layer-2.webp',
    layer3: '/assests/mist/mist%20layer%203.jpeg',
    /** Pre-softened true-alpha WebP extracted from `mist-transparent.png` (no live GPU blur needed) */
    transparent: '/assests/optimized/mist-transparent.webp',
  },
  pour: {
    image: '/assests/optimized/pour-poster.webp',
    video: '/assests/pour/pour%20video.mp4',
  },
  products: {
    treacle375: '/assests/optimized/375ml-scene.webp',
    treacle750: '/assests/optimized/750ml-scene.webp',
    jaggery: '/assests/optimized/jaggery-scene.webp',
    giftBox: '/assests/optimized/gift-box-scene.webp',
  },
  journey: {
    kothmale1: '/assests/optimized/journey-01.webp',
    kothmale2: '/assests/kithul%20tree/kothmale%202.jpg',
    kothmale3: '/assests/kithul%20tree/kothmale%203.jpg',
    kithulFlower: '/assests/optimized/journey-02.webp',
    tapperClimb: '/assests/optimized/journey-03.webp',
    flowerCutting: '/assests/optimized/journey-04.webp',
    sapCollecting: '/assests/optimized/journey-05.webp',
    treacleMaking: '/assests/optimized/journey-06.webp',
    jaggeryMaking: '/assests/optimized/journey-07.webp',
  },
  journeyGlow: {
    kothmale1: '/assests/optimized/journey-01-glow.webp',
    kithulFlower: '/assests/optimized/journey-02-glow.webp',
    tapperClimb: '/assests/optimized/journey-03-glow.webp',
    flowerCutting: '/assests/optimized/journey-04-glow.webp',
    sapCollecting: '/assests/optimized/journey-05-glow.webp',
    treacleMaking: '/assests/optimized/journey-06-glow.webp',
    jaggeryMaking: '/assests/optimized/journey-07-glow.webp',
  },
} as const;

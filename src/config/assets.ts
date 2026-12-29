/**
 * Centralized references to local files inside `public/assests/`.
 * Note: the workspace folder is named `assests` (not `assets`) and
 * some filenames contain spaces/typos. Every URL below is percent-encoded so
 * Vite serves them cleanly without renaming your original files.
 */
export const ASSETS = {
  brand: {
    logo: '/assests/brand/LOGO.jpeg',
    frontLabel: '/assests/brand/font%20lable.jpeg',
    backLabel: '/assests/brand/back%20lable.jpeg',
  },
  mist: {
    layer1: '/assests/mist/mist%20layer%201.jpeg',
    layer2: '/assests/mist/mist%20layer%202.jpeg',
    layer3: '/assests/mist/mist%20layer%203.jpeg',
    /** Genuine alpha-transparent PNG extracted from `mist layer 3.jpeg` */
    transparent: '/assests/mist/mist-transparent.png',
  },
  pour: {
    image: '/assests/pour/pour%20image%20.jpeg',
    video: '/assests/pour/pour%20video.mp4',
  },
  products: {
    treacle375: '/assests/products/375ml-scene.jpg',
    treacle750: '/assests/products/750ml-scene.jpg',
    jaggery: '/assests/juggery/jaggery-scene.jpg',
    giftBox: '/assests/products/gift-box-scene.jpg',
  },
  journey: {
    kothmale1: '/assests/kithul%20tree/kothmale%201.jpg',
    kothmale2: '/assests/kithul%20tree/kothmale%202.jpg',
    kothmale3: '/assests/kithul%20tree/kothmale%203.jpg',
    kithulFlower: '/assests/kithul%20tree/kithul-flower-hd.jpg',
    tapperClimb: '/assests/kithul%20tree/kithul-tapper-hd.jpg',
    flowerCutting: '/assests/kithul%20tree/kithul%20flower%20cutting.jpg',
    sapCollecting: '/assests/kithul%20tree/kithul-ra-clean.jpg',
    treacleMaking: '/assests/kithul%20tree/kithul-treacle-making-hd.jpg',
    jaggeryMaking: '/assests/kithul%20tree/kithul-jaggery-making-hd.jpg',
  },
} as const;

// differences.js — the campaign: six hand-placed scenes, rising difficulty.
// Each difference sits at panel coordinates (600x600 space) with a click
// radius and a kind, so the hunt mixes missing objects, colour swaps,
// moved items, extra items, pattern changes and sign changes.

export const PANEL = { w: 600, h: 600 };

const d = (id, x, y, kind, label, r = 38) => ({ id, x, y, kind, label, r });

export const SCENES = [
  {
    id: 'bakery', name: 'Mill & Crumb Bakery', place: 'Scene 1 · Morning', difficulty: 'EASY', level: 1, time: 150,
    blurb: 'Warm windows, fresh pretzels, one very smug cat.',
    differences: [
      d('sign-moon', 112, 88, 'shape', 'The sign moon grew thinner'),
      d('pretzel', 492, 248, 'missing', 'A hanging pretzel vanished'),
      d('cupcake', 168, 396, 'colour', 'Frosting changed flavour'),
      d('cat-bow', 450, 428, 'colour', "The cat's bow changed colour"),
      d('clock', 318, 208, 'moved', 'The clock tells another time'),
      d('extra-jar', 252, 302, 'extra', 'An extra jam jar appeared'),
      d('wreath', 494, 356, 'colour', 'Wreath berries changed colour'),
    ],
  },
  {
    id: 'lane', name: 'Lantern Lane at Dusk', place: 'Scene 2 · Dusk', difficulty: 'EASY+', level: 2, time: 150,
    blurb: 'Paper lanterns, a bicycle, tea steam and chimney smoke.',
    differences: [
      d('lantern', 148, 164, 'colour', 'A lantern gained pale spots'),
      d('window-cat', 302, 212, 'missing', 'The window cat slipped away'),
      d('tea-sign', 474, 252, 'sign', 'The tea sign lost a chevron'),
      d('basket', 182, 466, 'colour', 'Basket flowers changed colour'),
      d('moon', 522, 78, 'shape', 'The crescent grew thinner', 34),
      d('extra-flower', 394, 456, 'extra', 'A new flower bloomed'),
      d('smoke', 92, 74, 'missing', 'A smoke puff is gone', 34),
      d('door-number', 332, 392, 'sign', 'The door number changed', 34),
    ],
  },
  {
    id: 'harbor', name: 'Harbor at First Light', place: 'Scene 3 · Dawn', difficulty: 'MEDIUM', level: 3, time: 140,
    blurb: 'Sails, gulls, crates of fish and a lighthouse waking up.',
    differences: [
      d('sail', 222, 282, 'colour', 'The sail stripe deepened'),
      d('gull', 424, 108, 'missing', 'One gull flew off', 34),
      d('beam', 516, 158, 'missing', 'The lighthouse beam went out'),
      d('buoy', 118, 472, 'colour', 'The buoy changed colour'),
      d('boat-name', 302, 424, 'sign', 'The boat was renamed'),
      d('fish', 452, 502, 'extra', 'An extra fish in the crate'),
      d('flag', 198, 118, 'shape', 'The pennant lost its dot', 34),
      d('cloud', 92, 88, 'shape', 'A cloud reshaped itself', 36),
      d('anchor', 380, 528, 'moved', 'The anchor shifted along the dock'),
    ],
  },
  {
    id: 'greenhouse', name: 'The Greenhouse Nook', place: 'Scene 4 · Midday', difficulty: 'MEDIUM+', level: 4, time: 135,
    blurb: 'Sunflowers, tomatoes, bees and one slow snail.',
    differences: [
      d('sunflower', 138, 198, 'colour', 'A sunflower heart changed colour'),
      d('can', 493, 486, 'moved', 'The watering can moved'),
      d('butterfly', 332, 148, 'colour', 'Butterfly wings changed colour', 34),
      d('tomato', 234, 382, 'extra', 'An extra tomato ripened'),
      d('fern-pot', 482, 118, 'colour', 'A hanging pot changed colour'),
      d('snail', 112, 522, 'missing', 'The snail wandered off', 34),
      d('fern-sign', 280, 302, 'sign', 'The fern sign lost its leaf'),
      d('mushroom', 424, 402, 'pattern', 'Mushroom spots rearranged'),
      d('bee', 252, 118, 'extra', 'Another bee joined in', 34),
      d('vent', 522, 262, 'moved', 'The roof vent opened'),
    ],
  },
  {
    id: 'market', name: 'Night Market Row', place: 'Scene 5 · Night', difficulty: 'HARD', level: 5, time: 130,
    blurb: 'String lights, noodle steam, masks and a rooftop cat.',
    differences: [
      d('bulb', 168, 161, 'colour', 'One string bulb changed colour', 34),
      d('lantern-pattern', 432, 196, 'pattern', 'Lantern pattern changed'),
      d('fruit', 158, 402, 'colour', 'One fruit changed kind'),
      d('banner', 360, 82, 'pattern', 'A banner star went missing', 36),
      d('drum', 502, 472, 'shape', 'The drum grew taller'),
      d('mask', 352, 332, 'colour', 'Mask eyes changed colour', 34),
      d('kite', 508, 190, 'extra', 'The kite tail gained a bow', 34),
      d('stool', 242, 522, 'moved', 'A stool slid sideways'),
      d('jar-lid', 92, 332, 'missing', 'A jar lost its lid'),
      d('roof-cat', 112, 190, 'missing', 'The rooftop cat left'),
      d('price', 432, 432, 'sign', 'A price tag changed', 34),
    ],
  },
  {
    id: 'observatory', name: 'Observatory Hill', place: 'Scene 6 · Midnight', difficulty: 'EXPERT', level: 6, time: 125,
    blurb: 'Telescope, star charts, an owl and twelve quiet changes.',
    differences: [
      d('telescope', 302, 332, 'moved', 'The telescope tilted'),
      d('star', 152, 118, 'missing', 'A constellation star faded', 34),
      d('planet-ring', 482, 138, 'colour', 'The planet ring changed colour'),
      d('owl', 112, 302, 'shape', 'The owl closed its eyes', 34),
      d('book', 446, 404, 'colour', 'A book spine changed colour'),
      d('candles', 214, 498, 'extra', 'An extra candle flame lit'),
      d('chart', 522, 332, 'pattern', 'The star chart line bent'),
      d('steam', 342, 486, 'missing', 'Mug steam stopped rising', 34),
      d('cushion', 252, 422, 'pattern', 'Chair cushion stripes changed'),
      d('curtain', 72, 182, 'shape', 'The curtain grew longer'),
      d('globe', 502, 522, 'shape', 'A continent drifted'),
      d('extra-moon', 382, 92, 'extra', 'A small moon appeared', 34),
    ],
  },
];

export const TOTAL_DIFFERENCES = SCENES.reduce((n, s) => n + s.differences.length, 0);

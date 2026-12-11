window.PRODUCTS = [
  { id: 'feather-wand', name: 'Feather Wand Teaser', category: 'Toys', price: 12.0, emoji: '🪶', color: '#f6e3d4',
    description: 'A flexible wand topped with natural feathers. Triggers the hunting instinct in even the laziest loafers.' },
  { id: 'catnip-mice', name: 'Organic Catnip Mice (3pk)', category: 'Toys', price: 9.5, emoji: '🐭', color: '#e6ecd9',
    description: 'Hand-stitched felt mice stuffed with organic Canadian catnip. Built to be batted under the couch.' },
  { id: 'laser-pointer', name: 'Laser Chase Pointer', category: 'Toys', price: 14.0, emoji: '🔴', color: '#f5dcdc',
    description: 'USB-rechargeable pointer with five patterns. Please end every session on a toy they can catch.' },
  { id: 'salmon-kibble', name: 'Wild Salmon Kibble', category: 'Food', price: 32.0, emoji: '🐟', color: '#dbe7ef',
    description: 'Grain-free dry food with wild-caught salmon as the first ingredient. 4 lb bag.' },
  { id: 'tuna-pate', name: 'Tuna Pâté (12 cans)', category: 'Food', price: 24.0, emoji: '🥫', color: '#efe6d6',
    description: 'Smooth tuna pâté in a light broth. Twelve 3 oz cans for picky eaters.' },
  { id: 'freeze-dried-treats', name: 'Freeze-Dried Chicken Treats', category: 'Food', price: 11.0, emoji: '🍗', color: '#f3e4cf',
    description: 'Single-ingredient chicken breast, freeze-dried. Good for training or bribery.' },
  { id: 'window-perch', name: 'Sunny Window Perch', category: 'Furniture', price: 39.0, emoji: '🪟', color: '#e4e0f1',
    description: 'Suction-mount hammock perch that holds up to 40 lb. Bird-watching, upgraded.' },
  { id: 'cat-tree', name: 'Five-Level Cat Tree', category: 'Furniture', price: 119.0, emoji: '🌳', color: '#dcebdc',
    description: 'Sisal-wrapped posts, two condos and a top lookout. Assembly takes about 30 minutes.' },
  { id: 'scratch-pad', name: 'Cardboard Scratch Lounge', category: 'Furniture', price: 22.0, emoji: '📦', color: '#efe2cf',
    description: 'A curved, reversible scratcher that doubles as a nap spot. Comes with a catnip packet.' },
  { id: 'clumping-litter', name: 'Clumping Clay Litter', category: 'Litter', price: 18.0, emoji: '🪨', color: '#e7e7e7',
    description: 'Low-dust, unscented, hard-clumping clay litter. 20 lb box.' },
  { id: 'litter-box', name: 'Covered Litter Box', category: 'Litter', price: 34.0, emoji: '🚽', color: '#e2eaf0',
    description: 'Hooded box with a swinging door and a carbon filter to keep odors in.' },
  { id: 'grooming-brush', name: 'Self-Cleaning Slicker Brush', category: 'Grooming', price: 16.0, emoji: '🪮', color: '#f1e1ea',
    description: 'Press the button and the bristles retract so the fur slides right off.' }
];

window.findProduct = function (id) {
  return window.PRODUCTS.find(function (p) { return p.id === id; });
};

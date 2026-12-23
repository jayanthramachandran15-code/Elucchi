import {
  FurnitureCategory,
  FurnitureItem,
  PlacedFurnitureItem,
} from '../types/elucchi';

export const FURNITURE_CATEGORIES: Array<{
  id: FurnitureCategory;
  label: string;
}> = [
  { id: 'beds', label: 'Beds' },
  { id: 'tables', label: 'Tables & Desks' },
  { id: 'chairs', label: 'Chairs' },
  { id: 'bookshelves', label: 'Bookshelves' },
  { id: 'rugs', label: 'Rugs' },
  { id: 'plants', label: 'Plants' },
  { id: 'lighting', label: 'Lighting' },
  { id: 'wall-decor', label: 'Wall Decor' },
  { id: 'magical', label: 'Magical' },
];

export const ROOM_FURNITURE_CATALOG: FurnitureItem[] = [
  // Starter Items (free & owned by default so every new room feels cozy immediately)
  {
    id: 'bed-mossy-cot',
    name: 'Oak & Moss Bed',
    category: 'beds',
    surface: 'floor',
    price: 0,
    isStarter: true,
    description: 'A warm timber cottage bed tucked with sage quilt blankets.',
  },
  {
    id: 'table-acorn-desk',
    name: 'Acorn Side Table',
    category: 'tables',
    surface: 'floor',
    price: 0,
    isStarter: true,
    description: 'Hand-carved round oak table for tea cups and field notes.',
  },
  {
    id: 'rug-meadow-weave',
    name: 'Woven Meadow Rug',
    category: 'rugs',
    surface: 'rug',
    price: 0,
    isStarter: true,
    description: 'Soft braided cream-and-sage rug warming the wooden floorboards.',
  },
  {
    id: 'plant-fern-pot',
    name: 'Potted Woodland Fern',
    category: 'plants',
    surface: 'floor',
    price: 0,
    isStarter: true,
    description: 'Lush forest fern thriving in a glazed terracotta pot.',
  },
  {
    id: 'lamp-amber-lantern',
    name: 'Warm Amber Lantern',
    category: 'lighting',
    surface: 'floor',
    price: 0,
    isStarter: true,
    description: 'A brass-and-oak cottage lantern casting a gentle golden glow.',
  },

  // Purchasable Collection across all 9 categories
  {
    id: 'bed-starlight-canopy',
    name: 'Starlight Canopy Bed',
    category: 'beds',
    surface: 'floor',
    price: 95,
    description: 'Draped cream linen canopy with tiny stitched woodland stars.',
  },
  {
    id: 'table-herbalist-desk',
    name: 'Herbalist Study Desk',
    category: 'tables',
    surface: 'floor',
    price: 70,
    description: 'Sturdy writing desk with inkwell, parchment scroll, and pressed herbs.',
  },
  {
    id: 'chair-toadstool-stool',
    name: 'Carved Toadstool Stool',
    category: 'chairs',
    surface: 'floor',
    price: 35,
    description: 'Whimsical painted wooden stool shaped like a forest mushroom.',
  },
  {
    id: 'chair-reading-armchair',
    name: 'Moss Cushion Armchair',
    category: 'chairs',
    surface: 'floor',
    price: 65,
    description: 'Plush sage armchair built for slow afternoon reading.',
  },
  {
    id: 'shelf-woodland-tomes',
    name: 'Woodland Tome Shelf',
    category: 'bookshelves',
    surface: 'floor',
    price: 80,
    description: 'Tall oak bookcase filled with storybooks and tiny clay jars.',
  },
  {
    id: 'rug-sunburst-hearth',
    name: 'Sunburst Hearth Rug',
    category: 'rugs',
    surface: 'rug',
    price: 45,
    description: 'Golden-peach woven runner that brightens the cottage floor.',
  },
  {
    id: 'plant-moonflower-pot',
    name: 'Moonflower Planter',
    category: 'plants',
    surface: 'floor',
    price: 40,
    description: 'Delicate cream-and-peach blossoms in a carved stone planter.',
  },
  {
    id: 'lamp-firefly-lamp',
    name: 'Firefly Blossom Lamp',
    category: 'lighting',
    surface: 'floor',
    price: 85,
    description: 'Curved willow floor lamp cradling a glowing firefly orb.',
  },
  {
    id: 'wall-leaf-tapestry',
    name: 'Pressed Leaf Tapestry',
    category: 'wall-decor',
    surface: 'wall-right',
    price: 50,
    description: 'Woven linen banner embroidered with sage botanical leaves.',
  },
  {
    id: 'wall-owl-wreath',
    name: 'Woodland Flower Wreath',
    category: 'wall-decor',
    surface: 'wall-left',
    price: 55,
    description: 'Hand-tied dried wildflowers and golden acorns for the cottage wall.',
  },
  {
    id: 'magic-crystal-terrarium',
    name: 'Crystal Moss Terrarium',
    category: 'magical',
    surface: 'floor',
    price: 90,
    description: 'Glass dome housing glowing amber crystals and miniature ferns.',
  },
  {
    id: 'magic-star-globe',
    name: 'Enchanted Star Globe',
    category: 'magical',
    surface: 'floor',
    price: 110,
    description: 'Floating brass astrolabe shimmering with gentle storybook starlight.',
  },
];

export const STARTER_FURNITURE_IDS = ROOM_FURNITURE_CATALOG.filter(
  (item) => item.isStarter,
).map((item) => item.id);

export const DEFAULT_ROOM_PLACEMENTS: PlacedFurnitureItem[] = [
  {
    instanceId: 'starter-rug-1',
    itemId: 'rug-meadow-weave',
    surface: 'rug',
    col: 2,
    row: 2,
  },
  {
    instanceId: 'starter-bed-1',
    itemId: 'bed-mossy-cot',
    surface: 'floor',
    col: 0,
    row: 3,
  },
  {
    instanceId: 'starter-table-1',
    itemId: 'table-acorn-desk',
    surface: 'floor',
    col: 3,
    row: 3,
  },
  {
    instanceId: 'starter-lamp-1',
    itemId: 'lamp-amber-lantern',
    surface: 'floor',
    col: 3,
    row: 1,
  },
  {
    instanceId: 'starter-plant-1',
    itemId: 'plant-fern-pot',
    surface: 'floor',
    col: 0,
    row: 2,
  },
];

export function getFurnitureById(itemId: string): FurnitureItem | undefined {
  return ROOM_FURNITURE_CATALOG.find((item) => item.id === itemId);
}

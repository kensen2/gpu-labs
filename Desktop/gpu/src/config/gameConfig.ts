export type Tier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';

export type GPUDef = {
  name: string;
  boost: number;
  color: string;
  tier: Tier;
  img: string;
  weight: number;
};

export const energyDecayRate = 10;

export const levelCosts = [0, 0, 2, 4, 6, 8];

export const fuseCost = 10;

export const dropTable: GPUDef[] = [
  {
    name: 'GTX 1660 Super',
    boost: 10,
    color: '#b45309',
    tier: 'BRONZE',
    img: 'https://m.media-amazon.com/images/I/812EJot7pmL.jpg',
    weight: 60,
  },
  {
    name: 'RTX 3080 Ti',
    boost: 45,
    color: '#94a3b8',
    tier: 'SILVER',
    img: 'https://i.redd.it/dmd6lf9jdr851.jpg',
    weight: 25,
  },
  {
    name: 'RTX 4090 OC',
    boost: 150,
    color: '#fbbf24',
    tier: 'GOLD',
    img: 'https://www.nvidia.com/content/dam/en-zz/Solutions/geforce/news/geforce-rtx-4090-out-now/geforce-rtx-4090-out-now-ogimage.jpg',
    weight: 13,
  },
  {
    name: 'RTX 5090 Liquid',
    boost: 600,
    color: '#e5e7eb',
    tier: 'PLATINUM',
    img: 'https://preview.redd.it/geforce-rtx-5090-review-megathread-v0-3568lwrnwqee1.jpg?width=3840&format=pjpg&auto=webp&s=fb2c62506ef90f6e3089277f138629e33f379d19',
    weight: 2,
  },
];


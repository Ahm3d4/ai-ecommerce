import type { Product } from '../services/api';

export const normalizeSubcategory = (sub?: string | null): string => {
  if (!sub) return '';
  const s = sub.toLowerCase().trim().replace(/[\s-_]+/g, '');
  if (s === 'gpu' || s === 'gpus' || s === 'graphicscard' || s === 'graphicscards') return 'gpus';
  if (s === 'cpu' || s === 'cpus' || s === 'processor' || s === 'processors') return 'cpus';
  if (s === 'ram' || s === 'memory' || s === 'ddr5' || s === 'ddr4') return 'ram';
  if (s === 'powersupply' || s === 'powersupplies' || s === 'psu' || s === 'psus' || s === 'power') return 'powersupplies';
  if (s === 'gamingdesktops' || s === 'gamingdesktop' || s === 'desktops' || s === 'chassis' || s === 'cases') return 'gamingdesktops';
  return s;
};

export const getProductCategory = (product: Product): string => {
  const storedCategory = (product.category || '').trim();
  if (storedCategory === 'Components' || storedCategory === 'Power' || storedCategory === 'PC Components') {
    return 'PC Components';
  }
  if (storedCategory) {
    return storedCategory;
  }

  const name = product.name.toLowerCase();
  const description = (product.description || '').toLowerCase();
  const combinedText = `${name} ${description}`;

  if (combinedText.includes('mouse') || combinedText.includes('keyboard') || combinedText.includes('monitor') || combinedText.includes('controller')) {
    return 'Peripherals';
  }

  if (combinedText.includes('gpu') || combinedText.includes('cpu') || combinedText.includes('processor') || combinedText.includes('motherboard') || combinedText.includes('ram') || combinedText.includes('memory') || combinedText.includes('ssd') || combinedText.includes('storage') || combinedText.includes('power supply')) {
    return 'PC Components';
  }

  if (combinedText.includes('cable') || combinedText.includes('light') || combinedText.includes('fan') || combinedText.includes('desk')) {
    return 'Accessories';
  }

  return 'Devices';
};


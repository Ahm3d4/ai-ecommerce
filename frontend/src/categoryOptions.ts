export const categoryOptions: Record<string, string[]> = {
  Devices: ['Laptops', 'Gaming Desktops', 'Consoles'],
  Peripherals: ['Mice', 'Keyboards', 'Mouse Pads', 'Controllers'],
  'PC Components': ['GPUs', 'CPUs', 'Motherboards', 'Storage', 'RAM', 'Power Supplies'],
  Accessories: ['Cables', 'Gaming Tables', 'Lights', 'Fans']
};

export const categoryNames = Object.keys(categoryOptions);

export const toCategorySlug = (value: string): string =>
  value.toLowerCase().trim().replace(/\s+/g, '-');

const aliasMap: Record<string, string> = {
  'graphics-cards': 'GPUs',
  'graphic-cards': 'GPUs',
  'gpu': 'GPUs',
  'gpus': 'GPUs',
  'cpu': 'CPUs',
  'cpus': 'CPUs',
  'processors': 'CPUs',
  'memory': 'RAM',
  'ram': 'RAM',
  'power-supplies': 'Power Supplies',
  'power-supply': 'Power Supplies',
  'psu': 'Power Supplies',
  'power': 'Power Supplies',
  'components': 'PC Components',
  'pc-components': 'PC Components',
  'devices': 'Devices',
  'gaming-desktops': 'Gaming Desktops',
  'gaming-desktop': 'Gaming Desktops',
  'desktops': 'Gaming Desktops',
  'chassis': 'Gaming Desktops',
  'motherboards': 'Motherboards',
  'motherboard': 'Motherboards',
  'fans': 'Fans',
  'fan': 'Fans',
  'case-fans': 'Fans'
};

export const findCategoryValue = (slug: string): string | undefined => {
  const normalizedSlug = slug.toLowerCase().trim();

  const values = [
    ...categoryNames,
    ...Object.values(categoryOptions).flat()
  ];

  const directMatch = values.find((value) => toCategorySlug(value) === normalizedSlug);
  if (directMatch) return directMatch;

  return aliasMap[normalizedSlug];
};

const DRINK_PHOTOS = [
  { match: 'đường đen', url: 'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=700&q=85' },
  { match: 'đào', url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=700&q=85' },
  { match: 'oolong', url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=700&q=85' },
  { match: 'matcha', url: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=85' },
  { match: 'lài', url: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=700&q=85' },
  { match: 'sữa tươi', url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=700&q=85' },
  { match: 'cà phê', url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=85' },
  { match: 'bạc xỉu', url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=85' },
  { match: 'xoài', url: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=700&q=85' },
  { match: 'khoai môn', url: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=700&q=85' },
  { match: 'dâu', url: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=700&q=85' },
  { match: 'thái xanh', url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=700&q=85' },
];

const DEFAULT_PHOTO =
  'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=700&q=85';

export function getDrinkPhoto(product) {
  const name = (product?.name || '').toLowerCase();
  const found = DRINK_PHOTOS.find((item) => name.includes(item.match));
  return found ? found.url : DEFAULT_PHOTO;
}

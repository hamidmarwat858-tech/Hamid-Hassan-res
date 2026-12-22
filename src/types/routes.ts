export type AppRoute =
  | {page: 'home'}
  | {page: 'about'}
  | {page: 'menu'; category?: string}
  | {page: 'food'; slug: string}
  | {page: 'offers'}
  | {page: 'gallery'}
  | {page: 'reserve'}
  | {page: 'reviews'}
  | {page: 'contact'}
  | {page: 'cart'}
  | {page: 'checkout'}
  | {page: 'admin'}
  | {page: 'privacy'}
  | {page: 'terms'};

export function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'menu':
      return route.category && route.category !== 'all'
        ? `#/menu?category=${encodeURIComponent(route.category)}`
        : '#/menu';
    case 'food':
      return `#/food/${encodeURIComponent(route.slug)}`;
    default:
      return `#/${route.page}`;
  }
}

export function hashToRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = cleaned.split('?');
  const path = pathPart.replace(/\/+$/, '') || '/';

  if (path === '/' || path === '/home') return {page: 'home'};
  if (path === '/about') return {page: 'about'};
  if (path === '/menu') {
    const params = new URLSearchParams(queryPart || '');
    return {page: 'menu', category: params.get('category') || 'all'};
  }
  if (path.startsWith('/food/')) {
    const slug = decodeURIComponent(path.slice('/food/'.length));
    return {page: 'food', slug};
  }
  if (path === '/offers') return {page: 'offers'};
  if (path === '/gallery') return {page: 'gallery'};
  if (path === '/reserve') return {page: 'reserve'};
  if (path === '/reviews') return {page: 'reviews'};
  if (path === '/contact') return {page: 'contact'};
  if (path === '/cart') return {page: 'cart'};
  if (path === '/checkout') return {page: 'checkout'};
  if (path === '/admin') return {page: 'admin'};
  if (path === '/privacy') return {page: 'privacy'};
  if (path === '/terms') return {page: 'terms'};
  return {page: 'home'};
}

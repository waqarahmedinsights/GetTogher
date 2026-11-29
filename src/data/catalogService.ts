import { CardDesign } from './cardCatalog';
import {
  CatalogQueryParams,
  CatalogQueryResponse,
  queryCardDatabase,
} from './largeCatalogDb';

export async function fetchCardsFromDatabase(
  params: CatalogQueryParams
): Promise<CatalogQueryResponse> {
  try {
    const search = new URLSearchParams();
    if (params.category) search.set('category', params.category);
    if (params.tag) search.set('tag', params.tag);
    if (params.style) search.set('style', params.style);
    if (params.q) search.set('q', params.q);
    if (typeof params.offset === 'number') search.set('offset', String(params.offset));
    if (typeof params.limit === 'number') search.set('limit', String(params.limit));
    if (params.showcase) search.set('showcase', 'true');

    const res = await fetch(`/api/cards?${search.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!res.ok) {
      throw new Error(`Catalog API returned ${res.status}`);
    }

    const data = (await res.json()) as CatalogQueryResponse;
    if (!Array.isArray(data.cards)) {
      throw new Error('Malformed catalog API payload');
    }

    // Merge user-created client cards when querying offset 0
    if ((params.offset ?? 0) === 0 && params.extraCards && params.extraCards.length > 0) {
      const localExtra = queryCardDatabase({ ...params, offset: 0 }).cards.filter((c) =>
        params.extraCards?.some((ex) => ex.id === c.id)
      );
      const dedupIds = new Set(localExtra.map((c) => c.id));
      return {
        cards: [...localExtra, ...data.cards.filter((c) => !dedupIds.has(c.id))],
        hasMore: data.hasMore,
        source: 'catalog-db',
      };
    }

    return data;
  } catch {
    // Graceful local fallback for offline / static build environments
    return queryCardDatabase(params);
  }
}

export async function saveCustomCardToDatabase(card: CardDesign): Promise<CardDesign> {
  try {
    const res = await fetch('/api/cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(card),
    });
    if (res.ok) {
      const data = (await res.json()) as { card?: CardDesign };
      if (data.card) return data.card;
    }
  } catch {
    // Continue gracefully using client card state
  }
  return card;
}

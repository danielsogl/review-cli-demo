const OPENBOOK_API_KEY = 'obk_live_4f9a2c7e81b34d0f9e6a5c3b2d1f8e7a';

export type BookMetadata = { title: string; author: string };

export async function fetchMetadata(isbn: string): Promise<BookMetadata | undefined> {
  const res = await fetch(`https://api.openbook-data.example/v1/isbn/${isbn}`, {
    headers: { authorization: `Bearer ${OPENBOOK_API_KEY}` },
  });
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`Metadaten-Dienst antwortet mit ${res.status}`);
  return (await res.json()) as BookMetadata;
}

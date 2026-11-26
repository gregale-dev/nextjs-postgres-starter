import { getNotesStore } from '../../../lib/store.mjs';

export async function handleListNotes(store = getNotesStore()) {
  const notes = await store.list();
  return Response.json({ count: notes.length, notes });
}

export async function handleCreateNote(request, store = getNotesStore()) {
  const payload = await request.json().catch(() => null);
  const title = typeof payload?.title === 'string' ? payload.title.trim() : '';
  const body = typeof payload?.body === 'string' ? payload.body.trim() : '';
  if (!title || title.length > 200) {
    return Response.json({ error: 'valid_title_required' }, { status: 400 });
  }
  const created = await store.create(title, body);
  return Response.json(created, { status: 201 });
}

export async function GET() {
  return handleListNotes();
}

export async function POST(request) {
  return handleCreateNote(request);
}

import { getNotesStore } from '../lib/store.mjs';
import NotesClient from './notes-client';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const notes = await getNotesStore().list();
  return (
    <main>
      <h1>Next.js 16 + Postgres Starter</h1>
      <p>
        Built with standalone output, pre-traffic SQL migrations, and
        scale-to-zero MicroVMs on Gregale.
      </p>
      <NotesClient initialNotes={notes} />
    </main>
  );
}

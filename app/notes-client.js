'use client';

import { useState } from 'react';

export default function NotesClient({ initialNotes }) {
  const [notes, setNotes] = useState(initialNotes);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, body }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to save note');
      return;
    }
    setNotes([data, ...notes]);
    setTitle('');
    setBody('');
  }

  return (
    <section>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <input
          placeholder="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ padding: '0.5rem' }}
        />
        <textarea
          placeholder="Optional note body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          style={{ padding: '0.5rem' }}
        />
        <button type="submit" style={{ padding: '0.5rem 1rem', width: 'fit-content' }}>
          Add note
        </button>
        {error ? <p style={{ color: 'crimson' }}>{error}</p> : null}
      </form>
      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '0.75rem' }}>
        {notes.map((n) => (
          <li key={n.id} style={{ border: '1px solid #ddd', padding: '0.75rem', borderRadius: 6 }}>
            <strong>{n.title}</strong>
            {n.body ? <p style={{ margin: '0.35rem 0 0' }}>{n.body}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

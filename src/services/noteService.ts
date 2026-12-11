import axios from 'axios';
import type { NewNote, Note } from '../types/note';

export const notesQueryKey = ['notes'] as const;
export const createNoteMutationKey = [...notesQueryKey, 'create'] as const;
export const deleteNoteMutationKey = [...notesQueryKey, 'delete'] as const;

export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

interface FetchNotesParams {
  page: number;
  perPage: number;
  search: string;
  signal?: AbortSignal;
}

const api = axios.create({
  baseURL: 'https://notehub-public.goit.study/api/',
  timeout: 12_000,
});

export const developmentToken = import.meta.env.DEV
  ? (import.meta.env.VITE_NOTEHUB_TOKEN?.trim() ?? '')
  : '';

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export async function fetchNotes(
  { page, perPage, search, signal }: FetchNotesParams,
  token: string = developmentToken,
): Promise<FetchNotesResponse> {
  const { data } = await api.get<FetchNotesResponse>('notes', {
    params: { page, perPage, search: search || undefined, sortBy: 'created' },
    headers: authHeaders(token),
    signal,
  });
  return data;
}

export async function createNote(
  note: NewNote,
  token: string = developmentToken,
): Promise<Note> {
  const { data } = await api.post<Note>('notes', note, {
    headers: authHeaders(token),
  });
  return data;
}

export async function deleteNote(
  id: Note['id'],
  token: string = developmentToken,
): Promise<Note> {
  const { data } = await api.delete<Note>(`notes/${encodeURIComponent(id)}`, {
    headers: authHeaders(token),
  });
  return data;
}

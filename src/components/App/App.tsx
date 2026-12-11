import { useCallback, useState } from 'react';
import { useIsMutating, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useDebouncedCallback } from 'use-debounce';
import {
  createNoteMutationKey,
  developmentToken,
  fetchNotes,
  notesQueryKey,
} from '../../services/noteService';
import AccessForm from '../AccessForm/AccessForm';
import Modal from '../Modal/Modal';
import NoteForm from '../NoteForm/NoteForm';
import NoteList from '../NoteList/NoteList';
import Pagination from '../Pagination/Pagination';
import SearchBox from '../SearchBox/SearchBox';
import css from './App.module.css';

const firstPage = { search: '', page: 1 };
const perPage = 12;

export default function App() {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(developmentToken);
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState(firstPage);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { search, page } = filters;
  const isCreating = useIsMutating({ mutationKey: createNoteMutationKey }) > 0;
  const isMutatingNotes = useIsMutating({ mutationKey: notesQueryKey }) > 0;

  const notesQuery = useQuery({
    queryKey: [...notesQueryKey, search, page],
    queryFn: ({ signal }) =>
      fetchNotes({ page, perPage, search, signal }, token),
    enabled: Boolean(token),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === search ? previous : undefined,
  });

  const applySearch = useDebouncedCallback((input: string) => {
    const nextSearch = input.trim();
    setFilters((current) =>
      current.search === nextSearch ? current : { search: nextSearch, page: 1 },
    );
  }, 350);

  const handleSearch = (input: string) => {
    setSearchInput(input);
    applySearch(input);
  };

  const clearSearch = () => {
    applySearch.cancel();
    setSearchInput('');
    setFilters(firstPage);
  };

  const closeForm = useCallback(() => setIsFormOpen(false), []);

  const handleNoteCreated = () => {
    clearSearch();
    closeForm();
  };

  const notes = notesQuery.data?.notes ?? [];
  const totalPages = notesQuery.data?.totalPages ?? 0;

  const lastPage = Math.max(totalPages, 1);
  if (
    notesQuery.isSuccess &&
    !notesQuery.isPlaceholderData &&
    page > lastPage
  ) {
    setFilters({ search, page: lastPage });
  }

  const disconnect = () => {
    clearSearch();
    closeForm();
    setToken('');
    queryClient.removeQueries({ queryKey: notesQueryKey });
  };

  if (!token) return <AccessForm onConnect={setToken} />;

  const status = isAxiosError(notesQuery.error)
    ? notesQuery.error.response?.status
    : undefined;

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox value={searchInput} onChange={handleSearch} />
        {totalPages > 1 && (
          <Pagination
            page={Math.min(page, totalPages)}
            totalPages={totalPages}
            onPageChange={(nextPage) => setFilters({ search, page: nextPage })}
          />
        )}
        <div className={css.toolbarActions}>
          <button
            className={css.button}
            type="button"
            aria-disabled={isCreating}
            onClick={() => {
              if (!isCreating) setIsFormOpen(true);
            }}
          >
            Create note +
          </button>
          <button
            className={css.secondary}
            type="button"
            disabled={isMutatingNotes}
            onClick={disconnect}
          >
            Disconnect
          </button>
        </div>
      </header>
      <main aria-busy={notesQuery.isFetching}>
        {notesQuery.isPending && (
          <p className={css.status} role="status">
            Loading notes…
          </p>
        )}
        {notesQuery.isError && (
          <div className={css.status} role="alert">
            <p>
              {status === 401 || status === 403
                ? 'Access denied. Disconnect and enter a valid API token.'
                : 'Could not load notes.'}
            </p>
            <button
              type="button"
              className={css.secondary}
              onClick={() => void notesQuery.refetch()}
            >
              Try again
            </button>
          </div>
        )}
        {notesQuery.isSuccess && notes.length === 0 && (
          <p className={css.status} role="status">
            {search ? 'No notes match your search.' : 'No notes yet.'}
          </p>
        )}
        {notes.length > 0 && (
          <NoteList
            notes={notes}
            token={token}
            isPlaceholderData={notesQuery.isPlaceholderData}
          />
        )}
      </main>
      {isFormOpen && (
        <Modal title="Create note" onClose={closeForm}>
          <NoteForm
            token={token}
            onCancel={closeForm}
            onCreated={handleNoteCreated}
          />
        </Modal>
      )}
    </div>
  );
}

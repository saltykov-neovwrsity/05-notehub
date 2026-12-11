import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  deleteNote,
  deleteNoteMutationKey,
  notesQueryKey,
} from '../../services/noteService';
import type { Note } from '../../types/note';
import css from './NoteList.module.css';

interface NoteListProps {
  notes: Note[];
  token: string;
  isPlaceholderData: boolean;
}

export default function NoteList({
  notes,
  token,
  isPlaceholderData,
}: NoteListProps) {
  const queryClient = useQueryClient();
  const deletion = useMutation({
    mutationKey: deleteNoteMutationKey,
    mutationFn: (id: Note['id']) => deleteNote(id, token),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notesQueryKey }),
  });
  const isDeleting = useIsMutating({ mutationKey: deleteNoteMutationKey }) > 0;
  const deletingId = deletion.isPending ? deletion.variables : undefined;

  return (
    <>
      {deletion.isError && (
        <p className={css.status} role="alert">
          Could not delete the note. Try again.
        </p>
      )}
      <ul className={css.list}>
        {notes.map(({ id, title, content, tag }) => (
          <li className={css.listItem} key={id}>
            <h2 className={css.title}>{title}</h2>
            <p className={css.content}>{content}</p>
            <div className={css.footer}>
              <span className={css.tag}>{tag}</span>
              <button
                className={css.button}
                type="button"
                aria-label={`Delete ${title}`}
                disabled={isPlaceholderData || isDeleting || deletion.isPending}
                onClick={() => deletion.mutate(id)}
              >
                {id === deletingId ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

import type { Note } from '../../types/note';
import css from './NoteList.module.css';

interface NoteListProps {
  notes: Note[];
  onDelete: (id: Note['id']) => void;
  deletingId?: Note['id'];
  disableDelete: boolean;
}

export default function NoteList({
  notes,
  onDelete,
  deletingId,
  disableDelete,
}: NoteListProps) {
  return (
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
              disabled={disableDelete}
              onClick={() => onDelete(id)}
            >
              {id === deletingId ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ErrorMessage, Field, Form, Formik } from 'formik';
import * as yup from 'yup';
import {
  createNote,
  createNoteMutationKey,
  notesQueryKey,
} from '../../services/noteService';
import { noteTags } from '../../types/note';
import type { NewNote, NoteTag } from '../../types/note';
import css from './NoteForm.module.css';

interface NoteFormProps {
  token: string;
  onCreated: () => void;
  onCancel: () => void;
}

const initialValues: NewNote = { title: '', content: '', tag: 'Todo' };

const validationSchema = yup.object({
  title: yup
    .string()
    .trim()
    .required('Enter a title.')
    .min(3, 'Use at least 3 characters.')
    .max(50, 'Use at most 50 characters.'),
  content: yup.string().max(500, 'Use at most 500 characters.'),
  tag: yup.mixed<NoteTag>().oneOf(noteTags).required('Select a tag.'),
});

export default function NoteForm({
  token,
  onCreated,
  onCancel,
}: NoteFormProps) {
  const queryClient = useQueryClient();
  const creation = useMutation({
    mutationKey: createNoteMutationKey,
    mutationFn: (note: NewNote) => createNote(note, token),
    onSuccess: () => {
      onCreated();
      return queryClient.invalidateQueries({ queryKey: notesQueryKey });
    },
  });

  return (
    <Formik<NewNote>
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={async (values, { setStatus }) => {
        setStatus(undefined);
        try {
          await creation.mutateAsync({ ...values, title: values.title.trim() });
        } catch {
          setStatus('Could not create the note. Try again.');
        }
      }}
    >
      {({ errors, touched, isSubmitting, status }) => (
        <Form className={css.form} noValidate>
          <div className={css.formGroup}>
            <label htmlFor="title">Title</label>
            <Field
              className={css.input}
              type="text"
              name="title"
              id="title"
              aria-invalid={Boolean(touched.title && errors.title)}
              aria-describedby={
                touched.title && errors.title ? 'title-error' : undefined
              }
            />
            <ErrorMessage
              name="title"
              component="span"
              id="title-error"
              className={css.error}
            />
          </div>
          <div className={css.formGroup}>
            <label htmlFor="content">Content</label>
            <Field
              as="textarea"
              rows={8}
              name="content"
              id="content"
              className={css.textarea}
              aria-invalid={Boolean(touched.content && errors.content)}
              aria-describedby={
                touched.content && errors.content ? 'content-error' : undefined
              }
            />
            <ErrorMessage
              name="content"
              component="span"
              id="content-error"
              className={css.error}
            />
          </div>
          <div className={css.formGroup}>
            <label htmlFor="tag">Tag</label>
            <Field
              as="select"
              name="tag"
              id="tag"
              className={css.select}
              aria-invalid={Boolean(touched.tag && errors.tag)}
              aria-describedby={
                touched.tag && errors.tag ? 'tag-error' : undefined
              }
            >
              {noteTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </Field>
            <ErrorMessage
              name="tag"
              component="span"
              id="tag-error"
              className={css.error}
            />
          </div>
          {typeof status === 'string' && (
            <p role="alert" className={css.error}>
              {status}
            </p>
          )}
          <div className={css.actions}>
            <button
              type="button"
              className={css.cancelButton}
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={css.submitButton}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating…' : 'Create note'}
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
}

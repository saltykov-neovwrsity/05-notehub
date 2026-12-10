import css from './AccessForm.module.css';

interface AccessFormProps {
  onConnect: (token: string) => void;
}

export default function AccessForm({ onConnect }: AccessFormProps) {
  const handleSubmit = (formData: FormData) => {
    const value = formData.get('token');
    if (typeof value === 'string' && value.trim()) onConnect(value.trim());
  };

  return (
    <main className={css.card}>
      <h1>NoteHub</h1>
      <p>Connect your collection with your NoteHub API token.</p>
      <form className={css.form} action={handleSubmit}>
        <label htmlFor="notehub-token">API token</label>
        <input
          id="notehub-token"
          name="token"
          type="password"
          autoComplete="off"
          required
        />
        <button type="submit">Connect</button>
      </form>
      <a
        href="https://notehub-public.goit.study/api/docs/"
        target="_blank"
        rel="noreferrer"
      >
        Get a token from the NoteHub API docs
      </a>
    </main>
  );
}

export function Button({ pending, children }: { pending?: boolean; children: string }) {
  return (
    <button type="submit" className="button" disabled={pending}>
      {pending ? "Please wait…" : children}
    </button>
  );
}

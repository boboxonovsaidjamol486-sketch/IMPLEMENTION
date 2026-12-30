export type FormState = {
  error?: string;
  done?: string;
  values?: { email?: string; displayName?: string };
  fieldErrors?: Record<string, string>;
};

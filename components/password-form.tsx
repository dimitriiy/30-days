import { type ComponentProps, useId } from "react";

type PasswordFormProps = Pick<ComponentProps<"form">, "action" | "onSubmit" | "ref"> & {
  error: string;
  loading: boolean;
};

export function PasswordForm({ action, onSubmit, ref, error, loading }: PasswordFormProps) {
  const id = useId();
  return (
    <form ref={ref} action={action} onSubmit={onSubmit} className="w-full max-w-sm space-y-4 text-center">
      <label htmlFor={id} className="block font-semibold">Введите пароль</label>
      <input id={id} name="password" type="password" autoComplete="off" required aria-invalid={Boolean(error)} className="h-12 w-full rounded-xl border border-[var(--workout-border)] bg-[var(--workout-card)] px-4 outline-none focus:border-[var(--workout-accent)]" />
      {error && <p role="alert" className="text-sm text-[var(--workout-error)]">{error}</p>}
      <button type="submit" disabled={loading} className="h-12 rounded-xl bg-[var(--workout-accent)] px-8 font-bold text-[var(--workout-on-accent)] disabled:opacity-50">{loading ? "Проверяем…" : "ОК"}</button>
    </form>
  );
}

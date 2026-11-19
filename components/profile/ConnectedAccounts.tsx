export function ConnectedAccounts() {
  return (
    <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text-primary">
        Connected Accounts
      </h2>
      <p className="mt-1 text-sm text-text-secondary">
        Connect your LinkedIn to let the agent handle manual apply with
        LinkedIn workflows.
      </p>
      <div className="mt-4 flex flex-col gap-4 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-md bg-linkedin-light text-sm font-bold text-linkedin"
            aria-hidden="true"
          >
            in
          </div>
          <div>
            <p className="text-sm font-semibold text-text-primary">LinkedIn</p>
            <p className="text-xs text-text-muted">Not connected</p>
          </div>
        </div>
        <button
          type="button"
          className="w-full rounded-md bg-linkedin px-4 py-2 text-sm font-medium text-linkedin-foreground transition-colors hover:bg-info-dark focus:outline-none focus:ring-2 focus:ring-linkedin focus:ring-offset-2 sm:w-auto"
          aria-label="Connect LinkedIn account"
        >
          Connect LinkedIn
        </button>
      </div>
    </section>
  );
}

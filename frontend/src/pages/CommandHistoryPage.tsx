import { useState } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import Table from "../components/Table";
import type { Command, CommandHistory, CommandStatus } from "../utils/types";
import { useCommandHistory } from "../hooks/useCommandHistory";

const statusColors: Record<CommandStatus, string> = {
  pending: "text-amber-200",
  scheduled: "text-sky-300",
  ongoing: "text-violet-300",
  completed: "text-emerald-300",
  cancelled: "text-slate-300",
  failed: "text-rose-300",
};

const columnHelper = createColumnHelper<CommandHistory>();
const columns = [
  columnHelper.accessor("created_at", {
    header: "Timestamp (UTC)",
    cell: ({ getValue }) => {
      const timestamp = getValue();
      const [date, time] = new Date(timestamp).toISOString().split("T");
      return (
        <time
          dateTime={timestamp}
          title={timestamp}
          className="font-mono text-sm"
        >
          <span className="mr-3 inline-block text-slate-300">{date}</span>
          {time.slice(0, -1)}
        </time>
      );
    },
  }),
  columnHelper.accessor("status", {
    header: "Status",
    cell: ({ getValue }) => (
      <span
        className={`inline-flex items-center gap-2 capitalize ${statusColors[getValue()]}`}
      >
        <span className="size-2 rounded-full bg-current" />
        {getValue()}
      </span>
    ),
  }),
  columnHelper.accessor("params", {
    header: "Parameters",
    cell: ({ getValue }) => (
      <code className="whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">
        {getValue() ?? "—"}
      </code>
    ),
  }),
];

interface Props {
  commands?: Command[];
  loadingCommands?: boolean;
  commandsError?: boolean;
}

function CommandHistoryPage({
  commands = [],
  loadingCommands,
  commandsError,
}: Props) {
  const [selected, setSelected] = useState("");
  const [lookup, setLookup] = useState(false);
  const history = useCommandHistory(selected);
  const entries = history.data;
  const isListed = commands.some((command) => command.id === selected);

  return (
    <main className="mx-auto mt-6 max-w-5xl px-1 pb-16 min-[360px]:px-3 sm:mt-16 sm:px-8">
      <h1 className="text-4xl font-bold sm:text-5xl">Command audit log</h1>
      <div className="mt-8 mb-7">
        <div className="mb-2 flex items-center justify-between gap-3">
          <label htmlFor="command" className="text-lg font-bold">
            {lookup ? "Command ID" : "Command"}
          </label>
          <button
            type="button"
            className="text-sky-300 underline-offset-4 hover:underline"
            onClick={() => setLookup(!lookup)}
          >
            {lookup ? "Choose from list" : "Look up by ID"}
          </button>
        </div>
        {lookup ? (
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setSelected(
                String(
                  new FormData(event.currentTarget).get("id"),
                ).toLowerCase(),
              );
            }}
          >
            <input
              id="command"
              name="id"
              required
              pattern="[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}"
              title="Enter a command UUID, including hyphens"
              defaultValue={selected}
              placeholder="Enter a UUID, including deleted commands"
              className="min-w-0 flex-1 rounded-lg border bg-slate-950/80 px-4 py-3 font-mono text-sm"
            />
            <button className="rounded-lg bg-sky-300 px-5 font-bold text-slate-950 hover:bg-sky-200">
              View log
            </button>
          </form>
        ) : (
          <select
            id="command"
            className="w-full rounded-lg border bg-slate-950/80 px-4 py-3 font-mono text-sm [color-scheme:dark]"
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
          >
            <option value="">
              {loadingCommands ? "Loading commands…" : "Select a command"}
            </option>
            {selected && !isListed && (
              <option value={selected}>{selected}</option>
            )}
            {commands.map((command) => (
              <option key={command.id} value={command.id}>
                Type {command.type_} · {command.status} · {command.id}
              </option>
            ))}
          </select>
        )}
        {!lookup && commandsError && (
          <p role="alert" className="mt-2 text-rose-200">
            Could not refresh commands. Try looking up a command by ID.
          </p>
        )}
      </div>
      <section
        aria-label="History"
        className="rounded-xl border bg-slate-950/75 shadow-xl backdrop-blur-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
          <h2 className="text-xl font-bold">
            History{" "}
            {entries && (
              <span className="ml-1 font-normal text-slate-300">
                ({entries.length})
              </span>
            )}
          </h2>
          {selected && (
            <span className="break-all font-mono text-xs text-slate-300">
              {selected}
            </span>
          )}
        </div>
        {history.isError && (
          <p role="alert" className="border-t p-5 text-rose-200">
            Could not refresh history.{" "}
            {entries && "Showing the last successful result. "}
            <button className="underline" onClick={() => history.refetch()}>
              Retry
            </button>
          </p>
        )}
        {entries?.length ? (
          <Table
            data={entries}
            columns={columns}
            showFilters={false}
            containerClassName="[&>div]:rounded-t-none [&>div]:border-x-0 [&>div]:border-b-0 [&>div]:bg-transparent [&_th]:text-slate-300 [&_td]:max-sm:px-1.5 [&_th]:max-sm:px-1.5 [&_td]:max-sm:text-sm [&_time]:max-sm:text-xs"
          />
        ) : (
          !history.isError && (
            <p
              role="status"
              className="border-t px-6 py-12 text-center text-lg text-slate-300"
            >
              {history.isLoading
                ? "Loading history…"
                : selected
                  ? "No history recorded for this command."
                  : "Choose a command or enter its ID to view its history."}
            </p>
          )
        )}
      </section>
    </main>
  );
}

export default CommandHistoryPage;

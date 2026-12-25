import { createColumnHelper } from "@tanstack/react-table";
import Table from "../components/Table";
import type { CommandHistory, Command } from "../utils/types";
import { useCommandHistory } from "../hooks/useCommandHistory";
import { useState, useEffect } from "react";

const columnHelper = createColumnHelper<CommandHistory>();

const columns = [
  columnHelper.accessor("id", { header: "ID" }),
  columnHelper.accessor("command_id", { header: "Command ID" }),
  columnHelper.accessor("status", { header: "Status" }),
  columnHelper.accessor("params", { header: "Parameters" }),
  columnHelper.accessor("created_at", { header: "Created At" }),
  // TODO: (STEP 8) Define the columns needed for the CommandHistory table.
];

/**
 * @brief CommandHistory component displaying the audit log table
 * @return tsx element of CommandHistory component
 */
function CommandHistoryPage() {
  const [commandId, setCommandId] = useState("");
  const [commands, setCommands] = useState<Command[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("http://localhost:8001/api/commands/", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Failed to fetch commands");
        return response.json();
      })
      .then((json) => {
        setCommands(json.data);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error("Error fetching commands:", error);
        }
      });
    return () => controller.abort();
  }, []);

  const { data, isLoading, isError } = useCommandHistory(commandId);
  return (
    <div className="flex flex-col items-center justify-center">
      <h1 className="text-2xl font-bold mb-4">Command Audit Log</h1>
      {isLoading && <p>Loading...</p>}
      {isError && <p>Error fetching command history.</p>}
      <select
        value={commandId}
        onChange={(e) => {
          setCommandId(e.target.value);
        }}
        className="mb-4 p-2 border rounded w-full max-w-5xl"
      >
        <option value="">Select a command</option>
        {commands.map((command) => (
          <option key={command.id} value={command.id}>
            {command.id}
          </option>
        ))}
      </select>
      {data && <Table columns={columns} data={data} />}
    </div>
  );

  // TODO: (STEP 8) Fetch the command history with useCommandHistory and pass the resulting
  // CommandHistory[] directly to the Table component.
  //
  // The page must provide a way for the user to select which command's audit log they want to view.
  // The selected command should determine which command history is fetched.
  // The table should communicate that this is an audit log.
  // The table should be centred on the page.
}

export default CommandHistoryPage;

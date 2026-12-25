import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import type { CommandHistory } from "../utils/types";

const REFETCH_INTERVAL_MS = 5000;

export function useCommandHistory(commandId: string) {
  // TODO: (STEP 7) Implement this hook.
  // This hook should use React Query and return CommandHistory[].
  // Define the refetch interval as a local constant.
  return useQuery<CommandHistory[]>({
    queryKey: ['commandHistory', commandId],
    queryFn: async () => {
      const response = await fetch(`http://localhost:8001/api/commands/${commandId}/history`);
      if (!response.ok) {
        throw new Error("Failed to fetch command history");
      }
      const json = await response.json();
      return json.data; // Assuming the API returns { data: CommandHistory[] }
    },
    enabled: Boolean(commandId),
    refetchInterval: REFETCH_INTERVAL_MS,
  });
}

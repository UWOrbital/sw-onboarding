import { useQuery } from "@tanstack/react-query";
import type { Command, CommandHistory } from "../utils/types";

const commandsUrl = "http://localhost:8001/api/commands";

export function useCommands() {
  return useQuery({
    queryKey: ["commands"],
    queryFn: async ({ signal }): Promise<Command[]> => {
      const response = await fetch(`${commandsUrl}/`, { signal });
      if (!response.ok) throw new Error("Could not load commands.");
      const { data }: { data: Command[] } = await response.json();
      return data.sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    refetchInterval: 30_000,
    retry: 1,
  });
}

export function useCommandHistory(commandId: string) {
  const refetchInterval = 10_000;
  return useQuery({
    queryKey: ["command-history", commandId],
    enabled: Boolean(commandId),
    queryFn: async ({ signal }): Promise<CommandHistory[]> => {
      const response = await fetch(
        `${commandsUrl}/${encodeURIComponent(commandId)}/history`,
        { signal },
      );
      if (response.status === 404) return [];
      if (!response.ok) throw new Error("Could not load command history.");
      return (await response.json()).data;
    },
    refetchInterval,
    retry: 1,
  });
}

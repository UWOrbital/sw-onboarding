import Background from "./components/Background";
import CommandHistoryPage from "./pages/CommandHistoryPage";
import { useCommands } from "./hooks/useCommandHistory";

function App() {
  const commands = useCommands();
  return (
    <>
      <Background />
      <CommandHistoryPage
        commands={commands.data}
        loadingCommands={commands.isLoading}
        commandsError={commands.isError}
      />
    </>
  );
}

export default App;

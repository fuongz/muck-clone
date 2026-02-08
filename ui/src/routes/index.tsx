import { createFileRoute } from "@tanstack/react-router";
import { GameContextProvider } from "@/components/game/context";
import Game from "@/components/game/playground";

export const Route = createFileRoute("/")({ component: App });

function App() {
	return (
		<GameContextProvider>
			<Game />
		</GameContextProvider>
	);
}

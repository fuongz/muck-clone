import Game from "@/components/game/Game";
import { GameContextProvider } from "@/components/game/GameContext";

export default function Page() {
	return (
		<GameContextProvider>
			<Game />
		</GameContextProvider>
	);
}

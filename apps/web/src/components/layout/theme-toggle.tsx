"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

const subscribe = () => () => {};

/** Dark mode switch for the branded header. */
export function ThemeToggle({ className }: { className?: string }) {
	const { resolvedTheme, setTheme } = useTheme();
	// The theme is only known in the browser; leave the pressed state out of the
	// server render so hydration matches.
	const mounted = useSyncExternalStore(
		subscribe,
		() => true,
		() => false,
	);
	const dark = resolvedTheme === "dark";

	return (
		<button
			type="button"
			aria-label="Mode gelap"
			title="Mode gelap"
			aria-pressed={mounted ? dark : undefined}
			onClick={() => setTheme(dark ? "light" : "dark")}
			className={cn(
				"grid size-11 shrink-0 place-items-center rounded-md transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:bg-white/20",
				className,
			)}
		>
			<MoonIcon className="size-5 dark:hidden" aria-hidden="true" />
			<SunIcon className="hidden size-5 dark:block" aria-hidden="true" />
		</button>
	);
}

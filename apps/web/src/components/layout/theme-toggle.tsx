"use client";

import { MoonIcon, SunIcon } from "@phosphor-icons/react/dist/ssr";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

import { headerIconButtonClass } from "./header-styles";

const subscribe = () => () => {};

/**
 * Dark mode switch for the branded headers. The first visit follows the
 * system preference; a choice is remembered by next-themes.
 */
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
			className={cn(headerIconButtonClass, className)}
		>
			<MoonIcon className="dark:hidden" aria-hidden="true" />
			<SunIcon className="hidden dark:block" aria-hidden="true" />
		</button>
	);
}

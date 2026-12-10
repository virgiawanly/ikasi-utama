"use client";

import {
	CheckCircleIcon,
	CircleNotchIcon,
	InfoIcon,
	WarningIcon,
	XCircleIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Toaster as Sonner, type ToasterProps } from "sonner";

// Toast (section 5): brief feedback on a dark chip at the bottom, clear of
// the member bottom navigation. Failed forms also keep an inline error.
const Toaster = (props: ToasterProps) => {
	return (
		<Sonner
			position="bottom-center"
			offset={{ bottom: 80 }}
			mobileOffset={{ bottom: 80, left: 16, right: 16 }}
			className="toaster group"
			icons={{
				success: <CheckCircleIcon className="size-5" aria-hidden="true" />,
				info: <InfoIcon className="size-5" aria-hidden="true" />,
				warning: <WarningIcon className="size-5" aria-hidden="true" />,
				error: <XCircleIcon className="size-5" aria-hidden="true" />,
				loading: (
					<CircleNotchIcon className="size-5 animate-spin" aria-hidden="true" />
				),
			}}
			style={
				{
					"--normal-bg": "var(--foreground)",
					"--normal-text": "var(--background)",
					"--normal-border": "var(--foreground)",
					"--border-radius": "calc(var(--radius) - 2px)",
				} as React.CSSProperties
			}
			toastOptions={{
				classNames: {
					toast: "font-sans text-sm shadow-lg",
					actionButton:
						"!bg-background !text-foreground !font-semibold !rounded-sm",
				},
			}}
			{...props}
		/>
	);
};

export { Toaster };

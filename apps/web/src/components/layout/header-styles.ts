// Controls on the brand surface (DESIGN_SYSTEM.md section 4 and 5).

/** 44px icon button: theme, messages, notifications, menus. */
export const headerIconButtonClass =
	"relative grid size-11 shrink-0 place-items-center rounded-md text-white hover:bg-white/10 active:bg-white/20 aria-expanded:bg-white/10 [&_svg]:size-5";

/** Desktop navigation link in the second header row. */
export const headerNavLinkClass =
	"flex h-14 items-center gap-2 px-3.5 text-sm font-medium whitespace-nowrap text-header-muted hover:bg-white/10 hover:text-white active:bg-white/20 focus-visible:-outline-offset-4 aria-[current=page]:font-semibold aria-[current=page]:text-white aria-[current=page]:shadow-[inset_0_-3px_0_var(--brand-secondary)] aria-expanded:bg-white/10 aria-expanded:text-white [&_svg]:size-5";

/** Sidebar, drawer and sheet link (on a card surface). */
export const sideLinkClass =
	"flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-foreground hover:bg-muted active:bg-border data-planned:text-muted-foreground aria-[current=page]:bg-secondary aria-[current=page]:font-semibold aria-[current=page]:text-secondary-foreground aria-[current=page]:shadow-[inset_3px_0_0_var(--brand-secondary)] [&_svg]:size-5 [&_svg]:shrink-0";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

const SEARCH_DELAY = 350;

/**
 * Filters of a list that live in the address, so a filtered list can be
 * reloaded, shared and reached with the back button. `applied` are the values
 * the address holds now, and `toHref` builds the address for new ones.
 */
export function useListFilters<Values>(
	applied: Values,
	toHref: (values: Values) => string,
) {
	const router = useRouter();
	const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
	const [pending, startTransition] = useTransition();

	const appliedHref = toHref(applied);
	const [values, setValues] = useState(applied);
	const [requestedHref, setRequestedHref] = useState(appliedHref);
	const [seenHref, setSeenHref] = useState(appliedHref);
	// The address changed without this form, as with the back button.
	if (seenHref !== appliedHref) {
		setSeenHref(appliedHref);
		if (requestedHref !== appliedHref) {
			setRequestedHref(appliedHref);
			setValues(applied);
		}
	}

	useEffect(() => () => clearTimeout(timerRef.current), []);

	/** `typing` waits for a pause, so not every key loads the list again. */
	const apply = (next: Values, { typing = false } = {}) => {
		setValues(next);
		clearTimeout(timerRef.current);
		const go = () => {
			const href = toHref(next);
			setRequestedHref(href);
			startTransition(() => router.replace(href as Route, { scroll: false }));
		};
		if (typing) timerRef.current = setTimeout(go, SEARCH_DELAY);
		else go();
	};

	return { values, apply, pending };
}

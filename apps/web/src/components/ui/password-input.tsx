"use client";

import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react/dist/ssr";
import type * as React from "react";
import { useState } from "react";

import {
	InputGroup,
	InputGroupButton,
	InputGroupInput,
} from "@/components/ui/input-group";

type PasswordInputProps = Omit<React.ComponentProps<"input">, "type"> & {
	/** Controlled visibility, for forms that hide the password again on error. */
	visible?: boolean;
	onVisibleChange?: (visible: boolean) => void;
};

/**
 * Password field with an eye button inside its border that shows or hides
 * the characters.
 */
function PasswordInput({
	className,
	visible: visibleProp,
	onVisibleChange,
	...props
}: PasswordInputProps) {
	const [visibleState, setVisibleState] = useState(false);
	const visible = visibleProp ?? visibleState;

	function toggle() {
		setVisibleState(!visible);
		onVisibleChange?.(!visible);
	}

	return (
		<InputGroup className={className}>
			<InputGroupInput type={visible ? "text" : "password"} {...props} />
			<InputGroupButton
				// A fixed name with a pressed state, so assistive technology hears
				// one toggle rather than a label that changes under it.
				aria-label="Tampilkan kata sandi"
				title={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
				aria-controls={props.id}
				aria-pressed={visible}
				onClick={toggle}
			>
				{visible ? (
					<EyeSlashIcon aria-hidden="true" />
				) : (
					<EyeIcon aria-hidden="true" />
				)}
			</InputGroupButton>
		</InputGroup>
	);
}

export { PasswordInput };

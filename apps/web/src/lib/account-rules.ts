// Limits shared by the registration form and the Better Auth config, so the
// form never accepts what the server refuses.

export const NAME_MAX_LENGTH = 120;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

/**
 * Where Better Auth sends the browser after a verification link. The auth
 * config sets it on every request that sends one. Better Auth appends
 * `error=TOKEN_EXPIRED` or `error=INVALID_TOKEN` when the link failed, and
 * nothing when the address was verified or had been verified already.
 */
export const VERIFY_EMAIL_CALLBACK = "/verify-email?dari=tautan";

/**
 * Where Better Auth sends the browser after a password reset link. The auth
 * config sets it on every reset request. Better Auth appends `token=` when the
 * link is valid and `error=INVALID_TOKEN` when it is not.
 */
export const RESET_PASSWORD_CALLBACK = "/reset-password";

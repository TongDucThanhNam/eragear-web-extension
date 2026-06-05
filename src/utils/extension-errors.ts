export function isNoReceiverError(error: unknown): boolean {
	return (
		error instanceof Error &&
		(error.message.includes("Receiving end does not exist") ||
			error.message.includes("Could not establish connection"))
	);
}

export function isContextInvalidatedError(error: unknown): boolean {
	return (
		error instanceof Error &&
		error.message.includes("Extension context invalidated")
	);
}

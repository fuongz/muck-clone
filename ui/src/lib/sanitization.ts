/**
 * Input sanitization utilities
 * Provides functions to sanitize user inputs and prevent XSS attacks
 */

/**
 * Escapes HTML special characters to prevent XSS
 */
export function escapeHtml(unsafe: string): string {
	return unsafe
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#039;");
}

/**
 * Removes all HTML tags from a string
 */
export function stripHtml(html: string): string {
	return html.replace(/<[^>]*>/g, "");
}

/**
 * Sanitizes a string to prevent common injection attacks
 */
export function sanitizeString(input: string, maxLength = 1000): string {
	if (typeof input !== "string") {
		return "";
	}

	// Trim and limit length
	let sanitized = input.trim().slice(0, maxLength);

	// Remove null bytes
	sanitized = sanitized.replace(/\0/g, "");

	// Remove control characters except newline and tab
	sanitized = sanitized.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, "");

	// Remove script tags and javascript: URLs
	sanitized = sanitized
		.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
		.replace(/javascript:/gi, "")
		.replace(/on\w+\s*=/gi, ""); // Remove event handlers

	return sanitized;
}

/**
 * Sanitizes a number to ensure it's within safe bounds
 */
export function sanitizeNumber(
	input: unknown,
	min = 0,
	max = Number.MAX_SAFE_INTEGER,
	defaultValue = 0,
): number {
	const num = Number(input);

	if (Number.isNaN(num) || !Number.isFinite(num)) {
		return defaultValue;
	}

	return Math.max(min, Math.min(max, num));
}

/**
 * Sanitizes an integer
 */
export function sanitizeInteger(
	input: unknown,
	min = 0,
	max = Number.MAX_SAFE_INTEGER,
	defaultValue = 0,
): number {
	const num = sanitizeNumber(input, min, max, defaultValue);
	return Math.floor(num);
}

/**
 * Validates and sanitizes an email address
 */
export function sanitizeEmail(email: string): string | null {
	if (typeof email !== "string") {
		return null;
	}

	const sanitized = email.trim().toLowerCase();

	// Basic email validation regex
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

	if (!emailRegex.test(sanitized) || sanitized.length > 254) {
		return null;
	}

	return sanitized;
}

/**
 * Validates and sanitizes a URL
 */
export function sanitizeUrl(
	url: string,
	allowedProtocols = ["http:", "https:"],
): string | null {
	if (typeof url !== "string") {
		return null;
	}

	try {
		const parsedUrl = new URL(url.trim());

		// Check if protocol is allowed
		if (!allowedProtocols.includes(parsedUrl.protocol)) {
			return null;
		}

		// Prevent javascript: and data: URLs
		if (
			parsedUrl.protocol === "javascript:" ||
			parsedUrl.protocol === "data:" ||
			parsedUrl.protocol === "vbscript:"
		) {
			return null;
		}

		return parsedUrl.toString();
	} catch {
		return null;
	}
}

/**
 * Sanitizes a filename to prevent directory traversal
 */
export function sanitizeFilename(filename: string, maxLength = 255): string {
	if (typeof filename !== "string") {
		return "";
	}

	// Remove path separators and null bytes
	let sanitized = filename
		.replace(/[\/\\]/g, "")
		.replace(/\0/g, "")
		.replace(/\.\./g, "");

	// Remove control characters
	sanitized = sanitized.replace(/[\x00-\x1F\x7F]/g, "");

	// Limit length
	sanitized = sanitized.slice(0, maxLength);

	return sanitized.trim();
}

/**
 * Sanitizes an object by applying sanitization to all string values
 */
export function sanitizeObject<T extends Record<string, unknown>>(
	obj: T,
	maxStringLength = 1000,
): T {
	const sanitized = { ...obj };

	for (const key in sanitized) {
		if (typeof sanitized[key] === "string") {
			sanitized[key] = sanitizeString(
				sanitized[key] as string,
				maxStringLength,
			) as T[Extract<keyof T, string>];
		} else if (
			typeof sanitized[key] === "object" &&
			sanitized[key] !== null &&
			!Array.isArray(sanitized[key])
		) {
			sanitized[key] = sanitizeObject(
				sanitized[key] as Record<string, unknown>,
				maxStringLength,
			) as T[Extract<keyof T, string>];
		}
	}

	return sanitized;
}

/**
 * Validates that a string contains only alphanumeric characters and common safe characters
 */
export function isAlphanumericSafe(
	input: string,
	allowSpaces = true,
	allowDashes = true,
): boolean {
	if (typeof input !== "string") {
		return false;
	}

	let pattern = "^[a-zA-Z0-9";
	if (allowSpaces) pattern += "\\s";
	if (allowDashes) pattern += "\\-_";
	pattern += "]+$";

	const regex = new RegExp(pattern);
	return regex.test(input);
}

/**
 * Prevents prototype pollution by checking for dangerous keys
 */
export function isDangerousKey(key: string): boolean {
	const dangerousKeys = [
		"__proto__",
		"constructor",
		"prototype",
		"toString",
		"valueOf",
	];

	return dangerousKeys.includes(key);
}

/**
 * Safely sets a property on an object, preventing prototype pollution
 */
export function safeSet<T extends Record<string, unknown>>(
	obj: T,
	key: string,
	value: unknown,
): boolean {
	if (isDangerousKey(key)) {
		console.warn(`Attempted to set dangerous key: ${key}`);
		return false;
	}

	obj[key] = value as T[Extract<keyof T, string>];
	return true;
}

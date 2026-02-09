/**
 * Security headers configuration
 * These headers help protect against common web vulnerabilities
 */

export const SECURITY_HEADERS = {
	// Content Security Policy - prevents XSS attacks
	"Content-Security-Policy": [
		"default-src 'self'",
		"script-src 'self' 'unsafe-inline'", // unsafe-inline needed for Vite dev
		"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
		"font-src 'self' https://fonts.gstatic.com",
		"img-src 'self' data: blob:",
		"connect-src 'self'",
		"frame-ancestors 'none'",
		"base-uri 'self'",
		"form-action 'self'",
	].join("; "),

	// Prevents clickjacking attacks
	"X-Frame-Options": "DENY",

	// Prevents MIME type sniffing
	"X-Content-Type-Options": "nosniff",

	// Controls referrer information
	"Referrer-Policy": "strict-origin-when-cross-origin",

	// Restricts browser features and APIs
	"Permissions-Policy": [
		"geolocation=()",
		"microphone=()",
		"camera=()",
		"payment=()",
		"usb=()",
		"magnetometer=()",
	].join(", "),

	// XSS protection (legacy but still useful)
	"X-XSS-Protection": "1; mode=block",
} as const;

/**
 * Apply security headers to a response
 */
export function applySecurityHeaders(headers: Headers): Headers {
	Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
		headers.set(key, value);
	});
	return headers;
}

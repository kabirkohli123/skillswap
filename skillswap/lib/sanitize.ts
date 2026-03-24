// @ts-ignore
import sanitize from 'mongo-sanitize';

/**
 * Strips out $ and . characters used in NoSQL database injections
 * Completely prevents rogue JSON strings breaking execution trees.
 */
export function sanitizeInput<T>(input: T): T {
    return sanitize(input);
}

import { Filter } from 'bad-words';

const filter = new Filter();
filter.addWords('bullshit', 'shit', 'fuck', 'bitch', 'asshole', 'crap');

/**
 * Cleans the input string by replacing profanity with asterisks.
 */
export function cleanContent(text: string): string {
    if (!text) return text;
    return filter.clean(text);
}

/** Joins class names and skips falsy values. */
export const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ')

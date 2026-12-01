const PILL = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold disabled:cursor-default disabled:opacity-50'

/** The one main step of a screen or card. */
export const PRIMARY = `${PILL} bg-text text-bg hover:bg-text-2`
/** A second choice beside it. */
export const OUTLINE = `${PILL} border border-line-strong hover:bg-surface-2`
/** A quiet link that is still easy to hit. */
export const TEXT_LINK = 'inline-flex min-h-11 items-center justify-center text-sm font-medium text-text-2 underline-offset-4 hover:underline'

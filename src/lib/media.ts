const NON_PHOTO =
  /flag[_ ]of|coat[_ ]of[_ ]arms|seal[_ ]of|emblem|logo|icon|symbol|insignia|locator|map[_ ]of|location[_ ]map|wiki(?:pedia)?[-_ ]?logo|\.svg/i

/** Keep photographs; drop flags, seals, logos, maps, and other non-photo marks. */
export function isLikelyPhotograph(url?: string, label?: string): boolean {
  if (!url) return false
  const haystack = `${url} ${label ?? ''}`
  return !NON_PHOTO.test(haystack)
}

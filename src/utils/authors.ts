/**
 * Author name processing utilities for publication lists.
 *
 * Supports co-author URL linking via coauthors.yml and self-identification
 * by last name match.
 */

export interface AuthorLink {
  /** Display name exactly as it appears in the author list. */
  name: string;
  /** Profile URL from coauthors.yml, if matched. */
  url?: string;
  /** True when the last name matches the site owner's configured last name. */
  isSelf: boolean;
}

/** One entry in coauthors.yml (keyed by full name, or by last name when unambiguous). */
export interface CoauthorEntry {
  /** Author's personal or lab website URL. */
  url?: string;
  /** Google Scholar user ID. */
  scholar?: string;
  /** ORCID iD. */
  orcid?: string;
}

/** Parsed structure of src/data/coauthors.yml. */
export type CoauthorMap = Record<string, CoauthorEntry>;

/** Strip Unicode combining diacritics and lowercase a string for comparison. */
function normalizeForMatch(str: string): string {
  return str
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .toLowerCase()
    .trim();
}

/**
 * Annotate a list of author name strings with profile URLs and self-identification.
 *
 * Looks up each author in coauthors.yml by full name, then by last name.
 * Matching is case- and accent-insensitive.
 *
 * @param authorList      Names in "First Last" format (output of getAuthors()).
 * @param coauthors       Parsed coauthors.yml data.
 * @param authorLastName  Site owner's last name for self-identification.
 */
export function linkAuthors(
  authorList: string[],
  coauthors: CoauthorMap,
  authorLastName: string,
): AuthorLink[] {
  const normOwner = normalizeForMatch(authorLastName);
  return authorList.map((author) => {
    const parts = author.trim().split(/\s+/);
    if (parts.length === 0) return { name: author, isSelf: false };

    const last = parts[parts.length - 1];
    const normLast = normalizeForMatch(last);

    const isSelf = normOwner !== '' && normLast === normOwner;

    // Full name first ("Lichen Wang"), so authors who share a last name stay distinct;
    // then a bare last-name key. Both comparisons are case- and accent-insensitive.
    const normFull = normalizeForMatch(parts.join(' '));
    const find = (target: string) =>
      Object.entries(coauthors).find(
        ([k]) => normalizeForMatch(k).split(/\s+/).join(' ') === target,
      )?.[1];
    const entry: CoauthorEntry | undefined = find(normFull) ?? find(normLast);

    return { name: author, url: entry?.url, isSelf };
  });
}

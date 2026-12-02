"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Search, X, UserPlus } from "lucide-react";
import { userService } from "@/app/services";

type UserOption = { email: string; name?: string | null; organization?: string | null };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Access is decided by the e-mail in the person's sign-in, in lower case. */
export const normalizeEmail = (raw: string): string => raw.trim().toLowerCase();
export const isEmail = (raw: string): boolean => EMAIL_RE.test(raw.trim());

/**
 * People who may see a restricted dataset. It suggests the people already in the realm, and
 * also takes any e-mail typed in: the API compares the e-mail of whoever signs in with this
 * list, so someone who has never signed in gets access the first time they do.
 */
export default function AuthorizedUsersPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (emails: string[]) => void;
}) {
  const t = useTranslations("upload.ficha");
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<UserOption[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setOptions([]);
      return;
    }
    setSearching(true);
    const timer = setTimeout(() => {
      userService
        .search(q)
        .then(setOptions)
        .catch(() => setOptions([]))
        .finally(() => setSearching(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const has = (email: string) => value.some((e) => e.toLowerCase() === email.toLowerCase());

  const add = (raw: string) => {
    const email = normalizeEmail(raw);
    if (!isEmail(email)) return;
    if (!has(email)) onChange([...value, email]);
    setQuery("");
    setOptions([]);
  };

  const typed = normalizeEmail(query);
  // An e-mail that is not in the directory (yet) can still be added as typed.
  const offerTyped = isEmail(typed) && !options.some((o) => o.email.toLowerCase() === typed);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" && e.key !== ",") return;
    e.preventDefault();
    if (isEmail(typed)) add(typed);
    else if (options.length === 1) add(options[0].email);
  };

  return (
    <div>
      {value.length > 0 ? (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {value.map((email) => (
            <span key={email} className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs text-brand-900">
              {email}
              <button
                type="button"
                onClick={() => onChange(value.filter((e) => e !== email))}
                aria-label={t("removePerson")}
                className="text-brand-700 hover:text-brand-900"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t("searchPeople")}
          className="h-9 w-full rounded-lg border border-gray-200 bg-gray-50 pl-8 pr-3 text-sm outline-none focus:border-brand-400 focus:bg-white"
        />
        {query.trim().length >= 2 ? (
          <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
            {searching ? (
              <p className="px-3 py-2 text-xs text-gray-500">...</p>
            ) : options.length === 0 && !offerTyped ? (
              <p className="px-3 py-2 text-xs text-gray-500">{t("noPeople")}</p>
            ) : null}
            {!searching
              ? options.map((o) => (
                  <button
                    key={o.email}
                    type="button"
                    onClick={() => add(o.email)}
                    className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-50"
                  >
                    <span className="text-gray-800">{o.name || o.email}</span>
                    <span className="ml-2 text-xs text-gray-500">
                      {o.email}
                      {o.organization ? " · " + o.organization : ""}
                    </span>
                  </button>
                ))
              : null}
            {offerTyped ? (
              <button
                type="button"
                onClick={() => add(typed)}
                className="flex w-full items-center gap-2 border-t border-gray-100 px-3 py-2 text-left text-sm text-brand-800 hover:bg-brand-50"
              >
                <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden />
                <span>{t("addEmail", { email: typed })}</span>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
      <p className="mt-1 text-[11px] leading-snug text-gray-500">{t("peopleHint")}</p>
    </div>
  );
}

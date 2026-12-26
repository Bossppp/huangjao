"use client";

import { Input } from "@/components/shadcn/input";

type Props = {
  id: string;
  /** Size of each digit group, e.g. [3, 3, 4] renders 081-234-5678. */
  groups: number[];
  /** Digits only, no separators — this is what the form stores. */
  value: string;
  /** Called with digits only, no separators, or with `blank` as typed. */
  onChange: (digits: string) => void;
  /** A non-digit value accepted as-is when it is the whole input, e.g. "-" for "none". */
  blank?: string;
  onBlur?: () => void;
  placeholder?: string;
  autoComplete?: string;
  className?: string;
};

/**
 * Groups digits with dashes, WITHOUT a trailing dash on a full group.
 * "081" stays "081" rather than becoming "081-", so backspace deletes a digit
 * instead of fighting a separator the user never typed.
 */
function format(digits: string, groups: number[]): string {
  const parts: string[] = [];
  let index = 0;
  for (const size of groups) {
    if (index >= digits.length) break;
    parts.push(digits.slice(index, index + size));
    index += size;
  }
  return parts.join("-");
}

/**
 * A fixed-length numeric field that displays itself grouped but reports plain
 * digits, so validation schemas and stored data never see the separators.
 *
 * Used for the respondent's mobile number ([3,3,4]).
 *
 * Known limitation: editing mid-string moves the caret to the end, because the
 * whole value is reformatted on every keystroke. Acceptable for fields people
 * type straight through; fixing it needs manual caret restoration.
 */
export function MaskedInput({ id, groups, value, onChange, blank, ...rest }: Props) {
  const maxDigits = groups.reduce((sum, size) => sum + size, 0);

  return (
    <Input
      id={id}
      type="text"
      inputMode="numeric"
      value={value === blank ? value : format(value, groups)}
      // Capped here rather than with `maxLength`, which would count the dashes
      // too. Stripping on the way in also covers paste and autofill, not just
      // typing — there is no input path that can exceed the digit count.
      onChange={(e) => {
        const raw = e.target.value;
        onChange(
          blank !== undefined && raw.trim() === blank
            ? blank
            : raw.replace(/\D/g, "").slice(0, maxDigits),
        );
      }}
      {...rest}
    />
  );
}

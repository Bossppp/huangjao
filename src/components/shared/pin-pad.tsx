"use client";

import { Delete } from "lucide-react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  length?: number;
  disabled?: boolean;
};

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

/**
 * On-screen numeric keypad for PIN entry — masked progress dots above a 0–9
 * pad. Used for both setting (register) and entering (login) a 6-digit PIN, so
 * the device's native keyboard never opens.
 */
export function PinPad({ value, onChange, onComplete, length = 6, disabled = false }: Props) {
  function press(key: (typeof KEYS)[number]) {
    if (disabled || key === "") return;
    if (key === "del") {
      onChange(value.slice(0, -1));
      return;
    }
    if (value.length >= length) return;
    const next = value + key;
    onChange(next);
    if (next.length === length) onComplete?.(next);
  }

  return (
    <div className="flex flex-col items-center gap-10">
      <div className="flex gap-3.5" role="status" aria-label={`${value.length}/${length}`}>
        {Array.from({ length }).map((_, i) => (
          <span
            key={i}
            className={`size-3.5 rounded-full transition-colors ${
              i < value.length ? "bg-btn1" : "border-border1 border"
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-x-8 gap-y-5">
        {KEYS.map((key, i) =>
          key === "" ? (
            <span key={i} />
          ) : key === "del" ? (
            <button
              key={i}
              type="button"
              onClick={() => press(key)}
              disabled={disabled || value.length === 0}
              aria-label="delete"
              className="text-font-cl2 hover:text-font-cl1 flex size-16 items-center justify-center transition-colors disabled:opacity-40"
            >
              <Delete className="size-6" />
            </button>
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => press(key)}
              disabled={disabled}
              className="border-border1 text-font-cl1 hover:bg-bg4 active:bg-bg3 flex size-16 items-center justify-center rounded-full border text-2xl font-medium transition-colors disabled:opacity-40"
            >
              {key}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

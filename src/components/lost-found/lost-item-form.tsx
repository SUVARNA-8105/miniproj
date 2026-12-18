"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, Camera, CheckCircle2, ImagePlus, Loader2, X } from "lucide-react";

import { createLostItemAction, type ActionState } from "@/app/actions/lost-found";
import { Button } from "@/components/ui/button";
import { ITEM_CATEGORIES, ITEM_CATEGORY_LABELS } from "@/lib/lost-found";

const fieldClass =
  "h-11 w-full rounded-[14px] border border-line bg-paper px-3 text-sm text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30";
const labelClass =
  "mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-[11px] font-medium text-alert">{message}</p>;
}

export function LostItemForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    createLostItemAction,
    {},
  );
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef(previewUrl);
  previewUrlRef.current = previewUrl;
  const fieldErrors = state.fieldErrors ?? {};
  const today = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  function replacePhoto(file: File | undefined) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  function removePhoto() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <form action={action} className="space-y-6">
      {state.error ? (
        <div
          role="alert"
          className="cp-rise flex items-start gap-2 rounded-[14px] border border-alert/40 bg-alert/10 px-3 py-2.5 text-[13px] text-alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{state.error}</span>
        </div>
      ) : null}

      <fieldset className="space-y-4">
        <legend className="flex items-center gap-2 pb-1 text-[15px] font-semibold tracking-tight text-forest">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest font-mono text-[10px] text-paper">
            1
          </span>
          Item details
        </legend>

        <div>
          <label htmlFor="name" className={labelClass}>
            Item name <span className="text-alert">*</span>
          </label>
          <input
            id="name"
            name="name"
            required
            minLength={2}
            maxLength={120}
            placeholder="e.g. Black backpack with a red keychain"
            className={fieldClass}
            aria-invalid={Boolean(fieldErrors.name)}
          />
          <FieldError message={fieldErrors.name} />
        </div>

        <div>
          <label htmlFor="category" className={labelClass}>
            Category <span className="text-alert">*</span>
          </label>
          <select
            id="category"
            name="category"
            required
            defaultValue=""
            className={fieldClass}
            aria-invalid={Boolean(fieldErrors.category)}
          >
            <option value="" disabled>
              Choose the closest category
            </option>
            {ITEM_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {ITEM_CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.category} />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Description <span className="text-alert">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            required
            minLength={10}
            maxLength={1000}
            rows={4}
            placeholder="Describe the item, any identifying marks, and what else was with it."
            className="w-full rounded-[14px] border border-line bg-paper px-3 py-2.5 text-sm leading-relaxed text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
            aria-invalid={Boolean(fieldErrors.description)}
          />
          <div className="flex items-center justify-between">
            <FieldError message={fieldErrors.description} />
            <p className="ml-auto mt-1 font-mono text-[10px] text-moss">10–1000 characters</p>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4 border-t border-line pt-5">
        <legend className="flex items-center gap-2 pb-1 text-[15px] font-semibold tracking-tight text-forest">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest font-mono text-[10px] text-paper">
            2
          </span>
          Last seen &amp; owner
        </legend>

        <div>
          <label htmlFor="lastSeenLocation" className={labelClass}>
            Last seen location <span className="text-alert">*</span>
          </label>
          <input
            id="lastSeenLocation"
            name="lastSeenLocation"
            required
            minLength={2}
            maxLength={160}
            placeholder="e.g. Library, 2nd floor near the stairs"
            className={fieldClass}
            aria-invalid={Boolean(fieldErrors.lastSeenLocation)}
          />
          <FieldError message={fieldErrors.lastSeenLocation} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ownerName" className={labelClass}>
              Owner name <span className="text-alert">*</span>
            </label>
            <input
              id="ownerName"
              name="ownerName"
              required
              minLength={2}
              maxLength={120}
              autoComplete="name"
              placeholder="e.g. Aarav Sharma"
              className={fieldClass}
              aria-invalid={Boolean(fieldErrors.ownerName)}
            />
            <FieldError message={fieldErrors.ownerName} />
          </div>
          <div>
            <label htmlFor="dateLost" className={labelClass}>
              Date lost <span className="text-alert">*</span>
            </label>
            <input
              id="dateLost"
              name="dateLost"
              type="date"
              required
              defaultValue={today}
              max={today}
              className={fieldClass}
              aria-invalid={Boolean(fieldErrors.dateLost)}
            />
            <FieldError message={fieldErrors.dateLost} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-3 border-t border-line pt-5">
        <legend className="flex items-center gap-2 pb-1 text-[15px] font-semibold tracking-tight text-forest">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest font-mono text-[10px] text-paper">
            3
          </span>
          Photo
        </legend>
        <p className="text-[12px] leading-relaxed text-ink-soft">
          One optional photo. JPG, PNG or WebP, up to 5 MB. A clear photo makes it easier to spot
          the item.
        </p>

        <input
          ref={inputRef}
          id="photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(event) => replacePhoto(event.target.files?.[0])}
        />

        {previewUrl ? (
          <div>
            <div className="cp-pop relative max-w-xs overflow-hidden rounded-[14px] border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="" className="h-44 w-full object-cover" />
              <button
                type="button"
                onClick={removePhoto}
                className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-forest text-paper transition-colors duration-150 hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper"
                aria-label="Remove photo"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <label
              htmlFor="photo"
              className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 text-[12px] font-medium text-forest underline decoration-line underline-offset-4 hover:decoration-forest"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden />
              Change photo
            </label>
          </div>
        ) : (
          <label
            htmlFor="photo"
            className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-moss/60 bg-ivory px-4 py-5 text-center transition-colors duration-150 hover:border-forest hover:bg-sage/30"
          >
            <ImagePlus className="h-5 w-5 text-moss" aria-hidden />
            <span className="text-[13px] font-medium text-forest">Add a photo</span>
            <span className="text-[11px] text-ink-soft">Optional</span>
          </label>
        )}
        <FieldError message={fieldErrors.photo} />
      </fieldset>

      <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-[11px] leading-relaxed text-ink-soft">
          Your item appears in the lost &amp; found list. The owner&apos;s name is shown so the
          campus community can help return it.
        </p>
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Posting…
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" aria-hidden />
              Post lost item
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

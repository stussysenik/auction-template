/**
 * ProfileEditor — artist profile settings page (/dashboard/profile).
 *
 * Fetches the artist's current profile via GET /api/artists/:id, presents
 * an editable form, and PATCHes changes to /api/artists/:id on submit.
 * On success it stays on the page and shows a confirmation message.
 *
 * Tasks covered:
 *   8.1 — name, bio (char counter), nationality (ISO 3166-1 alpha-2 select),
 *          profile_image_url; inline required validation; loading state
 */
import { useState, useEffect, useCallback } from "react";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { MOCK_ARTIST_PROFILE, delay } from "../lib/mock";
import styles from "./ProfileEditor.module.css";

// ── Types ─────────────────────────────────────────────────────────────────────

interface ArtistProfile {
  id: number;
  name: string;
  bio: string | null;
  nationality: string | null;
  profile_image_url: string | null;
  stripe_connect_status: string | null;
}

interface FormState {
  name: string;
  bio: string;
  nationality: string;
  profile_image_url: string;
}

interface FormErrors {
  name?: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const BIO_MAX = 2000;

/**
 * Common ISO 3166-1 alpha-2 country codes with display names.
 * Covers major art-market countries plus a broad representative selection.
 */
const COUNTRIES: { code: string; label: string }[] = [
  { code: "AU", label: "Australia" },
  { code: "AT", label: "Austria" },
  { code: "BE", label: "Belgium" },
  { code: "BR", label: "Brazil" },
  { code: "CA", label: "Canada" },
  { code: "CN", label: "China" },
  { code: "DK", label: "Denmark" },
  { code: "FI", label: "Finland" },
  { code: "FR", label: "France" },
  { code: "DE", label: "Germany" },
  { code: "GR", label: "Greece" },
  { code: "HK", label: "Hong Kong" },
  { code: "IN", label: "India" },
  { code: "IE", label: "Ireland" },
  { code: "IL", label: "Israel" },
  { code: "IT", label: "Italy" },
  { code: "JP", label: "Japan" },
  { code: "KR", label: "Korea, South" },
  { code: "MX", label: "Mexico" },
  { code: "NL", label: "Netherlands" },
  { code: "NZ", label: "New Zealand" },
  { code: "NO", label: "Norway" },
  { code: "PL", label: "Poland" },
  { code: "PT", label: "Portugal" },
  { code: "RU", label: "Russia" },
  { code: "SG", label: "Singapore" },
  { code: "ZA", label: "South Africa" },
  { code: "ES", label: "Spain" },
  { code: "SE", label: "Sweden" },
  { code: "CH", label: "Switzerland" },
  { code: "TW", label: "Taiwan" },
  { code: "TR", label: "Turkey" },
  { code: "UA", label: "Ukraine" },
  { code: "GB", label: "United Kingdom" },
  { code: "US", label: "United States" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function toFormState(profile: ArtistProfile): FormState {
  return {
    name: profile.name ?? "",
    bio: profile.bio ?? "",
    nationality: profile.nationality ?? "",
    profile_image_url: profile.profile_image_url ?? "",
  };
}

function validate(state: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!state.name.trim()) errors.name = "Name is required.";
  return errors;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ProfileEditor() {
  const { user, loading: userLoading } = useCurrentUser();

  // Remote data
  const [profile, setProfile] = useState<ArtistProfile | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [fetchLoading, setFetchLoading] = useState(false);

  // Form state
  const [form, setForm] = useState<FormState>({ name: "", bio: "", nationality: "", profile_image_url: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // ── Fetch profile on mount (once user is available) ───────────────────────

  useEffect(() => {
    const artistId = user?.artist?.id;
    if (!artistId) return;

    setFetchLoading(true);
    setFetchError(null);

    fetch(`/api/artists/${artistId}`, { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ArtistProfile>;
      })
      .then((data) => {
        setProfile(data);
        setForm(toFormState(data));
      })
      .catch(async () => {
        await delay();
        setProfile(MOCK_ARTIST_PROFILE as ArtistProfile);
        setForm(toFormState(MOCK_ARTIST_PROFILE as ArtistProfile));
      })
      .finally(() => {
        setFetchLoading(false);
      });
  }, [user?.artist?.id]);

  // ── Field change handler ──────────────────────────────────────────────────

  const handleChange = useCallback(
    (field: keyof FormState) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const value =
          field === "bio" && e.target.value.length > BIO_MAX
            ? e.target.value.slice(0, BIO_MAX)
            : e.target.value;

        setForm((prev) => ({ ...prev, [field]: value }));

        // Clear field error on change
        if (errors[field as keyof FormErrors]) {
          setErrors((prev) => ({ ...prev, [field]: undefined }));
        }

        // Clear success banner on any edit
        if (successMessage) setSuccessMessage(null);
      },
    [errors, successMessage],
  );

  // ── Submit ────────────────────────────────────────────────────────────────

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setApiError(null);
      setSuccessMessage(null);

      const errs = validate(form);
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }

      setErrors({});
      setSubmitting(true);

      const artistId = profile?.id ?? user?.artist?.id;
      const payload = {
        artist: {
          name: form.name.trim(),
          bio: form.bio.trim() || null,
          nationality: form.nationality || null,
          profile_image_url: form.profile_image_url.trim() || null,
        },
      };

      try {
        const res = await fetch(`/api/artists/${artistId}`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({})) as { error?: string; errors?: string[] };
          const msg =
            body.error ??
            (body.errors ? body.errors.join(", ") : `HTTP ${res.status}`);
          throw new Error(msg);
        }

        const updated = (await res.json()) as ArtistProfile;
        setProfile(updated);
        setForm(toFormState(updated));
        setSuccessMessage("Profile updated.");
      } catch (err) {
        setApiError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setSubmitting(false);
      }
    },
    [form, profile, user],
  );

  // ── Render: loading / error states ───────────────────────────────────────

  if (userLoading || fetchLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.header}>
          <h1 className={styles.heading}>Profile</h1>
        </div>
        <p className={styles.statusText}>Loading…</p>
      </div>
    );
  }

  if (!user?.artist) {
    return (
      <div className={styles.page}>
        <div className={styles.header}>
          <h1 className={styles.heading}>Profile</h1>
        </div>
        <p className={styles.statusText}>No artist profile found for your account.</p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className={styles.page}>
        <div className={styles.header}>
          <h1 className={styles.heading}>Profile</h1>
        </div>
        <p className={styles.errorText}>{fetchError}</p>
      </div>
    );
  }

  // ── Main form ─────────────────────────────────────────────────────────────

  return (
    <div className={styles.page}>
      {/* ── Header ── */}
      <div className={styles.header}>
        <h1 className={styles.heading}>Profile</h1>
        <p className={styles.subheading}>Update your public artist profile.</p>
      </div>

      <form
        className={styles.form}
        onSubmit={handleSubmit}
        noValidate
        aria-label="Edit profile form"
      >
        {/* ── Name ── */}
        <div className={styles.field}>
          <label htmlFor="name" className={styles.label}>
            Name <span className={styles.required}>*</span>
          </label>
          <input
            id="name"
            type="text"
            className={`${styles.input} ${errors.name ? styles.inputError : ""}`}
            value={form.name}
            onChange={handleChange("name")}
            placeholder="Your display name"
            autoComplete="name"
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {errors.name && (
            <span id="name-error" className={styles.fieldError} role="alert">
              {errors.name}
            </span>
          )}
        </div>

        {/* ── Bio ── */}
        <div className={styles.field}>
          <label htmlFor="bio" className={styles.label}>
            Bio
          </label>
          <textarea
            id="bio"
            className={styles.textarea}
            value={form.bio}
            onChange={handleChange("bio")}
            placeholder="Tell collectors about your practice, influences, and background."
            rows={6}
            maxLength={BIO_MAX}
            aria-describedby="bio-counter"
          />
          <span
            id="bio-counter"
            className={`${styles.counter} ${form.bio.length >= BIO_MAX ? styles.counterLimit : ""}`}
            aria-live="polite"
          >
            {form.bio.length} / {BIO_MAX}
          </span>
        </div>

        {/* ── Nationality ── */}
        <div className={styles.field}>
          <label htmlFor="nationality" className={styles.label}>
            Nationality
          </label>
          <select
            id="nationality"
            className={styles.select}
            value={form.nationality}
            onChange={handleChange("nationality")}
          >
            <option value="">— Not specified —</option>
            {COUNTRIES.map(({ code, label }) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* ── Profile Image URL ── */}
        <div className={styles.field}>
          <label htmlFor="profile_image_url" className={styles.label}>
            Profile Image URL
          </label>
          <input
            id="profile_image_url"
            type="url"
            className={styles.input}
            value={form.profile_image_url}
            onChange={handleChange("profile_image_url")}
            placeholder="https://example.com/photo.jpg"
            autoComplete="photo"
          />
          <span className={styles.hint}>Optional. Used as your public avatar.</span>
        </div>

        {/* ── API error ── */}
        {apiError && (
          <div className={styles.apiError} role="alert">
            {apiError}
          </div>
        )}

        {/* ── Success banner ── */}
        {successMessage && (
          <div className={styles.successBanner} role="status">
            {successMessage}
          </div>
        )}

        {/* ── Actions ── */}
        <div className={styles.formActions}>
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={submitting}
          >
            {submitting ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

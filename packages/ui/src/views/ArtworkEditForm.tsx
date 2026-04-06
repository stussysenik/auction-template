/**
 * ArtworkEditForm — form for editing an existing artwork.
 * Route: /dashboard/artworks/:id/edit
 *
 * Tasks covered:
 *   7.1 — fetch artwork on mount, pre-populate all fields, ownership guard,
 *          PATCH /api/artworks/:id on submit, redirect to /dashboard/artworks
 */
import { useReducer, useRef, useCallback, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { MOCK_ARTWORK_DETAILS, MOCK_DASHBOARD_ARTWORKS, delay } from "../lib/mock";
import styles from "./ArtworkEditForm.module.css";

// ── Types ─────────────────────────────────────────────────────────────────────

type Medium =
  | "oil"
  | "acrylic"
  | "watercolor"
  | "mixed media"
  | "digital"
  | "photography"
  | "sculpture"
  | "print"
  | "ink"
  | "charcoal";

type AuctionMode = "timed" | "live_drop" | "open_bidding" | "fixed_price";

interface FormState {
  title: string;
  description: string;
  medium: Medium | "";
  year: string;
  width: string;
  height: string;
  starting_price_dollars: string;
  imageUrls: string[];
  auction_mode: AuctionMode;
  duration_minutes: string;
  inventory_count: string;
}

type FormErrors = Partial<Record<keyof FormState | "imageUrls_0", string>>;

type Action =
  | { type: "SET_FIELD"; field: keyof FormState; value: string }
  | { type: "ADD_IMAGE_URL" }
  | { type: "SET_IMAGE_URL"; index: number; value: string }
  | { type: "REMOVE_IMAGE_URL"; index: number }
  | { type: "LOAD"; payload: FormState };

// ── Initial state ─────────────────────────────────────────────────────────────

const emptyState: FormState = {
  title: "",
  description: "",
  medium: "",
  year: "",
  width: "",
  height: "",
  starting_price_dollars: "",
  imageUrls: [""],
  auction_mode: "timed",
  duration_minutes: "",
  inventory_count: "",
};

// ── Reducer ───────────────────────────────────────────────────────────────────

function formReducer(state: FormState, action: Action): FormState {
  switch (action.type) {
    case "LOAD":
      return action.payload;
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "ADD_IMAGE_URL":
      return { ...state, imageUrls: [...state.imageUrls, ""] };
    case "SET_IMAGE_URL": {
      const urls = [...state.imageUrls];
      urls[action.index] = action.value;
      return { ...state, imageUrls: urls };
    }
    case "REMOVE_IMAGE_URL": {
      const urls = state.imageUrls.filter((_, i) => i !== action.index);
      return { ...state, imageUrls: urls.length > 0 ? urls : [""] };
    }
    default:
      return state;
  }
}

// ── Validation ────────────────────────────────────────────────────────────────

function validate(state: FormState): FormErrors {
  const errors: FormErrors = {};

  if (!state.title.trim()) errors.title = "Title is required.";

  if (!state.medium) errors.medium = "Medium is required.";

  const yearNum = parseInt(state.year, 10);
  if (!state.year.trim()) {
    errors.year = "Year is required.";
  } else if (isNaN(yearNum) || yearNum < 1000 || yearNum > new Date().getFullYear() + 1) {
    errors.year = "Enter a valid year.";
  }

  const widthNum = parseFloat(state.width);
  if (!state.width.trim()) {
    errors.width = "Width is required.";
  } else if (isNaN(widthNum) || widthNum <= 0) {
    errors.width = "Enter a positive width.";
  }

  const heightNum = parseFloat(state.height);
  if (!state.height.trim()) {
    errors.height = "Height is required.";
  } else if (isNaN(heightNum) || heightNum <= 0) {
    errors.height = "Enter a positive height.";
  }

  const priceNum = parseFloat(state.starting_price_dollars);
  if (!state.starting_price_dollars.trim()) {
    errors.starting_price_dollars = "Starting price is required.";
  } else if (isNaN(priceNum) || priceNum < 0) {
    errors.starting_price_dollars = "Enter a valid price.";
  }

  const filledUrls = state.imageUrls.filter((u) => u.trim() !== "");
  if (filledUrls.length === 0) {
    errors.imageUrls_0 = "At least one image URL is required.";
  }

  if (state.auction_mode === "timed") {
    const dur = parseInt(state.duration_minutes, 10);
    if (!state.duration_minutes.trim()) {
      errors.duration_minutes = "Duration is required for timed auctions.";
    } else if (isNaN(dur) || dur <= 0) {
      errors.duration_minutes = "Enter a positive duration.";
    }
  }

  if (state.auction_mode === "live_drop" || state.auction_mode === "fixed_price") {
    const inv = parseInt(state.inventory_count, 10);
    if (!state.inventory_count.trim()) {
      errors.inventory_count = "Inventory count is required.";
    } else if (isNaN(inv) || inv <= 0) {
      errors.inventory_count = "Enter a positive inventory count.";
    }
  }

  return errors;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const MEDIUM_OPTIONS: { label: string; value: Medium }[] = [
  { label: "Oil", value: "oil" },
  { label: "Acrylic", value: "acrylic" },
  { label: "Watercolor", value: "watercolor" },
  { label: "Mixed Media", value: "mixed media" },
  { label: "Digital", value: "digital" },
  { label: "Photography", value: "photography" },
  { label: "Sculpture", value: "sculpture" },
  { label: "Print", value: "print" },
  { label: "Ink", value: "ink" },
  { label: "Charcoal", value: "charcoal" },
];

const AUCTION_MODES: { label: string; value: AuctionMode }[] = [
  { label: "Timed Auction", value: "timed" },
  { label: "Live Drop", value: "live_drop" },
  { label: "Open Bidding", value: "open_bidding" },
  { label: "Fixed Price", value: "fixed_price" },
];

type FieldRefKey = keyof FormState | "imageUrls_0";

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Parse "120 x 80" → { width: "120", height: "80" }. Falls back to empty strings. */
function parseDimensions(dimensions: string): { width: string; height: string } {
  const match = dimensions.match(/^([\d.]+)\s*x\s*([\d.]+)/i);
  if (match) return { width: match[1], height: match[2] };
  return { width: "", height: "" };
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ArtworkEditForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: userLoading } = useCurrentUser();

  const [state, dispatch] = useReducer(formReducer, emptyState);
  const [errors, setErrors] = useReducerErrors();
  const [submitting, setSubmitting] = useReducerSubmitting();
  const [apiError, setApiError] = useReducerApiError();
  const [fetchLoading, setFetchLoading] = useReducerSubmitting(); // reuse bool reducer
  const [fetchError, setFetchError] = useReducerApiError();

  // Refs for focus-on-error
  const fieldRefs = useRef<Partial<Record<FieldRefKey, HTMLElement | null>>>({});

  function setFieldRef(key: FieldRefKey) {
    return (el: HTMLElement | null) => {
      fieldRefs.current[key] = el;
    };
  }

  function focusFirstError(errs: FormErrors) {
    const orderedKeys: FieldRefKey[] = [
      "title",
      "medium",
      "year",
      "width",
      "height",
      "starting_price_dollars",
      "imageUrls_0",
      "duration_minutes",
      "inventory_count",
    ];
    for (const key of orderedKeys) {
      if (errs[key]) {
        fieldRefs.current[key]?.focus();
        return;
      }
    }
  }

  // ── Fetch artwork on mount ──────────────────────────────────────────────────

  useEffect(() => {
    if (!id || userLoading) return;
    if (!user) return; // RequireAuth will redirect

    setFetchLoading(true);
    setFetchError(null);

    fetch(`/api/artworks/${id}`, { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({})) as { error?: string };
          throw new Error(body.error ?? `HTTP ${res.status}`);
        }
        return res.json() as Promise<{
          id: number;
          title: string;
          description: string | null;
          medium: string;
          year: number;
          dimensions: string;
          starting_price_cents: number;
          auction_mode: string;
          artist_id: number;
          artwork_images: Array<{ url: string; position: number }>;
          duration_minutes?: number | null;
          inventory_count?: number | null;
        }>;
      })
      .then((artwork) => {
        // Ownership check — wait for user to resolve first
        if (user !== null && artwork.artist_id !== user.artist?.id) {
          navigate("/dashboard");
          return;
        }

        loadedArtistIdRef.current = artwork.artist_id;

        const { width, height } = parseDimensions(artwork.dimensions ?? "");
        const sortedImages = [...(artwork.artwork_images ?? [])].sort(
          (a, b) => a.position - b.position,
        );

        dispatch({
          type: "LOAD",
          payload: {
            title: artwork.title ?? "",
            description: artwork.description ?? "",
            medium: (artwork.medium as Medium) ?? "",
            year: String(artwork.year ?? ""),
            width,
            height,
            starting_price_dollars: artwork.starting_price_cents
              ? String(artwork.starting_price_cents / 100)
              : "",
            imageUrls: sortedImages.length > 0 ? sortedImages.map((img) => img.url) : [""],
            auction_mode: (artwork.auction_mode as AuctionMode) ?? "timed",
            duration_minutes: artwork.duration_minutes ? String(artwork.duration_minutes) : "",
            inventory_count: artwork.inventory_count ? String(artwork.inventory_count) : "",
          },
        });
      })
      .catch(async () => {
        await delay();
        const numId = parseInt(id!, 10);
        const detail = MOCK_ARTWORK_DETAILS[numId];
        const dashArtwork = MOCK_DASHBOARD_ARTWORKS.find((a) => a.id === numId);
        if (detail && dashArtwork) {
          loadedArtistIdRef.current = detail.artist.id;
          const { width, height } = parseDimensions(detail.dimensions ?? "");
          const sortedImages = [...dashArtwork.artwork_images].sort(
            (a, b) => a.position - b.position,
          );
          dispatch({
            type: "LOAD",
            payload: {
              title: detail.title ?? "",
              description: detail.description ?? "",
              medium: (dashArtwork.medium as Medium) ?? "",
              year: String(detail.year ?? ""),
              width,
              height,
              starting_price_dollars: dashArtwork.starting_price_cents
                ? String(dashArtwork.starting_price_cents / 100)
                : "",
              imageUrls: sortedImages.length > 0 ? sortedImages.map((img) => img.url) : [""],
              auction_mode: (dashArtwork.auction_mode as AuctionMode) ?? "timed",
              duration_minutes: "",
              inventory_count: "",
            },
          });
        } else {
          setFetchError("Artwork not found.");
        }
      })
      .finally(() => {
        setFetchLoading(false);
      });
  }, [id, userLoading, user, navigate]);

  // Secondary ownership guard: once user resolves after the artwork is already
  // loaded, re-check. We store artist_id in a ref to avoid re-fetch.
  const loadedArtistIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (userLoading) return;
    if (loadedArtistIdRef.current === null) return;
    if (user === null) return; // unauthenticated — RequireAuth handles redirect
    if (loadedArtistIdRef.current !== user.artist?.id) {
      navigate("/dashboard");
    }
  }, [userLoading, user, navigate]);

  // ── Submit handler ──────────────────────────────────────────────────────────

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setApiError(null);

      const errs = validate(state);
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        focusFirstError(errs);
        return;
      }

      setErrors({});
      setSubmitting(true);

      const filledUrls = state.imageUrls.filter((u) => u.trim() !== "");
      const payload = {
        artwork: {
          title: state.title.trim(),
          description: state.description.trim() || undefined,
          medium: state.medium,
          year: parseInt(state.year, 10),
          dimensions: `${state.width} x ${state.height}`,
          starting_price_cents: Math.round(parseFloat(state.starting_price_dollars) * 100),
          auction_mode: state.auction_mode,
          images: filledUrls.map((url, position) => ({ url, position })),
          ...(state.auction_mode === "timed"
            ? { duration_minutes: parseInt(state.duration_minutes, 10) }
            : {}),
          ...(state.auction_mode === "live_drop" || state.auction_mode === "fixed_price"
            ? { inventory_count: parseInt(state.inventory_count, 10) }
            : {}),
        },
      };

      try {
        const res = await fetch(`/api/artworks/${id}`, {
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

        navigate("/dashboard/artworks");
      } catch (err) {
        setApiError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setSubmitting(false);
      }
    },
    [state, id, navigate],
  );

  // ── Render: loading / error states ────────────────────────────────────────

  if (fetchLoading || userLoading) {
    return (
      <div className={styles.page}>
        <p className={styles.loadingText}>Loading artwork…</p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className={styles.page}>
        <div className={styles.apiError} role="alert">
          {fetchError}
        </div>
        <Link to="/dashboard/artworks" className={styles.cancelBtn}>
          Back to Artworks
        </Link>
      </div>
    );
  }

  // ── Render: form ──────────────────────────────────────────────────────────

  return (
    <div className={styles.page}>
      {/* ── Header ── */}
      <div className={styles.header}>
        <nav className={styles.breadcrumb}>
          <Link to="/dashboard/artworks" className={styles.breadcrumbLink}>
            Artworks
          </Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span>Edit Artwork</span>
        </nav>
        <h1 className={styles.heading}>Edit Artwork</h1>
      </div>

      <form
        className={styles.form}
        onSubmit={handleSubmit}
        noValidate
        aria-label="Edit artwork form"
      >
        {/* ── Section: Artwork Details ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionHeading}>Artwork Details</h2>

          {/* Title */}
          <div className={styles.field}>
            <label htmlFor="title" className={styles.label}>
              Title <span className={styles.required}>*</span>
            </label>
            <input
              id="title"
              type="text"
              className={`${styles.input} ${errors.title ? styles.inputError : ""}`}
              value={state.title}
              onChange={(e) => dispatch({ type: "SET_FIELD", field: "title", value: e.target.value })}
              placeholder="e.g. Sunset Over the Bay"
              ref={setFieldRef("title") as React.RefCallback<HTMLInputElement>}
              aria-describedby={errors.title ? "title-error" : undefined}
            />
            {errors.title && (
              <span id="title-error" className={styles.fieldError} role="alert">
                {errors.title}
              </span>
            )}
          </div>

          {/* Description */}
          <div className={styles.field}>
            <label htmlFor="description" className={styles.label}>
              Description
            </label>
            <textarea
              id="description"
              className={styles.textarea}
              value={state.description}
              onChange={(e) => dispatch({ type: "SET_FIELD", field: "description", value: e.target.value })}
              placeholder="Optional — describe the work, inspiration, or context"
              rows={4}
            />
          </div>

          {/* Medium */}
          <div className={styles.field}>
            <label htmlFor="medium" className={styles.label}>
              Medium <span className={styles.required}>*</span>
            </label>
            <select
              id="medium"
              className={`${styles.select} ${errors.medium ? styles.inputError : ""}`}
              value={state.medium}
              onChange={(e) => dispatch({ type: "SET_FIELD", field: "medium", value: e.target.value })}
              ref={setFieldRef("medium") as React.RefCallback<HTMLSelectElement>}
              aria-describedby={errors.medium ? "medium-error" : undefined}
            >
              <option value="" disabled>
                Select a medium
              </option>
              {MEDIUM_OPTIONS.map(({ label, value }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {errors.medium && (
              <span id="medium-error" className={styles.fieldError} role="alert">
                {errors.medium}
              </span>
            )}
          </div>

          {/* Year */}
          <div className={styles.field}>
            <label htmlFor="year" className={styles.label}>
              Year <span className={styles.required}>*</span>
            </label>
            <input
              id="year"
              type="number"
              inputMode="numeric"
              className={`${styles.input} ${styles.inputNarrow} ${errors.year ? styles.inputError : ""}`}
              value={state.year}
              onChange={(e) => dispatch({ type: "SET_FIELD", field: "year", value: e.target.value })}
              placeholder={String(new Date().getFullYear())}
              min="1000"
              max={new Date().getFullYear() + 1}
              ref={setFieldRef("year") as React.RefCallback<HTMLInputElement>}
              aria-describedby={errors.year ? "year-error" : undefined}
            />
            {errors.year && (
              <span id="year-error" className={styles.fieldError} role="alert">
                {errors.year}
              </span>
            )}
          </div>

          {/* Dimensions */}
          <fieldset className={styles.fieldset}>
            <legend className={styles.label}>
              Dimensions (cm) <span className={styles.required}>*</span>
            </legend>
            <div className={styles.dimensionsRow}>
              <div className={styles.field}>
                <label htmlFor="width" className={styles.sublabel}>
                  Width
                </label>
                <div className={styles.inputWithUnit}>
                  <input
                    id="width"
                    type="number"
                    inputMode="decimal"
                    className={`${styles.input} ${errors.width ? styles.inputError : ""}`}
                    value={state.width}
                    onChange={(e) => dispatch({ type: "SET_FIELD", field: "width", value: e.target.value })}
                    placeholder="120"
                    min="0"
                    step="0.1"
                    ref={setFieldRef("width") as React.RefCallback<HTMLInputElement>}
                    aria-describedby={errors.width ? "width-error" : undefined}
                  />
                  <span className={styles.unit}>cm</span>
                </div>
                {errors.width && (
                  <span id="width-error" className={styles.fieldError} role="alert">
                    {errors.width}
                  </span>
                )}
              </div>

              <span className={styles.dimensionSep}>x</span>

              <div className={styles.field}>
                <label htmlFor="height" className={styles.sublabel}>
                  Height
                </label>
                <div className={styles.inputWithUnit}>
                  <input
                    id="height"
                    type="number"
                    inputMode="decimal"
                    className={`${styles.input} ${errors.height ? styles.inputError : ""}`}
                    value={state.height}
                    onChange={(e) => dispatch({ type: "SET_FIELD", field: "height", value: e.target.value })}
                    placeholder="80"
                    min="0"
                    step="0.1"
                    ref={setFieldRef("height") as React.RefCallback<HTMLInputElement>}
                    aria-describedby={errors.height ? "height-error" : undefined}
                  />
                  <span className={styles.unit}>cm</span>
                </div>
                {errors.height && (
                  <span id="height-error" className={styles.fieldError} role="alert">
                    {errors.height}
                  </span>
                )}
              </div>
            </div>
          </fieldset>

          {/* Starting Price */}
          <div className={styles.field}>
            <label htmlFor="starting_price_dollars" className={styles.label}>
              Starting Price <span className={styles.required}>*</span>
            </label>
            <div className={styles.inputWithUnit}>
              <span className={styles.currencyPrefix}>$</span>
              <input
                id="starting_price_dollars"
                type="number"
                inputMode="decimal"
                className={`${styles.input} ${styles.inputWithCurrencyPrefix} ${errors.starting_price_dollars ? styles.inputError : ""}`}
                value={state.starting_price_dollars}
                onChange={(e) =>
                  dispatch({ type: "SET_FIELD", field: "starting_price_dollars", value: e.target.value })
                }
                placeholder="500.00"
                min="0"
                step="0.01"
                ref={setFieldRef("starting_price_dollars") as React.RefCallback<HTMLInputElement>}
                aria-describedby={
                  errors.starting_price_dollars ? "price-error" : "price-hint"
                }
              />
            </div>
            <span id="price-hint" className={styles.hint}>
              Enter the amount in USD. Will be stored as cents.
            </span>
            {errors.starting_price_dollars && (
              <span id="price-error" className={styles.fieldError} role="alert">
                {errors.starting_price_dollars}
              </span>
            )}
          </div>
        </section>

        {/* ── Section: Images ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionHeading}>Images</h2>
          <p className={styles.sectionHint}>
            Provide at least one image URL. The first image is used as the thumbnail.
          </p>

          <div className={styles.imageUrlList}>
            {state.imageUrls.map((url, index) => (
              <div key={index} className={styles.imageUrlRow}>
                <div className={styles.imageUrlInputWrapper}>
                  <input
                    id={index === 0 ? "image-url-0" : undefined}
                    type="url"
                    className={`${styles.input} ${index === 0 && errors.imageUrls_0 ? styles.inputError : ""}`}
                    value={url}
                    onChange={(e) =>
                      dispatch({ type: "SET_IMAGE_URL", index, value: e.target.value })
                    }
                    placeholder="https://example.com/image.jpg"
                    ref={
                      index === 0
                        ? (setFieldRef("imageUrls_0") as React.RefCallback<HTMLInputElement>)
                        : undefined
                    }
                    aria-label={`Image URL ${index + 1}`}
                    aria-describedby={
                      index === 0 && errors.imageUrls_0 ? "image-url-0-error" : undefined
                    }
                  />
                  {state.imageUrls.length > 1 && (
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => dispatch({ type: "REMOVE_IMAGE_URL", index })}
                      aria-label={`Remove image ${index + 1}`}
                    >
                      Remove
                    </button>
                  )}
                </div>
                {index === 0 && errors.imageUrls_0 && (
                  <span id="image-url-0-error" className={styles.fieldError} role="alert">
                    {errors.imageUrls_0}
                  </span>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            className={styles.addImageBtn}
            onClick={() => dispatch({ type: "ADD_IMAGE_URL" })}
          >
            + Add another image
          </button>
        </section>

        {/* ── Section: Auction Mode ── */}
        <section className={styles.section}>
          <h2 className={styles.sectionHeading}>Auction Mode</h2>

          <fieldset className={styles.fieldset}>
            <legend className={styles.srOnly}>Auction mode</legend>
            <div className={styles.modeGroup} role="radiogroup" aria-label="Auction mode">
              {AUCTION_MODES.map(({ label, value }) => (
                <label
                  key={value}
                  className={`${styles.modeOption} ${state.auction_mode === value ? styles.modeOptionActive : ""}`}
                >
                  <input
                    type="radio"
                    name="auction_mode"
                    value={value}
                    checked={state.auction_mode === value}
                    onChange={() =>
                      dispatch({ type: "SET_FIELD", field: "auction_mode", value })
                    }
                    className={styles.srOnly}
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          {/* Conditional: Timed — duration */}
          {state.auction_mode === "timed" && (
            <div className={styles.field}>
              <label htmlFor="duration_minutes" className={styles.label}>
                Duration (minutes) <span className={styles.required}>*</span>
              </label>
              <input
                id="duration_minutes"
                type="number"
                inputMode="numeric"
                className={`${styles.input} ${styles.inputNarrow} ${errors.duration_minutes ? styles.inputError : ""}`}
                value={state.duration_minutes}
                onChange={(e) =>
                  dispatch({ type: "SET_FIELD", field: "duration_minutes", value: e.target.value })
                }
                placeholder="1440"
                min="1"
                ref={setFieldRef("duration_minutes") as React.RefCallback<HTMLInputElement>}
                aria-describedby={errors.duration_minutes ? "duration-error" : "duration-hint"}
              />
              <span id="duration-hint" className={styles.hint}>
                e.g. 60 for 1 hour, 1440 for 24 hours
              </span>
              {errors.duration_minutes && (
                <span id="duration-error" className={styles.fieldError} role="alert">
                  {errors.duration_minutes}
                </span>
              )}
            </div>
          )}

          {/* Conditional: Live Drop or Fixed Price — inventory */}
          {(state.auction_mode === "live_drop" || state.auction_mode === "fixed_price") && (
            <div className={styles.field}>
              <label htmlFor="inventory_count" className={styles.label}>
                Inventory Count <span className={styles.required}>*</span>
              </label>
              <input
                id="inventory_count"
                type="number"
                inputMode="numeric"
                className={`${styles.input} ${styles.inputNarrow} ${errors.inventory_count ? styles.inputError : ""}`}
                value={state.inventory_count}
                onChange={(e) =>
                  dispatch({ type: "SET_FIELD", field: "inventory_count", value: e.target.value })
                }
                placeholder="1"
                min="1"
                ref={setFieldRef("inventory_count") as React.RefCallback<HTMLInputElement>}
                aria-describedby={errors.inventory_count ? "inventory-error" : undefined}
              />
              {errors.inventory_count && (
                <span id="inventory-error" className={styles.fieldError} role="alert">
                  {errors.inventory_count}
                </span>
              )}
            </div>
          )}

          {/* Conditional: Open Bidding — info */}
          {state.auction_mode === "open_bidding" && (
            <p className={styles.infoText}>
              You'll close this auction manually when you're ready.
            </p>
          )}
        </section>

        {/* ── API Error ── */}
        {apiError && (
          <div className={styles.apiError} role="alert">
            {apiError}
          </div>
        )}

        {/* ── Actions ── */}
        <div className={styles.formActions}>
          <Link to="/dashboard/artworks" className={styles.cancelBtn}>
            Cancel
          </Link>
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={submitting}
          >
            {submitting ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Tiny hooks to avoid useState per field ────────────────────────────────────

function useReducerErrors(): [FormErrors, (e: FormErrors) => void] {
  const [state, dispatch] = useReducer(
    (_: FormErrors, next: FormErrors) => next,
    {} as FormErrors,
  );
  return [state, dispatch];
}

function useReducerSubmitting(): [boolean, (v: boolean) => void] {
  const [state, dispatch] = useReducer((_: boolean, next: boolean) => next, false);
  return [state, dispatch];
}

function useReducerApiError(): [string | null, (v: string | null) => void] {
  const [state, dispatch] = useReducer(
    (_: string | null, next: string | null) => next,
    null,
  );
  return [state, dispatch];
}

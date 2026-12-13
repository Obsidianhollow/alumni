import { useEffect, useRef, useState } from "react";

let openDialog = null;

function ask(options) {
  if (!openDialog) {
    return Promise.resolve(options.mode === "prompt" ? null : false);
  }

  return openDialog(options);
}

export function confirmDialog(message, options = {}) {
  return ask({ mode: "confirm", message, ...options });
}

export function promptDialog(message, options = {}) {
  return ask({ mode: "prompt", message, ...options });
}

export function alertDialog(message, options = {}) {
  return ask({ mode: "alert", message, ...options });
}

export function AdminDialog() {
  const [request, setRequest] = useState(null);
  const [value, setValue] = useState("");
  const [fieldError, setFieldError] = useState("");
  const currentRef = useRef(null);
  const queueRef = useRef([]);
  const fieldRef = useRef(null);

  useEffect(() => {
    openDialog = (options) =>
      new Promise((resolve) => {
        const item = { ...options, resolve };

        if (currentRef.current) {
          queueRef.current.push(item);
          return;
        }

        currentRef.current = item;
        setRequest(item);
      });

    return () => {
      openDialog = null;
    };
  }, []);

  useEffect(() => {
    if (request?.mode === "prompt") {
      fieldRef.current?.focus();
    }
  }, [request]);

  useEffect(() => {
    if (!request) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        finish(request.mode === "prompt" ? null : request.mode === "alert");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [request]);

  const finish = (result) => {
    request.resolve(result);
    const next = queueRef.current.shift() || null;
    currentRef.current = next;
    setRequest(next);
    setValue("");
    setFieldError("");
  };

  if (!request) return null;

  const submit = (event) => {
    event.preventDefault();

    if (request.mode === "prompt") {
      const text = value.trim();

      if (request.required && !text) {
        setFieldError("Please enter a reason.");
        fieldRef.current?.focus();
        return;
      }

      finish(text);
      return;
    }

    finish(true);
  };

  const cancel = () => finish(request.mode === "prompt" ? null : false);
  const eyebrow = request.mode === "alert" ? "Notice" : "Please confirm";

  return (
    <div
      className="admin-dialog-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          if (request.mode === "alert") finish(true);
          else cancel();
        }
      }}
    >
      <form
        className="admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-dialog-title"
        onSubmit={submit}
      >
        <span className="welcome-eyebrow">{eyebrow}</span>
        <h3 id="admin-dialog-title">{request.title || eyebrow}</h3>
        <p>{request.message}</p>

        {request.mode === "prompt" && (
          <label className="admin-settings-field">
            <span>{request.label || "Details"}</span>
            <textarea
              ref={fieldRef}
              rows={3}
              value={value}
              placeholder={request.placeholder || ""}
              onChange={(event) => {
                setValue(event.target.value);
                setFieldError("");
              }}
            />
          </label>
        )}

        {fieldError && <div className="admin-alert admin-alert-error">{fieldError}</div>}

        <div className="admin-dialog-actions">
          {request.mode !== "alert" && (
            <button type="button" className="admin-button admin-button-ghost" onClick={cancel}>
              Cancel
            </button>
          )}
          <button
            type="submit"
            className={`admin-button ${request.danger ? "admin-button-danger" : "admin-button-primary"}`}
            autoFocus={request.mode !== "prompt"}
          >
            {request.confirmLabel || (request.mode === "alert" ? "OK" : "Confirm")}
          </button>
        </div>
      </form>
    </div>
  );
}

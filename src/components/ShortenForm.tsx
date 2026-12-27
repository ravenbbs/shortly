import { useState, type FormEvent } from "react";
import { Check, Copy } from "lucide-react";
import toast from "react-hot-toast";

export default function ShortenForm() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setShortUrl("");
    setIsCopied(false);

    // Permite escribir «ejemplo.com» sin el https:// delante
    const value = url.trim();
    const target = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;

    setIsLoading(true);
    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const body = await response.json();
      if (response.ok) setShortUrl(body.shortUrl);
      else setError(body.error);
    } catch {
      setError("No hay conexión. Revisa tu red e inténtalo de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setIsCopied(true);
      toast.success("Enlace copiado");
    } catch {
      toast.error("Tu navegador no permitió copiarlo");
    }
  };

  return (
    <div className="mt-10">
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="url" className="text-sm font-medium">
          Dirección larga
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            id="url"
            type="url"
            inputMode="url"
            autoComplete="off"
            required
            className="input input-lg w-full text-base sm:flex-1"
            placeholder="https://ejemplo.com/una/pagina/muy/larga"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby="url-error"
          />
          <button
            type="submit"
            className="btn btn-primary btn-lg text-base"
            disabled={isLoading || !url.trim()}
          >
            {isLoading ? "Acortando…" : "Acortar"}
          </button>
        </div>
        <p id="url-error" role="alert" className="mt-2 min-h-6 text-sm text-error">
          {error}
        </p>
      </form>

      <div aria-live="polite">
        {shortUrl && (
          <div className="mt-2 flex items-center justify-between gap-4 rounded-box border border-primary/40 bg-base-200 p-4">
            <a
              href={shortUrl}
              target="_blank"
              rel="noreferrer"
              className="link-hover truncate text-lg font-medium text-primary"
            >
              {shortUrl.replace(/^https?:\/\//, "")}
            </a>
            <button type="button" className="btn btn-sm" onClick={handleCopy}>
              {isCopied ? <Check size={16} /> : <Copy size={16} />}
              {isCopied ? "Copiado" : "Copiar"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

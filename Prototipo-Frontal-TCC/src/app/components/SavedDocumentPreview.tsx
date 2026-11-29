
import { useEffect, useState } from "react";
import {
  Download,
  ExternalLink,
  FileText,
  Loader2,
} from "lucide-react";

import { obterArquivoDocumento } from "../services/api";

interface Props {
  documentId: number;
  filename: string;
}

export function SavedDocumentPreview({
  documentId,
  filename,
}: Props) {
  const [url, setUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    setUrl(null);
    setLoading(true);
    setError(null);

    obterArquivoDocumento(documentId)
      .then((blob) => {
        if (!active) return;
        if (blob.size === 0) {
          throw new Error("O arquivo retornado está vazio.");
        }
        if (!(["application/pdf", "image/png", "image/jpeg"].includes(blob.type))) {
          throw new Error("Formato de visualização não suportado.");
        }

        objectUrl = URL.createObjectURL(blob);

        setMimeType(blob.type);
        setUrl(objectUrl);
      })
      .catch((err) => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Não foi possível abrir o documento."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [documentId]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 p-6">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Carregando arquivo original...</span>
      </div>
    );
  }

  if (error || !url) {
    return (
      <div role="status" className="rounded-xl border p-5">
        <FileText className="mb-2 h-7 w-7 text-gray-400" />
        <p className="font-medium">
          Arquivo original indisponível
        </p>
        <p className="mt-1 text-sm text-gray-500">
          {error ?? "Nenhum arquivo encontrado."}
        </p>
        {error?.includes("404") && (
          <p className="mt-2 text-xs text-gray-500">
            O arquivo pode ter sido registrado antes da implementação do armazenamento.
          </p>
        )}
      </div>
    );
  }

  const isPdf = mimeType === "application/pdf";
  const isImage = mimeType.startsWith("image/");

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">
          Arquivo original
        </h3>

        <div className="flex gap-2">
          <a
            href={url}
            aria-label="Abrir arquivo original em nova aba"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border p-2"
            title="Abrir arquivo"
          >
            <ExternalLink className="h-4 w-4" />
          </a>

          <a
            href={url}
            aria-label="Baixar arquivo original"
            download={filename.includes(".") ? filename : `${filename}.${isPdf ? "pdf" : mimeType === "image/png" ? "png" : "jpg"}`}
            className="rounded-lg border p-2"
            title="Baixar documento"
          >
            <Download className="h-4 w-4" />
          </a>
        </div>
      </div>

      {isPdf ? (
        <iframe
          src={url}
          title={`Documento ${filename}`}
          className="h-[65vh] min-h-[350px] w-full rounded-xl border"
        />
      ) : isImage ? (
        <div className="flex justify-center rounded-xl border bg-gray-50 p-3">
          <img
            src={url}
            alt={`Documento ${filename}`}
            className="max-h-[65vh] max-w-full object-contain"
          />
        </div>
      ) : (
        <p>Formato de visualização não suportado.</p>
      )}
    </section>
  );
}

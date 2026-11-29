
import { useEffect, useState } from "react";
import { Download, ExternalLink, FileText } from "lucide-react";

interface LocalDocumentViewerProps {
  file: File | null;
}

export function LocalDocumentViewer({
  file,
}: LocalDocumentViewerProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  if (!file || !previewUrl) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed bg-gray-50 p-6 text-center">
        <FileText className="mb-3 h-10 w-10 text-gray-400" />
        <p className="font-medium text-sm">
          Nenhum arquivo selecionado
        </p>
        <p className="mt-1 text-xs text-gray-500">
          Selecione um PDF ou imagem para visualizar.
        </p>
      </div>
    );
  }

  const extension = file.name.split(".").pop()?.toLowerCase();
  const isPdf = extension === "pdf";
  const isImage = ["png", "jpg", "jpeg"].includes(
    extension ?? ""
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {file.name}
          </p>
          <p className="text-xs text-gray-500">
            {(file.size / (1024 * 1024)).toFixed(2)} MB
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border p-2 hover:bg-gray-100"
            title="Abrir documento"
          >
            <ExternalLink className="h-4 w-4" />
          </a>

          <a
            href={previewUrl}
            download={file.name}
            className="rounded-lg border p-2 hover:bg-gray-100"
            title="Baixar arquivo"
          >
            <Download className="h-4 w-4" />
          </a>
        </div>
      </div>

      {isPdf ? (
        <iframe
          title={`Visualização de ${file.name}`}
          src={previewUrl}
          className="h-[560px] w-full rounded-xl border bg-white"
        />
      ) : isImage ? (
        <div className="flex min-h-[360px] max-h-[560px] items-center justify-center overflow-auto rounded-xl border bg-gray-100 p-4">
          <img
            src={previewUrl}
            alt={`Pré-visualização de ${file.name}`}
            className="max-h-[520px] max-w-full object-contain"
          />
        </div>
      ) : (
        <p className="rounded-lg border p-4 text-sm">
          Este formato não possui visualização disponível.
        </p>
      )}

      <p className="text-xs text-gray-500">
        Visualização temporária do arquivo original.
        O arquivo não está sendo armazenado por este componente.
      </p>
    </div>
  );
}

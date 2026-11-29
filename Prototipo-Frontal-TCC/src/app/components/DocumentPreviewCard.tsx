
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { FileText } from "lucide-react";
import { useApp } from "../context/AppContext";
import { LocalDocumentViewer } from "./LocalDocumentViewer";

interface DocumentPreviewCardProps {
  file: File | null;
}

export function DocumentPreviewCard({
  file,
}: DocumentPreviewCardProps) {
  const { state } = useApp();
  const documento = state.documentoAtivo;

  return (
    <Card className="shadow-lg border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-[#5E1F38]" />
          Visualização do Documento
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {file ? (
          <LocalDocumentViewer file={file} />
        ) : (
          <div className="rounded-xl border border-dashed bg-gray-50 p-6">
            <p className="text-sm font-medium">
              {documento
                ? documento.nome
                : "Nenhum documento selecionado"}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              {documento
                ? "Os metadados deste documento estão disponíveis, mas o arquivo original não está armazenado no backend atual."
                : "Selecione um documento para visualizar seu conteúdo original."}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

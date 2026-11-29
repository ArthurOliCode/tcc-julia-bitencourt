import { useState } from "react";
import {
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCopy,
  FileText,
  ScanLine,
  Sparkles,
  UserRound,
  CreditCard,
  CalendarDays,
  Files,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { useApp } from "../context/AppContext";

type Field = {
  label: string;
  value: string | null | undefined;
  icon: typeof UserRound;
};

function DetailField({ field, index, reduceMotion }: {
  field: Field;
  index: number;
  reduceMotion: boolean;
}) {
  const Icon = field.icon;
  const identified = Boolean(field.value?.trim());
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: reduceMotion ? 0 : index * 0.075 }}
      className="group relative overflow-hidden rounded-xl border border-border/70 bg-background/80 p-3.5 transition-colors hover:border-[#b28a4a]/60"
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#b28a4a]/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5 text-[#8b6373]" aria-hidden="true" />
        <span>{field.label}</span>
      </div>
      <p className={`break-words text-sm font-semibold leading-relaxed ${identified ? "text-foreground" : "font-normal text-muted-foreground italic"}`}>
        {identified ? field.value : "Não identificado"}
      </p>
    </motion.div>
  );
}

export function ExtractedDataCard() {
  const { state } = useApp();
  const reduceMotion = Boolean(useReducedMotion());
  const [textExpanded, setTextExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const rascunho = state.rascunhoOCR;
  const dados = rascunho?.dadosExtraidos;
  const isExtracting = state.uploadStage === "ia";

  const fields: Field[] = [
    { icon: UserRound, label: "Nome completo", value: dados?.nome },
    { icon: CreditCard, label: "CPF", value: dados?.cpf },
    { icon: CalendarDays, label: "Data de nascimento", value: dados?.dataNascimento },
    {
      icon: Files,
      label: "Tipo documental",
      value: dados?.tipoDocumento ?? rascunho?.tipoDocumento,
    },
  ];
  const identifiedCount = fields.filter((field) => Boolean(field.value?.trim())).length;
  const rawText = rascunho?.textoExtraido ?? "";

  async function copyOcrText() {
    if (!rawText) return;
    try {
      await navigator.clipboard.writeText(rawText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Card className="relative overflow-hidden border-border shadow-lg">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[#b28a4a]/10 blur-3xl" />
      <CardHeader className="relative pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5E1F38]/10">
              <Brain className="h-5 w-5 text-[#5E1F38]" aria-hidden="true" />
            </span>
            Dados Extraídos pela IA
          </CardTitle>
          {isExtracting ? (
            <Badge variant="secondary" className="gap-1.5">
              <ScanLine className="h-3 w-3" aria-hidden="true" /> Analisando
            </Badge>
          ) : rascunho ? (
            <Badge variant="secondary" className="gap-1.5">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> OCR concluído
            </Badge>
          ) : null}
        </div>
        <p className="pt-1 text-xs text-muted-foreground">
          Informações retornadas pelo OCR. Confirme os dados no formulário de revisão.
        </p>
      </CardHeader>

      <CardContent className="relative">
        <AnimatePresence mode="wait" initial={false}>
          {isExtracting ? (
            <motion.div
              key="processing"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              className="space-y-5"
              role="status"
              aria-live="polite"
            >
              <div className="relative flex min-h-48 flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#b28a4a]/30 bg-gradient-to-br from-[#5E1F38]/10 via-background to-[#b28a4a]/10 p-5 text-center">
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#b28a4a] to-transparent shadow-[0_0_22px_rgba(178,138,74,0.65)]"
                  animate={reduceMotion ? undefined : { top: ["8%", "90%", "8%"], opacity: [0.2, 0.95, 0.2] }}
                  transition={reduceMotion ? undefined : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                  animate={reduceMotion ? undefined : { scale: [1, 1.07, 1], rotate: [0, 3, 0] }}
                  transition={reduceMotion ? undefined : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  className="mb-3 rounded-2xl border border-[#b28a4a]/30 bg-background/90 p-4 shadow-[0_0_25px_rgba(178,138,74,0.16)]"
                >
                  <ScanLine className="h-9 w-9 text-[#5E1F38]" aria-hidden="true" />
                </motion.div>
                <p className="font-semibold">Analisando documento...</p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Identificando texto e organizando os campos retornados pela API.
                </p>
                <p className="mt-3 text-[11px] text-muted-foreground">Aguardando resposta do servidor</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2" aria-hidden="true">
                {[0, 1, 2, 3].map((index) => (
                  <div key={index} className="space-y-2 rounded-xl border p-3.5">
                    <div className="h-2.5 w-20 animate-pulse rounded bg-muted" />
                    <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                  </div>
                ))}
              </div>
            </motion.div>
          ) : rascunho ? (
            <motion.div
              key={`result-${rascunho.processamentoId}`}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="space-y-5"
            >
              <div className="relative overflow-hidden rounded-2xl border border-[#b28a4a]/25 bg-gradient-to-r from-[#5E1F38]/[0.07] to-[#b28a4a]/[0.09] p-4">
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-16 -top-24 h-52 w-20 rotate-12 bg-white/30 blur-xl"
                  animate={reduceMotion ? undefined : { x: [-120, 650] }}
                  transition={reduceMotion ? undefined : { duration: 2.3, repeat: 1, repeatDelay: 1.5, ease: "easeInOut" }}
                />
                <div className="relative flex items-start gap-3">
                  <div className="rounded-xl bg-background/80 p-2.5 shadow-sm">
                    <FileText className="h-5 w-5 text-[#5E1F38]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground">Arquivo analisado</p>
                    <p className="mt-0.5 break-all text-sm font-semibold">{rascunho.nomeArquivo || "Nome não informado"}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      Extração finalizada · Revisão humana pendente
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#b28a4a]" aria-hidden="true" />
                  <h3 className="text-sm font-semibold">Campos identificados</h3>
                </div>
                <span className="text-xs text-muted-foreground">{identifiedCount} de {fields.length} preenchidos</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {fields.map((field, index) => (
                  <DetailField key={field.label} field={field} index={index} reduceMotion={reduceMotion} />
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Contagem de campos preenchidos, não uma pontuação de confiança do modelo.
              </p>

              <section className="overflow-hidden rounded-2xl border bg-muted/20">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b p-3.5">
                  <div>
                    <h3 className="text-sm font-semibold">Texto original extraído</h3>
                    <p className="text-xs text-muted-foreground">Resultado bruto do OCR, sem alterações</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button type="button" size="sm" variant="ghost" onClick={copyOcrText} disabled={!rawText} className="gap-1.5 text-xs">
                      {copied ? <Check className="h-3.5 w-3.5" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                      {copied ? "Copiado" : "Copiar"}
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setTextExpanded((value) => !value)} className="gap-1 text-xs" aria-expanded={textExpanded}>
                      {textExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      {textExpanded ? "Recolher" : "Expandir"}
                    </Button>
                  </div>
                </div>
                <pre className={`overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-xs leading-6 text-foreground/85 ${textExpanded ? "max-h-[550px]" : "max-h-48"}`}>
                  {rawText || "Nenhum texto retornado pelo OCR."}
                </pre>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              className="relative flex min-h-56 flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border p-7 text-center"
            >
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(178,138,74,0.10),transparent_60%)]" />
              <motion.div
                animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
                transition={reduceMotion ? undefined : { duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="relative mb-4 rounded-2xl border border-[#b28a4a]/25 bg-background p-4 shadow-[0_0_26px_rgba(178,138,74,0.12)]"
              >
                <Brain className="h-8 w-8 text-[#5E1F38]" aria-hidden="true" />
              </motion.div>
              <p className="relative text-sm font-semibold">Pronto para analisar</p>
              <p className="relative mt-1 max-w-xs text-sm text-muted-foreground">
                Selecione um documento e clique em “Processar com OCR” para visualizar os dados aqui.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

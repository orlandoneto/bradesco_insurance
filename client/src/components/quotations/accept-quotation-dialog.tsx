import React, {useEffect, useRef, useState} from "react";
import {Dialog, DialogPanel, DialogTitle, Transition, TransitionChild} from "@headlessui/react";
import {Button} from "@/components/ui/button";
import {useAcceptQuotation, useQuotation, useUpdateQuotation} from "@/hooks/api/quotations-api.ts";
import {toast} from "sonner";
import {ErrorUtils} from "@/lib/errorUtils.ts";
import {QuotationStatus} from "@/models/quotations.models.ts";
import {Spinner} from "@/components/ui/spinner.tsx";
import {InputOTP, InputOTPGroup, InputOTPSlot} from "@/components/ui/input-otp.tsx";
import {Loader2, CheckCircle2, XCircle, Timer, ShieldCheck} from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  quotationId: string;
  onTerminal: (status: QuotationStatus) => void;
};

const POLL_INTERVAL_MS = 2000;
const FINAL_STATUSES: QuotationStatus[] = ["ERROR", "ACCEPTED"];

export default function AcceptQuotationDialog({open, onClose, quotationId, onTerminal}: Props) {
  const [phase, setPhase] = useState<"idle" | "waiting" | "code" | "submitting" | "result">("idle");
  const [otp, setOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const acceptMutation = useAcceptQuotation();
  const submitCode = useUpdateQuotation();
  const {data: quotation, refetch} = useQuotation(quotationId, open);

  useEffect(() => {
    if (!open) return;
    setPhase("idle");
    setOtp("");
    setSecondsLeft(null);
  }, [open, quotationId]);

  const startAccept = () => {
    setPhase("waiting");
    acceptMutation.mutate({id: quotationId}, {
      onError: (err) => {
        ErrorUtils.displayAxiosError(err);
        setPhase("idle");
      }
    });
  };

  useEffect(() => {
    if (!open) return;
    let polling = true;
    let pollTimer: number | undefined;

    const runPoll = async () => {
      if (!polling) return;
      await refetch();
      const status: QuotationStatus | undefined = quotation?.status;
      if (!status) return;

      if (status === "WAITING_CODE") {
        setPhase("code");
        return;
      }
      if (FINAL_STATUSES.includes(status)) {
        setPhase("result");
        onTerminal?.(status);
        return;
      }
      pollTimer = window.setTimeout(runPoll, POLL_INTERVAL_MS);
    };

    if (phase === "waiting" || phase === "idle") {
      void runPoll();
    }

    return () => {
      polling = false;
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [open, phase, quotation, onTerminal, refetch, quotationId, quotation?.status]);

  useEffect(() => {
    if (phase === 'code') {
      setSecondsLeft(4 * 60);
    }
  }, [phase]);

  useEffect(() => {
    if (secondsLeft === null) return;
    if (secondsLeft <= 0) {
      setSecondsLeft(0);
      return;
    }
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((s) => (s !== null ? s - 1 : s));
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [secondsLeft]);

  const handleSubmitCode = async () => {
    if (otp.length < 6) {
      toast.error("Informe os 6 dígitos do código");
      return;
    }
    setPhase("submitting");
    submitCode.mutate({
      id: quotationId,
      payload: {accept_code: otp}
    }, {
      onError: (err) => {
        ErrorUtils.displayAxiosError(err);
        setPhase("idle");
      }
    });
  };


  const closeAndCleanup = () => onClose();

  return (
    <Transition show={open} as={React.Fragment}>
      <Dialog as="div" className="relative z-50" onClose={closeAndCleanup}>
        <TransitionChild
          as={React.Fragment}
          enter="ease-out duration-200" enterFrom="opacity-0" enterTo="opacity-100"
          leave="ease-in duration-150" leaveFrom="opacity-100" leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm"/>
        </TransitionChild>

        <div className="fixed inset-0 flex items-center justify-center p-4">
          <TransitionChild
            as={React.Fragment}
            enter="ease-out duration-200" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100"
            leave="ease-in duration-150" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95"
          >
            <DialogPanel
              className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-xl shadow-2xl p-8 border border-zinc-200 dark:border-zinc-800">
              <DialogTitle className="text-2xl font-semibold text-center text-zinc-800 dark:text-zinc-100 mb-6">
                Aceite Digital
              </DialogTitle>

              {/* Status Indicator */}
              <div className="flex flex-col items-center text-center space-y-6">
                {phase === "idle" && (
                  <>
                    <ShieldCheck className="w-10 h-10 "/>
                    <p className="text-zinc-600 dark:text-zinc-400">
                      Pronto para iniciar o processo de aceite digital.
                    </p>
                    <Button
                      onClick={startAccept}
                      disabled={acceptMutation.isPending}
                      className="w-full sm:w-auto"
                    >
                      {acceptMutation.isPending ? (
                        <Spinner/>
                      ) : (
                        "Iniciar aceite"
                      )}
                    </Button>
                  </>
                )}

                {phase === "waiting" && (
                  <>
                    <Loader2 className="w-8 h-8  animate-spin"/>
                    <p className="text-zinc-600 dark:text-zinc-400">
                      Aguardando execução do processo...
                    </p>
                  </>
                )}

                {phase === "code" && (
                  <>
                    <Timer className="w-8 h-8 "/>
                    <p className="text-sm text-muted-foreground">
                      Informe o código de 6 dígitos recebido via SMS
                    </p>

                    <InputOTP
                      maxLength={6}
                      value={otp}
                      onChange={(otp) => setOtp(otp)}
                    >
                      <InputOTPGroup>
                        {Array.from({length: 6}).map((_, i) => (
                          <InputOTPSlot key={i} index={i}/>
                        ))}
                      </InputOTPGroup>
                    </InputOTP>

                    <div className="flex items-center gap-3 mt-2">
                      <Button onClick={handleSubmitCode} disabled={submitCode.isPending}>
                        {submitCode.isPending ? <Spinner/> : "Enviar código"}
                      </Button>
                      <Button variant="ghost" onClick={() => setOtp("")}>
                        Limpar
                      </Button>
                    </div>

                    <p className="text-xs text-muted-foreground mt-1">
                      Tempo restante:{" "}
                      <strong>
                        {secondsLeft !== null
                          ? `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`
                          : "—"}
                      </strong>
                    </p>
                  </>
                )}

                {phase === "submitting" && (
                  <>
                    <Spinner/>
                    <p>Submetendo código, aguarde...</p>
                  </>
                )}

                {phase === "result" && (
                  <>
                    {quotation?.status === "ACCEPTED" ? (
                      <CheckCircle2 className="w-10 h-10 text-green-500"/>
                    ) : (
                      <XCircle className="w-10 h-10 text-rose-500"/>
                    )}
                    <p className="font-medium text-lg">{quotation?.displayStatus()}</p>
                    {quotation?.status === "ERROR" && (
                      <p className="text-sm text-rose-600">O processo falhou. Tente novamente.</p>
                    )}
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="mt-8 flex justify-end gap-2">
                <Button variant="ghost" onClick={closeAndCleanup}>
                  Fechar
                </Button>
                {quotation && FINAL_STATUSES.includes(quotation.status) && (
                  <Button onClick={() => {
                    onTerminal?.(quotation.status);
                    closeAndCleanup();
                  }}>
                    OK
                  </Button>
                )}
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  );
}

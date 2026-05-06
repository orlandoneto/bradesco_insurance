import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";

interface Props {
  data: unknown;
}

export default function ResultCard({ data }: Props) {
  const json = JSON.stringify(data, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(json);
    } catch {
      // ignore
    }
  };

  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle>Resultado da consulta</CardTitle>
        {/*<CardDescription>Dados retornados (mock)</CardDescription>*/}
      </CardHeader>
      <CardContent>
        <div className="mb-3 flex justify-end">
          <Button size="sm" variant="ghost" onClick={handleCopy} className="gap-2">
            <Copy className="h-4 w-4" /> Copiar JSON
          </Button>
        </div>

        <pre className="whitespace-pre-wrap overflow-auto rounded-md bg-slate-50 p-4 text-sm leading-5">
          {json}
        </pre>
      </CardContent>
    </Card>
  );
}

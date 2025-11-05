"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link2, Loader2, AlertCircle, Copy, Check } from "lucide-react";

const URL_REGEX =
  "https?://(www.)?[-a-zA-Z0-9@:%._+~#=]{1,256}.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)";
type State = "initial" | "loading" | "error" | "success";

interface ExtractedData {
  colors: Record<string, string>;
  typography: Record<string, any>;
  shadows: Record<string, string>;
}
export default function Form() {
  const [state, setState] = useState<State>("initial");
  const [url, setUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(
    null
  );
  const [copiedTab, setCopiedTab] = useState<string | null>(null);

  const handleExtract = async (event) => {
    event.preventDefault();

    setErrorMessage(null);
    setExtractedData(null);
    setState("loading");

    const figmaUrl = url;

    if (!figmaUrl) {
      setErrorMessage("Por favor, introduce una URL.");
      setState("error");
      return;
    }

    try {
      const response = await fetch("/api/figma-tokens", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ figmaUrl: figmaUrl }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Algo salió mal");
      }
      setExtractedData(result);
      setState("success");
    } catch (err) {
      setErrorMessage(err.message);
      setState("error");
    }
  };

  const copyToClipboard = async (text: string, tab: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedTab(tab);
    setTimeout(() => setCopiedTab(null), 2000);
  };

  return (
    <Card className="w-full max-w-2xl border-slate-800 bg-slate-900/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-white">
          Extraer Estilos
        </CardTitle>
        <CardDescription className="text-slate-400">
          Pega la URL de tu archivo de Figma para extraer sus estilos de diseño
          y convertirlos a JSON de Tailwind CSS.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="url"
              placeholder="https://figma.com/file/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="pl-10 text-white"
              disabled={state === "loading"}
            />
          </div>
          <Button
            onClick={handleExtract}
            disabled={state === "loading"}
            className="min-w-[140px]"
          >
            {state === "loading" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Extrayendo...
              </>
            ) : (
              "Extraer Estilos"
            )}
          </Button>
        </div>

        {state === "error" && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error al procesar</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        {state === "success" && extractedData && (
          <Tabs defaultValue="colors" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="colors">Colores</TabsTrigger>
              <TabsTrigger value="typography">Tipografía</TabsTrigger>
              <TabsTrigger value="shadows">Sombras</TabsTrigger>
            </TabsList>
            <TabsContent value="colors" className="relative">
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-2 z-10"
                  onClick={() =>
                    copyToClipboard(
                      JSON.stringify(extractedData.colors, null, 2),
                      "colors"
                    )
                  }
                >
                  {copiedTab === "colors" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono">
                  <code>{JSON.stringify(extractedData.colors, null, 2)}</code>
                </pre>
              </div>
            </TabsContent>
            <TabsContent value="typography" className="relative">
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-2 z-10"
                  onClick={() =>
                    copyToClipboard(
                      JSON.stringify(extractedData.typography, null, 2),
                      "typography"
                    )
                  }
                >
                  {copiedTab === "typography" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono">
                  <code>
                    {JSON.stringify(extractedData.typography, null, 2)}
                  </code>
                </pre>
              </div>
            </TabsContent>
            <TabsContent value="shadows" className="relative">
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-2 z-10"
                  onClick={() =>
                    copyToClipboard(
                      JSON.stringify(extractedData.shadows, null, 2),
                      "shadows"
                    )
                  }
                >
                  {copiedTab === "shadows" ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm font-mono">
                  <code>{JSON.stringify(extractedData.shadows, null, 2)}</code>
                </pre>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  );
}

type URL_PATTERN = "site" | "design" | "make";

import { figmaColorToHex } from "@/app/helpers/figmaColorToHex";
import { getFileKey } from "@/app/helpers/getFileKey";
import { transformName } from "@/app/helpers/transformName";
// www.figma.com/design/PWIk2C3PwaMHdKsn2QMEAu/Header-Navigation-using-variables--Community-?node-id=1013-53720&p=f&t=ShXOVAOFEAdlJVhS-0

import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  let fileKey;
  // SETEO EL FILE KEY
  try {
    const body = await request.json();
    fileKey = getFileKey(body.figmaUrl);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const FIGMA_TOKEN = process.env.FIGMA_API_TOKEN;
  if (!FIGMA_TOKEN) {
    console.error("Error: FIGMA_API_TOKEN no está configurado en .env.local");
    return NextResponse.json(
      { error: "Error de configuración del servidor." },
      { status: 500 }
    );
  }

  const HEADERS = {
    method: "GET",
    headers: { "X-Figma-Token": FIGMA_TOKEN },
    cache: "no-store",
  };

  try {
    const fileResponse = await fetch(
      `https://api.figma.com/v1/files/${fileKey}`,
      HEADERS
    );
    if (!fileResponse.ok) {
      return NextResponse.json(
        { error: "Error al contactar la API de Figma. ¿Archivo privado?" },
        { status: fileResponse.status }
      );
    }

    const data = await fileResponse.json();
    const styles = data.styles;

    if (!styles || Object.keys(styles).length === 0) {
      return NextResponse.json(
        { error: "El archivo no contiene estilos locales." },
        { status: 404 }
      );
    }

    const ids = Object.keys(data.styles).join(",");
    const nodesResponse = await fetch(
      `https://api.figma.com/v1/files/${fileKey}/nodes?ids=${ids}`,
      HEADERS
    );

    if (!nodesResponse.ok)
      throw new Error("Error al obtener los nodos de estilos.");

    const nodesData = await nodesResponse.json();
    const styleDefinitions = nodesData.nodes;

    const tailwindTheme = {
      colors: {},
      typography: {},
      shadows: {},
    };

    for (const style in styles) {
      const styleInfo = styles[style];
      const styleInfoData = styleDefinitions[style]?.document;
      if (!styleInfoData) continue;

      const tokenName = transformName(styleInfoData.name);
      // GRID/FILL/TEXT
      switch (styleInfo.styleType) {
        case "FILL":
          // Es un Color
          const fillColor = styleInfoData.fills?.[0]?.color;
          if (fillColor && styleInfoData.fills[0].type === "SOLID") {
            tailwindTheme.colors[tokenName] = figmaColorToHex(fillColor);
          }
          break;

        case "TEXT":
          // Es un Estilo de Texto
          const textStyle = styleInfoData.style;
          if (textStyle) {
            // Tailwind usa un array [fontSize, { lineHeight, ... }]
            tailwindTheme.typography[tokenName] = [
              `${textStyle.fontSize}px`,
              {
                lineHeight: `${textStyle.lineHeightPx}px`,
                letterSpacing: textStyle.letterSpacing
                  ? `${textStyle.letterSpacing}px`
                  : undefined,
                fontWeight: textStyle.fontWeight,
              },
            ];
          }
          break;

        case "EFFECT":
          // Es una Sombra
          const effect = styleInfoData.effects?.[0];
          if (
            effect &&
            (effect.type === "DROP_SHADOW" || effect.type === "INNER_SHADOW")
          ) {
            // Formato simple de box-shadow
            const color = figmaColorToHex(effect.color);
            const inset = effect.type === "INNER_SHADOW" ? "inset " : "";
            tailwindTheme.shadows[
              tokenName
            ] = `${inset}${effect.offset.x}px ${effect.offset.y}px ${effect.radius}px ${color}`;
          }
          break;
      }
    }

    return NextResponse.json(tailwindTheme);
  } catch (error) {
    return NextResponse.json(
      { error: "Falló la llamada a Figma." },
      { status: 500 }
    );
  }
}

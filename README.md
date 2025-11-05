# 🎨 StyleBridge

**StyleBridge** es una utilidad web que cierra la "última milla" en el proceso de _design-to-code_ entre Figma y Tailwind CSS.

Esta aplicación te permite pegar la URL de cualquier archivo público de Figma, extrae todos sus **Estilos de Diseño** (colores, tipografía y efectos), y genera instantáneamente un objeto JSON compatible con `tailwind.config.js`.

---

## 🤔 El Problema (El "Por Qué")

En los flujos de trabajo modernos, Figma es la "fuente de la verdad" para los _design tokens_. Sin embargo, los desarrolladores se ven forzados a un proceso manual, lento y propenso a errores:

1.  Hacer clic en un estilo de color en Figma.
2.  Copiar el valor HEX.
3.  Pegarlo en el archivo `tailwind.config.js`.
4.  Repetir este proceso docenas de veces para colores, tamaños de fuente, pesos, sombras...

`StyleBridge` automatiza este "traspaso" (handoff) con un solo clic.

## 🛠️ Cómo Funciona (El "Cómo")

Esta no es una simple extracción de datos. La API de Figma no proporciona una forma directa de obtener una lista de estilos _con sus valores_. `StyleBridge` utiliza un **proceso de dos llamadas** para construir inteligentemente el mapa de tokens:

1.  **Petición 1: El "Índice" (`GET /v1/files/:key`)**

    - La primera llamada obtiene la estructura principal del archivo. De aquí, extraemos el objeto `data.styles`.
    - Este objeto es un **índice**: nos da el `id` del estilo, su `name` ("ej. Brand/Primary") y su `styleType` ("ej. FILL"). Sin embargo, _no_ nos da el valor (ej. `#FFFFFF`).

2.  **Petición 2: La "Base de Datos" (`GET /v1/files/:key/nodes`)**

    - La aplicación recolecta todos los `id` de la Petición 1.
    - Realiza una segunda llamada pidiendo los datos de todos esos nodos a la vez.
    - Esta respuesta contiene las **definiciones**: los valores RGBA de los `fills` (colores), las propiedades `style` (fontFamily, fontSize, etc.) y los `effects` (sombras).

3.  **El "Puente" (La Transformación)**

    - El backend (una API Route de Next.js) "une" las dos respuestas.
    - Mapea los **nombres** (del "Índice") con los **valores** (de la "Base de Datos").
    - Transforma los datos (ej. convierte RGBA a HEX, formatea nombres de `Section/Title` a `section-title`) y los estructura en un JSON limpio listo para Tailwind.

4.  **El Frontend**
    - La UI (construida con shadcn/ui) recibe este JSON y lo muestra en pestañas (Colores, Tipografía, Sombras), cada una con su propio botón para copiar el código.

---

## 🚀 Stack Tecnológico

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Lenguaje:** [TypeScript](https://www.typescriptlang.org/)
- **UI:** [shadcn/ui](https://ui.shadcn.com/) (construido sobre Radix UI y Tailwind CSS)
- **Iconos:** [Lucide React](https://lucide.dev/)
- **API:** [Figma REST API](https://www.figma.com/developers/api)

---

## 🏁 Cómo Empezar (Localmente)

Puedes ejecutar una copia de `StyleBridge` en tu máquina local.

1.  **Clonar el repositorio:**

    ```bash
    git clone [https://github.com/TU_USUARIO/figma-style-bridge.git](https://github.com/TU_USUARIO/figma-style-bridge.git)
    cd figma-style-bridge
    ```

2.  **Instalar dependencias:**

    ```bash
    npm install
    ```

3.  **Obtener tu API Key de Figma:**

    - Ve a la configuración de tu cuenta de Figma.
    - En la sección "Personal access tokens", genera un nuevo token.
    - **Importante:** Este token necesita permiso de **"Read"** para el contenido de los archivos.

4.  **Crear tu archivo `.env.local`:**

    - Crea un archivo llamado `.env.local` en la raíz del proyecto.
    - Pega tu token de Figma de la siguiente manera:

    ```.env
    FIGMA_API_TOKEN="tu-figma-api-token-aqui"
    ```

5.  **Ejecutar el servidor de desarrollo:**
    ```bash
    npm run dev
    ```

¡Abre [http://localhost:3000](http://localhost:3000) en tu navegador y pruébalo!

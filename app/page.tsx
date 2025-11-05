import Form from "./components/Form";

export default async function Home() {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center p-4 bg-linear-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="w-full max-w-2xl mb-8 text-center space-y-4">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-[#F24E1E]" />
            <div className="w-2 h-2 rounded-full bg-[#FF7262]" />
            <div className="w-2 h-2 rounded-full bg-[#A259FF]" />
            <div className="w-2 h-2 rounded-full bg-[#1ABCFE]" />
            <div className="w-2 h-2 rounded-full bg-[#0ACF83]" />
          </div>
        </div>
        <h1 className="text-5xl font-bold text-white tracking-tight">
          Token
          <span className="text-transparent bg-clip-text bg-linear-to-r from-[#F24E1E] via-[#A259FF] to-[#1ABCFE]">
            Bridge
          </span>
        </h1>
        <p className="text-lg text-slate-400 max-w-xl mx-auto leading-relaxed">
          Convierte los tokens de diseño de Figma a formato JSON compatible con
          Tailwind CSS. Extrae colores, tipografía y sombras en segundos.
        </p>
      </div>
      <Form />
    </section>
  );
}

import Nav from '@/components/Nav';

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <section id="hero" className="flex min-h-screen flex-col items-center justify-center gap-6">
          <h1
            data-test="display"
            className="font-display text-5xl font-bold uppercase tracking-tight"
          >
            Those in the Know
          </h1>
          <p data-test="editorial" className="font-editorial text-xl italic text-fumaca">
            só sei que nada sei
          </p>
          <span data-test="mono" className="font-mono text-sm text-fumaca">
            conceitual luxury — rio de janeiro
          </span>
        </section>
        <section id="manifesto" className="min-h-screen" />
        <section id="drop01" className="min-h-screen" />
        <section id="clube" className="min-h-screen" />
      </main>
    </>
  );
}
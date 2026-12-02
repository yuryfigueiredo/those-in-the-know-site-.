import Nav from '@/components/Nav';
import Preloader from '@/components/Preloader';
import Hero from '@/components/Hero';
import Grain from '@/components/Grain';

export default function Home() {
  return (
    <>
      <Preloader />
      <Nav />
      <Grain />
      <main>
        <Hero />
        <section id="manifesto" className="flex min-h-screen items-center justify-center">
          <p data-test="editorial" className="font-editorial text-xl italic text-fumaca">
            só sei que nada sei
          </p>
        </section>
        <section id="drop01" className="min-h-screen" />
        <section id="clube" className="min-h-screen" />
      </main>
    </>
  );
}
import Nav from '@/components/Nav';
import Preloader from '@/components/Preloader';
import Hero from '@/components/Hero';
import Grain from '@/components/Grain';
import SmoothScroll from '@/components/SmoothScroll';
import Manifesto from '@/components/Manifesto';

export default function Home() {
  return (
    <>
      <Preloader />
      <Nav />
      <Grain />
      <SmoothScroll />
      <main>
        <Hero />
        <Manifesto />
        <section id="drop01" className="min-h-screen" />
        <section id="clube" className="min-h-screen" />
      </main>
    </>
  );
}
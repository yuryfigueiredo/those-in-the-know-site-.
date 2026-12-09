import Nav from '@/components/Nav';
import Preloader from '@/components/Preloader';
import Hero from '@/components/Hero';
import Grain from '@/components/Grain';
import SmoothScroll from '@/components/SmoothScroll';
import Manifesto from '@/components/Manifesto';
import Ticker from '@/components/Ticker';
import DropGallery from '@/components/DropGallery';
import Footer from '@/components/Footer';
import Cursor from '@/components/Cursor';

export default function Home() {
  return (
    <>
      <Preloader />
      <Nav />
      <Grain />
      <SmoothScroll />
      <Cursor />
      <main>
        <Hero />
        <Manifesto />
        <Ticker />
        <DropGallery />
        <Footer />
      </main>
    </>
  );
}
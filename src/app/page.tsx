import Nav from '@/components/Nav';
import Preloader from '@/components/Preloader';
import Hero from '@/components/Hero';
import Grain from '@/components/Grain';
import SmoothScroll from '@/components/SmoothScroll';
import Manifesto from '@/components/Manifesto';
import DropGallery from '@/components/DropGallery';
import Footer from '@/components/Footer';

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
        <DropGallery />
        <Footer />
      </main>
    </>
  );
}
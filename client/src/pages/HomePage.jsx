import { useEffect } from 'react';
import Preloader from '../components/home/Preloader.jsx';
import Hero from '../components/home/Hero.jsx';
import Journey from '../components/journey/Journey.jsx';
import { Audiences, Commitment, Faq } from '../components/home/Audiences.jsx';
import { site } from '../config/site.js';

export default function HomePage() {
  useEffect(() => {
    document.title = `${site.name} | Courier, cargo & logistics`;
  }, []);

  return (
    <>
      <Preloader />
      <Hero />
      <Journey />
      <Audiences />
      <Commitment />
      <Faq />
    </>
  );
}

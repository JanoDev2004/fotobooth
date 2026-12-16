import React from 'react';
import { useNavigate } from 'react-router-dom';
import HeroView from '../components/HeroView';
import ProcessSection from '../components/home/ProcessSection';
import PickYourVibeSection from '../components/home/PickYourVibeSection';
import LatestDropsSection from '../components/home/LatestDropsSection';
import SpotlightSection from '../components/home/SpotlightSection';
import FeaturedFeedbackSection from '../components/FeaturedFeedbackSection';
import FaqSection from '../components/home/FaqSection';
import FooterSection from '../components/home/FooterSection';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';

export default function HomePage() {
  const navigate = useNavigate();
  const { setSelectedTemplate, setStep } = usePhotoboothStore();

  const handleStartFromHero = (tpl) => {
    if (tpl) {
      setSelectedTemplate(tpl);
      setStep('camera');
      navigate('/booth');
    } else {
      navigate('/choose-layout');
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col items-center select-none overflow-x-hidden space-y-16">
      <HeroView onStart={handleStartFromHero} />
      <ProcessSection onStart={handleStartFromHero} />
      <PickYourVibeSection onStart={handleStartFromHero} />
      <LatestDropsSection />
      <SpotlightSection onStart={handleStartFromHero} />
      <FeaturedFeedbackSection />
      <FaqSection />
      <FooterSection />
    </div>
  );
}

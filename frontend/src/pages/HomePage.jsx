import React from 'react';
import { useNavigate } from 'react-router-dom';
import HeroView from '../components/HeroView';
import ProcessSection from '../components/home/ProcessSection';
import PickYourVibeSection from '../components/home/PickYourVibeSection';
import LatestDropsSection from '../components/home/LatestDropsSection';
import FeaturedFeedbackSection from '../components/FeaturedFeedbackSection';
import FaqSection from '../components/home/FaqSection';
import FooterSection from '../components/home/FooterSection';
import NewAnnouncementModal from '../components/home/NewAnnouncementModal';
import { usePhotoboothStore } from '../stores/usePhotoboothStore';

export default function HomePage() {
  const navigate = useNavigate();
  const { setSelectedTemplate, setStep, resetAllBoothDrafts } = usePhotoboothStore();

  const handleStartFromHero = (tpl) => {
    resetAllBoothDrafts();
    setStep('camera');
    if (tpl) {
      setSelectedTemplate(tpl);
      navigate('/booth');
    } else {
      navigate('/choose-layout');
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col items-center select-none overflow-x-hidden space-y-24 md:space-y-32">
      <HeroView onStart={handleStartFromHero} />
      <ProcessSection onStart={handleStartFromHero} />
      <PickYourVibeSection onStart={handleStartFromHero} />
      <LatestDropsSection />
      <FeaturedFeedbackSection />
      <FaqSection />
      <FooterSection />
      <NewAnnouncementModal />
    </div>
  );
}

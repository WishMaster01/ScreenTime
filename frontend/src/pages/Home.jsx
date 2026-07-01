import React from "react";
import HeroSection from "../components/HeroSection.jsx";
import FeaturedSection from "../components/FeaturedSection.jsx";
import TrailerSection from "../components/TrailerSection.jsx";
import RecommendationSection from "../components/RecommendationSection.jsx";

const Home = () => {
  return (
    <>
      <HeroSection />
      <FeaturedSection />
      <RecommendationSection />
      <TrailerSection />
    </>
  );
};

export default Home;

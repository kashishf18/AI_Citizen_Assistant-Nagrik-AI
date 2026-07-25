import Hero from "../components/home/Hero";
import PopularCategories from "../components/home/PopularCategories";
import PromptSuggestions from "../components/home/PromptSuggestions";
import Footer from "../components/home/Footer";

export default function Home() {
  return (
    <div className="min-h-full flex flex-col">
      <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6">
        <Hero />
        <PromptSuggestions />
        <PopularCategories />
      </div>
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 mt-12">
        <Footer />
      </div>
    </div>
  );
}

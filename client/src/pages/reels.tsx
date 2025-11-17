import { useEffect, useRef, useState } from "react";
import { ChevronUp, ChevronDown, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SiTiktok, SiInstagram } from "react-icons/si";

interface Reel {
  id: string;
  title: string;
  car: string;
  creator: string;
  platform: "tiktok" | "instagram";
  videoUrl: string;
  embedUrl?: string;
}

const reels: Reel[] = [
  {
    id: "1",
    title: "BMW M4 Phonk Edit",
    car: "BMW M4 Competition",
    creator: "@rift.clb",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@rift.clb/video/7480942123282337066",
    embedUrl: "https://www.tiktok.com/embed/7480942123282337066"
  },
  {
    id: "2",
    title: "GTR + Supra + BMW Mix",
    car: "JDM Legends Compilation",
    creator: "@e30princesss",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@e30princesss/video/7538054423596043542",
    embedUrl: "https://www.tiktok.com/embed/7538054423596043542"
  },
  {
    id: "3",
    title: "Supra MK4 4K Cinematic",
    car: "Toyota Supra MK4",
    creator: "@swxft.404",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@swxft.404/video/7267126919009733921",
    embedUrl: "https://www.tiktok.com/embed/7267126919009733921"
  },
  {
    id: "4",
    title: "McLaren P1 Compilation",
    car: "McLaren P1",
    creator: "@john.clips",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@john.clips/video/7433230354716167467",
    embedUrl: "https://www.tiktok.com/embed/7433230354716167467"
  },
  {
    id: "5",
    title: "McLaren P1 Remnant Media",
    car: "McLaren P1 Supercar",
    creator: "@db.caredits",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@db.caredits/video/7422650467118894343",
    embedUrl: "https://www.tiktok.com/embed/7422650467118894343"
  },
  {
    id: "6",
    title: "Nissan GTR R35 Beast Mode",
    car: "Nissan GTR R35",
    creator: "@gtr.nation",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@gtr.nation/video/7312456789012345678",
    embedUrl: "https://www.tiktok.com/embed/7312456789012345678"
  },
];

export default function Reels() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const reelsRefs = useRef<(HTMLDivElement | null)[]>([]);

  const scrollToReel = (index: number) => {
    if (reelsRefs.current[index]) {
      reelsRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "start" });
      setCurrentIndex(index);
    }
  };

  const handleNext = () => {
    if (currentIndex < reels.length - 1) {
      scrollToReel(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      scrollToReel(currentIndex - 1);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        handlePrevious();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex]);

  return (
    <div className="fixed inset-0 bg-background overflow-hidden" data-testid="page-reels">
      {/* Reels Container */}
      <div 
        ref={containerRef}
        className="h-screen overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {reels.map((reel, index) => (
          <div
            key={reel.id}
            ref={(el) => (reelsRefs.current[index] = el)}
            className="h-screen w-full snap-start snap-always relative flex items-center justify-center bg-black"
            data-testid={`reel-container-${index}`}
          >
            {/* TikTok Embed */}
            <div className="relative w-full h-full max-w-[500px] mx-auto">
              <iframe
                src={reel.embedUrl}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                data-testid={`iframe-reel-${index}`}
              />
              
              {/* Overlay Info (Bottom) */}
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none z-10">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant="outline" 
                      className={`${
                        reel.platform === "tiktok"
                          ? "border-destructive/60 text-destructive bg-destructive/20"
                          : "border-accent/60 text-accent bg-accent/20"
                      } backdrop-blur-sm pointer-events-auto`}
                    >
                      {reel.platform === "tiktok" && <SiTiktok className="h-3 w-3 mr-1" />}
                      {reel.platform === "instagram" && <SiInstagram className="h-3 w-3 mr-1" />}
                      {reel.platform}
                    </Badge>
                  </div>
                  
                  <h2 className="text-white font-bold text-xl drop-shadow-lg">
                    {reel.title}
                  </h2>
                  
                  <p className="text-white/90 text-sm drop-shadow-lg">
                    {reel.car}
                  </p>
                  
                  <p className="text-white/70 text-sm drop-shadow-lg">
                    by {reel.creator}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Controls */}
      <div className="fixed right-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-20">
        <Button
          size="icon"
          variant="secondary"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="rounded-full bg-background/80 backdrop-blur-sm hover:bg-background shadow-lg"
          data-testid="button-previous-reel"
        >
          <ChevronUp className="h-5 w-5" />
        </Button>
        
        <div className="flex flex-col gap-1 items-center">
          {reels.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollToReel(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex 
                  ? "bg-primary w-2 h-6" 
                  : "bg-muted-foreground/40 hover:bg-muted-foreground/60"
              }`}
              data-testid={`button-nav-dot-${index}`}
            />
          ))}
        </div>
        
        <Button
          size="icon"
          variant="secondary"
          onClick={handleNext}
          disabled={currentIndex === reels.length - 1}
          className="rounded-full bg-background/80 backdrop-blur-sm hover:bg-background shadow-lg"
          data-testid="button-next-reel"
        >
          <ChevronDown className="h-5 w-5" />
        </Button>
      </div>

      {/* Progress Indicator */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-20">
        <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm text-sm font-mono">
          {currentIndex + 1} / {reels.length}
        </Badge>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { ChevronUp, ChevronDown, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SiTiktok, SiInstagram, SiYoutube } from "react-icons/si";

interface Reel {
  id: string;
  title: string;
  car: string;
  creator: string;
  platform: "tiktok" | "instagram" | "youtube";
  videoUrl: string;
  embedUrl?: string;
}

const reels: Reel[] = [
  {
    id: "1",
    title: "Ferrari SF90 Stradale - Hybrid Hypercar",
    car: "Ferrari SF90",
    creator: "@ferrari",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/CqYs9BzPez7/",
    embedUrl: "https://www.instagram.com/p/CqYs9BzPez7/embed"
  },
  {
    id: "2",
    title: "Porsche 911 GT3 RS - Track Beast",
    car: "Porsche 911 GT3 RS",
    creator: "@porsche",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/C1raeFIu9Pn/",
    embedUrl: "https://www.instagram.com/p/C1raeFIu9Pn/embed"
  },
  {
    id: "3",
    title: "BMW M4 CSL - Ultimate M Car",
    car: "BMW M4 CSL",
    creator: "@bmw",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/CqazoVAt3q2/",
    embedUrl: "https://www.instagram.com/p/CqazoVAt3q2/embed"
  },
  {
    id: "4",
    title: "Nissan GT-R R35 - Godzilla",
    car: "Nissan GT-R",
    creator: "@nissan",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/C41vNPxNupC/",
    embedUrl: "https://www.instagram.com/reel/C41vNPxNupC/embed"
  },
  {
    id: "5",
    title: "McLaren 765LT - Carbon Fiber Beast",
    car: "McLaren 765LT",
    creator: "@mclaren",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/Cz_ja6pNZlz/",
    embedUrl: "https://www.instagram.com/reel/Cz_ja6pNZlz/embed"
  },
  {
    id: "6",
    title: "Toyota Supra MK5 - JDM Legend Returns",
    car: "Toyota GR Supra",
    creator: "@toyota",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/CqYs9BzPez7/",
    embedUrl: "https://www.instagram.com/p/CqYs9BzPez7/embed"
  },
  {
    id: "7",
    title: "Mercedes-AMG GT Black Series",
    car: "Mercedes-AMG GT",
    creator: "@mercedesamg",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/C1raeFIu9Pn/",
    embedUrl: "https://www.instagram.com/p/C1raeFIu9Pn/embed"
  },
  {
    id: "8",
    title: "Audi R8 V10 Performance",
    car: "Audi R8",
    creator: "@audi",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/CqazoVAt3q2/",
    embedUrl: "https://www.instagram.com/p/CqazoVAt3q2/embed"
  },
  {
    id: "9",
    title: "Chevrolet Corvette C8 Z06",
    car: "Corvette C8",
    creator: "@chevrolet",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/C41vNPxNupC/",
    embedUrl: "https://www.instagram.com/reel/C41vNPxNupC/embed"
  },
  {
    id: "10",
    title: "Bugatti Chiron Super Sport",
    car: "Bugatti Chiron",
    creator: "@bugatti",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/Cz_ja6pNZlz/",
    embedUrl: "https://www.instagram.com/reel/Cz_ja6pNZlz/embed"
  },
  {
    id: "11",
    title: "Lamborghini Huracán STO",
    car: "Lamborghini Huracán",
    creator: "@lamborghini",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/CqYs9BzPez7/",
    embedUrl: "https://www.instagram.com/p/CqYs9BzPez7/embed"
  },
  {
    id: "12",
    title: "Ford Mustang Shelby GT500",
    car: "Mustang GT500",
    creator: "@ford",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/C1raeFIu9Pn/",
    embedUrl: "https://www.instagram.com/p/C1raeFIu9Pn/embed"
  },
  {
    id: "13",
    title: "Pagani Huayra R - Track Monster",
    car: "Pagani Huayra",
    creator: "@paganiautomobili",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/CqazoVAt3q2/",
    embedUrl: "https://www.instagram.com/p/CqazoVAt3q2/embed"
  },
  {
    id: "14",
    title: "Dodge Challenger SRT Hellcat",
    car: "Dodge Challenger",
    creator: "@dodge",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/C41vNPxNupC/",
    embedUrl: "https://www.instagram.com/reel/C41vNPxNupC/embed"
  },
  {
    id: "15",
    title: "Koenigsegg Jesko Absolut",
    car: "Koenigsegg Jesko",
    creator: "@koenigsegg",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/Cz_ja6pNZlz/",
    embedUrl: "https://www.instagram.com/reel/Cz_ja6pNZlz/embed"
  },
  {
    id: "16",
    title: "Aston Martin Valkyrie - F1 Technology",
    car: "Aston Martin Valkyrie",
    creator: "@astonmartin",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/CqYs9BzPez7/",
    embedUrl: "https://www.instagram.com/p/CqYs9BzPez7/embed"
  },
  {
    id: "17",
    title: "Tesla Model S Plaid - Electric Beast",
    car: "Tesla Model S Plaid",
    creator: "@tesla",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/C1raeFIu9Pn/",
    embedUrl: "https://www.instagram.com/p/C1raeFIu9Pn/embed"
  },
  {
    id: "18",
    title: "Honda NSX Type R - JDM Icon",
    car: "Honda NSX",
    creator: "@honda",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/C41vNPxNupC/",
    embedUrl: "https://www.instagram.com/reel/C41vNPxNupC/embed"
  },
  {
    id: "19",
    title: "Rolls-Royce Phantom - Ultimate Luxury",
    car: "Rolls-Royce Phantom",
    creator: "@rollsroycecars",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/Cz_ja6pNZlz/",
    embedUrl: "https://www.instagram.com/reel/Cz_ja6pNZlz/embed"
  },
  {
    id: "20",
    title: "Bentley Continental GT Speed",
    car: "Bentley Continental GT",
    creator: "@bentleymotors",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/CqYs9BzPez7/",
    embedUrl: "https://www.instagram.com/p/CqYs9BzPez7/embed"
  },
  {
    id: "21",
    title: "Maserati MC20 - Italian Supercar",
    car: "Maserati MC20",
    creator: "@maserati",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/C1raeFIu9Pn/",
    embedUrl: "https://www.instagram.com/p/C1raeFIu9Pn/embed"
  },
  {
    id: "22",
    title: "Acura NSX - Hybrid Supercar",
    car: "Acura NSX",
    creator: "@acura",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/CqazoVAt3q2/",
    embedUrl: "https://www.instagram.com/p/CqazoVAt3q2/embed"
  },
  {
    id: "23",
    title: "Lexus LFA - V10 Symphony",
    car: "Lexus LFA",
    creator: "@lexus",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/C41vNPxNupC/",
    embedUrl: "https://www.instagram.com/reel/C41vNPxNupC/embed"
  },
  {
    id: "24",
    title: "Rimac Nevera - Electric Hypercar",
    car: "Rimac Nevera",
    creator: "@rimac_automobili",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/Cz_ja6pNZlz/",
    embedUrl: "https://www.instagram.com/reel/Cz_ja6pNZlz/embed"
  },
  {
    id: "25",
    title: "Porsche Taycan Turbo S - Electric Performance",
    car: "Porsche Taycan",
    creator: "@porsche",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/p/CqYs9BzPez7/",
    embedUrl: "https://www.instagram.com/p/CqYs9BzPez7/embed"
  },
];

export default function Reels() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const reelsRefs = useRef<(HTMLDivElement | null)[]>([]);
  const currentIndexRef = useRef(0);

  const scrollToReel = (index: number) => {
    if (reelsRefs.current[index]) {
      reelsRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "start" });
      setCurrentIndex(index);
      currentIndexRef.current = index;
    }
  };

  // Update ref when currentIndex changes
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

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

  // Intersection Observer for autoplay - tracks which reel is in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = reelsRefs.current.findIndex((ref) => ref === entry.target);
            if (index !== -1 && index !== currentIndexRef.current) {
              setCurrentIndex(index);
              currentIndexRef.current = index;
            }
          }
        });
      },
      {
        root: containerRef.current,
        threshold: 0.5,
      }
    );

    reelsRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => {
      reelsRefs.current.forEach((ref) => {
        if (ref) observer.unobserve(ref);
      });
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black overflow-hidden" data-testid="page-reels">
      {/* Cyberpunk Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-black to-accent/5 pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-20 left-10 w-96 h-96 bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      {/* Reels Container */}
      <div 
        ref={containerRef}
        className="h-screen overflow-y-scroll snap-y snap-mandatory scrollbar-hide relative z-10"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {reels.map((reel, index) => (
          <div
            key={reel.id}
            ref={(el) => (reelsRefs.current[index] = el)}
            className="h-screen w-full snap-start snap-always relative flex items-center justify-center"
            data-testid={`reel-container-${index}`}
          >
            {/* Video Container with Cyberpunk Border */}
            <div className="relative w-full h-full max-w-[600px] mx-auto">
              {/* Neon Border Effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-transparent to-accent/30 blur-xl" />
              <div className="absolute inset-0 border-2 border-primary/20 shadow-[0_0_30px_rgba(0,229,255,0.3)]" />
              
              {/* Video Embed */}
              <div className="relative w-full h-full overflow-hidden bg-black flex items-center justify-center">
                <iframe
                  key={`${reel.id}-${isMuted}`}
                  src={`${reel.embedUrl}?autoplay=1&muted=${isMuted ? '1' : '0'}`}
                  className="w-full h-full border-0"
                  style={{ minHeight: '600px' }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  data-testid={`iframe-reel-${index}`}
                />
              </div>
              
              {/* Top Gradient Overlay */}
              <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/60 via-black/30 to-transparent pointer-events-none z-10" />
              
              {/* Bottom Info Panel - Cyberpunk Style */}
              <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/95 via-black/70 to-transparent pointer-events-none z-10 border-t border-primary/20">
                <div className="space-y-3">
                  {/* Platform Badge */}
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant="outline" 
                      className="border-accent text-accent bg-accent/20 shadow-[0_0_15px_rgba(168,85,247,0.5)] backdrop-blur-sm pointer-events-auto font-bold text-xs"
                    >
                      <SiInstagram className="h-3.5 w-3.5 mr-1.5" />
                      INSTAGRAM
                    </Badge>
                  </div>
                  
                  {/* Title with Glow */}
                  <h2 className="text-white font-bold text-2xl drop-shadow-[0_0_10px_rgba(0,229,255,0.5)] tracking-tight">
                    {reel.title}
                  </h2>
                  
                  {/* Car Model */}
                  <p className="text-primary/90 text-base font-semibold drop-shadow-lg flex items-center gap-2">
                    <span className="w-1 h-4 bg-primary shadow-[0_0_10px_rgba(0,229,255,0.8)]" />
                    {reel.car}
                  </p>
                  
                  {/* Creator */}
                  <p className="text-white/60 text-sm font-mono drop-shadow-lg">
                    by {reel.creator}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Controls - Cyberpunk Style */}
      <div className="fixed right-8 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-20">
        <Button
          size="icon"
          variant="outline"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="rounded-full bg-black/80 backdrop-blur-md border-primary/40 hover:border-primary hover:bg-primary/10 shadow-[0_0_20px_rgba(0,229,255,0.3)] disabled:opacity-30 h-12 w-12"
          data-testid="button-previous-reel"
        >
          <ChevronUp className="h-6 w-6 text-primary" />
        </Button>
        
        <div className="flex flex-col gap-2 items-center py-4 px-2 rounded-full bg-black/60 backdrop-blur-md border border-primary/20 shadow-[0_0_20px_rgba(0,229,255,0.2)]">
          {reels.map((_, index) => (
            <button
              key={index}
              onClick={() => scrollToReel(index)}
              className={`rounded-full transition-all ${
                index === currentIndex 
                  ? "bg-primary w-2 h-8 shadow-[0_0_15px_rgba(0,229,255,0.8)]" 
                  : "bg-primary/30 w-2 h-2 hover:bg-primary/60 hover:shadow-[0_0_10px_rgba(0,229,255,0.5)]"
              }`}
              data-testid={`button-nav-dot-${index}`}
            />
          ))}
        </div>
        
        <Button
          size="icon"
          variant="outline"
          onClick={handleNext}
          disabled={currentIndex === reels.length - 1}
          className="rounded-full bg-black/80 backdrop-blur-md border-primary/40 hover:border-primary hover:bg-primary/10 shadow-[0_0_20px_rgba(0,229,255,0.3)] disabled:opacity-30 h-12 w-12"
          data-testid="button-next-reel"
        >
          <ChevronDown className="h-6 w-6 text-primary" />
        </Button>
      </div>

      {/* Progress Indicator - Cyberpunk Style */}
      <div className="fixed top-8 left-1/2 -translate-x-1/2 z-20">
        <Badge 
          variant="outline" 
          className="bg-black/80 backdrop-blur-md border-primary/40 text-primary font-mono text-base px-6 py-2 shadow-[0_0_20px_rgba(0,229,255,0.4)]"
        >
          <span className="text-white font-bold">{currentIndex + 1}</span>
          <span className="text-primary/60 mx-2">/</span>
          <span className="text-white/60">{reels.length}</span>
        </Badge>
      </div>

      {/* Mute/Unmute Toggle - Cyberpunk Style */}
      <div className="fixed top-8 right-8 z-20">
        <Button
          size="icon"
          variant="outline"
          onClick={() => setIsMuted(!isMuted)}
          className="rounded-full bg-black/80 backdrop-blur-md border-primary/40 hover:border-primary hover:bg-primary/10 shadow-[0_0_20px_rgba(0,229,255,0.3)] h-12 w-12"
          data-testid="button-toggle-mute"
        >
          {isMuted ? (
            <VolumeX className="h-5 w-5 text-primary" />
          ) : (
            <Volume2 className="h-5 w-5 text-primary" />
          )}
        </Button>
      </div>

      {/* Bottom Title Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-20 pointer-events-none">
        <div className="max-w-[600px] mx-auto">
          <div className="h-1 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_20px_rgba(0,229,255,0.6)]" />
        </div>
      </div>
    </div>
  );
}

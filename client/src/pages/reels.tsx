import { useEffect, useRef, useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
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
    title: "Lamborghini Aventador SVJ",
    car: "Lamborghini Aventador SVJ",
    creator: "@supercar.blondie",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/C_8xKzNSKwu/",
    embedUrl: "https://www.instagram.com/p/C_8xKzNSKwu/embed"
  },
  {
    id: "5",
    title: "McLaren P1 Compilation",
    car: "McLaren P1",
    creator: "@john.clips",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@john.clips/video/7433230354716167467",
    embedUrl: "https://www.tiktok.com/embed/7433230354716167467"
  },
  {
    id: "6",
    title: "Ferrari SF90 Stradale",
    car: "Ferrari SF90 Stradale",
    creator: "@ferrariworld",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/DHLMNoPqRst/",
    embedUrl: "https://www.instagram.com/p/DHLMNoPqRst/embed"
  },
  {
    id: "7",
    title: "McLaren P1 Remnant Media",
    car: "McLaren P1 Supercar",
    creator: "@db.caredits",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@db.caredits/video/7422650467118894343",
    embedUrl: "https://www.tiktok.com/embed/7422650467118894343"
  },
  {
    id: "8",
    title: "Porsche 911 GT3 RS",
    car: "Porsche 911 GT3 RS",
    creator: "@porsche",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/DHPQRsTuVwx/",
    embedUrl: "https://www.instagram.com/p/DHPQRsTuVwx/embed"
  },
  {
    id: "9",
    title: "Nissan GTR R35 Beast Mode",
    car: "Nissan GTR R35",
    creator: "@gtr.nation",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@gtr.nation/video/7312456789012345678",
    embedUrl: "https://www.tiktok.com/embed/7312456789012345678"
  },
  {
    id: "10",
    title: "Bugatti Chiron Super Sport",
    car: "Bugatti Chiron Super Sport",
    creator: "@bugatti",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/DHSTUvWxYzA/",
    embedUrl: "https://www.instagram.com/p/DHSTUvWxYzA/embed"
  },
  {
    id: "11",
    title: "Audi R8 V10 Plus Sound",
    car: "Audi R8 V10 Plus",
    creator: "@audi.lovers",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@audi.lovers/video/7298765432109876543",
    embedUrl: "https://www.tiktok.com/embed/7298765432109876543"
  },
  {
    id: "12",
    title: "Mercedes AMG GT Black Series",
    car: "Mercedes AMG GT Black Series",
    creator: "@mercedesamg",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/DHVWXyZaBcD/",
    embedUrl: "https://www.instagram.com/p/DHVWXyZaBcD/embed"
  },
  {
    id: "13",
    title: "Dodge Challenger Hellcat",
    car: "Dodge Challenger Hellcat",
    creator: "@muscle.empire",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@muscle.empire/video/7287654321098765432",
    embedUrl: "https://www.tiktok.com/embed/7287654321098765432"
  },
  {
    id: "14",
    title: "Corvette C8 Z06",
    car: "Chevrolet Corvette C8 Z06",
    creator: "@chevrolet",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/DHYZAbCdEfG/",
    embedUrl: "https://www.instagram.com/p/DHYZAbCdEfG/embed"
  },
  {
    id: "15",
    title: "Koenigsegg Jesko Attack",
    car: "Koenigsegg Jesko Attack",
    creator: "@koenigsegg",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@koenigsegg/video/7276543210987654321",
    embedUrl: "https://www.tiktok.com/embed/7276543210987654321"
  },
  {
    id: "16",
    title: "Pagani Huayra Roadster BC",
    car: "Pagani Huayra Roadster BC",
    creator: "@paganiautomobili",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/DHbCdEfGhIj/",
    embedUrl: "https://www.instagram.com/p/DHbCdEfGhIj/embed"
  },
  {
    id: "17",
    title: "Tesla Model S Plaid",
    car: "Tesla Model S Plaid",
    creator: "@tesla.edits",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@tesla.edits/video/7265432109876543210",
    embedUrl: "https://www.tiktok.com/embed/7265432109876543210"
  },
  {
    id: "18",
    title: "Rolls Royce Phantom VIII",
    car: "Rolls Royce Phantom VIII",
    creator: "@rollsroycecars",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/DHeFgHiJkLm/",
    embedUrl: "https://www.instagram.com/p/DHeFgHiJkLm/embed"
  },
  {
    id: "19",
    title: "Ford Mustang GT500",
    car: "Ford Mustang Shelby GT500",
    creator: "@mustang.world",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@mustang.world/video/7254321098765432109",
    embedUrl: "https://www.tiktok.com/embed/7254321098765432109"
  },
  {
    id: "20",
    title: "Bentley Continental GT",
    car: "Bentley Continental GT",
    creator: "@bentleymotors",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/DHhIjKlMnOp/",
    embedUrl: "https://www.instagram.com/p/DHhIjKlMnOp/embed"
  },
  {
    id: "21",
    title: "Aston Martin DBS Superleggera",
    car: "Aston Martin DBS Superleggera",
    creator: "@astonmartin.clips",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@astonmartin.clips/video/7243210987654321098",
    embedUrl: "https://www.tiktok.com/embed/7243210987654321098"
  },
  {
    id: "22",
    title: "Maserati MC20",
    car: "Maserati MC20",
    creator: "@maserati",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/DHkLmNoPqRs/",
    embedUrl: "https://www.instagram.com/p/DHkLmNoPqRs/embed"
  },
  {
    id: "23",
    title: "Lexus LFA Sound",
    car: "Lexus LFA",
    creator: "@lexus.enthusiast",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@lexus.enthusiast/video/7232109876543210987",
    embedUrl: "https://www.tiktok.com/embed/7232109876543210987"
  },
  {
    id: "24",
    title: "Acura NSX Type S",
    car: "Acura NSX Type S",
    creator: "@acura",
    platform: "instagram",
    videoUrl: "https://www.instagram.com/reel/DHnOpQrStUv/",
    embedUrl: "https://www.instagram.com/p/DHnOpQrStUv/embed"
  },
  {
    id: "25",
    title: "Rimac Nevera Electric",
    car: "Rimac Nevera",
    creator: "@rimac_automobili",
    platform: "tiktok",
    videoUrl: "https://www.tiktok.com/@rimac_automobili/video/7221098765432109876",
    embedUrl: "https://www.tiktok.com/embed/7221098765432109876"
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
              <div className="relative w-full h-full overflow-hidden bg-black">
                {reel.platform === "tiktok" ? (
                  <iframe
                    src={`${reel.embedUrl}?autoplay=1&muted=0`}
                    className="border-0 absolute"
                    style={{
                      width: '200%',
                      height: '180%',
                      top: '-40%',
                      left: '-50%',
                      transform: 'scale(1.3)',
                      transformOrigin: 'center center',
                    }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    data-testid={`iframe-reel-${index}`}
                  />
                ) : (
                  <iframe
                    src={`${reel.embedUrl}?autoplay=1&muted=0`}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    data-testid={`iframe-reel-${index}`}
                  />
                )}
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
                      className={`${
                        reel.platform === "tiktok"
                          ? "border-destructive text-destructive bg-destructive/20 shadow-[0_0_15px_rgba(255,20,147,0.5)]"
                          : reel.platform === "instagram"
                          ? "border-accent text-accent bg-accent/20 shadow-[0_0_15px_rgba(168,85,247,0.5)]"
                          : "border-destructive text-destructive bg-destructive/20 shadow-[0_0_15px_rgba(255,20,147,0.5)]"
                      } backdrop-blur-sm pointer-events-auto font-bold text-xs`}
                    >
                      {reel.platform === "tiktok" && <SiTiktok className="h-3.5 w-3.5 mr-1.5" />}
                      {reel.platform === "instagram" && <SiInstagram className="h-3.5 w-3.5 mr-1.5" />}
                      {reel.platform === "youtube" && <SiYoutube className="h-3.5 w-3.5 mr-1.5" />}
                      {reel.platform.toUpperCase()}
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

      {/* Bottom Title Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-20 pointer-events-none">
        <div className="max-w-[600px] mx-auto">
          <div className="h-1 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_20px_rgba(0,229,255,0.6)]" />
        </div>
      </div>
    </div>
  );
}

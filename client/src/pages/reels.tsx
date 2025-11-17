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
            {/* Video Embed - Fullscreen */}
            <div className="relative w-full h-full">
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
                          : reel.platform === "instagram"
                          ? "border-accent/60 text-accent bg-accent/20"
                          : "border-destructive/60 text-destructive bg-destructive/20"
                      } backdrop-blur-sm pointer-events-auto`}
                    >
                      {reel.platform === "tiktok" && <SiTiktok className="h-3 w-3 mr-1" />}
                      {reel.platform === "instagram" && <SiInstagram className="h-3 w-3 mr-1" />}
                      {reel.platform === "youtube" && <SiYoutube className="h-3 w-3 mr-1" />}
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

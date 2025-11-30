import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

interface AddressPrediction {
  description: string;
  place_id: string;
}

interface AddressComponents {
  address: string;
  city: string;
  state: string;
  zip: string;
  latitude: string;
  longitude: string;
}

interface AddressAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onAddressSelect: (components: AddressComponents) => void;
  placeholder?: string;
  className?: string;
  testId?: string;
}

export function AddressAutocomplete({
  value,
  onChange,
  onAddressSelect,
  placeholder = "123 Main Street",
  className = "",
  testId = "input-address",
}: AddressAutocompleteProps) {
  const [predictions, setPredictions] = useState<AddressPrediction[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const sessionTokenRef = useRef<string>(crypto.randomUUID());
  const debounceTimerRef = useRef<NodeJS.Timeout>();

  // Handle input change with debouncing (300ms as per requirements)
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    onChange(inputValue);

    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!inputValue.trim()) {
      setPredictions([]);
      setShowDropdown(false);
      return;
    }

    // Debounce API call by 300ms
    debounceTimerRef.current = setTimeout(() => {
      getPlacePredictions(inputValue);
    }, 300);
  };

  // Get place predictions from backend API
  const getPlacePredictions = async (input: string) => {
    if (!input.trim()) {
      setPredictions([]);
      return;
    }

    setLoading(true);
    try {
      const sessionToken = sessionTokenRef.current;
      const response = await fetch(`/api/places/autocomplete?input=${encodeURIComponent(input)}&session_token=${encodeURIComponent(sessionToken)}`);

      if (!response.ok) {
        const errorData = await response.json();
        console.error("API error:", errorData);
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      
      const predictions = (data.predictions || []).map((p: any) => ({
        description: p.description,
        place_id: p.place_id,
      }));

      setPredictions(predictions);
      setShowDropdown(predictions.length > 0);
    } catch (error) {
      console.error("Error fetching place predictions:", error);
      setPredictions([]);
    } finally {
      setLoading(false);
    }
  };

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Get place details and extract address components
  const handleSelectPrediction = async (prediction: AddressPrediction) => {
    try {
      const sessionToken = sessionTokenRef.current;
      const response = await fetch(`/api/places/details?place_id=${prediction.place_id}&session_token=${encodeURIComponent(sessionToken)}`);

      if (!response.ok) {
        const errorData = await response.text();
        console.error("Details API error:", errorData);
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const place = data.result;

      // Extract address components
      const addressComponents = extractAddressComponents(place);
      onChange(addressComponents.address);
      setPredictions([]);
      setShowDropdown(false);

      // Reset session token after selection
      sessionTokenRef.current = crypto.randomUUID();

      // Call the callback to update form fields
      onAddressSelect(addressComponents);
    } catch (error) {
      console.error("Error fetching place details:", error);
    }
  };

  // Extract address components from Google Place details
  const extractAddressComponents = (place: any) => {
    const components = place.address_components || [];
    const geometry = place.geometry || {};
    const formatted = place.formatted_address || "";

    let address = "";
    let city = "";
    let state = "";
    let zip = "";

    components.forEach((component: any) => {
      const types = component.types || [];
      const longName = component.long_name;
      const shortName = component.short_name;

      if (types.includes("street_number")) {
        address = longName + " ";
      } else if (types.includes("route")) {
        address += longName;
      } else if (types.includes("locality")) {
        city = longName;
      } else if (types.includes("administrative_area_level_1")) {
        state = shortName;
      } else if (types.includes("postal_code")) {
        zip = longName;
      }
    });

    // Fallback to formatted address if street address not found
    if (!address.trim()) {
      address = formatted.split(",")[0];
    }

    return {
      address: address.trim(),
      city,
      state,
      zip,
      latitude: geometry.location?.lat?.toString() || "",
      longitude: geometry.location?.lng?.toString() || "",
    };
  };

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        if (inputRef.current && !inputRef.current.contains(event.target as Node)) {
          setShowDropdown(false);
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative w-full">
      <Input
        ref={inputRef}
        value={value}
        onChange={handleInputChange}
        onFocus={() => value && predictions.length > 0 && setShowDropdown(true)}
        placeholder={placeholder}
        autoComplete="off"
        className={`bg-background/50 border-primary/20 focus:border-primary/50 ${className}`}
        data-testid={testId}
      />

      {showDropdown && predictions.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 z-50 mt-1 bg-card/95 backdrop-blur border border-primary/30 rounded-md shadow-lg max-h-64 overflow-y-auto"
        >
          {predictions.map((prediction) => (
            <button
              key={prediction.place_id}
              onClick={() => handleSelectPrediction(prediction)}
              className="w-full text-left px-4 py-3 hover:bg-primary/20 border-b border-primary/10 last:border-b-0 transition-colors text-sm"
              type="button"
              data-testid={`button-address-suggestion-${prediction.place_id}`}
            >
              <div className="font-medium text-foreground">{prediction.description}</div>
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
          Loading...
        </div>
      )}
    </div>
  );
}

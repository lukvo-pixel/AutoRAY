import { useQuery } from "@tanstack/react-query";

export function useMechanicStatus() {
  return useQuery({
    queryKey: ["/api/mechanic/check"],
    queryFn: async () => {
      const response = await fetch("/api/mechanic/check");
      if (!response.ok) throw new Error("Failed to check mechanic status");
      return response.json();
    },
  });
}

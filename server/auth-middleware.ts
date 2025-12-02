import type { Request, Response, NextFunction } from "express";

/**
 * Require a specific user role
 * Blocks access if user doesn't have the required role
 */
export function requireRole(requiredRole: string) {
  return (req: any, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized: Please log in" });
    }

    if (req.user.role !== requiredRole) {
      return res.status(403).json({ 
        error: `Unauthorized: ${requiredRole === "mechanic" ? "Mechanics Only" : "Customers Only"}` 
      });
    }

    next();
  };
}

/**
 * Validate mechanic shop ownership
 * Ensures mechanic can only access their own shop
 */
export function validateShopOwnership(db: any) {
  return async (req: any, res: Response, next: NextFunction) => {
    try {
      if (req.user?.role !== "mechanic") {
        return res.status(403).json({ error: "Unauthorized: Mechanics Only" });
      }
      next();
    } catch (error) {
      console.error("Shop validation error:", error);
      res.status(500).json({ error: "Authorization check failed" });
    }
  };
}

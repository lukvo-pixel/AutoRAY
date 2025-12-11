import { Storage, File } from "@google-cloud/storage";
import { Response } from "express";
import { randomUUID } from "crypto";
import type { ObjectAclPolicy } from "./objectAcl";
import {
  ObjectPermission,
  canAccessObject as canAccessObjectAcl,
  getObjectAclPolicy as getObjectAclPolicyAcl,
  setObjectAclPolicy as setObjectAclPolicyAcl,
} from "./objectAcl";

// Initialize Google Cloud Storage client
// For local/non-Replit environments, uses GOOGLE_APPLICATION_CREDENTIALS or explicit config
let storageClient: Storage;

function getStorageClient(): Storage {
  if (!storageClient) {
    if (process.env.GCS_SERVICE_ACCOUNT_KEY) {
      // Parse JSON credentials from environment variable
      const credentials = JSON.parse(process.env.GCS_SERVICE_ACCOUNT_KEY);
      storageClient = new Storage({
        credentials,
        projectId: credentials.project_id,
      });
    } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      // Use file-based credentials
      storageClient = new Storage();
    } else {
      // Fallback to default credentials (works in GCP environments)
      storageClient = new Storage();
    }
  }
  return storageClient;
}

export const objectStorageClient = {
  bucket: (name: string) => getStorageClient().bucket(name),
};

export class ObjectNotFoundError extends Error {
  constructor() {
    super("Object not found");
    this.name = "ObjectNotFoundError";
    Object.setPrototypeOf(this, ObjectNotFoundError.prototype);
  }
}

export class ObjectStorageService {
  constructor() {}

  getPublicObjectSearchPaths(): Array<string> {
    const pathsStr = process.env.PUBLIC_OBJECT_SEARCH_PATHS || "";
    const paths = Array.from(
      new Set(
        pathsStr
          .split(",")
          .map((path) => path.trim())
          .filter((path) => path.length > 0)
      )
    );
    if (paths.length === 0) {
      console.warn(
        "PUBLIC_OBJECT_SEARCH_PATHS not set. Object storage features may not work."
      );
      return [];
    }
    return paths;
  }

  getPrivateObjectDir(): string {
    const dir = process.env.PRIVATE_OBJECT_DIR || "";
    if (!dir) {
      console.warn(
        "PRIVATE_OBJECT_DIR not set. Private object storage features may not work."
      );
    }
    return dir;
  }

  private normalizePrivateObjectDir(privateObjectDir: string): string {
    let normalized = privateObjectDir;
    
    if (normalized.startsWith("/objects/")) {
      normalized = normalized.slice("/objects/".length);
    }
    
    if (normalized.startsWith("/")) {
      normalized = normalized.slice(1);
    }
    
    if (normalized.endsWith("/")) {
      normalized = normalized.slice(0, -1);
    }
    
    return normalized;
  }

  async searchPublicObject(filePath: string): Promise<File | null> {
    const searchPaths = this.getPublicObjectSearchPaths();
    if (searchPaths.length === 0) return null;
    
    for (const searchPath of searchPaths) {
      const fullPath = `${searchPath}/${filePath}`;
      const { bucketName, objectName } = parseObjectPath(fullPath);
      const bucket = getStorageClient().bucket(bucketName);
      const file = bucket.file(objectName);
      const [exists] = await file.exists();
      if (exists) {
        return file;
      }
    }
    return null;
  }

  async getPublicObjectUrl(filePath: string): Promise<string | null> {
    const file = await this.searchPublicObject(filePath);
    if (!file) return null;
    return file.publicUrl();
  }

  async streamPublicObject(filePath: string, res: Response): Promise<void> {
    const file = await this.searchPublicObject(filePath);
    if (!file) {
      throw new ObjectNotFoundError();
    }

    const [metadata] = await file.getMetadata();
    if (metadata.contentType) {
      res.setHeader("Content-Type", metadata.contentType);
    }
    if (metadata.size) {
      res.setHeader("Content-Length", metadata.size.toString());
    }

    file.createReadStream().pipe(res);
  }

  async uploadPrivateObject(
    userId: string,
    fileName: string,
    buffer: Buffer,
    contentType: string
  ): Promise<string> {
    const privateDir = this.getPrivateObjectDir();
    if (!privateDir) {
      throw new Error("Private object storage not configured");
    }
    
    const normalizedDir = this.normalizePrivateObjectDir(privateDir);
    const uniqueFileName = `${randomUUID()}-${fileName}`;
    const objectPath = `${normalizedDir}/${userId}/${uniqueFileName}`;
    const { bucketName, objectName } = parseObjectPath(objectPath);
    
    const bucket = getStorageClient().bucket(bucketName);
    const file = bucket.file(objectName);

    await file.save(buffer, {
      metadata: {
        contentType,
      },
    });

    return objectPath;
  }

  async getPrivateObjectSignedUrl(objectPath: string): Promise<string> {
    const { bucketName, objectName } = parseObjectPath(objectPath);
    const bucket = getStorageClient().bucket(bucketName);
    const file = bucket.file(objectName);

    const [url] = await file.getSignedUrl({
      action: "read",
      expires: Date.now() + 60 * 60 * 1000, // 1 hour
    });

    return url;
  }

  async deletePrivateObject(objectPath: string): Promise<void> {
    const { bucketName, objectName } = parseObjectPath(objectPath);
    const bucket = getStorageClient().bucket(bucketName);
    const file = bucket.file(objectName);

    await file.delete({ ignoreNotFound: true });
  }

  async getPrivateObject(objectPath: string): Promise<Buffer> {
    const { bucketName, objectName } = parseObjectPath(objectPath);
    const bucket = getStorageClient().bucket(bucketName);
    const file = bucket.file(objectName);

    const [exists] = await file.exists();
    if (!exists) {
      throw new ObjectNotFoundError();
    }

    const [content] = await file.download();
    return content;
  }

  async streamPrivateObject(objectPath: string, res: Response): Promise<void> {
    const { bucketName, objectName } = parseObjectPath(objectPath);
    const bucket = getStorageClient().bucket(bucketName);
    const file = bucket.file(objectName);

    const [exists] = await file.exists();
    if (!exists) {
      throw new ObjectNotFoundError();
    }

    const [metadata] = await file.getMetadata();
    if (metadata.contentType) {
      res.setHeader("Content-Type", metadata.contentType);
    }
    if (metadata.size) {
      res.setHeader("Content-Length", metadata.size.toString());
    }

    file.createReadStream().pipe(res);
  }

  async getSignedUploadUrl(
    userId: string,
    fileName: string,
    contentType: string
  ): Promise<{ signedUrl: string; objectPath: string }> {
    const privateDir = this.getPrivateObjectDir();
    if (!privateDir) {
      throw new Error("Private object storage not configured");
    }
    
    const normalizedDir = this.normalizePrivateObjectDir(privateDir);
    const uniqueFileName = `${randomUUID()}-${fileName}`;
    const objectPath = `${normalizedDir}/${userId}/${uniqueFileName}`;
    const { bucketName, objectName } = parseObjectPath(objectPath);
    
    const bucket = getStorageClient().bucket(bucketName);
    const file = bucket.file(objectName);

    const [signedUrl] = await file.getSignedUrl({
      action: "write",
      expires: Date.now() + 15 * 60 * 1000, // 15 minutes
      contentType,
    });

    return { signedUrl, objectPath };
  }

  // Backward compatibility methods (aliased to standard methods)
  async getObjectEntityUploadURL(
    userId: string,
    fileName: string,
    contentType: string,
    isPublic: boolean = false
  ): Promise<{ signedUrl: string; objectPath: string }> {
    return this.getSignedUploadUrl(userId, fileName, contentType);
  }

  normalizeObjectEntityPath(path: string): string {
    return path.startsWith("/") ? path.slice(1) : path;
  }

  async trySetObjectEntityAclPolicy(
    objectPath: string,
    policy: ObjectAclPolicy
  ): Promise<void> {
    try {
      const file = await this.getObjectEntityFile(objectPath);
      if (file) {
        await setObjectAclPolicyAcl(file, policy);
      }
    } catch (error) {
      console.warn("Failed to set ACL policy:", error);
    }
  }

  async getObjectEntityFile(objectPath: string): Promise<File | null> {
    try {
      const { bucketName, objectName } = parseObjectPath(objectPath);
      const bucket = getStorageClient().bucket(bucketName);
      const file = bucket.file(objectName);
      const [exists] = await file.exists();
      return exists ? file : null;
    } catch {
      return null;
    }
  }

  async canAccessObjectEntity(
    objectPath: string,
    userId: string,
    permission: ObjectPermission
  ): Promise<boolean> {
    try {
      const file = await this.getObjectEntityFile(objectPath);
      if (!file) return false;
      return canAccessObjectAcl({ objectFile: file, userId, requestedPermission: permission });
    } catch {
      return false;
    }
  }

  async downloadObject(objectPath: string): Promise<Buffer> {
    return this.getPrivateObject(objectPath);
  }
}

function parseObjectPath(path: string): { bucketName: string; objectName: string } {
  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
  const segments = normalizedPath.split("/");
  
  if (segments.length < 2) {
    throw new Error(`Invalid object path: ${path}`);
  }
  
  const bucketName = segments[0];
  const objectName = segments.slice(1).join("/");
  
  return { bucketName, objectName };
}

// Re-export ACL utilities with wrapper functions for path-based access
export async function canAccessObject(objectPath: string, userId: string, permission: ObjectPermission): Promise<boolean> {
  const service = new ObjectStorageService();
  return service.canAccessObjectEntity(objectPath, userId, permission);
}

export async function getObjectAclPolicy(objectPath: string): Promise<ObjectAclPolicy | null> {
  const service = new ObjectStorageService();
  const file = await service.getObjectEntityFile(objectPath);
  if (!file) return null;
  return getObjectAclPolicyAcl(file);
}

export async function setObjectAclPolicy(objectPath: string, policy: ObjectAclPolicy): Promise<void> {
  const service = new ObjectStorageService();
  await service.trySetObjectEntityAclPolicy(objectPath, policy);
}

export { ObjectAclPolicy, ObjectPermission };

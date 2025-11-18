import fetch from 'node-fetch';

interface SpotifyToken {
  access_token: string;
  token_type: string;
  expires_in: number;
}

interface SpotifyTrack {
  id: string;
  name: string;
  artists: Array<{ name: string }>;
  album: {
    images: Array<{ url: string; height: number; width: number }>;
  };
  preview_url: string | null;
  external_urls: {
    spotify: string;
  };
  uri: string;
}

interface SpotifySearchResponse {
  tracks: {
    items: SpotifyTrack[];
  };
}

export interface NormalizedSpotifyTrack {
  spotifyTrackId: string;
  spotifyTrackName: string;
  spotifyArtistNames: string[];
  spotifyPreviewUrl: string | null;
  spotifyExternalUrl: string;
  spotifyAlbumArt: string | null;
}

class SpotifyService {
  private clientId: string;
  private clientSecret: string;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    this.clientId = process.env.SPOTIFY_CLIENT_ID || '';
    this.clientSecret = process.env.SPOTIFY_CLIENT_SECRET || '';
    
    if (!this.clientId || !this.clientSecret) {
      console.warn('Spotify credentials not configured');
    }
  }

  private async getAccessToken(): Promise<string> {
    // Return cached token if still valid
    if (this.accessToken && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    const credentials = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
    
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });

    if (!response.ok) {
      throw new Error(`Spotify auth failed: ${response.statusText}`);
    }

    const data = await response.json() as SpotifyToken;
    this.accessToken = data.access_token;
    // Set expiry to 5 minutes before actual expiry for safety
    this.tokenExpiry = Date.now() + (data.expires_in - 300) * 1000;
    
    return this.accessToken;
  }

  async searchTracks(query: string, limit: number = 10): Promise<NormalizedSpotifyTrack[]> {
    if (!this.clientId || !this.clientSecret) {
      throw new Error('Spotify credentials not configured');
    }

    const token = await this.getAccessToken();
    
    const params = new URLSearchParams({
      q: query,
      type: 'track',
      limit: limit.toString(),
    });

    const response = await fetch(`https://api.spotify.com/v1/search?${params}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Spotify search failed: ${response.statusText}`);
    }

    const data = await response.json() as SpotifySearchResponse;
    
    return data.tracks.items.map(track => this.normalizeTrack(track));
  }

  private normalizeTrack(track: SpotifyTrack): NormalizedSpotifyTrack {
    return {
      spotifyTrackId: track.id,
      spotifyTrackName: track.name,
      spotifyArtistNames: track.artists.map(artist => artist.name),
      spotifyPreviewUrl: track.preview_url,
      spotifyExternalUrl: track.external_urls.spotify,
      spotifyAlbumArt: track.album.images[0]?.url || null,
    };
  }
}

export const spotifyService = new SpotifyService();

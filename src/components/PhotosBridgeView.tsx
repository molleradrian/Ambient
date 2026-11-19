import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, Image as ImageIcon, Folder, RefreshCw, ExternalLink, 
  Eye, Download, Upload, Shield, AlertCircle, CheckCircle2, 
  Sparkles, Layers, Sliders, Maximize2, Play, Pause, Flame
} from 'lucide-react';

interface GooglePhotoItem {
  id: string;
  description?: string;
  productUrl: string;
  baseUrl: string;
  mimeType: string;
  mediaMetadata: {
    creationTime: string;
    width: string;
    height: string;
  };
  filename: string;
}

interface FestivalPhoto {
  id: string;
  filename: string;
  title: string;
  url: string;
  sizeBytes: number;
  date: string;
  district: string;
}

interface PhotosBridgeViewProps {
  user: any;
  driveToken: string | null;
  onConnectGoogle: () => void;
  onProjectToVision: (base64Image: string, metadata: { name: string; district?: string }) => void;
  onSaveToVault: (item: { name: string; fragment: string; district: string }) => void;
}

export default function PhotosBridgeView({
  user,
  driveToken,
  onConnectGoogle,
  onProjectToVision,
  onSaveToVault
}: PhotosBridgeViewProps) {
  const [photos, setPhotos] = useState<GooglePhotoItem[]>([]);
  const [festivalPhotos, setFestivalPhotos] = useState<FestivalPhoto[]>([]);
  const [albums, setAlbums] = useState<any[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [projectedSuccessId, setProjectedSuccessId] = useState<string | null>(null);
  const [vaultSuccessId, setVaultSuccessId] = useState<string | null>(null);
  const [isLoopingFestival, setIsLoopingFestival] = useState<boolean>(false);
  const [loopIndex, setLoopIndex] = useState<number>(0);
  const loopIntervalRef = useRef<any>(null);

  // Local sovereign photos (dropped or uploaded files)
  const [localPhotos, setLocalPhotos] = useState<Array<{ id: string; name: string; base64: string; date: string }>>(() => {
    try {
      const saved = localStorage.getItem('ambient_local_photos');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('ambient_local_photos', JSON.stringify(localPhotos));
    } catch {}
  }, [localPhotos]);

  // Load festival photos on mount
  useEffect(() => {
    fetchFestivalPhotos();
  }, []);

  const fetchFestivalPhotos = async () => {
    try {
      const res = await fetch('/api/photos/festival');
      if (res.ok) {
        const data = await res.json();
        setFestivalPhotos(data.photos || []);
      }
    } catch (e) {
      console.warn("Failed to fetch festival photos:", e);
    }
  };

  // Automated VJ Festival Slideshow Loop
  useEffect(() => {
    if (isLoopingFestival && festivalPhotos.length > 0) {
      loopIntervalRef.current = setInterval(() => {
        setLoopIndex(prev => {
          const next = (prev + 1) % festivalPhotos.length;
          projectFestivalImage(festivalPhotos[next]);
          return next;
        });
      }, 5000);
    } else {
      if (loopIntervalRef.current) clearInterval(loopIntervalRef.current);
    }

    return () => {
      if (loopIntervalRef.current) clearInterval(loopIntervalRef.current);
    };
  }, [isLoopingFestival, festivalPhotos]);

  // Fetch cloud photos if token is available
  useEffect(() => {
    if (driveToken) {
      fetchMediaItems();
      fetchAlbums();
    }
  }, [driveToken, selectedAlbumId]);

  const fetchMediaItems = async () => {
    if (!driveToken) return;
    setIsLoading(true);
    setErrorMsg(null);

    try {
      let endpoint = '/api/photos/media?pageSize=30';
      let options: RequestInit = {
        headers: { Authorization: `Bearer ${driveToken}` }
      };

      if (selectedAlbumId) {
        endpoint = '/api/photos/search';
        options = {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${driveToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ albumId: selectedAlbumId, pageSize: 30 })
        };
      }

      const res = await fetch(endpoint, options);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        if (res.status === 403 || err.details?.includes('ACCESS_TOKEN_SCOPE_INSUFFICIENT')) {
          setErrorMsg("Google Photos scope required. Please click 'Re-Authorize Google Photos' above to grant photos access.");
        } else if (err.details?.includes('SERVICE_DISABLED') || err.details?.includes('API has not been used')) {
          setErrorMsg("Google Photos Library API is not enabled in your Google Cloud project. Enable it at console.cloud.google.com/apis/library/photoslibrary.googleapis.com, or explore the Festival 2026 Archive below!");
        } else {
          setErrorMsg(err.error || `Failed to fetch Google Photos (HTTP ${res.status})`);
        }
        return;
      }

      const data = await responseToJson(res);
      setPhotos(data.mediaItems || []);
    } catch (e: any) {
      console.error(e);
      setErrorMsg("Network error connecting to Google Photos API bridge.");
    } finally {
      setIsLoading(false);
    }
  };

  const responseToJson = async (res: Response) => {
    return await res.json();
  };

  const fetchAlbums = async () => {
    if (!driveToken) return;
    try {
      const res = await fetch('/api/photos/albums?pageSize=20', {
        headers: { Authorization: `Bearer ${driveToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAlbums(data.albums || []);
      }
    } catch (e) {
      console.warn("Failed to fetch albums:", e);
    }
  };

  // Helper to convert any image URL to base64 and project to Vision
  const projectImageUrl = async (url: string, meta: { id: string; name: string; district: string }) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        if (base64) {
          onProjectToVision(base64, meta);
          setProjectedSuccessId(meta.id);
          setTimeout(() => setProjectedSuccessId(null), 3000);
        }
      };
      reader.readAsDataURL(blob);
    } catch (err) {
      console.error("Failed to project image:", err);
    }
  };

  const projectFestivalImage = (photo: FestivalPhoto) => {
    projectImageUrl(photo.url, {
      id: photo.id,
      name: photo.title,
      district: photo.district
    });
  };

  // Convert remote Google photo to base64 and project
  const handleProjectGooglePhoto = (photo: GooglePhotoItem) => {
    const proxyUrl = `/api/photos/proxy?url=${encodeURIComponent(photo.baseUrl)}&w=1920&h=1080`;
    projectImageUrl(proxyUrl, {
      id: photo.id,
      name: photo.filename || 'Google Photo',
      district: 'NEURAL_PHOTOS_RESERVOIR'
    });
  };

  // Save to Local Vault
  const handleSaveVault = (name: string, fragment: string, district: string, id: string) => {
    onSaveToVault({ name, fragment, district });
    setVaultSuccessId(id);
    setTimeout(() => setVaultSuccessId(null), 3000);
  };

  // Handle local image file drop/upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const newPhoto = {
          id: `local_img_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          name: file.name,
          base64: result.split(',')[1],
          date: new Date().toLocaleDateString()
        };
        setLocalPhotos(prev => [newPhoto, ...prev]);
        onProjectToVision(newPhoto.base64, {
          name: newPhoto.name,
          district: 'LOCAL_SOVEREIGN_DROP'
        });
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-500 pb-24">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#00D4FF]/20 pb-6 gap-4">
        <div>
          <div className="flex items-center gap-4">
            <Camera className="w-7 h-7 text-[#00D4FF] animate-pulse" />
            <h1 className="text-2xl font-black uppercase tracking-[0.4em] text-white">Google Photos Reservoir</h1>
          </div>
          <p className="text-[9px] font-mono text-[#00D4FF]/60 uppercase tracking-widest mt-2">
            BIOMETRIC MEMORY SYNCHRONIZER // FESTIVAL ARCHIVE & CLOUD INGESTION
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onConnectGoogle}
            className="text-[9px] font-mono font-bold px-4 py-2 bg-[#00D4FF]/10 hover:bg-[#00D4FF] hover:text-black transition-all border border-[#00D4FF]/40 text-[#00D4FF] uppercase tracking-widest flex items-center gap-2"
          >
            <Shield className="w-3.5 h-3.5" />
            {driveToken ? 'Re-Authorize Google Photos' : 'Authorize Google Photos'}
          </button>

          <button
            onClick={() => {
              fetchFestivalPhotos();
              if (driveToken) fetchMediaItems();
            }}
            disabled={isLoading}
            className="text-[9px] font-mono font-bold px-3 py-2 bg-white/5 hover:bg-white hover:text-black transition-all border border-white/10 text-white uppercase tracking-widest flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* ERROR / NOTICE BANNER */}
      {errorMsg && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-sm text-amber-400 font-mono text-xs flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-wider">Cloud Sync Notice</p>
            <p className="text-[10px] text-amber-200/80 leading-relaxed">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* FESTIVAL 2026 ARCHIVE (PRIMARY FEATURE) */}
      {festivalPhotos.length > 0 && (
        <div className="space-y-4 p-6 bg-gradient-to-b from-[#00D4FF]/10 to-black/60 border border-[#00D4FF]/40 rounded-sm shadow-[0_0_30px_rgba(0,212,255,0.15)] relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#00D4FF]/30 pb-4 gap-4">
            <div className="flex items-center gap-3">
              <Flame className="w-6 h-6 text-[#00D4FF] animate-pulse" />
              <div>
                <h2 className="text-sm font-black uppercase tracking-[0.3em] text-white">
                  Festival 2026 Archive ({festivalPhotos.length} Photos Ingested)
                </h2>
                <p className="text-[8px] font-mono text-emerald-400 tracking-wider uppercase mt-0.5">
                  Live from @[festival] archive // Ready for Vision Feed & Vault
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsLoopingFestival(prev => !prev)}
                className={`px-4 py-1.5 text-[8.5px] font-mono font-bold uppercase tracking-widest rounded transition-all flex items-center gap-2 border ${
                  isLoopingFestival 
                    ? 'bg-emerald-500 text-black border-emerald-400 shadow-[0_0_15px_#10B981]' 
                    : 'bg-[#00D4FF]/20 text-[#00D4FF] border-[#00D4FF]/40 hover:bg-[#00D4FF] hover:text-black'
                }`}
              >
                {isLoopingFestival ? <Pause className="w-3.5 h-3.5 fill-black" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                {isLoopingFestival ? 'VJ Loop Active' : 'Start VJ Slideshow Loop'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 pt-2">
            {festivalPhotos.map((fp, i) => {
              const isProjected = projectedSuccessId === fp.id || (isLoopingFestival && loopIndex === i);
              const isVaulted = vaultSuccessId === fp.id;

              return (
                <div
                  key={fp.id}
                  className={`group relative bg-black/90 border rounded-sm overflow-hidden flex flex-col transition-all duration-300 ${
                    isProjected 
                      ? 'border-[#00D4FF] shadow-[0_0_20px_#00D4FF]' 
                      : 'border-white/10 hover:border-[#00D4FF]/60'
                  }`}
                >
                  <div className="aspect-[4/3] relative overflow-hidden bg-slate-950">
                    <img
                      src={fp.url}
                      alt={fp.filename}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />

                    {/* OVERLAY ACTIONS */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2.5 space-y-1.5">
                      <button
                        onClick={() => projectFestivalImage(fp)}
                        className={`w-full py-1.5 font-bold text-[8px] uppercase tracking-wider rounded transition-all flex items-center justify-center gap-1 ${
                          isProjected 
                            ? 'bg-emerald-500 text-black font-black' 
                            : 'bg-[#00D4FF] hover:bg-white text-black'
                        }`}
                      >
                        {isProjected ? <CheckCircle2 className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        {isProjected ? 'Projected!' : 'Project to Vision'}
                      </button>

                      <button
                        onClick={() => handleSaveVault(fp.title, `FRAG_${fp.id.toUpperCase()}`, fp.district, fp.id)}
                        className={`w-full py-1 font-bold text-[8px] uppercase tracking-wider rounded border transition-all flex items-center justify-center gap-1 ${
                          isVaulted 
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' 
                            : 'bg-white/10 hover:bg-white hover:text-black text-white border-white/20'
                        }`}
                      >
                        {isVaulted ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Download className="w-2.5 h-2.5" />}
                        {isVaulted ? 'In Vault' : 'Extract to Vault'}
                      </button>
                    </div>
                  </div>

                  <div className="p-2 border-t border-white/5 flex items-center justify-between text-[7px] font-mono text-slate-400">
                    <span className="truncate max-w-[85px] text-white" title={fp.filename}>
                      {fp.filename}
                    </span>
                    <span className="text-emerald-400">
                      {Math.round(fp.sizeBytes / 1024)} KB
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SOVEREIGN LOCAL PHOTO DROP ZONE */}
      <div className="border border-dashed border-[#00D4FF]/30 bg-black/40 p-6 rounded-sm text-center relative hover:border-[#00D4FF] transition-all group">
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileUpload}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="p-3 rounded-full bg-[#00D4FF]/10 text-[#00D4FF] group-hover:scale-110 transition-transform">
            <Upload className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-white">
              Drop Additional Photos Here or Click to Ingest
            </p>
            <p className="text-[9px] font-mono text-slate-400 mt-1">
              Supports JPG, PNG, WEBP, HEIC • Instantly projects into Aether Link Cinematic Vision feed
            </p>
          </div>
        </div>
      </div>

      {/* CLOUD GOOGLE PHOTOS STREAM */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#00D4FF]" />
            <h2 className="text-xs font-black uppercase tracking-[0.2em] text-white">
              Google Photos Cloud Sync {photos.length > 0 && `(${photos.length})`}
            </h2>
          </div>
          {driveToken && (
            <span className="text-[8px] font-mono text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-2.5 h-2.5" /> OAUTH ACTIVE
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="h-48 flex flex-col items-center justify-center space-y-3 border border-white/5 bg-black/40">
            <RefreshCw className="w-8 h-8 text-[#00D4FF] animate-spin" />
            <p className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">
              Connecting to Google Photos Cloud Stream...
            </p>
          </div>
        ) : photos.length === 0 ? (
          <div className="h-40 flex flex-col items-center justify-center space-y-3 border border-dashed border-white/10 bg-black/20 p-6 text-center">
            <Camera className="w-8 h-8 text-slate-700" />
            <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Cloud Photos Standby
            </p>
            <p className="text-[9px] font-mono text-slate-500 max-w-md">
              Your 10 Festival Google Photos are loaded and ready in the Festival Archive above. To sync more albums directly from Google Cloud, click Authorize.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {photos.map((p) => {
              const proxyThumb = `/api/photos/proxy?url=${encodeURIComponent(p.baseUrl)}&w=480&h=360`;
              const isProjected = projectedSuccessId === p.id;
              const isVaulted = vaultSuccessId === p.id;

              return (
                <div
                  key={p.id}
                  className="group relative bg-black/80 border border-white/10 hover:border-[#00D4FF] rounded-sm overflow-hidden flex flex-col transition-all duration-200"
                >
                  <div className="aspect-square relative overflow-hidden bg-slate-950">
                    <img
                      src={proxyThumb}
                      alt={p.filename}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2.5">
                      <div className="flex justify-end">
                        <a
                          href={p.productUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 bg-black/80 text-slate-300 hover:text-white rounded border border-white/10"
                          title="Open in Google Photos"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      <div className="space-y-1.5">
                        <button
                          onClick={() => handleProjectGooglePhoto(p)}
                          className={`w-full py-1.5 font-bold text-[8px] uppercase tracking-wider rounded transition-all flex items-center justify-center gap-1 ${
                            isProjected 
                              ? 'bg-emerald-500 text-black' 
                              : 'bg-[#00D4FF] hover:bg-white text-black'
                          }`}
                        >
                          {isProjected ? <CheckCircle2 className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          {isProjected ? 'Projected!' : 'Project to Vision'}
                        </button>

                        <button
                          onClick={() => handleSaveVault(p.filename || 'Photo_Fragment', `IMG_${p.id.slice(0, 8)}`, 'GOOGLE_PHOTOS_RESERVOIR', p.id)}
                          className={`w-full py-1 font-bold text-[8px] uppercase tracking-wider rounded border transition-all flex items-center justify-center gap-1 ${
                            isVaulted 
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' 
                              : 'bg-white/10 hover:bg-white hover:text-black text-white border-white/20'
                          }`}
                        >
                          {isVaulted ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Download className="w-2.5 h-2.5" />}
                          {isVaulted ? 'In Vault' : 'Extract Fragment'}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-2 border-t border-white/5 flex items-center justify-between text-[7px] font-mono text-slate-400">
                    <span className="truncate max-w-[90px] text-white" title={p.filename}>
                      {p.filename}
                    </span>
                    <span>
                      {p.mediaMetadata?.width}×{p.mediaMetadata?.height}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

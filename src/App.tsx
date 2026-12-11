import { useCallback, useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Download,
  Footprints,
  Grid,
  Images,
  Sun,
} from 'lucide-react';
import LandmarksDrawer from './components/LandmarksDrawer';
import TacticalRadar from './components/TacticalRadar';
import TownMapViewport, {
  type MapStats,
  type PlayerPose,
  type ViewMode,
} from './components/TownMapViewport';
import { MAP_ZONES, type ZoneId } from './data/mapData';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('orbit');
  const [activeZone, setActiveZone] = useState<ZoneId>('overview');
  const [jumpSignal, setJumpSignal] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const [shadowsEnabled, setShadowsEnabled] = useState(true);
  const [exportSignal, setExportSignal] = useState(0);
  const [exportNote, setExportNote] = useState<string | null>(null);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [landmarksOpen, setLandmarksOpen] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [stats, setStats] = useState<MapStats | null>(null);
  const [pose, setPose] = useState<PlayerPose>({ x: -16.0, y: 2.9, z: 36.0, yaw: -0.36 });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        setControlsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleZoneSelect = useCallback((zoneId: ZoneId) => {
    setActiveZone(zoneId);
    setJumpSignal((n) => n + 1);
  }, []);

  const handleExportComplete = useCallback((status: 'success' | 'error') => {
    setExportNote(
      status === 'success'
        ? 'Exported ait_benhaddou_cs_map.glb for Blender'
        : 'GLB export failed in this browser',
    );
    window.setTimeout(() => setExportNote(null), 3500);
  }, []);

  const currentZoneMeta = MAP_ZONES.find((z) => z.id === activeZone) ?? MAP_ZONES[0];

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#181715] text-[#f5f2ec] select-none">
      <TownMapViewport
        viewMode={viewMode}
        activeZone={activeZone}
        jumpSignal={jumpSignal}
        wireframe={wireframe}
        shadowsEnabled={shadowsEnabled}
        exportSignal={exportSignal}
        onStatsReady={setStats}
        onPoseUpdate={setPose}
        onPointerLockChange={setPointerLocked}
        onExportComplete={handleExportComplete}
      />

      {/* Minimal top-left title and static map metadata */}
      <header className="pointer-events-none absolute top-4 left-5 z-10 flex flex-col gap-1 rounded-xl border border-white/10 bg-[#181715]/88 px-4 py-2.5">
        <h1 className="text-sm font-semibold tracking-tight text-[#f5f2ec]">
          Ait Benhaddou — Moroccan Desert FPS Map
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#a8a298]">
          <span>{currentZoneMeta.callout}</span>
          <span aria-hidden="true">·</span>
          <span>4:00 PM Golden Hour</span>
          <span aria-hidden="true">·</span>
          <span>2 Sites (A / B)</span>
          {stats && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {stats.triangles.toLocaleString()} tris
              </span>
            </>
          )}
        </div>
      </header>

      {/* Top-right 2D tactical radar (hidden while landmarks drawer is open) */}
      {!landmarksOpen && (
        <div className="pointer-events-none absolute top-4 right-4 z-10 hidden sm:block">
          <TacticalRadar
            pose={pose}
            activeZone={activeZone}
            onSelectZone={handleZoneSelect}
          />
        </div>
      )}

      {/* FPS mode crosshair & pointer-lock prompt */}
      {viewMode === 'fps' && pointerLocked && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center"
        >
          <div className="relative h-5 w-5">
            <span className="absolute top-0 left-1/2 h-1.5 w-0.5 -translate-x-1/2 bg-[#f5f2ec]/90" />
            <span className="absolute bottom-0 left-1/2 h-1.5 w-0.5 -translate-x-1/2 bg-[#f5f2ec]/90" />
            <span className="absolute top-1/2 left-0 h-0.5 w-1.5 -translate-y-1/2 bg-[#f5f2ec]/90" />
            <span className="absolute top-1/2 right-0 h-0.5 w-1.5 -translate-y-1/2 bg-[#f5f2ec]/90" />
          </div>
        </div>
      )}

      {viewMode === 'fps' && !pointerLocked && (
        <div className="pointer-events-none fixed inset-x-0 top-24 z-10 flex justify-center px-4">
          <div className="rounded-lg border border-white/15 bg-[#181715]/92 px-4 py-2 text-xs text-[#f5f2ec] shadow-lg">
            Click viewport to lock mouse · WASD Move · Shift Sprint · Space Jump · Esc Unlock
          </div>
        </div>
      )}

      {/* Export confirmation message */}
      {exportNote && (
        <div
          role="status"
          className="pointer-events-none fixed inset-x-0 bottom-28 z-20 flex justify-center px-4"
        >
          <div className="rounded-lg border border-[#d99b4e]/50 bg-[#181715]/95 px-4 py-2 text-xs font-medium text-[#f5f2ec] shadow-lg">
            {exportNote}
          </div>
        </div>
      )}

      {/* Real-life Moroccan landmarks reference slide-over drawer */}
      <LandmarksDrawer
        open={landmarksOpen}
        activeZone={activeZone}
        onClose={() => setLandmarksOpen(false)}
        onJumpToZone={(zoneId) => {
          handleZoneSelect(zoneId);
        }}
      />

      {/* Collapsible bottom-center control dock */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex max-w-[96vw] -translate-x-1/2 flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => setControlsOpen((prev) => !prev)}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#181715]/92 px-3 py-1.5 text-xs font-medium text-[#d7d1c7] transition-colors hover:bg-[#2a2723] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99b4e] whitespace-nowrap shrink-0"
        >
          {controlsOpen ? (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Controls (H)</span>
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show Controls (H)</span>
            </>
          )}
        </button>

        {controlsOpen && (
          <div
            role="toolbar"
            aria-label="3D map controls"
            className="pointer-events-auto flex max-w-[96vw] flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#181715]/94 p-1.5 shadow-2xl"
          >
            {/* Camera Mode Switch */}
            <div className="flex items-center gap-1 rounded-lg bg-[#22201d] p-1">
              <button
                type="button"
                aria-pressed={viewMode === 'orbit'}
                onClick={() => setViewMode('orbit')}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99b4e] whitespace-nowrap shrink-0 ${
                  viewMode === 'orbit'
                    ? 'bg-[#d99b4e] text-[#181715]'
                    : 'text-[#d7d1c7] hover:bg-white/5 hover:text-white'
                }`}
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Orbit</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'fps'}
                onClick={() => setViewMode('fps')}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99b4e] whitespace-nowrap shrink-0 ${
                  viewMode === 'fps'
                    ? 'bg-[#d99b4e] text-[#181715]'
                    : 'text-[#d7d1c7] hover:bg-white/5 hover:text-white'
                }`}
              >
                <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
                <span>FPS Walk</span>
              </button>
            </div>

            <div className="hidden h-6 w-px bg-white/10 sm:block" aria-hidden="true" />

            {/* Tactical Zone Jump Tabs */}
            <div className="flex items-center gap-1 rounded-lg bg-[#22201d] p-1">
              {MAP_ZONES.map((zone) => {
                const active = activeZone === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => handleZoneSelect(zone.id)}
                    className={`inline-flex min-h-9 items-center rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99b4e] whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#f5f2ec] text-[#181715]'
                        : 'text-[#d7d1c7] hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {zone.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden h-6 w-px bg-white/10 sm:block" aria-hidden="true" />

            {/* Utility Actions: Wireframe, Shadows, Real Landmarks, Export GLB */}
            <button
              type="button"
              aria-pressed={wireframe}
              onClick={() => setWireframe((prev) => !prev)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99b4e] whitespace-nowrap shrink-0 ${
                wireframe
                  ? 'bg-[#f5f2ec] text-[#181715]'
                  : 'text-[#d7d1c7] hover:bg-white/10 hover:text-white'
              }`}
            >
              <Grid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Wireframe</span>
            </button>

            <button
              type="button"
              aria-pressed={shadowsEnabled}
              onClick={() => setShadowsEnabled((prev) => !prev)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99b4e] whitespace-nowrap shrink-0 ${
                shadowsEnabled
                  ? 'bg-[#f5f2ec] text-[#181715]'
                  : 'text-[#d7d1c7] hover:bg-white/10 hover:text-white'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Shadows</span>
            </button>

            <button
              type="button"
              aria-pressed={landmarksOpen}
              onClick={() => setLandmarksOpen((prev) => !prev)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99b4e] whitespace-nowrap shrink-0 ${
                landmarksOpen
                  ? 'bg-[#d99b4e] text-[#181715]'
                  : 'text-[#d7d1c7] hover:bg-white/10 hover:text-white'
              }`}
            >
              <Images className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Landmarks</span>
            </button>

            <button
              type="button"
              onClick={() => setExportSignal((n) => n + 1)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#d99b4e]/40 bg-[#d99b4e]/15 px-3.5 py-2 text-xs font-medium text-[#f5f2ec] transition-colors hover:bg-[#d99b4e] hover:text-[#181715] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99b4e] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export .GLB</span>
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

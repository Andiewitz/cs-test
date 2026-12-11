import { useState } from 'react';
import { X, Compass, MapPin } from 'lucide-react';
import { LANDMARK_ZONES, type ZoneId } from '../data/mapData';

interface LandmarksDrawerProps {
  open: boolean;
  activeZone: ZoneId;
  onClose: () => void;
  onJumpToZone: (zoneId: ZoneId) => void;
}

export default function LandmarksDrawer({
  open,
  activeZone,
  onClose,
  onJumpToZone,
}: LandmarksDrawerProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  if (!open) return null;

  return (
    <aside
      aria-label="Real-life Ait Benhaddou landmarks reference"
      className="pointer-events-auto absolute top-4 right-4 bottom-24 z-30 flex w-[410px] max-w-[92vw] flex-col rounded-xl border border-white/10 bg-[#181715]/96 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-sm font-semibold text-[#f5f2ec]">
            Ait Benhaddou Landmarks
          </h2>
          <p className="text-xs text-[#a8a298]">
            Real Moroccan references mapped to 3D callouts
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close landmarks panel"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#a8a298] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99b4e]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        {LANDMARK_ZONES.map((zone) => {
          const isCurrent = activeZone === zone.id;
          const imgFailed = failedImages[zone.id];

          return (
            <article
              key={zone.id}
              className={`overflow-hidden rounded-xl border transition-colors ${
                isCurrent
                  ? 'border-[#d99b4e]/60 bg-[#22201d]'
                  : 'border-white/10 bg-[#1e1c19]'
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#27231e]">
                {!imgFailed ? (
                  <img
                    src={zone.imagePath}
                    alt={`${zone.landmarkName} architectural reference`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [zone.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
                    <Compass className="h-6 w-6 text-[#d99b4e]" aria-hidden="true" />
                    <span className="text-xs font-medium text-[#f5f2ec]">
                      {zone.landmarkName}
                    </span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-xs text-[#f5f2ec]">
                  <span className="font-semibold">{zone.callout}</span>
                  <span className="text-[11px] text-white/80">{zone.label}</span>
                </div>
              </div>

              <div className="space-y-2.5 p-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#f5f2ec]">
                    {zone.landmarkName}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#a8a298]">
                    {zone.realLocation}
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-[#d7d1c7]">
                  {zone.architecturalNote}
                </p>

                <div className="border-t border-white/10 pt-2.5 text-xs leading-relaxed text-[#a8a298]">
                  <span className="font-medium text-[#d99b4e]">FPS Design: </span>
                  {zone.tacticalNote}
                </div>

                <button
                  type="button"
                  onClick={() => onJumpToZone(zone.id)}
                  className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#2a2723] px-4 py-2 text-xs font-medium text-[#f5f2ec] transition-colors hover:border-[#d99b4e]/60 hover:bg-[#d99b4e] hover:text-[#181715] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d99b4e] whitespace-nowrap shrink-0"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Jump to {zone.label}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </aside>
  );
}

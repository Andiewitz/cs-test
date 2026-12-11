import { MINIMAP_RECTS, type ZoneId } from '../data/mapData';
import type { PlayerPose } from './TownMapViewport';

interface TacticalRadarProps {
  pose: PlayerPose;
  activeZone: ZoneId;
  onSelectZone: (zone: ZoneId) => void;
}

const WORLD_MIN_X = -60;
const WORLD_MAX_X = 60;
const WORLD_MIN_Z = -58;
const WORLD_MAX_Z = 56;

function toSvgX(wx: number): number {
  return ((wx - WORLD_MIN_X) / (WORLD_MAX_X - WORLD_MIN_X)) * 180;
}

function toSvgY(wz: number): number {
  return ((wz - WORLD_MIN_Z) / (WORLD_MAX_Z - WORLD_MIN_Z)) * 180;
}

export default function TacticalRadar({ pose, activeZone, onSelectZone }: TacticalRadarProps) {
  const px = toSvgX(pose.x);
  const py = toSvgY(pose.z);
  const deg = (-pose.yaw * 180) / Math.PI;

  return (
    <aside
      aria-label="Tactical 3-lane radar"
      className="pointer-events-auto w-[196px] rounded-xl border border-white/10 bg-[#181715]/92 p-2.5 shadow-lg"
    >
      <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[#a8a298]">
        <span>3-Lane Radar</span>
        <span className="font-mono-tabular text-[#f5f2ec]">
          {Math.round(pose.x)}, {Math.round(pose.z)}
        </span>
      </div>

      <svg
        viewBox="0 0 180 180"
        className="h-[172px] w-[172px] rounded-lg border border-white/10 bg-[#22201d]"
      >
        <line x1="90" y1="0" x2="90" y2="180" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
        <line x1="0" y1="90" x2="180" y2="90" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />

        {MINIMAP_RECTS.map((r, idx) => {
          const rx = toSvgX(r.x - r.w / 2);
          const ry = toSvgY(r.z - r.d / 2);
          const rw = (r.w / (WORLD_MAX_X - WORLD_MIN_X)) * 180;
          const rh = (r.d / (WORLD_MAX_Z - WORLD_MIN_Z)) * 180;

          if (r.kind === 'site-a' || r.kind === 'site-b') {
            return (
              <rect
                key={idx}
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                fill="rgba(217, 155, 78, 0.22)"
                stroke="#d99b4e"
                strokeWidth="1"
                strokeDasharray="3 2"
              />
            );
          }
          if (r.kind === 'spawn-t' || r.kind === 'spawn-ct') {
            return (
              <rect
                key={idx}
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                fill="rgba(255, 255, 255, 0.05)"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="0.75"
              />
            );
          }
          if (r.kind === 'catwalk') {
            return (
              <rect
                key={idx}
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                fill="rgba(168, 162, 152, 0.28)"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="0.75"
              />
            );
          }
          if (r.kind === 'cover') {
            return (
              <rect
                key={idx}
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                fill="#8c5a37"
              />
            );
          }
          return (
            <rect
              key={idx}
              x={rx}
              y={ry}
              width={rw}
              height={rh}
              fill={r.kind === 'wall' ? '#5e4533' : '#7a573f'}
            />
          );
        })}

        <g onClick={() => onSelectZone('a-site')} className="cursor-pointer">
          <text
            x={toSvgX(37)}
            y={toSvgY(-19) + 4}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={activeZone === 'a-site' ? '#ffffff' : '#d99b4e'}
          >
            A
          </text>
        </g>

        <g onClick={() => onSelectZone('b-site')} className="cursor-pointer">
          <text
            x={toSvgX(-37)}
            y={toSvgY(-37) + 4}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={activeZone === 'b-site' ? '#ffffff' : '#d99b4e'}
          >
            B
          </text>
        </g>

        <g onClick={() => onSelectZone('mid')} className="cursor-pointer">
          <text
            x={toSvgX(-5)}
            y={toSvgY(3) + 3}
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="600"
            fill="#f5f2ec"
          >
            MID
          </text>
        </g>

        <g onClick={() => onSelectZone('ct-spawn')} className="cursor-pointer">
          <text
            x={toSvgX(14)}
            y={toSvgY(-45) + 3}
            textAnchor="middle"
            fontSize="8"
            fontWeight="600"
            fill="#a8a298"
          >
            CT
          </text>
        </g>

        <g onClick={() => onSelectZone('t-spawn')} className="cursor-pointer">
          <text
            x={toSvgX(-24)}
            y={toSvgY(43) + 3}
            textAnchor="middle"
            fontSize="8"
            fontWeight="600"
            fill="#a8a298"
          >
            T
          </text>
        </g>

        <g transform={`translate(${px}, ${py}) rotate(${deg})`}>
          <polygon points="0,-16 -9,0 9,0" fill="rgba(217, 155, 78, 0.28)" />
          <polygon points="0,-6 -3.5,4 3.5,4" fill="#f5f2ec" stroke="#181715" strokeWidth="1" />
        </g>
      </svg>
    </aside>
  );
}

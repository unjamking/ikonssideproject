// PLACEHOLDER for the 3D car viewer. No Three.js yet.
// Holds the exact box the 3D canvas will fill, and takes the props the real viewer will take:
//   parts     job.parts from GET /jobs/:id
//   selected  part_key | null
//   onSelect  (part_key) => void
// Swap the inside of this component for a <canvas>; the page and layout stay the same.
import { useEffect, useRef, useState } from 'react'
import { PARTS, PART_KEYS } from '../parts.js'

// Rough top-down layout, front of car on the right, driver's left at the top.
// [x%, y%, short label]. Spacing holds without overlap down to the 584px minimum width.
const SPOT = {
  bumper_rear: [8, 50, 'Bumper R'], trunk: [21, 50, 'Trunk'], windshield: [58, 50, 'Windshield'],
  hood: [72, 50, 'Hood'], bumper_front: [92, 50, 'Bumper F'],
  engine: [82, 34, 'Engine'], battery: [82, 66, 'Battery'], headlights: [90, 20, 'Headlights'],
  door_rear_left: [33, 22, 'Door RL'], door_front_left: [50, 22, 'Door FL'],
  door_rear_right: [33, 78, 'Door RR'], door_front_right: [50, 78, 'Door FR'],
  wheel_rear_left: [22, 6, 'Wheel RL'], wheel_front_left: [72, 6, 'Wheel FL'],
  wheel_rear_right: [22, 94, 'Wheel RR'], wheel_front_right: [72, 94, 'Wheel FR'],
}

export default function CarViewer({ parts, selected, onSelect }) {
  const ref = useRef(null)
  const size = useSize(ref)
  const statusOf = Object.fromEntries(parts.map((p) => [p.part_key, p.status]))
  return (
    <div ref={ref} className="viewer" aria-label="Car parts">
      <span className="viewer-size">3D placeholder · {size}</span>
      <div className="viewer-body" aria-hidden />
      {PART_KEYS.map((key) => (
        <button key={key} className={`spot spot-${statusOf[key] ?? 'none'} ${selected === key ? 'is-selected' : ''}`}
          style={{ left: `${SPOT[key][0]}%`, top: `${SPOT[key][1]}%` }}
          onClick={() => onSelect(key)} aria-pressed={selected === key} aria-label={PARTS[key]} title={PARTS[key]}>
          {SPOT[key][2]}
        </button>
      ))}
    </div>
  )
}

function useSize(ref) {
  const [size, setSize] = useState('')
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize(`${Math.round(e.contentRect.width)}×${Math.round(e.contentRect.height)}`))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [ref])
  return size
}

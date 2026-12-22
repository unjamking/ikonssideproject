// Shared names. Must match backend/src/parts.js and the mesh names in car.glb exactly.
// Left/right = from the driver's seat, facing forward.

export const PARTS = {
  hood: 'Hood',
  trunk: 'Trunk',
  bumper_front: 'Front bumper',
  bumper_rear: 'Rear bumper',
  door_front_left: 'Front left door',
  door_front_right: 'Front right door',
  door_rear_left: 'Rear left door',
  door_rear_right: 'Rear right door',
  wheel_front_left: 'Front left wheel',
  wheel_front_right: 'Front right wheel',
  wheel_rear_left: 'Rear left wheel',
  wheel_rear_right: 'Rear right wheel',
  windshield: 'Windshield',
  headlights: 'Headlights',
  engine: 'Engine',
  battery: 'Battery',
}
export const PART_KEYS = Object.keys(PARTS)

export const PART_STATUS = { needs_work: 'Needs work', in_progress: 'In progress', done: 'Done' }
export const PART_ACTION = { repair: 'Repair', replace: 'Replace' }
export const JOB_STATUS = { received: 'Received', in_repair: 'In repair', ready: 'Ready', collected: 'Collected' }

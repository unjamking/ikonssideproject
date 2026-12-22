// The part names shared by the 3D model, the front end and the back end.
// They must be identical in frontend/src/parts.js and in car.glb.
// Left and right are from the driver's seat, facing forward.
export const PART_KEYS = [
  // Body
  "hood", "trunk", "bumper_front", "bumper_rear",
  // Doors
  "door_front_left", "door_front_right", "door_rear_left", "door_rear_right",
  // Wheels
  "wheel_front_left", "wheel_front_right", "wheel_rear_left", "wheel_rear_right",
  // Other
  "windshield", "headlights", "engine", "battery",
];

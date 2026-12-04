const EMERGENCY_MODE_OFF = "off";
const EMERGENCY_MODE_READONLY = "readonly";
const EMERGENCY_MODE_EMERGENCY = "emergency";
const EMERGENCY_MODE_LOCKDOWN = "lockdown";

function getEmergencyMode(env = process.env) {
  const mode = String(env.EMERGENCY_MODE || "")
    .trim()
    .toLowerCase();
  if (!mode || mode === EMERGENCY_MODE_OFF) return EMERGENCY_MODE_OFF;
  if (mode === "maintenance") return EMERGENCY_MODE_EMERGENCY;
  if (mode === EMERGENCY_MODE_READONLY || mode === EMERGENCY_MODE_EMERGENCY)
    return mode;
  return EMERGENCY_MODE_LOCKDOWN;
}

function writesAllowed() {
  return getEmergencyMode() === EMERGENCY_MODE_OFF;
}

module.exports = {
  EMERGENCY_MODE_OFF,
  EMERGENCY_MODE_READONLY,
  EMERGENCY_MODE_LOCKDOWN,
  getEmergencyMode,
  writesAllowed,
};

async function init() {}

async function saveProfile() {}

async function bumpRefresh() {}

async function saveIp() {}

async function updateIpLocation() {
  return false;
}

async function getUsersForDashboard() {
  return [];
}

async function getIpLocationsForDashboard() {
  return [];
}

async function deleteUserForDashboard() {
  throw new Error("Reports delete storage is not configured");
}

module.exports = {
  init,
  prune: async () => {},
  saveProfile,
  bumpRefresh,
  saveIp,
  updateIpLocation,
  getUsersForDashboard,
  getIpLocationsForDashboard,
  deleteUserForDashboard,
};

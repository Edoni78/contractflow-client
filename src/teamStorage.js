const PREFIX = 'cf_team_v1:';

export function loadTeam(orgId) {
  if (!orgId) return [];
  try {
    const raw = localStorage.getItem(PREFIX + orgId);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTeam(orgId, team) {
  if (!orgId) return;
  localStorage.setItem(PREFIX + orgId, JSON.stringify(team));
}

export function addTeamMember(orgId, member) {
  const team = loadTeam(orgId);
  const next = team.filter((p) => p.id !== member.id);
  next.push(member);
  saveTeam(orgId, next);
  return next;
}

export function clearTeam(orgId) {
  if (!orgId) return;
  localStorage.removeItem(PREFIX + orgId);
}

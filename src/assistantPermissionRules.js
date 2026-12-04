export function setEndpointAccess(value, permissions, endpointKey, enabled) {
  const endpoint = permissions.find(p => p.value === endpointKey && p.endpointAccess);
  if (!endpoint) return value;
  const keys = permissions.filter(p => p.group === endpoint.group).map(p => p.value);
  const remaining = value.filter(key => !keys.includes(key));
  return enabled ? [...remaining, ...keys] : remaining;
}

export function setEndpointMenus(value, permissions, endpointKey, selected) {
  const endpoint = permissions.find(p => p.value === endpointKey && p.endpointAccess);
  if (!endpoint) return value;
  const keys = permissions.filter(p => p.group === endpoint.group && !p.endpointAccess).map(p => p.value);
  const remaining = value.filter(key => !keys.includes(key));
  return value.includes(endpointKey) ? [...remaining, ...selected.filter(key => keys.includes(key))] : remaining;
}

export function normalizeAssistantPermissions(value, permissions) {
  const selected = value || [];
  return permissions.filter(p => selected.includes(p.value) && (p.endpointAccess ||
    permissions.some(endpoint => endpoint.endpointAccess && endpoint.group === p.group && selected.includes(endpoint.value))))
    .map(p => p.value);
}

// Dropdowns offer only the master records an admin has left Active. The value already saved
// on a record stays selectable, so an edit form does not go blank once that value is deactivated.
export const isActiveOrSelected = (item, idKey, selectedId) =>
  item?.status === 'Active'
  || (selectedId != null && selectedId !== '' && String(item?.[idKey]) === String(selectedId));

export const activeOptions = (list, idKey, selectedId) =>
  (Array.isArray(list) ? list : []).filter((item) => isActiveOrSelected(item, idKey, selectedId));

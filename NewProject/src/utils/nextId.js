export const nextId = (items) =>
  items.reduce((highest, item) => Math.max(highest, item.id), 0) + 1;

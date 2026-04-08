export const buildTimeSlots = (openHour = 8, closeHour = 22, durationMinutes = 60) => {
  const slots = [];

  for (let current = openHour * 60; current < closeHour * 60; current += durationMinutes) {
    const end = current + durationMinutes;
    const startHours = String(Math.floor(current / 60)).padStart(2, "0");
    const startMinutes = String(current % 60).padStart(2, "0");
    const endHours = String(Math.floor(end / 60)).padStart(2, "0");
    const endMinutes = String(end % 60).padStart(2, "0");

    slots.push({
      startTime: `${startHours}:${startMinutes}`,
      endTime: `${endHours}:${endMinutes}`,
      label: `${startHours}:${startMinutes} - ${endHours}:${endMinutes}`,
    });
  }

  return slots;
};

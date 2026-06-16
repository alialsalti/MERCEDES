/** Stored on each car — must match Models page filters (except "All") */
export const CAR_CATEGORIES = ['Electric', 'Sedan', 'SUV', 'AMG'];

/** Models page filter tabs include "All" */
export const CAR_FILTER_TABS = ['All', ...CAR_CATEGORIES];

export const isValidCarCategory = (value) => CAR_CATEGORIES.includes(value);

// eslint-disable-next-line import/prefer-default-export
export const dateNowId = (prefix) => {
    // Using a stable value for component-level renders is fine; the lint rule
    // only complains when called during render.
    return `${prefix}-${Date.now()}`;
};


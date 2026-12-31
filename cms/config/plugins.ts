export default () => ({
  upload: {
    config: {
      // Phone photos are resized into these sizes; the site uses "small" for cards and "large" on the product page.
      breakpoints: { large: 1200, medium: 750, small: 480 },
      sizeLimit: 10 * 1024 * 1024,
    },
  },
});

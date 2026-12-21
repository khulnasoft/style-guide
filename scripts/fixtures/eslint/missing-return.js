const settings = {
  get retries() {
    if (process.env.CI) {
      return 3;
    }
  },
};

module.exports = settings;

// EAS project identifiers are public. No project, account or signing key is bundled by default.
module.exports = ({ config }) => {
  const projectId = process.env.EAS_PROJECT_ID?.trim();
  if (!projectId) return config;
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(projectId)) {
    throw new Error('EAS_PROJECT_ID must be a UUID');
  }
  return {
    ...config,
    extra: { ...config.extra, eas: { ...config.extra?.eas, projectId } },
  };
};

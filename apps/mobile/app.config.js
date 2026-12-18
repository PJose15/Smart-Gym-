// EAS project identifiers are public. No project, account or signing key is bundled by default.
module.exports = ({ config }) => {
  const projectId = process.env.EAS_PROJECT_ID?.trim();
  const googleServicesFile = process.env.GOOGLE_SERVICES_JSON?.trim();
  const release = ['production', 'device'].includes(process.env.EAS_BUILD_PROFILE);
  if (release && !projectId) throw new Error('EAS_PROJECT_ID is required for device builds');
  if (release && process.env.EAS_BUILD_PLATFORM === 'android' && !googleServicesFile) {
    throw new Error('Set GOOGLE_SERVICES_JSON to the EAS file variable for Android notifications');
  }
  if (!projectId) return config;
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(projectId)) {
    throw new Error('EAS_PROJECT_ID must be a UUID');
  }
  return {
    ...config,
    android: {
      ...config.android,
      ...(googleServicesFile ? { googleServicesFile } : {}),
    },
    extra: { ...config.extra, eas: { ...config.extra?.eas, projectId } },
  };
};

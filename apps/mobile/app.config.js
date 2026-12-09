const { resolverAmbiente, verificarVariaveisPublicas } = require('./config/ambiente');
const { build } = require('./eas.json');

module.exports = ({ config }) => {
  verificarVariaveisPublicas(process.env);
  const ambiente = resolverAmbiente({
    ambiente: process.env.EXPO_PUBLIC_AMBIENTE,
    urlApi: process.env.EXPO_PUBLIC_API_URL,
    ferramentasTeste: process.env.EXPO_PUBLIC_FERRAMENTAS_TESTE === '1',
    desenvolvimento: process.env.NODE_ENV !== 'production' && !process.env.EAS_BUILD_PROFILE,
  });
  const homologacao = ambiente.ambiente === 'homologacao';
  const testePlayBilling = process.env.PDV_PLAY_BILLING_HOMOLOGACAO === '1';
  if (testePlayBilling && (
    !homologacao || ambiente.urlApi !== build.homologacao.env.EXPO_PUBLIC_API_URL || process.env.EAS_BUILD_PROFILE
  )) {
    throw new Error('O teste local do Play Billing exige o perfil e a API de homologação.');
  }
  const pacoteAndroid = homologacao && !testePlayBilling ? 'br.com.pdv.mobile.homologacao' : config.android.package;
  return {
    ...config,
    name: testePlayBilling ? 'PDV Homologação Play' : (homologacao ? 'PDV Homologação' : config.name),
    scheme: homologacao ? 'pdv-homologacao' : config.scheme,
    android: { ...config.android, package: pacoteAndroid },
    extra: { ...config.extra, ambiente: ambiente.ambiente, apiUrl: ambiente.urlApi ?? null },
  };
};

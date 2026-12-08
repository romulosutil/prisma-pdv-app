import { useLocalSearchParams } from 'expo-router';
import { useDados } from '@/dados/hooks';
import { useMeiosDisponiveis } from './meiosDisponiveis';
import { PixDinamico } from './PixDinamico';
import { PixEstatico } from './PixEstatico';
import { provedorPixDaRota } from './selecaoProvedorPix';

export function TelaPix() {
  const params = useLocalSearchParams<{ provedor?: string }>();
  const { comProvedor, conectados } = useMeiosDisponiveis();
  const { backend } = useDados();
  const provedor = provedorPixDaRota(params.provedor, {
    comProvedor,
    conectados,
    ambiente: process.env.EXPO_PUBLIC_AMBIENTE,
    servidor: backend?.modo === 'http' && Boolean(backend.criarCobrancaIntegrada),
  });
  return provedor ? <PixDinamico provedor={provedor} /> : <PixEstatico />;
}

import { useLocalSearchParams } from 'expo-router';
import { PixDinamico } from './PixDinamico';
import { PixEstatico } from './PixEstatico';
import { ehProvedorPix } from './rotulos';

export function TelaPix() {
  const params = useLocalSearchParams<{ provedor?: string }>();
  if (ehProvedorPix(params.provedor)) {
    return <PixDinamico provedor={params.provedor} />;
  }
  return <PixEstatico />;
}

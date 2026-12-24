// Todo lo que necesita el motor 3D, en un solo archivo que baja después de la portada.
import { Canvas } from '@react-three/fiber';
import type { Datos } from '../datos';
import { TACTIL, useUi } from '../entrada';
import type { Materiales } from './aparejo';
import type { Pueblo } from './cocido';
import { Mundo } from './Mundo';

export { cargarPueblo } from './cocido';
export { cargarMateriales } from './aparejo';

export function Escena({ datos, mats, pueblo }: { datos: Datos; mats: Materiales; pueblo: Pueblo }) {
  const dentro = useUi((u) => u.dentro);
  return (
    <Canvas shadows="soft" frameloop={dentro ? 'always' : 'demand'} dpr={[1, TACTIL ? 1.25 : 1.5]} camera={{ fov: TACTIL ? 72 : 68, near: 0.1, far: 9000 }}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMappingExposure: 1.18 }}>
      <Mundo datos={datos} mats={mats} pueblo={pueblo} />
    </Canvas>
  );
}

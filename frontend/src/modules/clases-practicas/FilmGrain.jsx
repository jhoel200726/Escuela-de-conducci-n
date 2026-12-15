import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'

/**
 * three.js discreto para el DESIGN-4: polvo de proyector (partículas blancas muy tenues)
 * que flota sobre el negro, como una sala de cine. Sin objetos 3D ni color.
 */
function Polvo({ cantidad = 900 }) {
  const ref = useRef()
  const pos = useMemo(() => {
    const p = new Float32Array(cantidad * 3)
    for (let i = 0; i < cantidad; i++) {
      p[i * 3] = (Math.random() - 0.5) * 22
      p[i * 3 + 1] = (Math.random() - 0.5) * 14
      p[i * 3 + 2] = (Math.random() - 0.5) * 6
    }
    return p
  }, [cantidad])

  useFrame((state, delta) => {
    const a = ref.current.geometry.attributes.position
    for (let i = 0; i < cantidad; i++) {
      let y = a.array[i * 3 + 1] + delta * 0.12 * (0.4 + (i % 7) / 7)
      if (y > 7) y = -7
      a.array[i * 3 + 1] = y
    }
    a.needsUpdate = true
    ref.current.rotation.z = state.pointer.x * 0.03
    ref.current.material.opacity = 0.32 + Math.sin(state.clock.elapsedTime * 9) * 0.03 // parpadeo de proyector
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.025} color="#ffffff" transparent opacity={0.32} sizeAttenuation depthWrite={false} />
    </points>
  )
}

export default function FilmGrain() {
  const reducido = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 8], fov: 60 }} dpr={[1, 1.5]} frameloop={reducido ? 'demand' : 'always'} gl={{ alpha: true }}>
        <Polvo />
      </Canvas>
    </div>
  )
}

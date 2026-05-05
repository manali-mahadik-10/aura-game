import { useRef, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing'
import * as THREE from 'three'

// ── Mouse tracker (global, no re-renders) ──────────────────────────
const mouse = { x: 0, y: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1
  })
}

// ── Particle Field ─────────────────────────────────────────────────
function ParticleField() {
  const meshRef = useRef()
  const mesh2Ref = useRef()

  const [positions1, positions2] = useMemo(() => {
    const count1 = 3000
    const count2 = 800
    const p1 = new Float32Array(count1 * 3)
    const p2 = new Float32Array(count2 * 3)

    for (let i = 0; i < count1; i++) {
      const r = 12 + Math.random() * 6
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      p1[i * 3]     = r * Math.sin(phi) * Math.cos(theta)
      p1[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      p1[i * 3 + 2] = r * Math.cos(phi)
    }

    for (let i = 0; i < count2; i++) {
      const r = 4 + Math.random() * 7
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      p2[i * 3]     = r * Math.sin(phi) * Math.cos(theta)
      p2[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      p2[i * 3 + 2] = r * Math.cos(phi)
    }

    return [p1, p2]
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.00008 * 60
      meshRef.current.rotation.x = t * 0.00003 * 60
    }
    if (mesh2Ref.current) {
      mesh2Ref.current.rotation.y = -t * 0.00006 * 60
      mesh2Ref.current.rotation.z = t * 0.00004 * 60
    }
  })

  return (
    <>
      {/* Background stars */}
      <points ref={meshRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions1, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.012}
          color="#8a6fd4"
          transparent
          opacity={0.6}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Foreground glow particles */}
      <points ref={mesh2Ref}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions2, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.025}
          color="#c4a8ff"
          transparent
          opacity={0.85}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </>
  )
}

// ── Fog Planes ─────────────────────────────────────────────────────
function FogPlanes() {
  const planesRef = useRef([])

  const planes = useMemo(() => [
    { z: -2, opacity: 0.06, color: '#2a1560', rotSpeed: 0.0002 },
    { z: -4, opacity: 0.05, color: '#1a0a40', rotSpeed: -0.0003 },
    { z: -6, opacity: 0.04, color: '#0d0525', rotSpeed: 0.0001 },
  ], [])

  useFrame(() => {
    planesRef.current.forEach((mesh, i) => {
      if (mesh) mesh.rotation.z += planes[i].rotSpeed
    })
  })

  return (
    <>
      {planes.map((p, i) => (
        <mesh
          key={i}
          ref={(el) => (planesRef.current[i] = el)}
          position={[0, 0, p.z]}
        >
          <planeGeometry args={[30, 30]} />
          <meshBasicMaterial
            color={p.color}
            transparent
            opacity={p.opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  )
}

// ── Lighting ───────────────────────────────────────────────────────
function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.1} color="#150a2a" />
      <pointLight position={[0, 2, 3]}  color="#6a35c0" intensity={2.5} />
      <pointLight position={[0, -3, 2]} color="#1a0a3a" intensity={1.2} />
      <spotLight
        position={[-4, 4, 2]}
        color="#2a1560"
        intensity={1.8}
        angle={0.6}
        penumbra={1}
      />
    </>
  )
}

// ── Camera Parallax ────────────────────────────────────────────────
function CameraRig() {
  const { camera } = useThree()

  useFrame(() => {
    camera.position.x += (mouse.x * 0.3 - camera.position.x) * 0.03
    camera.position.y += (mouse.y * 0.2 - camera.position.y) * 0.03
    camera.lookAt(0, 0, 0)
  })

  return null
}

// ── Main Scene ─────────────────────────────────────────────────────
export default function AuraScene() {
  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0,
      width: '100%', height: '100%',
      zIndex: 0,
    }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 75 }}
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#03010a' }}
      >
        <SceneLights />
        <ParticleField />
        <FogPlanes />
        <CameraRig />

        <EffectComposer>
          <Bloom
            intensity={1.8}
            luminanceThreshold={0.2}
            luminanceSmoothing={0.9}
            radius={0.9}
          />
          <Vignette offset={0.3} darkness={1.1} />
          <ChromaticAberration offset={[0.0005, 0.0005]} />
        </EffectComposer>
      </Canvas>
    </div>
  )
}
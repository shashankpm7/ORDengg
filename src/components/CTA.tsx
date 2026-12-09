import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'motion/react';
import { CTA_CONTENT } from '../data/content';
import { MagneticButton } from './MagneticButton';

class WireframeErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/* Wireframe Yellow 3D Arch Bridge / Dam Structure */
const WireframeBridgeModel: React.FC<{ reducedMotion: boolean }> = ({
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  const { archGeo, deckGeo, cableLinesGeo } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const x = (t - 0.5) * 6.4;
      const y = Math.cos((t - 0.5) * Math.PI) * 1.9 - 0.65;
      pts.push(new THREE.Vector3(x, y, 0));
    }
    const archCurve = new THREE.CatmullRomCurve3(pts);
    const archGeoBuilt = new THREE.TubeGeometry(archCurve, 32, 0.12, 8, false);
    const deckGeoBuilt = new THREE.BoxGeometry(7.2, 0.22, 1.35, 16, 1, 3);

    // Vertical suspender cables linking arch to bridge deck
    const cablePts: number[] = [];
    for (let i = 3; i <= 25; i += 2) {
      const p = pts[i];
      cablePts.push(p.x, p.y, -0.42, p.x, -0.35, -0.42);
      cablePts.push(p.x, p.y, 0.42, p.x, -0.35, 0.42);
    }
    const cableGeoBuilt = new THREE.BufferGeometry();
    cableGeoBuilt.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(cablePts, 3),
    );

    return {
      archGeo: archGeoBuilt,
      deckGeo: deckGeoBuilt,
      cableLinesGeo: cableGeoBuilt,
    };
  }, []);

  useEffect(() => {
    return () => {
      archGeo.dispose();
      deckGeo.dispose();
      cableLinesGeo.dispose();
    };
  }, [archGeo, deckGeo, cableLinesGeo]);

  useFrame((state, delta) => {
    if (!groupRef.current || reducedMotion) return;
    groupRef.current.rotation.y += Math.min(delta, 0.05) * 0.28;
    groupRef.current.rotation.x = 0.22 + Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
  });

  return (
    <group ref={groupRef} rotation={[0.22, 0.55, 0]}>
      {/* Twin parabolic bridge/dam arches */}
      <mesh geometry={archGeo} position={[0, 0, 0.42]}>
        <meshBasicMaterial color="#FFC400" wireframe />
      </mesh>
      <mesh geometry={archGeo} position={[0, 0, -0.42]}>
        <meshBasicMaterial color="#FFC400" wireframe />
      </mesh>

      {/* Roadway deck wireframe */}
      <mesh geometry={deckGeo} position={[0, -0.35, 0]}>
        <meshBasicMaterial color="#FFC400" wireframe transparent opacity={0.6} />
      </mesh>

      {/* Pier abutments */}
      <mesh position={[-2.95, -1.0, 0]}>
        <boxGeometry args={[0.55, 1.3, 1.35]} />
        <meshBasicMaterial color="#FFC400" wireframe transparent opacity={0.5} />
      </mesh>
      <mesh position={[2.95, -1.0, 0]}>
        <boxGeometry args={[0.55, 1.3, 1.35]} />
        <meshBasicMaterial color="#FFC400" wireframe transparent opacity={0.5} />
      </mesh>

      {/* Vertical suspender struts */}
      <lineSegments geometry={cableLinesGeo}>
        <lineBasicMaterial color="#FFD84D" transparent opacity={0.55} />
      </lineSegments>
    </group>
  );
};

const CssWireframeFallback: React.FC = () => (
  <svg
    viewBox="0 0 360 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="h-full w-full opacity-75"
    aria-hidden="true"
  >
    <path d="M24 148 H336" stroke="#FFC400" strokeWidth="2" />
    <path d="M40 148 C100 32, 260 32, 320 148" stroke="#FFC400" strokeWidth="2.2" />
    <path
      d="M80 148 V98 M120 148 V68 M160 148 V54 M200 148 V54 M240 148 V68 M280 148 V98"
      stroke="rgba(255,196,0,0.55)"
      strokeWidth="1.2"
    />
  </svg>
);

interface CTAProps {
  onRequestProposal: () => void;
}

export const CTA: React.FC<CTAProps> = ({ onRequestProposal }) => {
  const [webglReady, setWebglReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      if (gl) {
        setWebglReady(true);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch {
      setWebglReady(false);
    }
  }, []);

  return (
    <section className="relative overflow-hidden bg-[#111111] py-20 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-[28px] border border-[#FFC400]/35 bg-[#121212] p-8 yellow-glow sm:p-12 lg:p-16"
        >
          {/* Glowing yellow radial wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 -right-24 h-[380px] w-[380px] rounded-full bg-[#FFC400]/22 blur-[110px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-24 h-[320px] w-[320px] rounded-full bg-[#FFC400]/12 blur-[110px]"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#FFC400] uppercase">
                {CTA_CONTENT.eyebrow}
              </p>
              <h2
                className="mt-4 font-display text-3xl font-bold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                {CTA_CONTENT.heading}
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75">
                {CTA_CONTENT.description}
              </p>

              <div className="mt-8">
                <MagneticButton
                  variant="primary"
                  size="lg"
                  showArrow
                  onClick={onRequestProposal}
                >
                  {CTA_CONTENT.buttonLabel}
                </MagneticButton>
              </div>
            </div>

            {/* Rotating 3D Wireframe Arch Bridge */}
            <div className="h-[230px] w-full sm:h-[260px] lg:col-span-5">
              {webglReady ? (
                <WireframeErrorBoundary fallback={<CssWireframeFallback />}>
                  <Canvas
                    dpr={1}
                    camera={{ position: [0, 0.8, 6.2], fov: 42 }}
                    gl={{ alpha: true, antialias: true }}
                  >
                    <WireframeBridgeModel reducedMotion={reducedMotion} />
                  </Canvas>
                </WireframeErrorBoundary>
              ) : (
                <CssWireframeFallback />
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

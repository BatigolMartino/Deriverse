import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Icosahedron, useCursor } from '@react-three/drei';
import * as THREE from 'three';

const Crystal = () => {
    const meshRef = useRef<THREE.Mesh>(null!);
    const [hovered, setHover] = React.useState(false);

    useCursor(hovered);

    useFrame((state) => {
        const time = state.clock.getElapsedTime();
        // Rotate constantly
        meshRef.current.rotation.y = time * 0.2;
        meshRef.current.rotation.x = Math.sin(time * 0.5) * 0.2;

        // Follow mouse gently
        const { x, y } = state.mouse;
        meshRef.current.rotation.y += x * 0.5;
        meshRef.current.rotation.x -= y * 0.5;

        // Float up and down
        meshRef.current.position.y = Math.sin(time) * 0.1;
    });

    return (
        <Icosahedron args={[1, 0]} ref={meshRef} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}>
            <meshPhysicalMaterial
                color="#8b5cf6" // Purple tint
                roughness={0}
                metalness={0.1}
                transmission={0.9} // Glass-like
                thickness={2}
                clearcoat={1}
            />
        </Icosahedron>
    );
};

export const Interactive3D: React.FC = () => {
    return (
        <div className="w-full h-[300px] flex justify-center items-center relative overflow-hidden rounded-xl border border-border/50 bg-accent/5 backdrop-blur-sm">
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-64 h-64 bg-primary/20 rounded-full blur-3xl opacity-20 animate-pulse" />
            </div>

            <Canvas camera={{ position: [0, 0, 3], fov: 45 }}>
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <pointLight position={[-10, -10, -10]} intensity={0.5} color="#6366f1" />
                <Crystal />
            </Canvas>

            <div className="absolute bottom-4 text-xs text-muted-foreground font-mono">
                Interactive Crystal Engine v1.0
            </div>
        </div>
    );
};

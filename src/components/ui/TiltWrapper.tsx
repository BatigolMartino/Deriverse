import React from 'react';
import Tilt from 'react-parallax-tilt';

interface TiltWrapperProps {
    children: React.ReactNode;
    className?: string;
    tiltMaxAngleX?: number;
    tiltMaxAngleY?: number;
}

export const TiltWrapper: React.FC<TiltWrapperProps> = ({
    children,
    className,
    tiltMaxAngleX = 15,
    tiltMaxAngleY = 15
}) => {
    return (
        <Tilt
            className={className}
            tiltMaxAngleX={tiltMaxAngleX}
            tiltMaxAngleY={tiltMaxAngleY}
            scale={1.05}
            transitionSpeed={1000}
            perspective={800}
            glareEnable={true}
            glareMaxOpacity={0.3}
            glareColor="#ffffff"
            glarePosition="all"
            glareBorderRadius="12px"
            gyroscope={true}
        >
            <div className="transform-gpu transition-transform duration-200 hover:shadow-2xl">
                {children}
            </div>
        </Tilt>
    );
};

import React, { useEffect } from 'react';
import { PointerLockControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';

const Player = () => {
  const { camera } = useThree();
  const Player = React.createRef();

  const handleClick = () => {
    // Handle click logic here
  };

  useEffect(() => {
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  return (
    <>
      <PointerLockControls ref={Player} args={[camera, document.body]} />
    </>
  );
};

export default Player;

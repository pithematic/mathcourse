import { useEffect, useState } from 'react';

interface VideoWatermarkProps {
  nickname: string;
  phone: string;
}

export default function VideoWatermark({ nickname, phone }: VideoWatermarkProps) {
  const [positionX, setPositionX] = useState(-30);
  const [positionY, setPositionY] = useState(30);

  const watermarkText = `${nickname} ${phone}`;

  useEffect(() => {
    const interval = setInterval(() => {
      setPositionX((prev) => {
        const newX = prev + 0.3;
        // 超出右边界后，从左边重新进入，并随机调整垂直位置
        if (newX > 100) {
          setPositionY(20 + Math.random() * 50);
          return -30;
        }
        return newX;
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      style={{
        position: 'absolute',
        left: `${positionX}%`,
        top: `${positionY}%`,
        color: 'rgba(255, 255, 255, 0.3)',
        fontSize: 14,
        fontWeight: 500,
        pointerEvents: 'none',
        userSelect: 'none',
        whiteSpace: 'nowrap',
        textShadow: '1px 1px 2px rgba(0, 0, 0, 0.3)',
        zIndex: 10,
      }}
    >
      {watermarkText}
    </div>
  );
}

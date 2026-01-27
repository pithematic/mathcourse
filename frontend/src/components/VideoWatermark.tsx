import { useEffect, useState } from 'react';

interface VideoWatermarkProps {
  nickname: string;
  phone: string;
  containerRef?: React.RefObject<HTMLDivElement>;
}

// 隐藏手机号中间4位
function maskPhone(phone: string): string {
  if (phone.length !== 11) return phone;
  return `${phone.slice(0, 3)}****${phone.slice(7)}`;
}

export default function VideoWatermark({ nickname, phone }: VideoWatermarkProps) {
  const [position, setPosition] = useState({ x: 10, y: 20 });
  const [direction, setDirection] = useState({ dx: 1, dy: 1 });

  const watermarkText = `${nickname} ${maskPhone(phone)}`;

  useEffect(() => {
    const interval = setInterval(() => {
      setPosition((prev) => {
        let newX = prev.x + direction.dx * 0.5;
        let newY = prev.y + direction.dy * 0.3;
        let newDx = direction.dx;
        let newDy = direction.dy;

        // 边界检测，反弹
        if (newX <= 0 || newX >= 70) {
          newDx = -direction.dx;
          newX = Math.max(0, Math.min(70, newX));
        }
        if (newY <= 5 || newY >= 85) {
          newDy = -direction.dy;
          newY = Math.max(5, Math.min(85, newY));
        }

        if (newDx !== direction.dx || newDy !== direction.dy) {
          setDirection({ dx: newDx, dy: newDy });
        }

        return { x: newX, y: newY };
      });
    }, 50);

    return () => clearInterval(interval);
  }, [direction]);

  return (
    <div
      style={{
        position: 'absolute',
        left: `${position.x}%`,
        top: `${position.y}%`,
        color: 'rgba(255, 255, 255, 0.3)',
        fontSize: 14,
        fontWeight: 500,
        pointerEvents: 'none',
        userSelect: 'none',
        whiteSpace: 'nowrap',
        textShadow: '1px 1px 2px rgba(0, 0, 0, 0.3)',
        zIndex: 10,
        transition: 'left 0.05s linear, top 0.05s linear',
      }}
    >
      {watermarkText}
    </div>
  );
}

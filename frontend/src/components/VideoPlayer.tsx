import { Typography } from 'antd';
import VideoWatermark from './VideoWatermark';
import { useUser } from '../contexts/UserContext';

const { Text } = Typography;

interface VideoPlayerProps {
  src: string | null;
}

export default function VideoPlayer({ src }: VideoPlayerProps) {
  const { user } = useUser();

  if (!src) {
    return (
      <div
        style={{
          backgroundColor: '#000',
          borderRadius: 8,
          aspectRatio: '16/9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: '#666' }}>暂无视频</Text>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden' }}>
      <video
        src={src}
        controls
        preload="metadata"
        playsInline
        controlsList="nodownload"
        style={{
          width: '100%',
          display: 'block',
          backgroundColor: '#000',
        }}
      />
      {/* 浮动水印 */}
      {user && (
        <VideoWatermark nickname={user.nickname} phone={user.phone} />
      )}
    </div>
  );
}

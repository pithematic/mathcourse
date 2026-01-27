import { Typography } from 'antd';

const { Text } = Typography;

interface VideoPlayerProps {
  src: string | null;
}

export default function VideoPlayer({ src }: VideoPlayerProps) {
  console.log('VideoPlayer src:', src);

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
        <Text style={{ color: '#666' }}>暂无视频 (src is null)</Text>
      </div>
    );
  }

  return (
    <div style={{ borderRadius: 8, overflow: 'hidden' }}>
      <video
        src={src}
        controls
        preload="metadata"
        playsInline
        style={{
          width: '100%',
          display: 'block',
          backgroundColor: '#000',
        }}
      />
    </div>
  );
}

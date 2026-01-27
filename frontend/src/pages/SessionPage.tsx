import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography,
  Card,
  Spin,
  Button,
  Space,
  Tag,
  Divider,
  message,
  Breadcrumb,
} from 'antd';
import {
  ArrowLeftOutlined,
  PlayCircleOutlined,
  BookOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { coursesApi } from '../api/courses';
import type { Session } from '../api/courses';

const { Title, Text, Paragraph } = Typography;

function formatDuration(seconds: number | null): string {
  if (!seconds) return '--';
  const mins = Math.floor(seconds / 60);
  return `${mins}分钟`;
}

export default function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    if (id) {
      loadSession(id);
    }
  }, [id]);

  const loadSession = async (sessionId: string) => {
    try {
      const data = await coursesApi.getSession(sessionId);
      setSession(data);
    } catch (error) {
      message.error('加载课时失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!session) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Text type="secondary">课时不存在</Text>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '24px 20px' }}>
      <Breadcrumb
        items={[
          { title: <a onClick={() => navigate('/courses')}>课程大纲</a> },
          { title: session.module?.name },
          { title: session.title },
        ]}
        style={{ marginBottom: 16 }}
      />

      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/courses')}
        style={{ marginBottom: 16 }}
      >
        返回大纲
      </Button>

      <Card>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Space align="center">
              <Title level={3} style={{ margin: 0 }}>
                {session.title}
              </Title>
              {session.isFree ? (
                <Tag color="blue">免费</Tag>
              ) : (
                <Tag color="orange">付费</Tag>
              )}
            </Space>
            <Paragraph type="secondary" style={{ marginTop: 8 }}>
              {session.subtitle}
            </Paragraph>
          </div>

          <Space size="large">
            <Space>
              <ClockCircleOutlined />
              <Text>时长: {formatDuration(session.videoDuration)}</Text>
            </Space>
            <Space>
              <BookOutlined />
              <Text>习题: {session.questions?.length || 0} 道</Text>
            </Space>
          </Space>

          {session.keyPoints && session.keyPoints.length > 0 && (
            <>
              <Divider />
              <div>
                <Title level={5}>核心知识点</Title>
                <Space wrap>
                  {(session.keyPoints as string[]).map((point, idx) => (
                    <Tag key={idx} color="blue">
                      {point}
                    </Tag>
                  ))}
                </Space>
              </div>
            </>
          )}

          <Divider />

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
            <Space direction="vertical" align="center">
              <PlayCircleOutlined style={{ fontSize: 64, color: '#fff' }} />
              <Text style={{ color: '#fff' }}>视频播放区域 (Phase 4)</Text>
            </Space>
          </div>

          {session.questions && session.questions.length > 0 && (
            <>
              <Divider />
              <div>
                <Title level={5}>课后练习</Title>
                <Text type="secondary">
                  共 {session.questions.length} 道习题，完成后可查看解析
                </Text>
                <Button
                  type="primary"
                  style={{ marginTop: 16 }}
                  onClick={() => navigate(`/session/${id}/practice`)}
                >
                  开始练习
                </Button>
              </div>
            </>
          )}
        </Space>
      </Card>
    </div>
  );
}

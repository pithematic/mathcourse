import { useNavigate } from 'react-router-dom';
import { Typography, Card, Space, Button } from 'antd';
import {
  BookOutlined,
  PlayCircleOutlined,
  RightOutlined,
} from '@ant-design/icons';

const { Title, Paragraph } = Typography;

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '60px 20px' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <Title level={1} style={{ marginBottom: 8 }}>
            小学奥数课程
          </Title>
          <Paragraph style={{ fontSize: 18, color: '#666' }}>
            三年级专属 · 60节精品课程 · 系统学习奥数知识
          </Paragraph>
        </div>

        <Card
          hoverable
          onClick={() => navigate('/courses')}
          style={{ cursor: 'pointer' }}
        >
          <Space
            style={{ width: '100%', justifyContent: 'space-between' }}
            align="center"
          >
            <Space direction="vertical" size="small">
              <Space>
                <BookOutlined style={{ fontSize: 24, color: '#6366F1' }} />
                <Title level={4} style={{ margin: 0 }}>
                  课程大纲
                </Title>
              </Space>
              <Paragraph style={{ margin: 0, color: '#666' }}>
                课程涵盖计算、几何、数论、计数、应用题五大模块，由浅入深，循序渐进。
              </Paragraph>
            </Space>
            <RightOutlined style={{ fontSize: 20, color: '#999' }} />
          </Space>
        </Card>

        <Card>
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <Space>
              <PlayCircleOutlined style={{ fontSize: 24, color: '#6366F1' }} />
              <Title level={4} style={{ margin: 0 }}>
                视频学习
              </Title>
            </Space>
            <Paragraph style={{ margin: 0, color: '#666' }}>
              每节课包含高清视频讲解和配套练习题，支持在线观看和进度保存。
            </Paragraph>
          </Space>
        </Card>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Button
            type="primary"
            size="large"
            onClick={() => navigate('/courses')}
          >
            开始学习
          </Button>
        </div>
      </Space>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Typography,
  Card,
  List,
  Tag,
  Space,
  Spin,
  message,
  Progress,
  Input,
  Layout,
  Menu,
  Button,
} from 'antd';
import {
  PlayCircleOutlined,
  LockOutlined,
  ClockCircleOutlined,
  BookOutlined,
  SearchOutlined,
  CheckCircleOutlined,
  StarFilled,
} from '@ant-design/icons';
import { coursesApi } from '../api/courses';
import type { Module, Session } from '../api/courses';

const { Title, Text, Paragraph } = Typography;
const { Sider, Content } = Layout;

function formatDuration(seconds: number | null): string {
  if (!seconds) return '--';
  const mins = Math.floor(seconds / 60);
  return `${mins}min`;
}

function DifficultyStars({ level }: { level: number }) {
  return (
    <Space size={2}>
      {[1, 2, 3, 4, 5].map((i) => (
        <StarFilled
          key={i}
          style={{
            fontSize: 12,
            color: i <= level ? '#faad14' : '#e8e8e8',
          }}
        />
      ))}
    </Space>
  );
}

export default function CoursesPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [modules, setModules] = useState<Module[]>([]);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    loadOutline();
  }, []);

  const loadOutline = async () => {
    try {
      const data = await coursesApi.getOutline();
      setModules(data);
      // 默认选中第一节课
      if (data.length > 0 && data[0].sessions && data[0].sessions.length > 0) {
        setSelectedSession(data[0].sessions[0]);
      }
    } catch (error) {
      console.error('加载课程大纲失败:', error);
      message.error('加载课程大纲失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSessionClick = (session: Session) => {
    setSelectedSession(session);
  };

  // 获取所有课时的扁平列表
  const allSessions = modules.flatMap((m) =>
    (m.sessions || []).map((s) => ({ ...s, moduleName: m.name, moduleColor: m.color }))
  );

  // 搜索过滤
  const filteredSessions = searchText
    ? allSessions.filter(
        (s) =>
          s.title.includes(searchText) ||
          s.subtitle?.includes(searchText) ||
          s.moduleName.includes(searchText)
      )
    : allSessions;

  const totalSessions = allSessions.length;
  const completedSessions = 0; // TODO: 从进度数据获取

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      {/* 左侧边栏 - 课程列表 */}
      <Sider
        width={320}
        style={{
          background: '#fff',
          borderRight: '1px solid #f0f0f0',
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
        }}
      >
        <div style={{ padding: 20 }}>
          <Title level={4} style={{ color: '#6366F1', marginBottom: 4 }}>
            小学奥数课程大纲
          </Title>
          <Text type="secondary" style={{ fontSize: 12 }}>
            5-6年级 · {totalSessions}个章节 · 30小时
          </Text>

          {/* 进度条 */}
          <div style={{ marginTop: 16, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>总体进度</Text>
              <Text style={{ fontSize: 12 }}>
                {Math.round((completedSessions / totalSessions) * 100)}%
              </Text>
            </div>
            <Progress
              percent={Math.round((completedSessions / totalSessions) * 100)}
              showInfo={false}
              strokeColor="#6366F1"
              size="small"
            />
            <Text type="secondary" style={{ fontSize: 11 }}>
              已完成 {completedSessions} / {totalSessions} 章节
            </Text>
          </div>

          {/* 搜索框 */}
          <Input
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            placeholder="搜索章节或模块..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ marginBottom: 16 }}
          />

          {/* 课程列表 */}
          <div style={{ maxHeight: 'calc(100vh - 280px)', overflow: 'auto' }}>
            {filteredSessions.map((session, index) => (
              <div
                key={session.id}
                onClick={() => handleSessionClick(session)}
                style={{
                  padding: '12px',
                  marginBottom: 8,
                  borderRadius: 8,
                  cursor: 'pointer',
                  background: selectedSession?.id === session.id ? '#f0f5ff' : '#fafafa',
                  border: selectedSession?.id === session.id ? '1px solid #6366F1' : '1px solid transparent',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      #{String(index + 1).padStart(2, '0')}
                    </Text>
                    <div style={{ fontWeight: 500, marginTop: 2 }}>{session.title}</div>
                  </div>
                  <Tag
                    color={session.moduleColor || '#6366F1'}
                    style={{ fontSize: 10, marginLeft: 8 }}
                  >
                    {session.moduleName}
                  </Tag>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Sider>

      {/* 右侧主内容区 */}
      <Content style={{ marginLeft: 320, padding: 24 }}>
        {selectedSession ? (
          <div style={{ maxWidth: 800 }}>
            {/* 顶部标签和标题 */}
            <div style={{ marginBottom: 24 }}>
              <Space style={{ marginBottom: 8 }}>
                <Tag color="#6366F1">计算模块</Tag>
                <DifficultyStars level={selectedSession.difficulty} />
              </Space>
              <Title level={2} style={{ marginBottom: 8, marginTop: 0 }}>
                {selectedSession.title}
              </Title>
              <Text type="secondary">{selectedSession.subtitle}</Text>
            </div>

            {/* 核心考点和录播参数 */}
            <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
              <Card style={{ flex: 1 }} size="small">
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                  <div
                    style={{
                      width: 4,
                      height: 16,
                      background: '#6366F1',
                      borderRadius: 2,
                      marginRight: 8,
                    }}
                  />
                  <Text strong>核心考点</Text>
                </div>
                {selectedSession.keyPoints && (selectedSession.keyPoints as string[]).length > 0 ? (
                  <Space direction="vertical" size={8}>
                    {(selectedSession.keyPoints as string[]).map((point, idx) => (
                      <Space key={idx}>
                        <CheckCircleOutlined style={{ color: '#52c41a' }} />
                        <Text>{point}</Text>
                      </Space>
                    ))}
                  </Space>
                ) : (
                  <Text type="secondary">暂无知识点</Text>
                )}
              </Card>

              <Card style={{ width: 200 }} size="small">
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                  <div
                    style={{
                      width: 4,
                      height: 16,
                      background: '#6366F1',
                      borderRadius: 2,
                      marginRight: 8,
                    }}
                  />
                  <Text strong>录播参数</Text>
                </div>
                <Space direction="vertical" size={12}>
                  <div>
                    <Text type="secondary" style={{ fontSize: 12 }}>建议时长</Text>
                    <div style={{ color: '#6366F1', fontSize: 18, fontWeight: 500 }}>
                      {formatDuration(selectedSession.videoDuration)}
                    </div>
                  </div>
                  <div>
                    <Text type="secondary" style={{ fontSize: 12 }}>难度评级</Text>
                    <div style={{ marginTop: 4 }}>
                      <DifficultyStars level={selectedSession.difficulty} />
                    </div>
                  </div>
                  <div>
                    <Text type="secondary" style={{ fontSize: 12 }}>所属模块</Text>
                    <div>
                      <Tag color="#6366F1">计算模块</Tag>
                    </div>
                  </div>
                </Space>
              </Card>
            </div>

            {/* 视频播放区域 */}
            <Card
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 12,
              }}
              styles={{ body: { padding: 0 } }}
            >
              <div
                style={{
                  aspectRatio: '16/9',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                }}
              >
                <PlayCircleOutlined style={{ fontSize: 64, marginBottom: 16 }} />
                <Text style={{ color: '#fff' }}>点击开始学习该章节视频课程</Text>
              </div>
            </Card>

            {/* 课后练习入口 */}
            {selectedSession._count && selectedSession._count.questions > 0 && (
              <Card style={{ marginTop: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Text strong style={{ fontSize: 16 }}>课后练习</Text>
                    <div style={{ marginTop: 4 }}>
                      <Text type="secondary">
                        共 {selectedSession._count.questions} 道习题，巩固本节知识点
                      </Text>
                    </div>
                  </div>
                  <Button
                    type="primary"
                    size="large"
                    onClick={() => navigate(`/practice/${selectedSession.id}`)}
                  >
                    开始练习
                  </Button>
                </div>
              </Card>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 100 }}>
            <Text type="secondary">请从左侧选择一节课程</Text>
          </div>
        )}
      </Content>
    </Layout>
  );
}

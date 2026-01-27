import { useEffect, useState } from 'react';
import { Card, Table, Button, Tag, Typography, Space, message, Modal, Upload, Select } from 'antd';
import { UploadOutlined, PlayCircleOutlined, LinkOutlined } from '@ant-design/icons';
import { coursesApi } from '../../api/courses';
import type { Module, Session } from '../../api/courses';

const { Title, Text } = Typography;

export default function VideosManagePage() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await coursesApi.getOutline();
      setModules(data);
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async (sessionId: string) => {
    try {
      const session = await coursesApi.getSession(sessionId);
      if (session.videoUrl) {
        setPreviewUrl(session.videoUrl);
      } else {
        message.warning('该课时暂无视频');
      }
    } catch (error) {
      message.error('获取视频失败');
    }
  };

  const columns = [
    {
      title: '课时',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '所属模块',
      dataIndex: 'moduleName',
      key: 'moduleName',
      render: (name: string, record: any) => (
        <Tag color={record.moduleColor}>{name}</Tag>
      ),
    },
    {
      title: '视频时长',
      dataIndex: 'videoDuration',
      key: 'videoDuration',
      width: 100,
      render: (s: number | null) => s ? `${Math.floor(s / 60)}分钟` : '--',
    },
    {
      title: '视频状态',
      key: 'videoStatus',
      width: 100,
      render: (_: any, record: Session) => (
        record.videoStorageKey ? (
          <Tag color="green">已上传</Tag>
        ) : (
          <Tag color="orange">未上传</Tag>
        )
      ),
    },
    {
      title: '存储路径',
      dataIndex: 'videoStorageKey',
      key: 'videoStorageKey',
      ellipsis: true,
      render: (key: string | null) => key || <Text type="secondary">--</Text>,
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="link"
            icon={<PlayCircleOutlined />}
            onClick={() => handlePreview(record.id)}
            disabled={!record.videoStorageKey}
          >
            预览
          </Button>
        </Space>
      ),
    },
  ];

  // 所有课时数据
  const allSessions = modules.flatMap((m) =>
    (m.sessions || []).map((s) => ({
      ...s,
      moduleName: m.name,
      moduleColor: m.color,
    }))
  );

  const uploadedCount = allSessions.filter((s) => s.videoStorageKey).length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>视频管理</Title>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Space size="large">
          <div>
            <Text type="secondary">已上传视频：</Text>
            <Text strong style={{ color: '#52c41a' }}>{uploadedCount}</Text>
            <Text type="secondary"> / {allSessions.length} 课时</Text>
          </div>
          <div>
            <Text type="secondary">存储位置：</Text>
            <Text>Cloudflare R2</Text>
          </div>
        </Space>
      </Card>

      <Card>
        <Table
          dataSource={allSessions}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          size="small"
        />
      </Card>

      <Modal
        title="视频预览"
        open={!!previewUrl}
        onCancel={() => setPreviewUrl(null)}
        footer={null}
        width={800}
      >
        {previewUrl && (
          <video
            src={previewUrl}
            controls
            style={{ width: '100%' }}
          />
        )}
      </Modal>
    </div>
  );
}

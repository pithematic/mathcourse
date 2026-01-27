import { useEffect, useState } from 'react';
import { Card, Table, Button, Tag, Space, Typography, Modal, Form, Input, InputNumber, Switch, message, Tabs } from 'antd';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { coursesApi } from '../../api/courses';
import type { Module, Session } from '../../api/courses';

const { Title } = Typography;

export default function CoursesManagePage() {
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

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

  const handleEditSession = (session: Session) => {
    setEditingSession(session);
    form.setFieldsValue({
      title: session.title,
      subtitle: session.subtitle,
      difficulty: session.difficulty,
      isFree: session.isFree,
      videoDuration: session.videoDuration,
    });
    setModalVisible(true);
  };

  const handleSaveSession = async () => {
    // TODO: 实现保存功能（需要后端API）
    message.success('保存成功（模拟）');
    setModalVisible(false);
  };

  const moduleColumns = [
    { title: '模块名称', dataIndex: 'name', key: 'name' },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: '课时数',
      key: 'sessionCount',
      render: (_: any, record: Module) => record.sessions?.length || 0,
    },
    {
      title: '颜色',
      dataIndex: 'color',
      key: 'color',
      render: (color: string) => (
        <Tag color={color}>{color}</Tag>
      ),
    },
  ];

  const sessionColumns = [
    { title: '序号', dataIndex: 'sortOrder', key: 'sortOrder', width: 60 },
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '副标题', dataIndex: 'subtitle', key: 'subtitle', ellipsis: true },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      width: 80,
      render: (d: number) => `${'⭐'.repeat(d)}`,
    },
    {
      title: '时长',
      dataIndex: 'videoDuration',
      key: 'videoDuration',
      width: 80,
      render: (s: number) => s ? `${Math.floor(s / 60)}分钟` : '--',
    },
    {
      title: '免费',
      dataIndex: 'isFree',
      key: 'isFree',
      width: 60,
      render: (isFree: boolean) => isFree ? <Tag color="green">是</Tag> : <Tag>否</Tag>,
    },
    {
      title: '习题数',
      key: 'questionCount',
      width: 80,
      render: (_: any, record: Session) => record._count?.questions || 0,
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: Session) => (
        <Button
          type="link"
          icon={<EditOutlined />}
          onClick={() => handleEditSession(record)}
        >
          编辑
        </Button>
      ),
    },
  ];

  const allSessions = modules.flatMap((m) =>
    (m.sessions || []).map((s) => ({ ...s, moduleName: m.name }))
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>课程管理</Title>
      </div>

      <Tabs
        items={[
          {
            key: 'sessions',
            label: '课时列表',
            children: (
              <Table
                dataSource={allSessions}
                columns={sessionColumns}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 10 }}
                size="small"
              />
            ),
          },
          {
            key: 'modules',
            label: '模块列表',
            children: (
              <Table
                dataSource={modules}
                columns={moduleColumns}
                rowKey="id"
                loading={loading}
                pagination={false}
                size="small"
              />
            ),
          },
        ]}
      />

      <Modal
        title="编辑课时"
        open={modalVisible}
        onOk={handleSaveSession}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="标题" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="subtitle" label="副标题">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="difficulty" label="难度 (1-5)">
            <InputNumber min={1} max={5} />
          </Form.Item>
          <Form.Item name="videoDuration" label="视频时长（秒）">
            <InputNumber min={0} />
          </Form.Item>
          <Form.Item name="isFree" label="免费课时" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

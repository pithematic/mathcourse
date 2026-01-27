import { useEffect, useState } from 'react';
import { Card, Table, Button, Tag, Space, Typography, Modal, Select, message, Input } from 'antd';
import { EyeOutlined, SearchOutlined } from '@ant-design/icons';
import { coursesApi } from '../../api/courses';
import type { Module, Question } from '../../api/courses';
import MathText from '../../components/MathText';

const { Title, Text } = Typography;

export default function QuestionsManagePage() {
  const [modules, setModules] = useState<Module[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [previewQuestion, setPreviewQuestion] = useState<Question | null>(null);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    try {
      const data = await coursesApi.getOutline();
      setModules(data);
      // 默认加载第一个课时的习题
      if (data[0]?.sessions?.[0]) {
        loadQuestions(data[0].sessions[0].id);
        setSelectedSessionId(data[0].sessions[0].id);
      }
    } catch (error) {
      message.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const loadQuestions = async (sessionId: string) => {
    setLoading(true);
    try {
      const data = await coursesApi.getQuestionsBySession(sessionId);
      setQuestions(data);
    } catch (error) {
      message.error('加载习题失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSessionChange = (sessionId: string) => {
    setSelectedSessionId(sessionId);
    loadQuestions(sessionId);
  };

  const typeLabels: Record<string, { label: string; color: string }> = {
    single_choice: { label: '单选', color: 'blue' },
    multiple_choice: { label: '多选', color: 'purple' },
    fill_blank: { label: '填空', color: 'green' },
  };

  const columns = [
    {
      title: '编号',
      dataIndex: 'externalId',
      key: 'externalId',
      width: 80,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (type: string) => (
        <Tag color={typeLabels[type]?.color}>{typeLabels[type]?.label}</Tag>
      ),
    },
    {
      title: '题目预览',
      dataIndex: 'stemHtml',
      key: 'stemHtml',
      ellipsis: true,
      render: (text: string) => (
        <Text ellipsis style={{ maxWidth: 300 }}>
          {text.replace(/!\[.*?\]\(.*?\)/g, '[图片]').replace(/\$.*?\$/g, '[公式]').slice(0, 50)}...
        </Text>
      ),
    },
    {
      title: '难度',
      dataIndex: 'difficulty',
      key: 'difficulty',
      width: 100,
      render: (d: number | null) => d ? `${'⭐'.repeat(d)}` : '--',
    },
    {
      title: '标签',
      dataIndex: 'tags',
      key: 'tags',
      width: 150,
      render: (tags: string[]) => (
        <Space size={2} wrap>
          {tags.slice(0, 2).map((tag) => (
            <Tag key={tag} style={{ fontSize: 11 }}>{tag}</Tag>
          ))}
          {tags.length > 2 && <Tag style={{ fontSize: 11 }}>+{tags.length - 2}</Tag>}
        </Space>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: any, record: Question) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => setPreviewQuestion(record)}
        >
          预览
        </Button>
      ),
    },
  ];

  // 所有课时选项
  const sessionOptions = modules.flatMap((m) =>
    (m.sessions || []).map((s) => ({
      value: s.id,
      label: `${m.name} - ${s.title}`,
    }))
  );

  // 搜索过滤
  const filteredQuestions = searchText
    ? questions.filter((q) =>
        q.stemHtml.includes(searchText) ||
        q.externalId?.includes(searchText) ||
        q.tags.some((t) => t.includes(searchText))
      )
    : questions;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>习题管理</Title>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Space size="large">
          <div>
            <Text type="secondary" style={{ marginRight: 8 }}>选择课时：</Text>
            <Select
              style={{ width: 300 }}
              value={selectedSessionId}
              onChange={handleSessionChange}
              options={sessionOptions}
              placeholder="选择课时"
            />
          </div>
          <div>
            <Input
              prefix={<SearchOutlined />}
              placeholder="搜索题目..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 200 }}
              allowClear
            />
          </div>
        </Space>
      </Card>

      <Table
        dataSource={filteredQuestions}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        size="small"
      />

      <Modal
        title="习题预览"
        open={!!previewQuestion}
        onCancel={() => setPreviewQuestion(null)}
        footer={null}
        width={700}
      >
        {previewQuestion && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <Tag color={typeLabels[previewQuestion.type]?.color}>
                {typeLabels[previewQuestion.type]?.label}
              </Tag>
              <Text type="secondary" style={{ marginLeft: 8 }}>
                编号: {previewQuestion.externalId}
              </Text>
            </div>

            <Card size="small" title="题目" style={{ marginBottom: 16 }}>
              <MathText text={previewQuestion.stemHtml} />
            </Card>

            {previewQuestion.optionsJson && (
              <Card size="small" title="选项" style={{ marginBottom: 16 }}>
                {Object.entries(previewQuestion.optionsJson).map(([key, value]) => (
                  <div key={key} style={{ marginBottom: 8 }}>
                    <Text strong>{key}. </Text>
                    <MathText text={value} style={{ display: 'inline' }} />
                  </div>
                ))}
              </Card>
            )}

            <Card size="small" title="答案">
              <Text strong style={{ color: '#52c41a' }}>
                {Array.isArray(previewQuestion.answerJson)
                  ? previewQuestion.answerJson.join(', ')
                  : previewQuestion.answerJson}
              </Text>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  );
}

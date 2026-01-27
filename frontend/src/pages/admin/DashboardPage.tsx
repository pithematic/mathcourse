import { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Table, Typography } from 'antd';
import {
  UserOutlined,
  BookOutlined,
  PlayCircleOutlined,
  FileTextOutlined,
  CrownOutlined,
} from '@ant-design/icons';

const { Title } = Typography;

// 模拟统计数据
const mockStats = {
  totalUsers: 128,
  premiumUsers: 45,
  totalSessions: 60,
  totalQuestions: 320,
  totalVideoViews: 1580,
};

// 模拟最近活跃用户
const recentUsers = [
  { id: '1', nickname: '小明', phone: '13812345678', lastActive: '2026-01-27 14:30', isPremium: true },
  { id: '2', nickname: '小红', phone: '13987654321', lastActive: '2026-01-27 13:20', isPremium: false },
  { id: '3', nickname: '小华', phone: '13611112222', lastActive: '2026-01-27 12:15', isPremium: true },
  { id: '4', nickname: '小李', phone: '13533334444', lastActive: '2026-01-27 11:00', isPremium: false },
];

const userColumns = [
  { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
  { title: '手机号', dataIndex: 'phone', key: 'phone' },
  { title: '最近活跃', dataIndex: 'lastActive', key: 'lastActive' },
  {
    title: '会员状态',
    dataIndex: 'isPremium',
    key: 'isPremium',
    render: (isPremium: boolean) => (
      isPremium ? (
        <span style={{ color: '#faad14' }}><CrownOutlined /> 付费会员</span>
      ) : (
        <span style={{ color: '#999' }}>免费用户</span>
      )
    ),
  },
];

export default function DashboardPage() {
  return (
    <div>
      <Title level={4}>数据统计</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="总用户数"
              value={mockStats.totalUsers}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="付费会员"
              value={mockStats.premiumUsers}
              prefix={<CrownOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="课时数量"
              value={mockStats.totalSessions}
              prefix={<BookOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="习题数量"
              value={mockStats.totalQuestions}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ marginTop: 24 }}>
        <Title level={5}>最近活跃用户</Title>
        <Table
          dataSource={recentUsers}
          columns={userColumns}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  );
}

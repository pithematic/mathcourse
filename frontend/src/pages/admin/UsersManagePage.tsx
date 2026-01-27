import { useState } from 'react';
import { Card, Table, Button, Tag, Space, Typography, Modal, Form, Input, Switch, DatePicker, message, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined, CrownOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface User {
  id: string;
  nickname: string;
  phone: string;
  email: string | null;
  isPremium: boolean;
  premiumExpiresAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

// 模拟用户数据
const mockUsers: User[] = [
  {
    id: '1',
    nickname: '小明同学',
    phone: '13812345678',
    email: 'xiaoming@example.com',
    isPremium: true,
    premiumExpiresAt: '2026-12-31',
    lastLoginAt: '2026-01-27 14:30:00',
    createdAt: '2026-01-01',
  },
  {
    id: '2',
    nickname: '小红',
    phone: '13987654321',
    email: null,
    isPremium: false,
    premiumExpiresAt: null,
    lastLoginAt: '2026-01-27 13:20:00',
    createdAt: '2026-01-05',
  },
  {
    id: '3',
    nickname: '小华',
    phone: '13611112222',
    email: 'xiaohua@qq.com',
    isPremium: true,
    premiumExpiresAt: '2026-06-30',
    lastLoginAt: '2026-01-26 18:00:00',
    createdAt: '2026-01-10',
  },
  {
    id: '4',
    nickname: '小李',
    phone: '13533334444',
    email: null,
    isPremium: false,
    premiumExpiresAt: null,
    lastLoginAt: '2026-01-25 09:00:00',
    createdAt: '2026-01-15',
  },
  {
    id: '5',
    nickname: '张三',
    phone: '13666667777',
    email: 'zhangsan@163.com',
    isPremium: true,
    premiumExpiresAt: '2027-01-27',
    lastLoginAt: '2026-01-27 10:00:00',
    createdAt: '2026-01-20',
  },
];

export default function UsersManagePage() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [loading, setLoading] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [form] = Form.useForm();

  const handleEdit = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue({
      nickname: user.nickname,
      phone: user.phone,
      email: user.email,
      isPremium: user.isPremium,
      premiumExpiresAt: user.premiumExpiresAt ? dayjs(user.premiumExpiresAt) : null,
    });
    setModalVisible(true);
  };

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if (editingUser) {
        // 更新用户
        setUsers(users.map((u) =>
          u.id === editingUser.id
            ? {
                ...u,
                ...values,
                premiumExpiresAt: values.premiumExpiresAt?.format('YYYY-MM-DD') || null,
              }
            : u
        ));
        message.success('用户信息已更新');
      } else {
        // 添加用户
        const newUser: User = {
          id: String(Date.now()),
          ...values,
          premiumExpiresAt: values.premiumExpiresAt?.format('YYYY-MM-DD') || null,
          lastLoginAt: null,
          createdAt: dayjs().format('YYYY-MM-DD'),
        };
        setUsers([...users, newUser]);
        message.success('用户已添加');
      }
      setModalVisible(false);
    } catch (error) {
      // 表单验证失败
    }
  };

  const handleDelete = (userId: string) => {
    setUsers(users.filter((u) => u.id !== userId));
    message.success('用户已删除');
  };

  const handleTogglePremium = (user: User) => {
    setUsers(users.map((u) =>
      u.id === user.id
        ? {
            ...u,
            isPremium: !u.isPremium,
            premiumExpiresAt: !u.isPremium ? dayjs().add(1, 'year').format('YYYY-MM-DD') : null,
          }
        : u
    ));
    message.success(user.isPremium ? '已取消会员资格' : '已设为付费会员（1年）');
  };

  const columns = [
    {
      title: '昵称',
      dataIndex: 'nickname',
      key: 'nickname',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
      render: (email: string | null) => email || <Text type="secondary">--</Text>,
    },
    {
      title: '会员状态',
      key: 'premium',
      render: (_: any, record: User) => (
        record.isPremium ? (
          <Tag color="gold" icon={<CrownOutlined />}>
            付费会员
          </Tag>
        ) : (
          <Tag>免费用户</Tag>
        )
      ),
    },
    {
      title: '会员到期',
      dataIndex: 'premiumExpiresAt',
      key: 'premiumExpiresAt',
      render: (date: string | null) => date || <Text type="secondary">--</Text>,
    },
    {
      title: '最近登录',
      dataIndex: 'lastLoginAt',
      key: 'lastLoginAt',
      render: (date: string | null) => date || <Text type="secondary">--</Text>,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_: any, record: User) => (
        <Space>
          <Button
            type="link"
            size="small"
            onClick={() => handleTogglePremium(record)}
          >
            {record.isPremium ? '取消会员' : '设为会员'}
          </Button>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该用户吗？"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 搜索过滤
  const filteredUsers = searchText
    ? users.filter((u) =>
        u.nickname.includes(searchText) ||
        u.phone.includes(searchText) ||
        u.email?.includes(searchText)
      )
    : users;

  const premiumCount = users.filter((u) => u.isPremium).length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>用户管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加用户
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Space size="large">
          <div>
            <Text type="secondary">总用户数：</Text>
            <Text strong>{users.length}</Text>
          </div>
          <div>
            <Text type="secondary">付费会员：</Text>
            <Text strong style={{ color: '#faad14' }}>{premiumCount}</Text>
          </div>
          <div>
            <Text type="secondary">免费用户：</Text>
            <Text strong>{users.length - premiumCount}</Text>
          </div>
          <Input
            prefix={<SearchOutlined />}
            placeholder="搜索用户..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 200 }}
            allowClear
          />
        </Space>
      </Card>

      <Card>
        <Table
          dataSource={filteredUsers}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          size="small"
        />
      </Card>

      <Modal
        title={editingUser ? '编辑用户' : '添加用户'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="nickname"
            label="昵称"
            rules={[{ required: true, message: '请输入昵称' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="phone"
            label="手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1\d{10}$/, message: '请输入正确的手机号' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input />
          </Form.Item>
          <Form.Item name="isPremium" label="付费会员" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item
            noStyle
            shouldUpdate={(prev, curr) => prev.isPremium !== curr.isPremium}
          >
            {({ getFieldValue }) =>
              getFieldValue('isPremium') && (
                <Form.Item name="premiumExpiresAt" label="会员到期日期">
                  <DatePicker style={{ width: '100%' }} />
                </Form.Item>
              )
            }
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

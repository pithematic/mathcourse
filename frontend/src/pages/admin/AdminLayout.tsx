import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Typography } from 'antd';
import {
  DashboardOutlined,
  BookOutlined,
  FileTextOutlined,
  VideoCameraOutlined,
  UserOutlined,
  SettingOutlined,
} from '@ant-design/icons';

const { Sider, Content, Header } = Layout;
const { Title } = Typography;

const menuItems = [
  { key: '/govern', icon: <DashboardOutlined />, label: '数据统计' },
  { key: '/govern/courses', icon: <BookOutlined />, label: '课程管理' },
  { key: '/govern/questions', icon: <FileTextOutlined />, label: '习题管理' },
  { key: '/govern/videos', icon: <VideoCameraOutlined />, label: '视频管理' },
  { key: '/govern/users', icon: <UserOutlined />, label: '用户管理' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="light"
        style={{ borderRight: '1px solid #f0f0f0' }}
      >
        <div style={{ padding: '16px', textAlign: 'center' }}>
          <Title level={5} style={{ margin: 0, color: '#6366F1' }}>
            {collapsed ? '管理' : '课程管理后台'}
          </Title>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', borderBottom: '1px solid #f0f0f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '100%' }}>
            <span></span>
            <span style={{ color: '#666' }}>
              <SettingOutlined style={{ marginRight: 8 }} />
              管理员
            </span>
          </div>
        </Header>
        <Content style={{ margin: 24, background: '#fff', borderRadius: 8, padding: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
